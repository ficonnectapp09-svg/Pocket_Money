export const TRANSACTION_TYPES = Object.freeze({
  REWARD_CREDIT: 'Reward Credit',
  WITHDRAWAL_RESERVATION: 'Withdrawal Reservation',
  WITHDRAWAL_DEBIT: 'Withdrawal Debit',
  WITHDRAWAL_REVERSAL: 'Withdrawal Reversal',
  ADMIN_ADJUSTMENT: 'Admin Adjustment',
});

export const ALL_TRANSACTION_TYPES = Object.freeze(Object.values(TRANSACTION_TYPES));
