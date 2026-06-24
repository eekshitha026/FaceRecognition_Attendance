import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('admin');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (username, password) => api.post('/auth/login', { username, password }),
};

export const studentsAPI = {
  getAll: () => api.get('/students'),
  getById: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: (id) => api.delete(`/students/${id}`),
  uploadPhoto: (id, image) => api.post(`/students/${id}/upload-photo`, { image }),
};

export const faceAPI = {
  register: (studentId, image) => api.post('/face/register', { student_id: studentId, image }),
  train: () => api.post('/face/train'),
  getEncodings: (studentId) => api.get(`/face/encodings/${studentId}`),
};

export const attendanceAPI = {
  recognize: (image) => api.post('/attendance/recognize', { image }),
  getToday: () => api.get('/attendance/today'),
  getReports: (params) => api.get('/attendance/reports', { params }),
  getMonthlySummary: (params) => api.get('/attendance/monthly-summary', { params }),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
};

export const unknownAPI = {
  getAll: () => api.get('/unknown'),
  delete: (id) => api.delete(`/unknown/${id}`),
  getImageUrl: (id) => `/unknown/image/${id}`,
};

export default api;
