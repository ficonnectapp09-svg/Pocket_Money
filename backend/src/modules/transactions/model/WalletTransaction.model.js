import mongoose from 'mongoose';
import { ALL_TRANSACTION_TYPES } from '../../../constants/transactionTypes.js';
import { ALL_ROLES } from '../../../constants/roles.js';
import { generateId } from '../../../utils/generateId.js';

const walletTransactionSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      unique: true,
      default: () => generateId('TXN'),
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
      index: true,
    },
    type: {
      type: String,
      enum: ALL_TRANSACTION_TYPES,
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    referenceId: {
      type: String,
      required: true,
      index: true,
    },
    referenceModel: {
      type: String,
      enum: ['Lead', 'WithdrawalRequest', 'AdminAdjustment'],
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['COMPLETED', 'PENDING', 'REVERSED'],
      default: 'COMPLETED',
    },
    authorizedBy: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    authorizedByRole: {
      type: String,
      enum: [...ALL_ROLES, 'SYSTEM'],
      default: 'SYSTEM',
    },
    balanceAfter: {
      type: Number,
      required: true,
      min: 0,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: 'walletTransactions',
  }
);

walletTransactionSchema.index(
  { referenceId: 1, type: 1 },
  {
    unique: true,
    partialFilterExpression: { type: 'Reward Credit' },
  }
);

export const WalletTransaction = mongoose.model('WalletTransaction', walletTransactionSchema);
