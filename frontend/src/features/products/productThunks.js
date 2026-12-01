import { createAsyncThunk } from '@reduxjs/toolkit';
import { listProductsApi } from './productService';
import { getError } from '../../utils/getError';

// Pass { silent: true } for background polling so the grid does not flicker
export const fetchProducts = createAsyncThunk(
  'products/fetch',
  async (_arg, { rejectWithValue }) => {
    try {
      const res = await listProductsApi();
      return res.data.data.products;
    } catch (err) {
      return rejectWithValue(getError(err));
    }
  }
);