import { createAsyncThunk } from '@reduxjs/toolkit';
import { listProductsApi, getProductApi, getAdminProductApi } from './productService';
import { getError } from '../../utils/getError';

// fetchProducts({ silent: true }) is used for background refresh (no loading flicker)
export const fetchProducts = createAsyncThunk('products/fetch', async (_arg, { rejectWithValue }) => {
  try {
    const res = await listProductsApi();
    return res.data.data.products;
  } catch (err) {
    return rejectWithValue(getError(err));
  }
});

// Admin opens the same page through the admin route so it can also see PENDING/HOLD products
export const fetchProductDetail = createAsyncThunk(
  'products/detail',
  async ({ id, admin }, { rejectWithValue }) => {
    try {
      const res = await (admin ? getAdminProductApi(id) : getProductApi(id));
      return res.data.data.product;
    } catch (err) {
      return rejectWithValue(getError(err));
    }
  }
);