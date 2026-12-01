import { createAsyncThunk } from '@reduxjs/toolkit';
import { listSellersApi, setSellerStatusApi } from './adminService';
import { getError } from '../../utils/getError';

export const fetchSellers = createAsyncThunk('admin/fetchSellers', async (_, { rejectWithValue }) => {
  try {
    const res = await listSellersApi();
    return res.data.data.sellers;
  } catch (err) {
    return rejectWithValue(getError(err));
  }
});

export const setSellerStatus = createAsyncThunk(
  'admin/setSellerStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      await setSellerStatusApi(id, status);
      return { id, status };
    } catch (err) {
      return rejectWithValue(getError(err));
    }
  }
);