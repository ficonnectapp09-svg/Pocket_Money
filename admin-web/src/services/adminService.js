import apiClient from './apiClient';

export const adminService = {
  getDashboard: () => apiClient.get('/admin/dashboard').then((r) => r.data.data),

  // Projects
  getProjects: (params) => apiClient.get('/admin/projects', { params }).then((r) => r.data),
  createProject: (payload) => apiClient.post('/admin/projects', payload).then((r) => r.data.data),
  updateProject: (id, payload) => apiClient.put(`/admin/projects/${id}`, payload).then((r) => r.data.data),
  updateProjectStatus: (id, status) =>
    apiClient.patch(`/admin/projects/${id}/status`, { status }).then((r) => r.data.data),

  // Rewards
  getRewards: () => apiClient.get('/admin/rewards').then((r) => r.data.data),
  getRewardHistory: () => apiClient.get('/admin/rewards/history').then((r) => r.data.data),
  createReward: (payload) => apiClient.post('/admin/rewards', payload).then((r) => r.data.data),
  updateReward: (id, payload) => apiClient.put(`/admin/rewards/${id}`, payload).then((r) => r.data.data),

  // Single Common Manager
  getManager: () => apiClient.get('/admin/manager').then((r) => r.data.data),
  createManager: (payload) => apiClient.post('/admin/manager', payload).then((r) => r.data.data),
  updateManager: (id, payload) => apiClient.put(`/admin/manager/${id}`, payload).then((r) => r.data.data),
  updateManagerStatus: (id, status) =>
    apiClient.patch(`/admin/manager/${id}/status`, { status }).then((r) => r.data.data),
  resetManagerPassword: (id, newPassword) =>
    apiClient.post(`/admin/manager/${id}/reset-password`, { newPassword }).then((r) => r.data.data),

  // Users
  getUsers: (params) => apiClient.get('/admin/users', { params }).then((r) => r.data),
  updateUserStatus: (id, payload) =>
    apiClient.patch(`/admin/users/${id}/status`, payload).then((r) => r.data.data),

  // Leads
  getLeads: (params) => apiClient.get('/admin/leads', { params }).then((r) => r.data),
  getLeadDetail: (id) => apiClient.get(`/admin/leads/${id}`).then((r) => r.data.data),

  // Partners
  getPartners: (params) => apiClient.get('/admin/partners', { params }).then((r) => r.data.data),
  createPartner: (payload) => apiClient.post('/admin/partners', payload).then((r) => r.data.data),
  updatePartner: (id, payload) => apiClient.put(`/admin/partners/${id}`, payload).then((r) => r.data.data),
  updatePartnerStatus: (id, status) =>
    apiClient.patch(`/admin/partners/${id}/status`, { status }).then((r) => r.data.data),

  // Wallets & Ledger
  getWalletOverview: (params) => apiClient.get('/admin/wallet/overview', { params }).then((r) => r.data),
  getLedgerTransactions: (params) => apiClient.get('/admin/wallet/transactions', { params }).then((r) => r.data),
  adjustWallet: (payload) => apiClient.post('/admin/wallet/adjust', payload).then((r) => r.data.data),

  // Withdrawals & Finance
  getWithdrawals: (params) => apiClient.get('/admin/withdrawals', { params }).then((r) => r.data),
  approveWithdrawal: (id) => apiClient.post(`/admin/withdrawals/${id}/approve`).then((r) => r.data.data),
  rejectWithdrawal: (id, reason) =>
    apiClient.post(`/admin/withdrawals/${id}/reject`, { reason }).then((r) => r.data.data),
  markWithdrawalProcessing: (id) =>
    apiClient.post(`/admin/withdrawals/${id}/processing`).then((r) => r.data.data),
  markWithdrawalPaid: (id, payload) =>
    apiClient.post(`/admin/withdrawals/${id}/mark-paid`, payload).then((r) => r.data.data),
  markWithdrawalFailed: (id, reason) =>
    apiClient.post(`/admin/withdrawals/${id}/mark-failed`, { reason }).then((r) => r.data.data),
  getFinancialReport: () => apiClient.get('/admin/reports/financial').then((r) => r.data.data),
  exportLeadsCsv: () => apiClient.get('/admin/reports/leads-csv', { responseType: 'blob' }).then((r) => r.data),

  // Notifications, Support, Audit Logs, Settings
  getNotifications: () => apiClient.get('/notifications').then((r) => r.data.data),
  markNotificationRead: (id) => apiClient.patch(`/notifications/${id}/read`).then((r) => r.data.data),
  getSupportTickets: () => apiClient.get('/admin/support').then((r) => r.data.data),
  updateSupportTicket: (id, payload) => apiClient.patch(`/admin/support/${id}`, payload).then((r) => r.data.data),
  getAuditLogs: (params) => apiClient.get('/admin/audit-logs', { params }).then((r) => r.data),
  getSettings: () => apiClient.get('/admin/settings').then((r) => r.data.data),
  updateSettings: (payload) => apiClient.put('/admin/settings', payload).then((r) => r.data.data),
  changePassword: (payload) => apiClient.post('/auth/change-password', payload).then((r) => r.data.data),

  // Advertisement Banners
  getBanners: (params) => apiClient.get('/admin/banners', { params }).then((r) => r.data.data),
  createBanner: (payload) => apiClient.post('/admin/banners', payload).then((r) => r.data.data),
  updateBanner: (id, payload) => apiClient.put(`/admin/banners/${id}`, payload).then((r) => r.data.data),
  updateBannerStatus: (id, status) =>
    apiClient.patch(`/admin/banners/${id}/status`, { status }).then((r) => r.data.data),
  reorderBanners: (orders) => apiClient.patch('/admin/banners/reorder', { orders }).then((r) => r.data.data),
  deleteBanner: (id) => apiClient.delete(`/admin/banners/${id}`).then((r) => r.data.data),
  uploadBannerImage: (file) => {
    const fd = new FormData();
    fd.append('image', file);
    return apiClient
      .post('/admin/banners/upload', fd, { headers: { 'Content-Type': undefined } })
      .then((r) => r.data.data);
  },
  uploadProjectLogo: (file) => {
    const fd = new FormData();
    fd.append('logo', file);
    return apiClient
      .post('/admin/projects/upload-logo', fd, { headers: { 'Content-Type': undefined } })
      .then((r) => r.data.data);
  },
  getTeams: () => apiClient.get('/admin/teams').then((r) => r.data.data),
  getTeamBranch: (nodeId) => apiClient.get(`/admin/teams/branch/${nodeId}`).then((r) => r.data.data),
  getTeamMember: (memberId) => apiClient.get(`/admin/teams/members/${memberId}`).then((r) => r.data.data),
};
