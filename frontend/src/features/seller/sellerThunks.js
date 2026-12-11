import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  applySellerApi, getApplicationApi, listMyProductsApi,
  createProductApi, updateProductApi, updateStockApi, deleteProductApi,saveProfileApi,
} from './sellerService';
import { getError } from '../../utils/getError';

import {
  listBanksApi, addBankApi, updateBankApi, setPrimaryBankApi, deleteBankApi, lookupIfscApi, saveAddressProofApi
} from './sellerService';

const run = (fn) => async (arg, { rejectWithValue }) => {
  try {
    return await fn(arg);
  } catch (err) {
    return rejectWithValue(getError(err));
  }
};

export const fetchApplication = createAsyncThunk(
  'seller/fetchApplication',
  run(async () => (await getApplicationApi()).data.data.application)
);

export const applySeller = createAsyncThunk(
  'seller/apply',
  run(async (payload) => (await applySellerApi(payload)).data.data.application)
);

export const fetchMyProducts = createAsyncThunk(
  'seller/fetchProducts',
  run(async () => (await listMyProductsApi()).data.data.products)
);

export const createProduct = createAsyncThunk(
  'seller/createProduct',
  run(async (formData) => (await createProductApi(formData)).data.data.product)
);

export const updateProduct = createAsyncThunk(
  'seller/updateProduct',
  run(async ({ id, formData }) => (await updateProductApi(id, formData)).data.data.product)
);

export const updateStock = createAsyncThunk(
  'seller/updateStock',
  run(async ({ id, stock }) => (await updateStockApi(id, stock)).data.data.product)
);

export const deleteProduct = createAsyncThunk(
  'seller/deleteProduct',
  run(async (id) => {
    await deleteProductApi(id);
    return id;
  })
);

export const saveSellerProfile = createAsyncThunk(
  'seller/saveProfile',
  run(async (payload) => (await saveProfileApi(payload)).data.data.application)
);

// These return { banks } (and { id } after adding)
export const fetchBanks = createAsyncThunk('seller/fetchBanks', run(async () => (await listBanksApi()).data.data));
export const addBank = createAsyncThunk('seller/addBank', run(async (fd) => (await addBankApi(fd)).data.data));
export const updateBank = createAsyncThunk(
  'seller/updateBank',
  run(async ({ id, formData }) => (await updateBankApi(id, formData)).data.data)
);
export const setPrimaryBank = createAsyncThunk('seller/setPrimaryBank', run(async (id) => (await setPrimaryBankApi(id)).data.data));
export const deleteBank = createAsyncThunk('seller/deleteBank', run(async (id) => (await deleteBankApi(id)).data.data));
export const lookupIfsc = createAsyncThunk('seller/lookupIfsc', run(async (code) => (await lookupIfscApi(code)).data.data.bank));

export const saveAddressProof = createAsyncThunk(
  'seller/saveAddressProof',
  run(async (formData) => (await saveAddressProofApi(formData)).data.data.application)
);