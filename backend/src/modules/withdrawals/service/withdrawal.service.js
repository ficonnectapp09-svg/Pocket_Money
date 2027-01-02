import { WithdrawalRequest } from '../model/WithdrawalRequest.model.js';
import { PaymentRecord } from '../../payments/model/PaymentRecord.model.js';
import { PlatformSettings } from '../../settings/model/PlatformSettings.model.js';
import { Wallet } from '../../wallet/model/Wallet.model.js';
import { WalletTransaction } from '../../transactions/model/WalletTransaction.model.js';
import { User } from '../../users/model/User.model.js';
import { WITHDRAWAL_STATUS } from '../../../constants/withdrawalStatus.js';
import { TRANSACTION_TYPES } from '../../../constants/transactionTypes.js';
import { ROLES } from '../../../constants/roles.js';
import { ApiError } from '../../../utils/ApiError.js';
import { parsePagination, buildPaginationMeta } from '../../../utils/pagination.js';
import { recordAuditLog } from '../../audit-logs/service/auditLog.service.js';
import { emitPlatformEvent } from '../../../config/socket.js';

export function validateWithdrawalEligibility({
  amount,
  availableBalance,
  todayTotalWithdrawn = 0,
  settings = { minWithdrawalAmount: 100, maxWithdrawalAmount: 50000, dailyWithdrawalLimit: 50000 },
}) {
  const errors = [];
  if (typeof amount !== 'number' || amount <= 0) errors.push('Withdrawal amount must be positive');
  if (amount < settings.minWithdrawalAmount) {
    errors.push(`Minimum withdrawal amount is ₹${settings.minWithdrawalAmount}`);
  }
  if (amount > settings.maxWithdrawalAmount) {
    errors.push(`Maximum withdrawal amount per request is ₹${settings.maxWithdrawalAmount}`);
  }
  if (todayTotalWithdrawn + amount > settings.dailyWithdrawalLimit) {
    errors.push(`Daily withdrawal limit of ₹${settings.dailyWithdrawalLimit} exceeded`);
  }
  if (amount > availableBalance) {
    errors.push('Insufficient available wallet balance');
  }
  return { valid: errors.length === 0, errors };
}

async function getSettings() {
  let settings = await PlatformSettings.findOne({ singletonKey: 'PLATFORM_SETTINGS' });
  if (!settings) {
    settings = await PlatformSettings.create({ singletonKey: 'PLATFORM_SETTINGS' });
  }
  return settings;
}

