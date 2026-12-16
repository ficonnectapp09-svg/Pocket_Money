import { BankVerificationRequest } from '../model/BankVerificationRequest.model.js';
import { User } from '../../users/model/User.model.js';
import { Manager } from '../../manager/model/Manager.model.js';
import { Notification } from '../../notifications/model/Notification.model.js';
import { ApiError } from '../../../utils/ApiError.js';
import { recordAuditLog } from '../../audit-logs/service/auditLog.service.js';
import { ROLES } from '../../../constants/roles.js';
import { emitPlatformEvent } from '../../../config/socket.js';

export function maskAccountNumber(acc) {
  if (!acc) return '';
  const str = String(acc);
  if (str.length <= 4) return str;
  return `•••• ${str.slice(-4)}`;
}

function maskBankObj(bank) {
  if (!bank) return null;
  return {
    accountHolderName: bank.accountHolderName || '',
    bankName: bank.bankName || '',
    accountNumberMasked: maskAccountNumber(bank.accountNumber),
    ifscCode: bank.ifscCode || '',
    accountType: bank.accountType || 'SAVINGS',
    upiId: bank.upiId || '',
    verificationStatus: bank.verificationStatus || 'Not Added',
    rejectionReason: bank.rejectionReason || '',
    verifiedAt: bank.verifiedAt || null,
  };
}

export async function getUserBankStatus(userId) {
  const [user, pendingRequest] = await Promise.all([
    User.findById(userId).select('bankDetails'),
    BankVerificationRequest.findOne({ userId, status: 'Pending Review' }).sort({ createdAt: -1 }),
  ]);

  if (!user) throw ApiError.notFound('User not found');

  return {
    bankDetails: maskBankObj(user.bankDetails),
    verificationStatus: user.bankDetails?.verificationStatus || 'Not Added',
    pendingRequest: pendingRequest
      ? {
          _id: pendingRequest._id,
          requestId: pendingRequest.requestId,
          requestType: pendingRequest.requestType,
          status: pendingRequest.status,
          proposedBankDetails: maskBankObj(pendingRequest.proposedBankDetails),
          createdAt: pendingRequest.createdAt,
        }
      : null,
  };
}

export async function submitBankVerificationRequest(userId, data, req) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');

  if (data.confirmAccountNumber && data.accountNumber !== data.confirmAccountNumber) {
    throw ApiError.badRequest('Account number and confirm account number do not match');
  }

  const existingPending = await BankVerificationRequest.findOne({
    userId,
    status: 'Pending Review',
  });
  if (existingPending) {
    throw ApiError.conflict('You already have a bank verification request under review');
  }

  const hasVerifiedBank =
    user.bankDetails?.verificationStatus === 'Verified' &&
    Boolean(user.bankDetails?.accountNumber || user.bankDetails?.upiId);

  const requestType = hasVerifiedBank ? 'BANK_CHANGE' : 'NEW_BANK';
  const previousBankDetails = hasVerifiedBank
    ? {
        accountHolderName: user.bankDetails.accountHolderName || '',
        bankName: user.bankDetails.bankName || '',
        accountNumber: user.bankDetails.accountNumber || '',
        ifscCode: user.bankDetails.ifscCode || '',
        accountType: user.bankDetails.accountType || 'SAVINGS',
        upiId: user.bankDetails.upiId || '',
      }
    : null;

  const proposedBankDetails = {
    accountHolderName: data.accountHolderName || '',
    bankName: data.bankName || '',
    accountNumber: data.accountNumber || '',
    ifscCode: (data.ifscCode || '').toUpperCase(),
    accountType: data.accountType || 'SAVINGS',
    upiId: data.upiId || '',
  };

  const requestDoc = await BankVerificationRequest.create({
    userId,
    requestType,
    previousBankDetails,
    proposedBankDetails,
    status: 'Pending Review',
  });

  // Preserve verified bank details during change requests; only update verificationStatus
  user.bankDetails = {
    ...(user.bankDetails?.toObject ? user.bankDetails.toObject() : user.bankDetails || {}),
    verificationStatus: hasVerifiedBank ? 'Change Requested' : 'Pending Review',
    rejectionReason: '',
    updatedAt: new Date(),
  };
  await user.save();

  const manager = await Manager.findOne({ singletonKey: 'SINGLE_COMMON_MANAGER', status: 'ACTIVE' });
  if (manager) {
    await Notification.create({
      recipientId: manager._id,
      recipientRole: ROLES.MANAGER,
      title: requestType === 'BANK_CHANGE' ? 'Bank Change Verification Request' : 'New Bank Verification Request',
      message: `${user.fullName} submitted ${requestType === 'BANK_CHANGE' ? 'a bank change' : 'new bank'} details (${requestDoc.requestId}).`,
      type: 'BANK_VERIFICATION',
      relatedId: requestDoc._id.toString(),
    });
  }

  await recordAuditLog({
    actorId: userId,
    actorRole: ROLES.USER,
    action: 'BANK_VERIFICATION_REQUESTED',
    targetCollection: 'bankVerificationRequests',
    targetId: requestDoc._id,
    metadata: { requestType, requestId: requestDoc.requestId },
    req,
  });

  emitPlatformEvent(
    'bank:verification-requested',
    { requestId: requestDoc._id, userId },
    { roles: [ROLES.MANAGER, ROLES.SUPER_ADMIN], userIds: [userId] }
  );
  emitPlatformEvent(
    'user:bank-updated',
    { userId },
    { roles: [ROLES.SUPER_ADMIN, ROLES.MANAGER], userIds: [userId] }
  );

  return {
    request: requestDoc,
    bankDetails: maskBankObj(user.bankDetails),
    verificationStatus: user.bankDetails.verificationStatus,
  };
}

