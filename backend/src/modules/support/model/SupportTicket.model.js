import mongoose from 'mongoose';
import { generateId } from '../../../utils/generateId.js';

const supportTicketSchema = new mongoose.Schema(
  {
    ticketId: { type: String, unique: true, default: () => generateId('TKT') },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subject: { type: String, required: true, trim: true, maxlength: 150 },
    category: { type: String, trim: true, default: 'GENERAL' },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'],
      default: 'OPEN',
      index: true,
    },
    adminReply: { type: String, default: '' },
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: true, collection: 'supportTickets' }
);

export const SupportTicket = mongoose.model('SupportTicket', supportTicketSchema);
