import api from '../../api/axiosInstance';

export const createPaymentOrderApi = (payload) => api.post('/payments/create-order', payload);
export const verifyPaymentApi = (payload) => api.post('/payments/verify', payload);
export const myOrdersApi = () => api.get('/orders/my');
export const sellerOrdersApi = () => api.get('/seller/orders');
export const shipItemApi = (id, payload) => api.patch(`/seller/orders/${id}/ship`, payload);
export const deliverItemApi = (id) => api.patch(`/seller/orders/${id}/deliver`);

export const paymentFailedApi = (payload) => api.post('/payments/failed', payload);