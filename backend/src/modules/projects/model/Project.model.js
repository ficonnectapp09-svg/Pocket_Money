import mongoose from 'mongoose';

export const PROJECT_STATUSES = ['Draft', 'Active', 'Paused', 'Completed', 'Archived'];

const projectSchema = new mongoose.Schema(
  {
    projectCode: { type: String, required: true, trim: true, uppercase: true, unique: true },
    name: { type: String, required: true, trim: true },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    subcategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subcategory',
      default: null,
      index: true,
    },
    partnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Partner',
      default: null,
    },
    description: { type: String, trim: true, default: '' },
    imageUrl: { type: String, trim: true, default: '' },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
    eligibilityConditions: { type: String, trim: true, default: '' },
    termsAndConditions: { type: String, trim: true, default: '' },
    conversionRequired: { type: Boolean, default: false },
    duplicateWindowDays: { type: Number, default: 90, min: 0 },
    status: {
      type: String,
      enum: PROJECT_STATUSES,
      default: 'Draft',
      index: true,
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: true, collection: 'projects' }
);

export const Project = mongoose.model('Project', projectSchema);
