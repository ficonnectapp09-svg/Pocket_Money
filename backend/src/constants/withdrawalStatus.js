export const WITHDRAWAL_STATUS = Object.freeze({
  PENDING: 'Pending',
  UNDER_REVIEW: 'Under Review',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  PROCESSING: 'Processing',
  PAID: 'Paid',
  FAILED: 'Failed',
  CANCELLED: 'Cancelled',
});

export const ALL_WITHDRAWAL_STATUSES = Object.freeze(Object.values(WITHDRAWAL_STATUS));
