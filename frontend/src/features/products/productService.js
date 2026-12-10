import api from '../../api/axiosInstance';

export const listProductsApi = () => api.get('/products');
export const getProductApi = (id) => api.get(`/products/${id}`);
export const getAdminProductApi = (id) => api.get(`/admin/products/${id}`);