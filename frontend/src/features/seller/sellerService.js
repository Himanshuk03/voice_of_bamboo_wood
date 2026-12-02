import api from '../../api/axiosInstance';

export const applySellerApi = (payload) => api.post('/seller/apply', payload);
export const getApplicationApi = () => api.get('/seller/application');
export const listMyProductsApi = () => api.get('/seller/products');
export const createProductApi = (formData) => api.post('/seller/products', formData);
export const updateProductApi = (id, formData) => api.put(`/seller/products/${id}`, formData);
export const updateStockApi = (id, stock) => api.patch(`/seller/products/${id}/stock`, { stock });
export const deleteProductApi = (id) => api.delete(`/seller/products/${id}`);
export const saveProfileApi = (payload) => api.put('/seller/profile', payload);