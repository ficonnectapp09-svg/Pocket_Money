import mongoose from 'mongoose';

export const BANNER_STATUSES = ['Active', 'Inactive', 'Archived'];
export const BANNER_AUDIENCES = ['ALL', 'GUEST', 'AUTHENTICATED'];
export const BANNER_ACTION_TYPES = ['NONE', 'PROJECT', 'INTERNAL_ROUTE', 'EXTERNAL_URL'];

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, trim: true, default: '', maxlength: 400 },
    desktopImageUrl: { type: String, required: true, trim: true },
    mobileImageUrl: { type: String, trim: true, default: '' },
    actionLabel: { type: String, trim: true, default: '', maxlength: 40 },
    actionType: {
      type: String,
      enum: BANNER_ACTION_TYPES,
      default: 'NONE',
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
    },
    targetUrl: { type: String, trim: true, default: '' },
    priority: { type: Number, default: 0, min: 0, index: true },
    targetAudience: {
      type: String,
      enum: BANNER_AUDIENCES,
      default: 'ALL',
      index: true,
    },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
    status: {
      type: String,
      enum: BANNER_STATUSES,
      default: 'Active',
      index: true,
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: true, collection: 'banners' }
);

bannerSchema.index({ status: 1, priority: 1, createdAt: -1 });

export const Banner = mongoose.model('Banner', bannerSchema);
