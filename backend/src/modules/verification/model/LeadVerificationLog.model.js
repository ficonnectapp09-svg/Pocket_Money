import mongoose from 'mongoose';
import { ALL_LEAD_STATUSES } from '../../../constants/leadStatus.js';

const leadVerificationLogSchema = new mongoose.Schema(
  {
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
      required: true,
      index: true,
    },
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Manager',
      required: true,
      index: true,
    },
    action: {
      type: String,
      enum: ['START_VERIFICATION', 'APPROVE', 'REJECT', 'MARK_DUPLICATE', 'REQUEST_INFO'],
      required: true,
    },
    previousStatus: { type: String, enum: ALL_LEAD_STATUSES, required: true },
    newStatus: { type: String, enum: ALL_LEAD_STATUSES, required: true },
    checklist: {
      genuineCustomer: { type: Boolean, default: false },
      validContact: { type: Boolean, default: false },
      customerInterest: { type: Boolean, default: false },
      projectEligible: { type: Boolean, default: false },
      consentConfirmed: { type: Boolean, default: false },
    },
    publicRemarks: { type: String, default: '' },
    internalNotes: { type: String, default: '' },
    reason: { type: String, default: '' },
    duplicateReferenceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', default: null },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: 'leadVerificationLogs',
  }
);

export const LeadVerificationLog = mongoose.model('LeadVerificationLog', leadVerificationLogSchema);
