import axios from 'axios';

const API_URL = 'http://localhost:4000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let retryCount = 0;
const MAX_RETRIES = 3;

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  // If sending FormData, remove Content-Type to let axios set it automatically with boundary
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  
  return config;
});

api.interceptors.response.use(
  (response) => {
    retryCount = 0;
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
      return Promise.reject(error);
    }

    if (
      error.code === 'ECONNABORTED' ||
      error.code === 'ERR_NETWORK' ||
      error.response?.status >= 500
    ) {
      if (retryCount < MAX_RETRIES && !originalRequest._retry) {
        retryCount++;
        originalRequest._retry = true;
        
        await new Promise(resolve => setTimeout(resolve, 1000 * retryCount));
        
        return api(originalRequest);
      }
    }

    retryCount = 0;
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  logout: () => api.post('/auth/logout'),
};

export const partnerAPI = {
  getAll: (params) => api.get('/partners', { params }),
  getById: (id) => api.get(`/partners/${id}`),
  create: (data) => api.post('/partners', data),
  update: (id, data) => api.put(`/partners/${id}`, data),
  delete: (id) => api.delete(`/partners/${id}`),
  generateInvite: (id) => api.post(`/partners/${id}/invite`),
  addTags: (id, tagIds) => api.post(`/partners/${id}/tags`, { tagIds }),
  removeTags: (id, tagIds) => api.delete(`/partners/${id}/tags`, { data: { tagIds } }),
};

export const donationAPI = {
  getAll: (params) => api.get('/donations', { params }),
  getById: (id) => api.get(`/donations/${id}`),
  create: (data) => api.post('/donations', data),
  update: (id, data) => api.put(`/donations/${id}`, data),
  delete: (id) => api.delete(`/donations/${id}`),
  verify: (id) => api.post(`/donations/${id}/verify`),
  reject: (id, data) => api.post(`/donations/${id}/reject`, data),
  verifyReceipt: (id, data) => api.post(`/donations/${id}/verify`, data),
};

export const pledgeAPI = {
  getAll: (params) => api.get('/pledges', { params }),
  getById: (id) => api.get(`/pledges/${id}`),
  create: (data) => api.post('/pledges', data),
  update: (id, data) => api.put(`/pledges/${id}`, data),
  delete: (id) => api.delete(`/pledges/${id}`),
  recordPayment: (id, data) => api.post(`/pledges/${id}/payments`, data),
};

export const campaignAPI = {
  getAll: (params) => api.get('/campaigns', { params }),
  getById: (id) => api.get(`/campaigns/${id}`),
  create: (data) => api.post('/campaigns', data),
  update: (id, data) => api.put(`/campaigns/${id}`, data),
  delete: (id) => api.delete(`/campaigns/${id}`),
  getStats: (id) => api.get(`/campaigns/${id}/stats`),
};

export const eventAPI = {
  getAll: (params) => api.get('/events', { params }),
  getById: (id) => api.get(`/events/${id}`),
  create: (data) => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  delete: (id) => api.delete(`/events/${id}`),
  getRegistrations: (id) => api.get(`/events/${id}/registrations`),
};

export const tagAPI = {
  getAll: (params) => api.get('/tags', { params }),
  create: (data) => api.post('/tags', data),
  update: (id, data) => api.put(`/tags/${id}`, data),
  delete: (id) => api.delete(`/tags/${id}`),
  getSegmentReport: (tagIds) => api.post('/tags/segment-report', { tagIds }),
};

export const userAPI = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
};

export const communicationAPI = {
  getAll: (params) => api.get('/communications', { params }),
  getById: (id) => api.get(`/communications/${id}`),
  create: (data) => api.post('/communications', data),
  getPartnerHistory: (partnerId) => api.get(`/communications/partner/${partnerId}`),
};

export const dashboardAPI = {
  getMySupport: () => api.get('/dashboard/my-support'),
  getOverview: () => api.get('/dashboard/overview'),
  getDonationTrends: (params) => api.get('/dashboard/donation-trends', { params }),
  getTopDonors: (params) => api.get('/dashboard/top-donors', { params }),
  getRecentDonations: (params) => api.get('/dashboard/recent-donations', { params }),
  getCampaignPerformance: () => api.get('/dashboard/campaign-performance'),
  getPartnerEngagement: () => api.get('/dashboard/partner-engagement'),
  getAlerts: () => api.get('/dashboard/alerts'),
};

export default api;
