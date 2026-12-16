import mongoose from 'mongoose';

const FIELD_TYPES = [
  'text',
  'number',
  'email',
  'phone',
  'dropdown',
  'multi-select',
  'date',
  'textarea',
  'file',
  'checkbox',
  'consent',
];

const formFieldSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    type: { type: String, enum: FIELD_TYPES, required: true },
    required: { type: Boolean, default: false },
    placeholder: { type: String, default: '' },
    options: { type: [String], default: [] },
    helpText: { type: String, default: '' },
    sortOrder: { type: Number, default: 0 },
  },
  { _id: false }
);

const customLeadFormSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      unique: true,
    },
    fields: { type: [formFieldSchema], default: [] },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: true, collection: 'customLeadForms' }
);

export const CustomLeadForm = mongoose.model('CustomLeadForm', customLeadFormSchema);
