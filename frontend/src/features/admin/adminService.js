import api from '../../api/axiosInstance';

export const listSellersApi = (params) => api.get('/admin/sellers', { params });
export const listApprovalsApi = () => api.get('/admin/approvals');
export const listCandidatesApi = (params) => api.get('/admin/candidates', { params });
export const listDemosApi = (params) => api.get('/admin/demos', { params });
export const listProductsApi = (params) => api.get('/admin/products', { params });
export const listOrdersApi = (params) => api.get('/admin/orders', { params });
export const setSellerStatusApi = (id, status) => api.patch(`/admin/sellers/${id}/status`, { status });

export const setDemoStatusApi = (id, status) => api.patch(`/admin/demos/${id}/status`, { status });
export const deleteSellerApi = (id) => api.delete(`/admin/sellers/${id}`);

export const revealBankApi = (sellerId, bankId) => api.post(`/admin/sellers/${sellerId}/banks/${bankId}/reveal`);

export const listProductApprovalsApi = () => api.get('/admin/product-approvals');
export const setProductStatusApi = (id, status) => api.patch(`/admin/products/${id}/status`, { status });