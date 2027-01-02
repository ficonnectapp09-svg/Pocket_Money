import apiClient from '../../../../services/apiClient';

export const managerMobileService = {
  getDashboard: () => apiClient.get('/manager/dashboard').then((r) => r.data.data),
  getProjects: (params) => apiClient.get('/projects', { params }).then((r) => r.data.data),
  getLeadQueue: (params) => apiClient.get('/manager/leads', { params }).then((r) => r.data.data),
  getLeadDetail: (id) => apiClient.get(`/manager/leads/${id}`).then((r) => r.data.data),
  startVerification: (id) =>
    apiClient.post(`/manager/leads/${id}/start-verification`, {}).then((r) => r.data.data),
  approveLead: (id, payload) =>
    apiClient.post(`/manager/leads/${id}/approve`, payload).then((r) => r.data.data),
  rejectLead: (id, payload) =>
    apiClient.post(`/manager/leads/${id}/reject`, payload).then((r) => r.data.data),
  markDuplicate: (id, payload) =>
    apiClient.post(`/manager/leads/${id}/mark-duplicate`, payload).then((r) => r.data.data),
  requestInfo: (id, payload) =>
    apiClient.post(`/manager/leads/${id}/request-information`, payload).then((r) => r.data.data),
  getActivity: () => apiClient.get('/manager/activity').then((r) => r.data.data),
  getBankVerifications: () => apiClient.get('/manager/bank-verifications').then((r) => r.data.data),
  approveBankVerification: (id) =>
    apiClient.post(`/manager/bank-verifications/${id}/approve`, {}).then((r) => r.data.data),
  rejectBankVerification: (id, reason) =>
    apiClient.post(`/manager/bank-verifications/${id}/reject`, { reason }).then((r) => r.data.data),
  changePassword: (payload) => apiClient.post('/auth/change-password', payload).then((r) => r.data.data),
};

export const userMobileService = {
  getDashboard: () => apiClient.get('/users/dashboard').then((r) => r.data.data),
  getProjects: (params) => apiClient.get('/projects', { params }).then((r) => r.data.data),
  getProjectById: (id) => apiClient.get(`/projects/${id}`).then((r) => r.data.data),
  getBanners: (audience = 'GUEST') =>
    apiClient.get('/banners', { params: { audience } }).then((r) => r.data.data),
  submitLead: (payload) => apiClient.post('/leads', payload).then((r) => r.data.data),
  getMyLeads: () => apiClient.get('/leads/my-leads').then((r) => r.data.data),
  getLeadById: (id) => apiClient.get(`/leads/${id}`).then((r) => r.data.data),
  provideLeadInfo: (id, payload) => apiClient.post(`/leads/${id}/provide-info`, payload).then((r) => r.data.data),
  getWallet: () => apiClient.get('/wallet').then((r) => r.data.data),
  getWalletTransactions: () => apiClient.get('/wallet/transactions').then((r) => r.data.data),
  getWithdrawals: () => apiClient.get('/wallet/withdrawals').then((r) => r.data.data),
  requestWithdrawal: (payload) => apiClient.post('/wallet/withdrawals', payload).then((r) => r.data.data),
  getProfile: () => apiClient.get('/users/profile').then((r) => r.data.data),
  getBankStatus: () => apiClient.get('/users/bank-details/status').then((r) => r.data.data),
  updateProfile: (payload) => apiClient.patch('/users/profile', payload).then((r) => r.data.data),
  updateBankDetails: (payload) => apiClient.put('/users/bank-details', payload).then((r) => r.data.data),
  getNotifications: () => apiClient.get('/notifications').then((r) => r.data.data),
  markNotificationRead: (id) => apiClient.patch(`/notifications/${id}/read`).then((r) => r.data.data),
  getActiveTerms: () => apiClient.get('/terms/active').then((r) => r.data.data),
  getMyTickets: () => apiClient.get('/support/my-tickets').then((r) => r.data.data),
  createTicket: (payload) => apiClient.post('/support', payload).then((r) => r.data.data),
  changePassword: (payload) => apiClient.post('/auth/change-password', payload).then((r) => r.data.data),
  getMyTeam: (params) => apiClient.get('/teams/my-team', { params }).then((r) => r.data.data),
  getTeamHierarchy: (params) => apiClient.get('/teams/hierarchy', { params }).then((r) => r.data.data),
  getTeamBranch: (nodeId) => apiClient.get(`/teams/branch/${nodeId}`).then((r) => r.data.data),
  getTeamMember: (memberId) => apiClient.get(`/teams/members/${memberId}`).then((r) => r.data.data),
  saveTeamRewardConfig: (payload) => apiClient.post('/teams/reward-config', payload).then((r) => r.data.data),
  distributeTeamReward: (payload) => apiClient.post('/teams/distribute', payload).then((r) => r.data.data),
};
