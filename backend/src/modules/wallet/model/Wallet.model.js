import mongoose from 'mongoose';

const walletSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    totalEarned: { type: Number, default: 0, min: 0 },
    pendingRewards: { type: Number, default: 0, min: 0 },
    availableBalance: { type: Number, default: 0, min: 0 },
    reservedWithdrawal: { type: Number, default: 0, min: 0 },
    reservedTeamLiability: { type: Number, default: 0, min: 0 },
    totalWithdrawn: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: 'INR' },
  },
  {
    timestamps: true,
    collection: 'wallets',
  }
);

export const Wallet = mongoose.model('Wallet', walletSchema);
