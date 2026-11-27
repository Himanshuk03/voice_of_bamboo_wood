// import api from '../../api/axiosInstance';

// export const sendOtpApi = (data) => {
//     const payload= typeof data === "string" ? {mobile: data} : data;
//     return api.post('/auth/send-otp', { payload });
// }
// export const verifyOtpApi = (payload) => api.post('/auth/verify-otp', payload);
// export const meApi = () => api.get('/auth/me');
// export const logoutApi = () => api.post('/auth/logout');



import api from '../../api/axiosInstance';

export const sendOtpApi = (data) => {
  const payload = typeof data === 'string' ? { mobile: data } : data;
  return api.post('/auth/send-otp', payload);
};

export const verifyOtpApi = (payload) => api.post('/auth/verify-otp', payload);
export const meApi = () => api.get('/auth/me');
export const logoutApi = () => api.post('/auth/logout');