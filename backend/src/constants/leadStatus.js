export const LEAD_STATUS = Object.freeze({
  SUBMITTED: 'Submitted',
  PENDING: 'Pending',
  PENDING_ASSIGNMENT: 'Pending Assignment',
  UNDER_VERIFICATION: 'Under Verification',
  ADDITIONAL_INFO_REQUIRED: 'Additional Information Required',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  DUPLICATE: 'Duplicate',
  CANCELLED: 'Cancelled',
});

export const ALL_LEAD_STATUSES = Object.freeze(Object.values(LEAD_STATUS));
