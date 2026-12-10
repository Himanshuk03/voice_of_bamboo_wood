import { createSlice } from '@reduxjs/toolkit';
import {
  fetchSellers, fetchApprovals, fetchCandidates, fetchDemos,
  fetchAdminProducts, fetchAdminOrders, setSellerStatus, setDemoStatus, deleteSeller,
  fetchProductApprovals, setProductStatus
} from './adminThunks';
import { logout } from '../auth/authThunks';

const blank = () => ({ rows: [], total: 0, loading: false, error: null });

const initialState = {
  sellers: blank(),
  approvals: blank(),
  candidates: blank(),
  demos: blank(),
  products: blank(),
  orders: blank(),
  productApprovals: blank(),
};

const lists = [
  [fetchSellers, 'sellers'],
  [fetchApprovals, 'approvals'],
  [fetchCandidates, 'candidates'],
  [fetchDemos, 'demos'],
  [fetchAdminProducts, 'products'],
  [fetchAdminOrders, 'orders'],
  [fetchProductApprovals, 'productApprovals'],
];

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  extraReducers: (builder) => {
    lists.forEach(([thunk, key]) => {
      builder
        .addCase(thunk.pending, (state) => {
          state[key].loading = true;
          state[key].error = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state[key].loading = false;
          state[key].rows = action.payload.rows;
          state[key].total = action.payload.total;
        })
        .addCase(thunk.rejected, (state, action) => {
          state[key].loading = false;
          state[key].error = action.payload;
        });
    });

    builder
      // After Approve/Hold, update the rows already on screen
      .addCase(setSellerStatus.fulfilled, (state, action) => {
        ['sellers', 'approvals'].forEach((key) => {
          const row = state[key].rows.find((r) => r.id === action.payload.id);
          if (row) row.approval_status = action.payload.status;
        });
      })
      .addCase(setDemoStatus.fulfilled, (state, action) => {
        const row = state.demos.rows.find((r) => r.id === action.payload.id);
        if (row) row.status = action.payload.status;
      })
      .addCase(deleteSeller.fulfilled, (state, action) => {
        ['sellers', 'approvals'].forEach((key) => {
          const before = state[key].rows.length;
          state[key].rows = state[key].rows.filter((r) => r.id !== action.payload);
          if (state[key].rows.length < before) state[key].total -= 1;
        });
      })
      .addCase(setProductStatus.fulfilled, (state, action) => {
        ['products', 'productApprovals'].forEach((key) => {
          const row = state[key].rows.find((r) => r.id === action.payload.id);
          if (row) row.approval_status = action.payload.status;
        });
      })
      .addCase(logout.fulfilled, () => initialState);
  },
});

export default adminSlice.reducer;