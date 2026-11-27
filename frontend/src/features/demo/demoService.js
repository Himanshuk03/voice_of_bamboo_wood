import api from '../../api/axiosInstance';

export const requestDemoApi = (payload) => api.post('/demo', payload);