// import { createSlice } from '@reduxjs/toolkit';
// import { fetchSellers, setSellerStatus } from './adminThunks';
// import { logout } from '../auth/authThunks';

// const initialState = { sellers: [], loading: false, error: null };

// const adminSlice = createSlice({
//   name: 'admin',
//   initialState,
//   extraReducers: (builder) => {
//     builder
//       .addCase(fetchSellers.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(fetchSellers.fulfilled, (state, action) => {
//         state.loading = false;
//         state.sellers = action.payload;
//       })
//       .addCase(fetchSellers.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       })
//       .addCase(setSellerStatus.fulfilled, (state, action) => {
//         const seller = state.sellers.find((s) => s.id === action.payload.id);
//         if (seller) seller.approval_status = action.payload.status;
//       })
//       .addCase(logout.fulfilled, () => initialState);
//   },
// });

// export default adminSlice.reducer;




import { createSlice } from '@reduxjs/toolkit';
import {
  fetchSellers, fetchApprovals, fetchCandidates, fetchDemos,
  fetchAdminProducts, fetchAdminOrders, setSellerStatus,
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
};

const lists = [
  [fetchSellers, 'sellers'],
  [fetchApprovals, 'approvals'],
  [fetchCandidates, 'candidates'],
  [fetchDemos, 'demos'],
  [fetchAdminProducts, 'products'],
  [fetchAdminOrders, 'orders'],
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
      .addCase(logout.fulfilled, () => initialState);
  },
});

export default adminSlice.reducer;