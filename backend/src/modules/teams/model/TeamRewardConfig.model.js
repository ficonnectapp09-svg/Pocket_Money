import mongoose from 'mongoose';

const configHistorySchema = new mongoose.Schema(
  {
    sharingType: { type: String, enum: ['FIXED', 'PERCENTAGE'], required: true },
    value: { type: Number, required: true, min: 0 },
    changedAt: { type: Date, default: Date.now },
    note: { type: String, default: '' },
  },
  { _id: false }
);

const teamRewardConfigSchema = new mongoose.Schema(
  {
    teamOwnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
      index: true,
    },
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    sharingType: {
      type: String,
      enum: ['FIXED', 'PERCENTAGE'],
      default: 'PERCENTAGE',
    },
    value: {
      type: Number,
      required: true,
      min: 0,
      default: 50,
    },
    isActive: { type: Boolean, default: true },
    history: { type: [configHistorySchema], default: [] },
  },
  { timestamps: true, collection: 'teamRewardConfigs' }
);

teamRewardConfigSchema.index({ teamOwnerId: 1, projectId: 1, memberId: 1 });

export const TeamRewardConfig = mongoose.model('TeamRewardConfig', teamRewardConfigSchema);
