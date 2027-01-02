import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { ROLES } from '../../../constants/roles.js';
import { env } from '../../../config/env.js';
import { ApiError } from '../../../utils/ApiError.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../../config/jwt.js';
import { addMinutes } from '../../../utils/dateHelpers.js';
import { generateId } from '../../../utils/generateId.js';
import { User } from '../../users/model/User.model.js';
import { Admin } from '../../admins/model/Admin.model.js';
import { Manager } from '../../manager/model/Manager.model.js';
import {
  createOtpPayload,
  dispatchOtp,
  maskMobile,
  normalizeIndianMobile,
  OTP_COOLDOWN_SECONDS,
  verifyOtpPayload,
} from '../../../services/otp/otp.service.js';
import { recordAuditLog } from '../../audit-logs/service/auditLog.service.js';
import { Notification } from '../../notifications/model/Notification.model.js';
import { emitPlatformEvent } from '../../../config/socket.js';
import { resolveTeamSharingRule } from '../../teams/service/team.service.js';

function generateSecureReferralCode() {
  return `PM${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

const MODEL_BY_ROLE = {
  [ROLES.SUPER_ADMIN]: Admin,
  [ROLES.MANAGER]: Manager,
  [ROLES.USER]: User,
};

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function sanitizeAccount(account, role) {
  return {
    id: account._id.toString(),
    role,
    fullName: account.fullName,
    email: account.email,
    mobile: account.mobile,
    status: account.status,
    isOtpVerified: account.isOtpVerified ?? true,
  };
}

async function findAccountByIdentifier(identifier, expectedRole) {
  const raw = String(identifier || '').trim();
  const normalized = raw.toLowerCase();
  const cleanMobile = normalizeIndianMobile(raw);
  const mobileCandidates =
    /^[6-9]\d{9}$/.test(cleanMobile) && !raw.includes('@')
      ? [raw, cleanMobile, `+91${cleanMobile}`, `91${cleanMobile}`]
      : [raw];

  const query = {
    $or: [{ email: normalized }, { mobile: { $in: mobileCandidates } }],
  };
  const selectFields =
    '+passwordHash +refreshTokens +otpCodeHash +otpExpiresAt +otpAttempts +otpLastSentAt +otpPurpose';

  if (expectedRole) {
    const Model = MODEL_BY_ROLE[expectedRole];
    if (!Model) throw ApiError.badRequest('Invalid role');
    const doc = await Model.findOne(query).select(selectFields);
    return doc ? { account: doc, role: expectedRole } : null;
  }

  for (const role of [ROLES.SUPER_ADMIN, ROLES.MANAGER, ROLES.USER]) {
    const doc = await MODEL_BY_ROLE[role].findOne(query).select(selectFields);
    if (doc) return { account: doc, role };
  }

  return null;
}

async function issueTokensAndPersist(account, role) {
  const payload = { sub: account._id.toString(), role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  const tokenEntry = {
    tokenHash: hashToken(refreshToken),
    expiresAt: addMinutes(new Date(), 7 * 24 * 60),
  };

  const nextTokens = [...(account.refreshTokens || []).slice(-4), tokenEntry];
  await account.constructor.findByIdAndUpdate(account._id, {
    $set: {
      refreshTokens: nextTokens,
      lastLoginAt: new Date(),
    },
  });
  account.refreshTokens = nextTokens;

  return { accessToken, refreshToken };
}

export async function registerUser(data, req) {
  const existing = await User.findOne({
    $or: [{ email: data.email.toLowerCase() }, { mobile: data.mobile }],
  });

  if (existing) {
    throw ApiError.conflict('An account with this email or mobile number already exists');
  }

  const passwordHash = await bcrypt.hash(data.password, 12);
  const { otp, otpCodeHash, otpExpiresAt } = createOtpPayload();

  const user = await User.create({
    fullName: data.fullName,
    mobile: data.mobile,
    email: data.email.toLowerCase(),
    passwordHash,
    state: data.state,
    district: data.district,
    city: data.city,
    pincode: data.pincode,
    referralCode: data.referralCode || null,
    ownReferralCode: generateId('REF'),
    termsAccepted: true,
    termsAcceptedAt: new Date(),
    isOtpVerified: false,
    otpCodeHash,
    otpExpiresAt,
    otpPurpose: 'REGISTER',
  });

  await dispatchOtp({ mobile: user.mobile, email: user.email, otp, purpose: 'REGISTER' });

  await recordAuditLog({
    actorId: user._id,
    actorRole: ROLES.USER,
    action: 'USER_REGISTERED',
    targetCollection: 'users',
    targetId: user._id,
    req,
  });

  return {
    user: sanitizeAccount(user, ROLES.USER),
    otpRequired: true,
  };
}

export async function verifyUserOtp({ mobile, otp, purpose }, req) {
  const user = await User.findOne({ mobile }).select('+otpCodeHash +otpExpiresAt +otpPurpose');
  if (!user) {
    throw ApiError.notFound('User account not found');
  }

  const valid = verifyOtpPayload({
    plainOtp: otp,
    storedHash: user.otpCodeHash,
    expiresAt: user.otpExpiresAt,
  });

  if (!valid || (user.otpPurpose && user.otpPurpose !== purpose)) {
    throw ApiError.badRequest('Invalid or expired OTP');
  }

  user.isOtpVerified = true;
  user.otpCodeHash = null;
  user.otpExpiresAt = null;
  user.otpPurpose = null;

  if (user.referralCode && !user.teamOwnerId) {
    const cleanCode = String(user.referralCode).trim().toUpperCase();
    const owner = await User.findOne({
      ownReferralCode: cleanCode,
      status: 'ACTIVE',
      isOtpVerified: true,
    });
    if (owner && String(owner._id) !== String(user._id) && owner.mobile !== user.mobile) {
      user.teamOwnerId = owner._id;
      user.teamJoinedAt = new Date();
      await user.save();

      await Notification.create({
        recipientId: owner._id,
        recipientRole: ROLES.USER,
        type: 'TEAM_MEMBER_JOINED',
        title: 'New Team Member Joined!',
        message: `${user.fullName} joined your team using your referral link.`,
        deepLink: '/my-teams',
      });

      emitPlatformEvent(
        'team:member_joined',
        { teamOwnerId: owner._id, memberId: user._id, memberName: user.fullName },
        { userIds: [owner._id], roles: [ROLES.SUPER_ADMIN] }
      );
    } else {
      await user.save();
    }
  } else {
    await user.save();
  }

  await recordAuditLog({
    actorId: user._id,
    actorRole: ROLES.USER,
    action: 'USER_OTP_VERIFIED',
    targetCollection: 'users',
    targetId: user._id,
    req,
  });

  return {
    user: sanitizeAccount(user, ROLES.USER),
    verified: true,
  };
}

export async function loginAccount({ identifier, password, expectedRole }, req) {
  const match = await findAccountByIdentifier(identifier, expectedRole);
  if (!match) {
    throw ApiError.unauthorized('Invalid credentials');
  }

  const { account, role } = match;

  if (account.status !== 'ACTIVE') {
    throw ApiError.forbidden(`Your account is ${account.status.toLowerCase()}. Please contact support.`);
  }

  const passwordValid = await account.comparePassword(password);
  if (!passwordValid) {
    throw ApiError.unauthorized('Invalid credentials');
  }

  if (role === ROLES.USER && !account.isOtpVerified) {
    throw ApiError.forbidden('Please verify your mobile OTP before logging in');
  }

  const tokens = await issueTokensAndPersist(account, role);

  await recordAuditLog({
    actorId: account._id,
    actorRole: role,
    action: 'ACCOUNT_LOGIN',
    targetCollection: role === ROLES.SUPER_ADMIN ? 'admins' : role === ROLES.MANAGER ? 'manager' : 'users',
    targetId: account._id,
    req,
  });

  return {
    user: sanitizeAccount(account, role),
    ...tokens,
  };
}

export async function refreshAuthToken({ refreshToken }) {
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const Model = MODEL_BY_ROLE[decoded.role];
  if (!Model) {
    throw ApiError.unauthorized('Invalid token role');
  }

  const account = await Model.findById(decoded.sub).select('+refreshTokens');
  if (!account || account.status !== 'ACTIVE') {
    throw ApiError.unauthorized('Account is unavailable or inactive');
  }

  const incomingHash = hashToken(refreshToken);
  const existingIndex = (account.refreshTokens || []).findIndex(
    (item) => item.tokenHash === incomingHash && item.expiresAt > new Date()
  );

  if (existingIndex === -1) {
    // Possible refresh token reuse — revoke all active refresh tokens
    await Model.findByIdAndUpdate(account._id, { $set: { refreshTokens: [] } });
    throw ApiError.unauthorized('Refresh token has been revoked or reused');
  }

  // Rotate refresh token
  account.refreshTokens.splice(existingIndex, 1);
  const tokens = await issueTokensAndPersist(account, decoded.role);

  return {
    user: sanitizeAccount(account, decoded.role),
    ...tokens,
  };
}

export async function logoutAccount({ userId, role, refreshToken }, req) {
  const Model = MODEL_BY_ROLE[role];
  if (!Model) return { loggedOut: true };

  const account = await Model.findById(userId).select('+refreshTokens');
  if (!account) return { loggedOut: true };

  if (refreshToken) {
    const targetHash = hashToken(refreshToken);
    account.refreshTokens = (account.refreshTokens || []).filter((t) => t.tokenHash !== targetHash);
  } else {
    account.refreshTokens = [];
  }

  await account.save();

  await recordAuditLog({
    actorId: account._id,
    actorRole: role,
    action: 'ACCOUNT_LOGOUT',
    targetCollection: role === ROLES.SUPER_ADMIN ? 'admins' : role === ROLES.MANAGER ? 'manager' : 'users',
    targetId: account._id,
    req,
  });

  return { loggedOut: true };
}

const OTP_COOLDOWN_MS = OTP_COOLDOWN_SECONDS * 1000;
const MAX_OTP_ATTEMPTS = 5;

export async function validateReferralCode(code) {
  const clean = String(code || '').trim().toUpperCase();
  if (!clean) throw ApiError.badRequest('Referral code is required');
  const owner = await User.findOne({ ownReferralCode: clean, status: 'ACTIVE', isOtpVerified: true })
    .select('fullName ownReferralCode')
    .lean();
  if (!owner) {
    throw ApiError.notFound('Invalid or inactive referral code');
  }
  const defaultSharing = await resolveTeamSharingRule(owner._id, null, null);
  return {
    valid: true,
    referralCode: owner.ownReferralCode,
    teamOwnerName: owner.fullName,
    defaultSharing,
  };
}

export async function sendRegisterOtp({ fullName, mobile, referralCode, teamConsentAccepted }, req) {
  const existing = await User.findOne({ mobile }).select('+otpLastSentAt');

  if (existing && existing.isOtpVerified) {
    throw ApiError.conflict('This mobile number is already registered. Please sign in.');
  }

  if (existing?.otpLastSentAt && Date.now() - new Date(existing.otpLastSentAt).getTime() < OTP_COOLDOWN_MS) {
    throw ApiError.tooManyRequests('Please wait 30 seconds before requesting another OTP');
  }

  let validatedRefCode = null;
  if (referralCode && String(referralCode).trim()) {
    const cleanCode = String(referralCode).trim().toUpperCase();
    const owner = await User.findOne({ ownReferralCode: cleanCode, status: 'ACTIVE', isOtpVerified: true }).lean();
    if (!owner) {
      throw ApiError.badRequest('Invalid referral code');
    }
    if (owner.mobile === mobile || (existing && String(existing._id) === String(owner._id))) {
      throw ApiError.badRequest('Self-referral is not permitted');
    }
    if (!teamConsentAccepted) {
      throw ApiError.badRequest('Please acknowledge the team referral relationship to continue');
    }
    validatedRefCode = cleanCode;
  }

  const { otp, otpCodeHash, otpExpiresAt } = createOtpPayload();
  let user = existing;

  if (!user) {
    user = await User.create({
      fullName: fullName.trim(),
      mobile,
      referralCode: validatedRefCode,
      ownReferralCode: generateSecureReferralCode(),
      teamConsentAccepted: Boolean(validatedRefCode && teamConsentAccepted),
      termsAccepted: true,
      termsAcceptedAt: new Date(),
      isOtpVerified: false,
      otpCodeHash,
      otpExpiresAt,
      otpAttempts: 0,
      otpLastSentAt: new Date(),
      otpPurpose: 'REGISTER',
    });
  } else {
    user.fullName = fullName.trim();
    user.referralCode = validatedRefCode;
    user.teamConsentAccepted = Boolean(validatedRefCode && teamConsentAccepted);
    if (!user.ownReferralCode) user.ownReferralCode = generateSecureReferralCode();
    user.otpCodeHash = otpCodeHash;
    user.otpExpiresAt = otpExpiresAt;
    user.otpAttempts = 0;
    user.otpLastSentAt = new Date();
    user.otpPurpose = 'REGISTER';
    await user.save();
  }

  await dispatchOtp({ mobile: user.mobile, otp, purpose: 'REGISTER' });

  await recordAuditLog({
    actorId: user._id,
    actorRole: ROLES.USER,
    action: 'USER_REGISTER_OTP_SENT',
    targetCollection: 'users',
    targetId: user._id,
    req,
  });

  return {
    otpSent: true,
    mobile: user.mobile,
    cooldownSeconds: 30,
    ...(env.enableDemoOtp ? { demoOtp: otp } : {}),
  };
}

export async function verifyRegisterOtp({ mobile, otp }, req) {
  const user = await User.findOne({ mobile }).select('+otpCodeHash +otpExpiresAt +otpAttempts +otpPurpose +refreshTokens');
  if (!user) throw ApiError.notFound('Registration request not found');
  if (user.status !== 'ACTIVE') throw ApiError.forbidden(`Account is ${user.status.toLowerCase()}`);

  if ((user.otpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
    throw ApiError.tooManyRequests('Maximum OTP attempts exceeded. Please request a new OTP.');
  }

  const valid = verifyOtpPayload({
    plainOtp: otp,
    storedHash: user.otpCodeHash,
    expiresAt: user.otpExpiresAt,
  });

  if (!valid || user.otpPurpose !== 'REGISTER') {
    user.otpAttempts = (user.otpAttempts || 0) + 1;
    await user.save();
    throw ApiError.badRequest('Invalid or expired OTP');
  }

  user.isOtpVerified = true;
  user.otpCodeHash = null;
  user.otpExpiresAt = null;
  user.otpAttempts = 0;
  user.otpPurpose = null;

  // Bind team relationship only after OTP verification succeeds
  if (user.referralCode && !user.teamOwnerId) {
    const owner = await User.findOne({
      ownReferralCode: user.referralCode,
      status: 'ACTIVE',
      isOtpVerified: true,
    });
    if (owner && String(owner._id) !== String(user._id)) {
      user.teamOwnerId = owner._id;
      user.teamJoinedAt = new Date();
      await user.save();

      await Notification.create({
        recipientId: owner._id,
        recipientRole: ROLES.USER,
        type: 'TEAM_MEMBER_JOINED',
        title: 'New Team Member Joined!',
        message: `${user.fullName} joined your team using your referral link.`,
        deepLink: '/my-teams',
      });

      emitPlatformEvent(
        'team:member_joined',
        { teamOwnerId: owner._id, memberId: user._id, memberName: user.fullName },
        { userIds: [owner._id], roles: [ROLES.SUPER_ADMIN] }
      );
    }
  } else {
    await user.save();
  }

  const { accessToken, refreshToken } = await issueTokensAndPersist(user, ROLES.USER);

  await recordAuditLog({
    actorId: user._id,
    actorRole: ROLES.USER,
    action: 'USER_REGISTERED_OTP',
    targetCollection: 'users',
    targetId: user._id,
    req,
  });

  return {
    user: sanitizeAccount(user, ROLES.USER),
    accessToken,
    refreshToken,
  };
}

export async function sendLoginOtp({ mobile, expectedRole }, req) {
  const cleanMobile = normalizeIndianMobile(mobile);
  const masked = maskMobile(cleanMobile);
  const match = await findAccountByIdentifier(cleanMobile, expectedRole);

  // Generic response when account doesn't exist or is not active to prevent account enumeration
  if (!match || match.account.status !== 'ACTIVE') {
    return {
      otpSent: true,
      maskedMobile: masked,
      cooldownSeconds: OTP_COOLDOWN_SECONDS,
    };
  }

  const { account, role } = match;
  if (account.otpLastSentAt && Date.now() - new Date(account.otpLastSentAt).getTime() < OTP_COOLDOWN_MS) {
    throw ApiError.tooManyRequests(`Please wait ${OTP_COOLDOWN_SECONDS} seconds before requesting another OTP`);
  }

  const { otp, otpCodeHash, otpExpiresAt } = createOtpPayload();
  account.otpCodeHash = otpCodeHash;
  account.otpExpiresAt = otpExpiresAt;
  account.otpAttempts = 0;
  account.otpLastSentAt = new Date();
  account.otpPurpose = 'LOGIN';
  await account.save();

  await dispatchOtp({ mobile: account.mobile, otp, purpose: 'LOGIN' });

  await recordAuditLog({
    actorId: account._id,
    actorRole: role,
    action: 'LOGIN_OTP_SENT',
    targetCollection: role === ROLES.SUPER_ADMIN ? 'admins' : role === ROLES.MANAGER ? 'manager' : 'users',
    targetId: account._id,
    req,
  });

  return {
    otpSent: true,
    maskedMobile: masked,
    cooldownSeconds: OTP_COOLDOWN_SECONDS,
    ...(env.enableDemoOtp ? { demoOtp: otp } : {}),
  };
}

export async function verifyLoginOtp({ mobile, otp, expectedRole }, req) {
  const cleanMobile = normalizeIndianMobile(mobile);
  const match = await findAccountByIdentifier(cleanMobile, expectedRole);
  if (!match) throw ApiError.unauthorized('Invalid or expired OTP');

  const { account, role } = match;
  if (expectedRole && role !== expectedRole) {
    throw ApiError.forbidden(`Account is not authorized for ${expectedRole} portal`);
  }
  if (account.status !== 'ACTIVE') throw ApiError.forbidden(`Account is ${account.status.toLowerCase()}`);

  if ((account.otpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
    throw ApiError.tooManyRequests('Maximum OTP attempts exceeded. Please request a new OTP.');
  }

  const valid = verifyOtpPayload({
    plainOtp: otp,
    storedHash: account.otpCodeHash,
    expiresAt: account.otpExpiresAt,
  });

  if (!valid || account.otpPurpose !== 'LOGIN') {
    account.otpAttempts = (account.otpAttempts || 0) + 1;
    await account.save();
    throw ApiError.badRequest('Invalid or expired OTP');
  }

  account.isOtpVerified = true;
  account.otpCodeHash = null;
  account.otpExpiresAt = null;
  account.otpAttempts = 0;
  account.otpPurpose = null;

  // Bind team relationship for Users if referralCode was saved prior to verification
  if (role === ROLES.USER && account.referralCode && !account.teamOwnerId) {
    const owner = await User.findOne({
      ownReferralCode: account.referralCode,
      status: 'ACTIVE',
      isOtpVerified: true,
    });
    if (owner && String(owner._id) !== String(account._id)) {
      account.teamOwnerId = owner._id;
      account.teamJoinedAt = new Date();
      await account.save();

      await Notification.create({
        recipientId: owner._id,
        recipientRole: ROLES.USER,
        type: 'TEAM_MEMBER_JOINED',
        title: 'New Team Member Joined!',
        message: `${account.fullName} joined your team using your referral link.`,
        deepLink: '/my-teams',
      });

      emitPlatformEvent(
        'team:member_joined',
        { teamOwnerId: owner._id, memberId: account._id, memberName: account.fullName },
        { userIds: [owner._id], roles: [ROLES.SUPER_ADMIN] }
      );
    } else {
      await account.save();
    }
  } else {
    await account.save();
  }

  const { accessToken, refreshToken } = await issueTokensAndPersist(account, role);

  await recordAuditLog({
    actorId: account._id,
    actorRole: role,
    action: 'LOGIN_OTP_SUCCESS',
    targetCollection: role === ROLES.SUPER_ADMIN ? 'admins' : role === ROLES.MANAGER ? 'manager' : 'users',
    targetId: account._id,
    req,
  });

  return {
    user: sanitizeAccount(account, role),
    accessToken,
    refreshToken,
  };
}

export async function forgotPassword({ identifier, expectedRole }) {
  const clean = normalizeIndianMobile(identifier);
  const queryIdentifier = /^[6-9]\d{9}$/.test(clean) ? clean : identifier;
  const match = await findAccountByIdentifier(queryIdentifier, expectedRole);

  if (!match || match.account.status !== 'ACTIVE') {
    return { otpSent: true, cooldownSeconds: OTP_COOLDOWN_SECONDS };
  }

  const { account } = match;
  if (account.otpLastSentAt && Date.now() - new Date(account.otpLastSentAt).getTime() < OTP_COOLDOWN_MS) {
    throw ApiError.tooManyRequests(`Please wait ${OTP_COOLDOWN_SECONDS} seconds before requesting another OTP`);
  }

  const { otp, otpCodeHash, otpExpiresAt } = createOtpPayload();
  account.otpCodeHash = otpCodeHash;
  account.otpExpiresAt = otpExpiresAt;
  account.otpAttempts = 0;
  account.otpLastSentAt = new Date();
  account.otpPurpose = 'FORGOT_PASSWORD';
  await account.save();

  await dispatchOtp({ mobile: account.mobile, email: account.email, otp, purpose: 'FORGOT_PASSWORD' });

  return {
    otpSent: true,
    maskedMobile: maskMobile(account.mobile),
    cooldownSeconds: OTP_COOLDOWN_SECONDS,
    ...(env.enableDemoOtp ? { demoOtp: otp } : {}),
  };
}

export async function resetPassword({ identifier, otp, newPassword, expectedRole }, req) {
  const clean = normalizeIndianMobile(identifier);
  const queryIdentifier = /^[6-9]\d{9}$/.test(clean) ? clean : identifier;
  const match = await findAccountByIdentifier(queryIdentifier, expectedRole);
  if (!match) throw ApiError.badRequest('Invalid or expired OTP');

  const { account, role } = match;
  if ((account.otpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
    throw ApiError.tooManyRequests('Maximum OTP attempts exceeded. Please request a new OTP.');
  }

  const valid = verifyOtpPayload({
    plainOtp: otp,
    storedHash: account.otpCodeHash,
    expiresAt: account.otpExpiresAt,
  });

  if (!valid || account.otpPurpose !== 'FORGOT_PASSWORD') {
    account.otpAttempts = (account.otpAttempts || 0) + 1;
    await account.save();
    throw ApiError.badRequest('Invalid or expired OTP');
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await account.constructor.findByIdAndUpdate(account._id, {
    $set: {
      passwordHash,
      otpCodeHash: null,
      otpExpiresAt: null,
      otpAttempts: 0,
      otpPurpose: null,
      refreshTokens: [],
    },
  });

  await recordAuditLog({
    actorId: account._id,
    actorRole: role,
    action: 'PASSWORD_RESET',
    targetCollection: role === ROLES.SUPER_ADMIN ? 'admins' : role === ROLES.MANAGER ? 'manager' : 'users',
    targetId: account._id,
    req,
  });

  return { reset: true };
}

export async function changePassword(
  { userId, role, currentPassword, newPassword, revokeOtherSessions = true },
  req
) {
  const Model = MODEL_BY_ROLE[role];
  if (!Model) throw ApiError.unauthorized('Unsupported account role');

  const account = await Model.findById(userId).select('+passwordHash +refreshTokens');
  if (!account) throw ApiError.notFound('Account not found');
  if (!account.passwordHash) {
    throw ApiError.badRequest('Password login is not configured for this account');
  }

  const valid = await bcrypt.compare(currentPassword, account.passwordHash);
  if (!valid) throw ApiError.badRequest('Current password is incorrect');

  const passwordHash = await bcrypt.hash(newPassword, 12);
  const update = { passwordHash };
  if (revokeOtherSessions) {
    update.refreshTokens = [];
  }
  await Model.findByIdAndUpdate(account._id, { $set: update });

  await recordAuditLog({
    actorId: account._id,
    actorRole: role,
    action: 'PASSWORD_CHANGED',
    targetCollection: role === ROLES.SUPER_ADMIN ? 'admins' : role === ROLES.MANAGER ? 'manager' : 'users',
    targetId: account._id,
    req,
  });

  return { changed: true };
}
