import { createAsyncThunk } from '@reduxjs/toolkit';
import { sendOtpApi, verifyOtpApi, meApi, logoutApi } from './authService';
import { getError } from '../../utils/getError';

export const sendOtp = createAsyncThunk('auth/sendOtp', async (payload, { rejectWithValue }) => {
  try {
    const res = await sendOtpApi(payload);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(getError(err));
  }
});

export const verifyOtp = createAsyncThunk('auth/verifyOtp', async (payload, { rejectWithValue }) => {
  try {
    const res = await verifyOtpApi(payload);
    return res.data.data.user;
  } catch (err) {
    return rejectWithValue(getError(err));
  }
});

export const fetchMe = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
  try {
    const res = await meApi();
    return res.data.data.user;
  } catch (err) {
    return rejectWithValue(getError(err));
  }
});

export const logout = createAsyncThunk('auth/logout', async () => {
  await logoutApi();
});