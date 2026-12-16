import mongoose from 'mongoose';
import { ALL_WITHDRAWAL_STATUSES, WITHDRAWAL_STATUS } from '../../../constants/withdrawalStatus.js';
import { ALL_ROLES } from '../../../constants/roles.js';
import { generateId } from '../../../utils/generateId.js';

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ALL_WITHDRAWAL_STATUSES, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, default: null },
    changedByRole: { type: String, enum: [...ALL_ROLES, 'SYSTEM'], required: true },
    remarks: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const withdrawalRequestSchema = new mongoose.Schema(
  {
    withdrawalId: {
      type: String,
      unique: true,
      default: () => generateId('WD'),
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    walletId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Wallet',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    payoutMethod: {
      type: String,
      enum: ['BANK_TRANSFER', 'UPI'],
      required: true,
    },
    payoutDetailsSnapshot: {
      accountHolderName: { type: String, default: '' },
      accountNumber: { type: String, default: '' },
      ifscCode: { type: String, default: '' },
      bankName: { type: String, default: '' },
      upiId: { type: String, default: '' },
    },
    status: {
      type: String,
      enum: ALL_WITHDRAWAL_STATUSES,
      default: WITHDRAWAL_STATUS.PENDING,
      index: true,
    },
    rejectionReason: { type: String, default: null },
    failureReason: { type: String, default: null },
    processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    approvedAt: { type: Date, default: null },
    paidAt: { type: Date, default: null },
    paymentRecordId: { type: mongoose.Schema.Types.ObjectId, ref: 'PaymentRecord', default: null },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: 'withdrawalRequests',
  }
);

withdrawalRequestSchema.index({ status: 1, createdAt: -1 });

export const WithdrawalRequest = mongoose.model('WithdrawalRequest', withdrawalRequestSchema);
