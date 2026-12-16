import apiClient from './apiClient';

export const adminService = {
  getDashboard: () => apiClient.get('/admin/dashboard').then((r) => r.data.data),

  // Categories
  getCategories: () => apiClient.get('/admin/categories?includeInactive=true').then((r) => r.data.data),
  createCategory: (payload) => apiClient.post('/admin/categories', payload).then((r) => r.data.data),
  updateCategory: (id, payload) => apiClient.put(`/admin/categories/${id}`, payload).then((r) => r.data.data),
  toggleCategoryStatus: (id, isActive) =>
    apiClient.patch(`/admin/categories/${id}/status`, { isActive }).then((r) => r.data.data),

  // Projects
  getProjects: (params) => apiClient.get('/admin/projects', { params }).then((r) => r.data.data),
  getProjectById: (id) => apiClient.get(`/admin/projects/${id}`).then((r) => r.data.data),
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
  getUsers: (params) => apiClient.get('/admin/users', { params }).then((r) => r.data.data),
  updateUserStatus: (id, payload) =>
    apiClient.patch(`/admin/users/${id}/status`, payload).then((r) => r.data.data),

  // Leads
  getLeads: (params) => apiClient.get('/admin/leads', { params }).then((r) => r.data.data),
  getLeadDetail: (id) => apiClient.get(`/admin/leads/${id}`).then((r) => r.data.data),

  // Partners
  getPartners: (params) => apiClient.get('/admin/partners', { params }).then((r) => r.data.data),
  createPartner: (payload) => apiClient.post('/admin/partners', payload).then((r) => r.data.data),
  updatePartner: (id, payload) => apiClient.put(`/admin/partners/${id}`, payload).then((r) => r.data.data),
  updatePartnerStatus: (id, status) =>
    apiClient.patch(`/admin/partners/${id}/status`, { status }).then((r) => r.data.data),

  // Wallets & Ledger
  getWalletOverview: (params) => apiClient.get('/admin/wallet/overview', { params }).then((r) => r.data.data),
  getLedgerTransactions: (params) => apiClient.get('/admin/wallet/transactions', { params }).then((r) => r.data.data),
  adjustWallet: (payload) => apiClient.post('/admin/wallet/adjust', payload).then((r) => r.data.data),

  // Withdrawals & Finance
  getWithdrawals: (params) => apiClient.get('/admin/withdrawals', { params }).then((r) => r.data.data),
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

  // Notifications, Support, Audit Logs, Settings
  getNotifications: () => apiClient.get('/notifications').then((r) => r.data.data),
  markNotificationRead: (id) => apiClient.patch(`/notifications/${id}/read`).then((r) => r.data.data),
  getSupportTickets: () => apiClient.get('/admin/support').then((r) => r.data.data),
  updateSupportTicket: (id, payload) => apiClient.patch(`/admin/support/${id}`, payload).then((r) => r.data.data),
  getAuditLogs: (params) => apiClient.get('/admin/audit-logs', { params }).then((r) => r.data.data),
  getSettings: () => apiClient.get('/admin/settings').then((r) => r.data.data),
  updateSettings: (payload) => apiClient.put('/admin/settings', payload).then((r) => r.data.data),
};
