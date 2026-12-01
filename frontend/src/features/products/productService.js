import api from '../../api/axiosInstance';

export const listProductsApi = () => api.get('/products');