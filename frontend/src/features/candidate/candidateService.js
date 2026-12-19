import api from '../../api/axiosInstance';

export const getCandidateProfileApi = () => api.get('/candidate/profile');
export const saveCandidateProfileApi = (payload) => api.put('/candidate/profile', payload);
export const sendEmailCodeApi = (email) => api.post('/candidate/email/send-code', { email });
export const verifyEmailCodeApi = (code) => api.post('/candidate/email/verify', { code });