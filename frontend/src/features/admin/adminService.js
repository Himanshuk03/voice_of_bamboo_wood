import api from '../../api/axiosInstance';

export const listSellersApi = () => api.get('/admin/sellers');
export const setSellerStatusApi = (id, status) => api.patch(`/admin/sellers/${id}/status`, { status });