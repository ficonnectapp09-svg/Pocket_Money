import mongoose from 'mongoose';
import { generateId } from '../../../utils/generateId.js';

const paymentRecordSchema = new mongoose.Schema(
  {
    paymentId: {
      type: String,
      unique: true,
      default: () => generateId('PAY'),
    },
    withdrawalRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WithdrawalRequest',
      required: true,
      unique: true, // Prevents duplicate payout processing for the same withdrawal
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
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
    paymentMethod: {
      type: String,
      enum: ['BANK_TRANSFER', 'UPI'],
      required: true,
    },
    utrOrReference: {
      type: String,
      required: true,
      trim: true,
    },
    paymentDate: {
      type: Date,
      required: true,
    },
    proofUrl: {
      type: String,
      trim: true,
      default: '',
    },
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: true,
    },
    status: {
      type: String,
      enum: ['CONFIRMED', 'FAILED'],
      default: 'CONFIRMED',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'paymentRecords',
  }
);

export const PaymentRecord = mongoose.model('PaymentRecord', paymentRecordSchema);
