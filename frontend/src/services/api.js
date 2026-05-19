import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  getTeam: (params) => api.get('/auth/team', { params }),
};

// Goal APIs
export const goalAPI = {
  createGoalSheet: (data) => api.post('/goals/sheets', data),
  getGoalSheet: (sheetId) => api.get(`/goals/sheets/${sheetId}`),
  getUserGoalSheets: (userId, params) => api.get(`/goals/user/${userId}`, { params }),
  getTeamGoalSheets: (params) => api.get('/goals/team/sheets', { params }),
  addGoal: (sheetId, data) => api.post(`/goals/sheets/${sheetId}/goals`, data),
  getGoal: (goalId) => api.get(`/goals/${goalId}`),
  updateGoal: (goalId, data) => api.put(`/goals/${goalId}`, data),
  deleteGoal: (goalId) => api.delete(`/goals/${goalId}`),
  submitGoalSheet: (sheetId) => api.post(`/goals/sheets/${sheetId}/submit`),
  getActiveCycle: () => api.get('/goals/cycles/active'),
};

// Approval APIs
export const approvalAPI = {
  approveGoal: (goalId, data) => api.post(`/approvals/${goalId}/approve`, data),
  rejectGoal: (goalId, data) => api.post(`/approvals/${goalId}/reject`, data),
  requestRework: (sheetId, data) => api.post(`/approvals/sheets/${sheetId}/rework`, data),
  bulkApprove: (sheetId, data) => api.post(`/approvals/sheets/${sheetId}/bulk-approve`, data),
  getApproval: (goalId) => api.get(`/approvals/${goalId}`),
  getPendingApprovals: (params) => api.get('/approvals/pending', { params }),
  getApprovalHistory: (sheetId, params) => api.get(`/approvals/history/${sheetId}`, { params }),
};

// Quarterly Update APIs
export const quarterlyAPI = {
  recordAchievement: (goalId, data) => api.post(`/quarterly/${goalId}/record`, data),
  getUpdate: (goalId, cycleId) => api.get(`/quarterly/${goalId}/${cycleId}`),
  addComment: (updateId, data) => api.post(`/quarterly/${updateId}/comments`, data),
  getEmployeeUpdates: (userId, params) => api.get(`/quarterly/employee/${userId}`, { params }),
  getTeamUpdates: (params) => api.get('/quarterly/team/updates', { params }),
  getQuarterlyReport: (params) => api.get('/quarterly/report/quarterly', { params }),
  getEmployeeDashboard: (userId) => api.get(`/quarterly/dashboard/employee/${userId}`),
  getManagerDashboard: () => api.get('/quarterly/dashboard/manager'),
};

// Admin APIs
export const adminAPI = {
  createCycle: (data) => api.post('/admin/cycles', data),
  getCycles: (params) => api.get('/admin/cycles', { params }),
  activateCycle: (cycleId) => api.post(`/admin/cycles/${cycleId}/activate`),
  unlockGoalSheet: (sheetId) => api.post(`/admin/goal-sheets/${sheetId}/unlock`),
  getAuditLogs: (params) => api.get('/admin/audit-logs', { params }),
  getCompletionReport: (params) => api.get('/admin/reports/completion', { params }),
  exportCSV: (params) => api.get('/admin/reports/export-csv', { params }),
  getUserStats: () => api.get('/admin/statistics/users'),
  getDashboardOverview: () => api.get('/admin/dashboard/overview'),
  createUser: (data) => api.post('/admin/users', data),
  getAllUsers: (params) => api.get('/admin/users', { params }),
};

export default api;
