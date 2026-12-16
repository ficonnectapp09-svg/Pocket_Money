import mongoose from 'mongoose';

const userTermsAcceptanceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    termsId: { type: mongoose.Schema.Types.ObjectId, ref: 'TermsAndConditions', required: true },
    version: { type: String, required: true },
    acceptedAt: { type: Date, default: Date.now },
    ipAddress: { type: String, default: null },
  },
  { timestamps: false, collection: 'userTermsAcceptance' }
);

export const UserTermsAcceptance = mongoose.model('UserTermsAcceptance', userTermsAcceptanceSchema);
