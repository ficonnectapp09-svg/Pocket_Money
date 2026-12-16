import mongoose from 'mongoose';
import { generateId } from '../../../utils/generateId.js';

const partnerSchema = new mongoose.Schema(
  {
    partnerId: {
      type: String,
      unique: true,
      default: () => generateId('PRT'),
    },
    organizationName: { type: String, required: true, trim: true },
    contactPerson: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: {
      type: String,
      required: true,
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Phone must be a valid 10-digit Indian mobile number'],
    },
    address: { type: String, trim: true, default: '' },
    businessCategory: { type: String, trim: true, default: '' },
    agreementDetails: { type: String, trim: true, default: '' },
    commercialTerms: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE'],
      default: 'ACTIVE',
      index: true,
    },
    notes: { type: String, trim: true, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: true, collection: 'partners' }
);

export const Partner = mongoose.model('Partner', partnerSchema);
