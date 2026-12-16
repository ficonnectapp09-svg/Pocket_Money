import mongoose from 'mongoose';
import { generateId } from '../../../utils/generateId.js';

const bankSnapshotSchema = new mongoose.Schema(
  {
    accountHolderName: { type: String, trim: true, default: '' },
    bankName: { type: String, trim: true, default: '' },
    accountNumber: { type: String, trim: true, default: '' },
    ifscCode: { type: String, trim: true, uppercase: true, default: '' },
    accountType: { type: String, enum: ['SAVINGS', 'CURRENT', ''], default: 'SAVINGS' },
    upiId: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const bankVerificationRequestSchema = new mongoose.Schema(
  {
    requestId: {
      type: String,
      unique: true,
      default: () => generateId('BNK'),
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    requestType: {
      type: String,
      enum: ['NEW_BANK', 'BANK_CHANGE'],
      required: true,
    },
    previousBankDetails: { type: bankSnapshotSchema, default: null },
    proposedBankDetails: { type: bankSnapshotSchema, required: true },
    status: {
      type: String,
      enum: ['Pending Review', 'Verified', 'Rejected'],
      default: 'Pending Review',
      index: true,
    },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Manager', default: null },
    reviewedAt: { type: Date, default: null },
    rejectionReason: { type: String, trim: true, default: '' },
  },
  { timestamps: true, collection: 'bankVerificationRequests' }
);

export const BankVerificationRequest = mongoose.model(
  'BankVerificationRequest',
  bankVerificationRequestSchema
);
