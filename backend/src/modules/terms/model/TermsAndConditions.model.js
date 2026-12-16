import mongoose from 'mongoose';

const termsSchema = new mongoose.Schema(
  {
    version: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    isActive: { type: Boolean, default: true, index: true },
    publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: true, collection: 'termsAndConditions' }
);

export const TermsAndConditions = mongoose.model('TermsAndConditions', termsSchema);