export async function listManagerBankRequests() {
  const all = await BankVerificationRequest.find()
    .populate('userId', 'userId fullName mobile email')
    .sort({ createdAt: -1 })
    .limit(200);

  const mapItem = (item) => ({
    _id: item._id,
    requestId: item.requestId,
    requestType: item.requestType,
    status: item.status,
    userId: item.userId,
    previousBankDetails: maskBankObj(item.previousBankDetails),
    proposedBankDetails: maskBankObj(item.proposedBankDetails),
    rejectionReason: item.rejectionReason,
    reviewedAt: item.reviewedAt,
    createdAt: item.createdAt,
  });

  const mapped = all.map(mapItem);
  return {
    pending: mapped.filter((r) => r.status === 'Pending Review'),
    history: mapped.filter((r) => r.status !== 'Pending Review'),
  };
}

export async function approveBankRequest(requestId, managerId, req) {
  const requestDoc = await BankVerificationRequest.findById(requestId);
  if (!requestDoc) throw ApiError.notFound('Bank verification request not found');
  if (requestDoc.status !== 'Pending Review') {
    throw ApiError.badRequest(`Request is already ${requestDoc.status}`);
  }

  const user = await User.findById(requestDoc.userId);
  if (!user) throw ApiError.notFound('User not found');

  user.bankDetails = {
    accountHolderName: requestDoc.proposedBankDetails.accountHolderName,
    bankName: requestDoc.proposedBankDetails.bankName,
    accountNumber: requestDoc.proposedBankDetails.accountNumber,
    ifscCode: requestDoc.proposedBankDetails.ifscCode,
    accountType: requestDoc.proposedBankDetails.accountType || 'SAVINGS',
    upiId: requestDoc.proposedBankDetails.upiId,
    verificationStatus: 'Verified',
    verifiedAt: new Date(),
    verifiedBy: managerId,
    rejectionReason: '',
    updatedAt: new Date(),
  };
  await user.save();

  requestDoc.status = 'Verified';
  requestDoc.reviewedBy = managerId;
  requestDoc.reviewedAt = new Date();
  await requestDoc.save();

  await Notification.create({
    recipientId: user._id,
    recipientRole: ROLES.USER,
    title: 'Bank Details Verified',
    message: `Your bank verification request (${requestDoc.requestId}) has been approved. Withdrawals are now enabled.`,
    type: 'BANK_VERIFICATION',
    relatedId: requestDoc._id.toString(),
  });

  await recordAuditLog({
    actorId: managerId,
    actorRole: ROLES.MANAGER,
    action: 'BANK_VERIFICATION_APPROVED',
    targetCollection: 'bankVerificationRequests',
    targetId: requestDoc._id,
    metadata: { userId: user._id, requestType: requestDoc.requestType },
    req,
  });

  emitPlatformEvent(
    'bank:verification-updated',
    { requestId: requestDoc._id, status: 'Verified', userId: user._id },
    { roles: [ROLES.MANAGER, ROLES.SUPER_ADMIN], userIds: [user._id] }
  );
  emitPlatformEvent(
    'user:bank-updated',
    { userId: user._id },
    { roles: [ROLES.SUPER_ADMIN], userIds: [user._id] }
  );

  return requestDoc;
}

export async function rejectBankRequest(requestId, managerId, { reason }, req) {
  if (!reason || !String(reason).trim()) {
    throw ApiError.badRequest('Rejection reason is required');
  }

  const requestDoc = await BankVerificationRequest.findById(requestId);
  if (!requestDoc) throw ApiError.notFound('Bank verification request not found');
  if (requestDoc.status !== 'Pending Review') {
    throw ApiError.badRequest(`Request is already ${requestDoc.status}`);
  }

  const user = await User.findById(requestDoc.userId);
  if (!user) throw ApiError.notFound('User not found');

  // If rejecting a BANK_CHANGE, keep previous verified account active
  if (requestDoc.requestType === 'BANK_CHANGE' && user.bankDetails?.accountNumber) {
    user.bankDetails.verificationStatus = 'Verified';
    user.bankDetails.rejectionReason = reason.trim();
  } else {
    user.bankDetails = {
      ...(user.bankDetails?.toObject ? user.bankDetails.toObject() : user.bankDetails || {}),
      verificationStatus: 'Rejected',
      rejectionReason: reason.trim(),
      updatedAt: new Date(),
    };
  }
  await user.save();

  requestDoc.status = 'Rejected';
  requestDoc.rejectionReason = reason.trim();
  requestDoc.reviewedBy = managerId;
  requestDoc.reviewedAt = new Date();
  await requestDoc.save();

  await Notification.create({
    recipientId: user._id,
    recipientRole: ROLES.USER,
    title: 'Bank Verification Rejected',
    message: `Your bank verification request (${requestDoc.requestId}) was rejected: ${reason.trim()}`,
    type: 'BANK_VERIFICATION',
    relatedId: requestDoc._id.toString(),
  });

  await recordAuditLog({
    actorId: managerId,
    actorRole: ROLES.MANAGER,
    action: 'BANK_VERIFICATION_REJECTED',
    targetCollection: 'bankVerificationRequests',
    targetId: requestDoc._id,
    reason: reason.trim(),
    metadata: { userId: user._id },
    req,
  });

  emitPlatformEvent(
    'bank:verification-updated',
    { requestId: requestDoc._id, status: 'Rejected', userId: user._id },
    { roles: [ROLES.MANAGER, ROLES.SUPER_ADMIN], userIds: [user._id] }
  );
  emitPlatformEvent(
    'user:bank-updated',
    { userId: user._id },
    { roles: [ROLES.SUPER_ADMIN], userIds: [user._id] }
  );

  return requestDoc;
}
