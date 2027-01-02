export const TRANSACTION_TYPES = Object.freeze({
  REWARD_CREDIT: 'Reward Credit',
  PERSONAL_LEAD_REWARD: 'Personal Lead Reward',
  TEAM_LEAD_REWARD: 'Team Lead Reward',
  TEAM_REWARD_SHARED: 'Team Reward Shared',
  TEAM_REWARD_RECEIVED: 'Team Reward Received',
  WITHDRAWAL_RESERVATION: 'Withdrawal Reservation',
  WITHDRAWAL_DEBIT: 'Withdrawal Debit',
  WITHDRAWAL_REVERSAL: 'Withdrawal Reversal',
  ADMIN_ADJUSTMENT: 'Admin Adjustment',
});

export const ALL_TRANSACTION_TYPES = Object.freeze(Object.values(TRANSACTION_TYPES));
