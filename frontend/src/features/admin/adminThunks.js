// import { createAsyncThunk } from '@reduxjs/toolkit';
// import { listSellersApi, setSellerStatusApi } from './adminService';
// import { getError } from '../../utils/getError';

// export const fetchSellers = createAsyncThunk('admin/fetchSellers', async (_, { rejectWithValue }) => {
//   try {
//     const res = await listSellersApi();
//     return res.data.data.sellers;
//   } catch (err) {
//     return rejectWithValue(getError(err));
//   }
// });

// export const setSellerStatus = createAsyncThunk(
//   'admin/setSellerStatus',
//   async ({ id, status }, { rejectWithValue }) => {
//     try {
//       await setSellerStatusApi(id, status);
//       return { id, status };
//     } catch (err) {
//       return rejectWithValue(getError(err));
//     }
//   }
// );




import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  listSellersApi, listApprovalsApi, listCandidatesApi, listDemosApi,
  listProductsApi, listOrdersApi, setSellerStatusApi,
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