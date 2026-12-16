import mongoose from 'mongoose';

const platformSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'PLATFORM_SETTINGS',
      unique: true,
      immutable: true,
    },
    minWithdrawalAmount: { type: Number, default: 100, min: 1 },
    maxWithdrawalAmount: { type: Number, default: 50000, min: 1 },
    dailyWithdrawalLimit: { type: Number, default: 50000, min: 1 },
    supportedPayoutMethods: {
      type: [String],
      enum: ['BANK_TRANSFER', 'UPI'],
      default: ['BANK_TRANSFER', 'UPI'],
    },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  {
    timestamps: true,
    collection: 'platformSettings',
  }
);

export const PlatformSettings = mongoose.model('PlatformSettings', platformSettingsSchema);
