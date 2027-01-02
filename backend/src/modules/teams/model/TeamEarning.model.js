import mongoose from 'mongoose';

const distributionEntrySchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, min: 0.01 },
    transactionReference: { type: String, required: true },
    idempotencyKey: { type: String, default: '' },
    distributedAt: { type: Date, default: Date.now },
    note: { type: String, default: '' },
  },
  { _id: false }
);

const teamEarningSchema = new mongoose.Schema(
  {
    leadObjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
      required: true,
      unique: true,
    },
    leadCode: { type: String, required: true },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    teamOwnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    totalReward: { type: Number, required: true, min: 0 },
    memberShareAmount: { type: Number, required: true, min: 0 },
    ownerRetainedAmount: { type: Number, required: true, min: 0 },
    distributedAmount: { type: Number, default: 0, min: 0 },
    sharingSnapshot: {
      sharingType: { type: String, enum: ['FIXED', 'PERCENTAGE'], default: 'PERCENTAGE' },
      value: { type: Number, default: 0 },
    },
    status: {
      type: String,
      enum: ['PENDING_DISTRIBUTION', 'PARTIALLY_DISTRIBUTED', 'DISTRIBUTED'],
      default: 'PENDING_DISTRIBUTION',
      index: true,
    },
    distributions: { type: [distributionEntrySchema], default: [] },
  },
  { timestamps: true, collection: 'teamEarnings' }
);

teamEarningSchema.index({ teamOwnerId: 1, memberId: 1, status: 1 });

export const TeamEarning = mongoose.model('TeamEarning', teamEarningSchema);
