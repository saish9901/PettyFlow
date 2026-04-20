import axios from 'axios';

// In production (Render), VITE_API_URL = 'https://payflow-backend-i89k.onrender.com/api'
// In local dev, falls back to '/api' which is proxied by Vite to localhost:5000
const BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Admin Axios instance (uses 'token' key)
const api = axios.create({ baseURL: BASE_URL });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Employee Axios instance (uses 'emp_token' key)
const empApi = axios.create({ baseURL: BASE_URL });
empApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('emp_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// --- Admin APIs ---
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  getInviteCode: () => api.get('/auth/invite-code'),
};

export const companySettingsAPI = {
  get: () => api.get('/company-settings'),
  update: (data) => api.put('/company-settings', data),
};

export const employeeAPI = {
  getAll: () => api.get('/employees'),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
};

export const attendanceAPI = {
  save: (data) => api.post('/attendance', data),
  getByEmployee: (employeeId, month) => api.get(`/attendance/${employeeId}`, { params: { month } }),
  getByMonth: (month) => api.get('/attendance', { params: { month } }),
};

export const overtimeAPI = {
  save: (data) => api.post('/overtime', data),
  getByMonth: (month) => api.get('/overtime', { params: { month } }),
};

export const adjustmentAPI = {
  create: (data) => api.post('/adjustments', data),
  getByMonth: (month, employeeId) => api.get('/adjustments', { params: { month, employeeId } }),
  delete: (id) => api.delete(`/adjustments/${id}`),
};

export const payrollAPI = {
  generate: (month) => api.post('/payroll/generate', { month }),
  getByMonth: (month) => api.get(`/payroll/${month}`),
  downloadPayslip: (month, employeeId) =>
    api.get(`/payroll/${month}/${employeeId}/payslip`, { responseType: 'blob' }),
};

// --- Employee APIs ---
export const employeeAuthAPI = {
  register: (data) => empApi.post('/employee-auth/register', data),
  login: (data) => empApi.post('/employee-auth/login', data),
};

export const employeeDataAPI = {
  getMe: () => empApi.get('/employee/me'),
  getPayslip: (month) => empApi.get(`/employee/payslip/${month}`),
  getAttendance: (month) => empApi.get('/employee/attendance', { params: { month } }),
  markAttendance: (data) => empApi.post('/employee/attendance', data),
  getAdjustments: (month) => empApi.get('/employee/adjustments', { params: { month } }),
  getPayrollMonths: () => empApi.get('/employee/payroll-months'),
};


export default api;