export async function requestWithdrawal(userId, { amount, payoutMethod }, req) {
  const [user, settings] = await Promise.all([
    User.findById(userId).select('bankDetails status'),
    getSettings(),
  ]);

  if (!user || user.status !== 'ACTIVE') {
    throw ApiError.forbidden('Account is not active');
  }

  if (!settings.supportedPayoutMethods.includes(payoutMethod)) {
    throw ApiError.badRequest(`Payout method ${payoutMethod} is currently disabled`);
  }

  const bank = user.bankDetails || {};
  const vStatus = bank.verificationStatus || 'Not Added';
  if (vStatus === 'Pending Review') {
    throw ApiError.badRequest('Your bank details are under review. You can request a withdrawal after verification.');
  }
  if (!['Verified', 'Change Requested'].includes(vStatus)) {
    throw ApiError.badRequest('Add and verify your bank details to request a withdrawal.');
  }
  if (payoutMethod === 'BANK_TRANSFER' && (!bank.accountNumber || !bank.ifscCode)) {
    throw ApiError.badRequest('Please save your bank account details before requesting a bank transfer');
  }
  if (payoutMethod === 'UPI' && !bank.upiId) {
    throw ApiError.badRequest('Please save your UPI ID before requesting a UPI withdrawal');
  }

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const todayRequests = await WithdrawalRequest.find({
    userId,
    createdAt: { $gte: startOfDay },
    status: { $nin: [WITHDRAWAL_STATUS.REJECTED, WITHDRAWAL_STATUS.FAILED, WITHDRAWAL_STATUS.CANCELLED] },
  });
  const todayTotal = todayRequests.reduce((sum, r) => sum + r.amount, 0);

  const currentWallet = await Wallet.findOne({ userId });
  const available = Math.max(
    0,
    (currentWallet?.availableBalance ?? 0) - (currentWallet?.reservedTeamLiability ?? 0)
  );

  const check = validateWithdrawalEligibility({
    amount,
    availableBalance: available,
    todayTotalWithdrawn: todayTotal,
    settings,
  });
  if (!check.valid) {
    throw ApiError.badRequest(check.errors.join('; '));
  }

  // Atomic balance reservation preventing negative balance, reserved team liability breach, or double-spend
  const updatedWallet = await Wallet.findOneAndUpdate(
    {
      userId,
      $expr: {
        $gte: [
          { $subtract: ['$availableBalance', { $ifNull: ['$reservedTeamLiability', 0] }] },
          amount,
        ],
      },
    },
    { $inc: { availableBalance: -amount, reservedWithdrawal: amount } },
    { new: true }
  );

  if (!updatedWallet) {
    throw ApiError.badRequest('Insufficient available wallet balance');
  }

  const withdrawal = await WithdrawalRequest.create({
    userId,
    walletId: updatedWallet._id,
    amount,
    currency: updatedWallet.currency,
    payoutMethod,
    payoutDetailsSnapshot: {
      accountHolderName: bank.accountHolderName || '',
      accountNumber: bank.accountNumber || '',
      ifscCode: bank.ifscCode || '',
      bankName: bank.bankName || '',
      upiId: bank.upiId || '',
    },
    status: WITHDRAWAL_STATUS.PENDING,
    statusHistory: [
      {
        status: WITHDRAWAL_STATUS.PENDING,
        changedBy: userId,
        changedByRole: ROLES.USER,
        remarks: 'Withdrawal requested and amount reserved',
      },
    ],
  });

  await WalletTransaction.create({
    userId,
    walletId: updatedWallet._id,
    type: TRANSACTION_TYPES.WITHDRAWAL_RESERVATION,
    amount,
    currency: updatedWallet.currency,
    referenceId: withdrawal._id.toString(),
    referenceModel: 'WithdrawalRequest',
    description: `Funds reserved for withdrawal ${withdrawal.withdrawalId}`,
    status: 'COMPLETED',
    authorizedBy: userId,
    authorizedByRole: ROLES.USER,
    balanceAfter: updatedWallet.availableBalance,
  });

  await recordAuditLog({
    actorId: userId,
    actorRole: ROLES.USER,
    action: 'WITHDRAWAL_REQUESTED',
    targetCollection: 'withdrawalRequests',
    targetId: withdrawal._id,
    metadata: { amount, payoutMethod },
    req,
  });

  emitPlatformEvent(
    'withdrawal:requested',
    { withdrawalId: withdrawal._id, userId, amount },
    { roles: [ROLES.SUPER_ADMIN], userIds: [userId] }
  );
  emitPlatformEvent(
    'wallet:updated',
    { userId, availableBalance: updatedWallet.availableBalance },
    { roles: [ROLES.SUPER_ADMIN], userIds: [userId] }
  );

  return withdrawal;
}

export async function getUserWithdrawals(userId, { page, limit } = {}) {
  const pagination = parsePagination({ page, limit });
  const [items, total] = await Promise.all([
    WithdrawalRequest.find({ userId })
      .populate('paymentRecordId', 'paymentId paymentMethod utrOrReference paymentDate proofUrl')
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    WithdrawalRequest.countDocuments({ userId }),
  ]);

  return {
    items,
    meta: buildPaginationMeta({ total, page: pagination.page, limit: pagination.limit }),
  };
}

