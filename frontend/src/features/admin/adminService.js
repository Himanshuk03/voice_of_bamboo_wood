// import api from '../../api/axiosInstance';

// export const listSellersApi = () => api.get('/admin/sellers');
// export const setSellerStatusApi = (id, status) => api.patch(`/admin/sellers/${id}/status`, { status });




import api from '../../api/axiosInstance';

export const listSellersApi = (params) => api.get('/admin/sellers', { params });
export const listApprovalsApi = () => api.get('/admin/approvals');
export const listCandidatesApi = (params) => api.get('/admin/candidates', { params });
export const listDemosApi = (params) => api.get('/admin/demos', { params });
export const listProductsApi = (params) => api.get('/admin/products', { params });
export const listOrdersApi = (params) => api.get('/admin/orders', { params });
export const setSellerStatusApi = (id, status) => api.patch(`/admin/sellers/${id}/status`, { status });