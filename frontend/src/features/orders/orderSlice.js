import { createSlice } from '@reduxjs/toolkit';
import { fetchMyOrders, fetchSellerOrders } from './orderThunks';
import { logout, verifyOtp } from '../auth/authThunks';

const blank = () => ({ items: [], loading: false, error: null, loaded: false });
const initialState = { mine: blank(), seller: blank() };

const orderSlice = createSlice({
    name: 'orders',
    initialState,
    extraReducers: (builder) => {
        [[fetchMyOrders, 'mine'], [fetchSellerOrders, 'seller']].forEach(([thunk, key]) => {
            builder
                .addCase(thunk.pending, (state) => {
                    if (!state[key].loaded) state[key].loading = true;
                    state[key].error = null;
                })
                .addCase(thunk.fulfilled, (state, action) => {
                    state[key] = { items: action.payload, loading: false, error: null, loaded: true };
                })
                .addCase(thunk.rejected, (state, action) => {
                    state[key].loading = false;
                    state[key].error = action.payload;
                });
        });
        builder.addCase(logout.fulfilled, () => initialState).addCase(verifyOtp.fulfilled, () => initialState);
    },
});

export default orderSlice.reducer;