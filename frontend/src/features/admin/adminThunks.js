import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  listSellersApi, listApprovalsApi, listCandidatesApi, listDemosApi,
  listProductsApi, listOrdersApi, setSellerStatusApi, setDemoStatusApi, deleteSellerApi, revealBankApi,
  listProductApprovalsApi, setProductStatusApi
} from './adminService';
import { getError } from '../../utils/getError';

// Builds a thunk that loads one list and returns { rows, total, ... }
const makeList = (name, api) =>
  createAsyncThunk(`admin/${name}`, async (params, { rejectWithValue }) => {
    try {
      return (await api(params)).data.data;
    } catch (err) {
      return rejectWithValue(getError(err));
    }
  });

export const fetchSellers = makeList('sellers', listSellersApi);
export const fetchApprovals = makeList('approvals', listApprovalsApi);
export const fetchCandidates = makeList('candidates', listCandidatesApi);
export const fetchDemos = makeList('demos', listDemosApi);
export const fetchAdminProducts = makeList('products', listProductsApi);
export const fetchAdminOrders = makeList('orders', listOrdersApi);

// status: 'APPROVED' (shown as PASS) or 'BLOCKED' (shown as HOLD)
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

export const setDemoStatus = createAsyncThunk(
  'admin/setDemoStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      await setDemoStatusApi(id, status);
      return { id, status };
    } catch (err) {
      return rejectWithValue(getError(err));
    }
  }
);

export const deleteSeller = createAsyncThunk('admin/deleteSeller', async (id, { rejectWithValue }) => {
  try {
    await deleteSellerApi(id);
    return id;
  } catch (err) {
    return rejectWithValue(getError(err));
  }
});

// The full number is returned to the component only. It is never stored in Redux.
export const revealBank = createAsyncThunk(
  'admin/revealBank',
  async ({ sellerId, bankId }, { rejectWithValue }) => {
    try {
      return (await revealBankApi(sellerId, bankId)).data.data;
    } catch (err) {
      return rejectWithValue(getError(err));
    }
  }
);

export const fetchProductApprovals = makeList('productApprovals', listProductApprovalsApi);

export const setProductStatus = createAsyncThunk(
  'admin/setProductStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      await setProductStatusApi(id, status);
      return { id, status };
    } catch (err) {
      return rejectWithValue(getError(err));
    }
  }
);