export async function getAllWithdrawalsForAdmin({ status, page, limit } = {}) {
  const pagination = parsePagination({ page, limit });
  const filter = {};
  if (status) filter.status = status;

  const [items, total] = await Promise.all([
    WithdrawalRequest.find(filter)
      .populate('userId', 'userId fullName mobile email')
      .populate('paymentRecordId', 'paymentId paymentMethod utrOrReference paymentDate proofUrl')
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    WithdrawalRequest.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta({ total, page: pagination.page, limit: pagination.limit }),
  };
}

export async function approveWithdrawal(id, adminId, req) {
  const withdrawal = await WithdrawalRequest.findById(id);
  if (!withdrawal) throw ApiError.notFound('Withdrawal request not found');
  if (![WITHDRAWAL_STATUS.PENDING, WITHDRAWAL_STATUS.UNDER_REVIEW].includes(withdrawal.status)) {
    throw ApiError.badRequest(`Cannot approve withdrawal in ${withdrawal.status} status`);
  }

  withdrawal.status = WITHDRAWAL_STATUS.APPROVED;
  withdrawal.processedBy = adminId;
  withdrawal.approvedAt = new Date();
  withdrawal.statusHistory.push({
    status: WITHDRAWAL_STATUS.APPROVED,
    changedBy: adminId,
    changedByRole: ROLES.SUPER_ADMIN,
    remarks: 'Approved by Super Admin; awaiting manual transfer',
  });
  await withdrawal.save();

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'WITHDRAWAL_APPROVED',
    targetCollection: 'withdrawalRequests',
    targetId: withdrawal._id,
    req,
  });

  emitPlatformEvent(
    'withdrawal:approved',
    { withdrawalId: withdrawal._id, userId: withdrawal.userId },
    { roles: [ROLES.SUPER_ADMIN], userIds: [withdrawal.userId] }
  );

  return withdrawal;
}

export async function markWithdrawalProcessing(id, adminId, req) {
  const withdrawal = await WithdrawalRequest.findById(id);
  if (!withdrawal) throw ApiError.notFound('Withdrawal request not found');
  if (withdrawal.status !== WITHDRAWAL_STATUS.APPROVED) {
    throw ApiError.badRequest('Only Approved withdrawals can be marked Processing');
  }

  withdrawal.status = WITHDRAWAL_STATUS.PROCESSING;
  withdrawal.processedBy = adminId;
  withdrawal.statusHistory.push({
    status: WITHDRAWAL_STATUS.PROCESSING,
    changedBy: adminId,
    changedByRole: ROLES.SUPER_ADMIN,
    remarks: 'Manual payout transfer initiated',
  });
  await withdrawal.save();
  return withdrawal;
}

async function releaseReservedFunds(withdrawal, newStatus, reason, adminId, req) {
  const locked = await WithdrawalRequest.findOneAndUpdate(
    { _id: withdrawal._id, status: withdrawal.status },
    {
      $set: {
        status: newStatus,
        processedBy: adminId,
        ...(newStatus === WITHDRAWAL_STATUS.REJECTED ? { rejectionReason: reason } : { failureReason: reason }),
      },
      $push: {
        statusHistory: {
          status: newStatus,
          changedBy: adminId,
          changedByRole: ROLES.SUPER_ADMIN,
          remarks: reason,
          timestamp: new Date(),
        },
      },
    },
    { new: true }
  );

  if (!locked) {
    throw ApiError.conflict('Withdrawal status changed concurrently');
  }

  const wallet = await Wallet.findOneAndUpdate(
    { _id: locked.walletId, reservedWithdrawal: { $gte: locked.amount } },
    { $inc: { reservedWithdrawal: -locked.amount, availableBalance: locked.amount } },
    { new: true }
  );

  if (wallet) {
    await WalletTransaction.create({
      userId: locked.userId,
      walletId: wallet._id,
      type: TRANSACTION_TYPES.WITHDRAWAL_REVERSAL,
      amount: locked.amount,
      currency: wallet.currency,
      referenceId: locked._id.toString(),
      referenceModel: 'WithdrawalRequest',
      description: `Reserved funds released (${newStatus}): ${reason}`,
      status: 'COMPLETED',
      authorizedBy: adminId,
      authorizedByRole: ROLES.SUPER_ADMIN,
      balanceAfter: wallet.availableBalance,
    });
  }

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: `WITHDRAWAL_${newStatus.toUpperCase()}`,
    targetCollection: 'withdrawalRequests',
    targetId: locked._id,
    reason,
    req,
  });

  return locked;
}

export async function rejectWithdrawal(id, reason, adminId, req) {
  const withdrawal = await WithdrawalRequest.findById(id);
  if (!withdrawal) throw ApiError.notFound('Withdrawal request not found');
  if (![WITHDRAWAL_STATUS.PENDING, WITHDRAWAL_STATUS.UNDER_REVIEW, WITHDRAWAL_STATUS.APPROVED].includes(withdrawal.status)) {
    throw ApiError.badRequest(`Cannot reject withdrawal in ${withdrawal.status} status`);
  }
  return releaseReservedFunds(withdrawal, WITHDRAWAL_STATUS.REJECTED, reason, adminId, req);
}

