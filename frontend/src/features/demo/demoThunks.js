import { createAsyncThunk } from '@reduxjs/toolkit';
import { requestDemoApi } from './demoService';
import { getError } from '../../utils/getError';

export const requestDemo = createAsyncThunk('demo/request', async (payload, { rejectWithValue }) => {
  try {
    const res = await requestDemoApi(payload);
    return res.data.message;
  } catch (err) {
    return rejectWithValue(getError(err));
  }
});