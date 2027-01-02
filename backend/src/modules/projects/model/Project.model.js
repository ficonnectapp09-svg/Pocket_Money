import mongoose from 'mongoose';

export const PROJECT_STATUSES = ['Draft', 'Active', 'Paused', 'Completed', 'Archived'];

const projectSchema = new mongoose.Schema(
  {
    projectCode: { type: String, required: true, trim: true, uppercase: true, unique: true },
    name: { type: String, required: true, trim: true },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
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
    referralInstructions: { type: String, trim: true, default: '' },
    eligibilityCriteria: {
      minAge: { type: Number, min: 14, max: 100, default: null },
      maxAge: { type: Number, min: 14, max: 100, default: null },
      education: { type: String, trim: true, default: '' },
      experience: { type: String, trim: true, default: '' },
      locations: { type: [String], default: [] },
      skills: { type: [String], default: [] },
      documents: { type: [String], default: [] },
      customCriteria: {
        type: [
          {
            key: { type: String, required: true, trim: true },
            label: { type: String, required: true, trim: true },
            description: { type: String, trim: true, default: '' },
            type: {
              type: String,
              enum: ['text', 'number', 'range', 'date', 'single_select', 'multi_select', 'boolean', 'document'],
              default: 'text',
            },
            required: { type: Boolean, default: false },
            options: { type: [String], default: [] },
            minValue: { type: Number, default: null },
            maxValue: { type: Number, default: null },
            sortOrder: { type: Number, default: 0 },
          },
        ],
        default: [],
      },
    },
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