export async function markWithdrawalFailed(id, reason, adminId, req) {
  const withdrawal = await WithdrawalRequest.findById(id);
  if (!withdrawal) throw ApiError.notFound('Withdrawal request not found');
  if (![WITHDRAWAL_STATUS.APPROVED, WITHDRAWAL_STATUS.PROCESSING].includes(withdrawal.status)) {
    throw ApiError.badRequest(`Cannot mark failed from ${withdrawal.status} status`);
  }
  return releaseReservedFunds(withdrawal, WITHDRAWAL_STATUS.FAILED, reason, adminId, req);
}

export async function markWithdrawalPaid(id, payload, adminId, req) {
  const withdrawal = await WithdrawalRequest.findById(id);
  if (!withdrawal) throw ApiError.notFound('Withdrawal request not found');
  if (![WITHDRAWAL_STATUS.APPROVED, WITHDRAWAL_STATUS.PROCESSING].includes(withdrawal.status)) {
    throw ApiError.badRequest('Withdrawal must be Approved or Processing before marking Paid');
  }
  if (withdrawal.paymentRecordId) {
    throw ApiError.conflict('Payout has already been recorded for this withdrawal');
  }

  const payment = await PaymentRecord.create({
    withdrawalRequestId: withdrawal._id,
    userId: withdrawal.userId,
    amount: withdrawal.amount,
    currency: withdrawal.currency,
    paymentMethod: payload.paymentMethod,
    utrOrReference: payload.utrOrReference,
    paymentDate: payload.paymentDate,
    proofUrl: payload.proofUrl || '',
    processedBy: adminId,
    status: 'CONFIRMED',
    notes: payload.notes || '',
  });

  withdrawal.status = WITHDRAWAL_STATUS.PAID;
  withdrawal.paidAt = new Date();
  withdrawal.processedBy = adminId;
  withdrawal.paymentRecordId = payment._id;
  withdrawal.statusHistory.push({
    status: WITHDRAWAL_STATUS.PAID,
    changedBy: adminId,
    changedByRole: ROLES.SUPER_ADMIN,
    remarks: `Paid via ${payload.paymentMethod} (Ref: ${payload.utrOrReference})`,
  });
  await withdrawal.save();

  const wallet = await Wallet.findOneAndUpdate(
    { _id: withdrawal.walletId, reservedWithdrawal: { $gte: withdrawal.amount } },
    { $inc: { reservedWithdrawal: -withdrawal.amount, totalWithdrawn: withdrawal.amount } },
    { new: true }
  );

  await WalletTransaction.create({
    userId: withdrawal.userId,
    walletId: withdrawal.walletId,
    type: TRANSACTION_TYPES.WITHDRAWAL_DEBIT,
    amount: withdrawal.amount,
    currency: withdrawal.currency,
    referenceId: withdrawal._id.toString(),
    referenceModel: 'WithdrawalRequest',
    description: `Payout completed (${payload.paymentMethod}, UTR: ${payload.utrOrReference})`,
    status: 'COMPLETED',
    authorizedBy: adminId,
    authorizedByRole: ROLES.SUPER_ADMIN,
    balanceAfter: wallet?.availableBalance ?? 0,
    metadata: { paymentId: payment.paymentId, utrOrReference: payload.utrOrReference },
  });

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'WITHDRAWAL_MARKED_PAID',
    targetCollection: 'withdrawalRequests',
    targetId: withdrawal._id,
    metadata: { paymentId: payment.paymentId, utrOrReference: payload.utrOrReference },
    req,
  });

  emitPlatformEvent(
    'withdrawal:paid',
    { withdrawalId: withdrawal._id, userId: withdrawal.userId },
    { roles: [ROLES.SUPER_ADMIN], userIds: [withdrawal.userId] }
  );
  emitPlatformEvent(
    'wallet:updated',
    { userId: withdrawal.userId },
    { roles: [ROLES.SUPER_ADMIN], userIds: [withdrawal.userId] }
  );

  return { withdrawal, payment };
}
