import { createSlice } from '@reduxjs/toolkit';
import { fetchSellers, setSellerStatus } from './adminThunks';
import { logout } from '../auth/authThunks';

const initialState = { sellers: [], loading: false, error: null };

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(fetchSellers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSellers.fulfilled, (state, action) => {
        state.loading = false;
        state.sellers = action.payload;
      })
      .addCase(fetchSellers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(setSellerStatus.fulfilled, (state, action) => {
        const seller = state.sellers.find((s) => s.id === action.payload.id);
        if (seller) seller.approval_status = action.payload.status;
      })
      .addCase(logout.fulfilled, () => initialState);
  },
});

export default adminSlice.reducer;