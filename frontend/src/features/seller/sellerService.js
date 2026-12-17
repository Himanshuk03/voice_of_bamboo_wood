import api from '../../api/axiosInstance';

export const applySellerApi = (payload) => api.post('/seller/apply', payload);
export const getApplicationApi = () => api.get('/seller/application');
export const listMyProductsApi = () => api.get('/seller/products');
export const createProductApi = (formData) => api.post('/seller/products', formData);
export const updateProductApi = (id, formData) => api.put(`/seller/products/${id}`, formData);
export const updateStockApi = (id, stock) => api.patch(`/seller/products/${id}/stock`, { stock });
export const deleteProductApi = (id) => api.delete(`/seller/products/${id}`);
export const saveProfileApi = (payload) => api.put('/seller/profile', payload);

export const listBanksApi = () => api.get('/seller/banks');
export const addBankApi = (formData) => api.post('/seller/banks', formData);
export const updateBankApi = (id, formData) => api.put(`/seller/banks/${id}`, formData);
export const setPrimaryBankApi = (id) => api.patch(`/seller/banks/${id}/primary`);
export const deleteBankApi = (id) => api.delete(`/seller/banks/${id}`);
export const lookupIfscApi = (code) => api.get(`/seller/ifsc/${code}`);

export const saveAddressProofApi = (formData) => api.put('/seller/address-proof', formData);

export const ifscBanksApi = () => api.get('/seller/ifsc-data/banks');
export const ifscStatesApi = (bank) => api.get('/seller/ifsc-data/states', { params: { bank } });
export const ifscDistrictsApi = (params) => api.get('/seller/ifsc-data/districts', { params });
export const ifscBranchesApi = (params) => api.get('/seller/ifsc-data/branches', { params });