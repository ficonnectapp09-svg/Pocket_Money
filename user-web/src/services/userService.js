import apiClient from './apiClient';

export const userService = {
  getDashboard: () => apiClient.get('/users/dashboard').then((r) => r.data.data),
  getProfile: () => apiClient.get('/users/profile').then((r) => r.data.data),
  getBankStatus: () => apiClient.get('/users/bank-details/status').then((r) => r.data.data),
  updateBankDetails: (payload) => apiClient.put('/users/bank-details', payload).then((r) => r.data.data),

  getProjects: (params) => apiClient.get('/projects', { params }).then((r) => r.data),
  getProjectById: (id) => apiClient.get(`/projects/${id}`).then((r) => r.data.data),
  getBanners: (audience = 'GUEST') =>
    apiClient.get('/banners', { params: { audience } }).then((r) => r.data.data),

  submitLead: (payload) => apiClient.post('/leads', payload).then((r) => r.data.data),
  getMyLeads: (params) => apiClient.get('/leads/my-leads', { params }).then((r) => r.data),
  getLeadById: (id) => apiClient.get(`/leads/${id}`).then((r) => r.data.data),
  provideLeadInfo: (id, payload) =>
    apiClient.post(`/leads/${id}/provide-info`, payload).then((r) => r.data.data),

  getWallet: () => apiClient.get('/wallet').then((r) => r.data.data),
  getWalletTransactions: (params) => apiClient.get('/wallet/transactions', { params }).then((r) => r.data),
  getWithdrawals: (params) => apiClient.get('/wallet/withdrawals', { params }).then((r) => r.data),
  requestWithdrawal: (payload) => apiClient.post('/wallet/withdrawals', payload).then((r) => r.data.data),

  getNotifications: () => apiClient.get('/notifications').then((r) => r.data.data),
  markNotificationRead: (id) => apiClient.patch(`/notifications/${id}/read`).then((r) => r.data.data),
  getMyTickets: () => apiClient.get('/support/my-tickets').then((r) => r.data.data),
  createTicket: (payload) => apiClient.post('/support', payload).then((r) => r.data.data),
  changePassword: (payload) => apiClient.post('/auth/change-password', payload).then((r) => r.data.data),

  // My Teams & Reward Sharing
  getMyTeam: (params) => apiClient.get('/teams/my-team', { params }).then((r) => r.data.data),
  getTeamHierarchy: (params) => apiClient.get('/teams/hierarchy', { params }).then((r) => r.data.data),
  getTeamBranch: (nodeId) => apiClient.get(`/teams/branch/${nodeId}`).then((r) => r.data.data),
  getTeamMember: (memberId) => apiClient.get(`/teams/members/${memberId}`).then((r) => r.data.data),
  saveTeamRewardConfig: (payload) => apiClient.post('/teams/reward-config', payload).then((r) => r.data.data),
  distributeTeamReward: (payload) => apiClient.post('/teams/distribute', payload).then((r) => r.data.data),
};
