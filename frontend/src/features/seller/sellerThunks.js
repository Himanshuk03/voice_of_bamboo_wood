import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  applySellerApi, getApplicationApi, listMyProductsApi,
  createProductApi, updateProductApi, updateStockApi, deleteProductApi,saveProfileApi,
} from './sellerService';
import { getError } from '../../utils/getError';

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