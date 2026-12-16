import apiClient from './apiClient';

export const managerService = {
  getDashboard: () => apiClient.get('/manager/dashboard').then((r) => r.data.data),
  getProjects: () => apiClient.get('/projects').then((r) => r.data.data),
  getLeadQueue: (params) => apiClient.get('/manager/leads', { params }).then((r) => r.data),
  getLeadDetail: (id) => apiClient.get(`/manager/leads/${id}`).then((r) => r.data.data),
  startVerification: (id, payload) =>
    apiClient.post(`/manager/leads/${id}/start-verification`, payload).then((r) => r.data.data),
  approveLead: (id, payload) =>
    apiClient.post(`/manager/leads/${id}/approve`, payload).then((r) => r.data.data),
  rejectLead: (id, payload) =>
    apiClient.post(`/manager/leads/${id}/reject`, payload).then((r) => r.data.data),
  markDuplicate: (id, payload) =>
    apiClient.post(`/manager/leads/${id}/mark-duplicate`, payload).then((r) => r.data.data),
  requestInfo: (id, payload) =>
    apiClient.post(`/manager/leads/${id}/request-information`, payload).then((r) => r.data.data),
  getActivity: (params) => apiClient.get('/manager/activity', { params }).then((r) => r.data),
  getNotifications: () => apiClient.get('/notifications').then((r) => r.data.data),
  markNotificationRead: (id) => apiClient.patch(`/notifications/${id}/read`).then((r) => r.data.data),
  getBankVerifications: () => apiClient.get('/manager/bank-verifications').then((r) => r.data.data),
  approveBankVerification: (id) =>
    apiClient.post(`/manager/bank-verifications/${id}/approve`, {}).then((r) => r.data.data),
  rejectBankVerification: (id, reason) =>
    apiClient.post(`/manager/bank-verifications/${id}/reject`, { reason }).then((r) => r.data.data),
  changePassword: (payload) => apiClient.post('/auth/change-password', payload).then((r) => r.data.data),
};
