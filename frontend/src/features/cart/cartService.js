import api from '../../api/axiosInstance';

export const getCartApi = () => api.get('/cart');
export const addToCartApi = (payload) => api.post('/cart', payload);
export const updateCartItemApi = (id, quantity) => api.patch(`/cart/${id}`, { quantity });
export const removeCartItemApi = (id) => api.delete(`/cart/${id}`);

export const updateCartOptionsApi = (id, payload) => api.patch(`/cart/${id}/options`, payload);