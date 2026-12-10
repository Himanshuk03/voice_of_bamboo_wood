import { createSlice } from '@reduxjs/toolkit';
import {
  fetchCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  updateCartOptions,
} from './cartThunks';
import { logout, verifyOtp } from '../auth/authThunks';

const initialState = { items: [], loading: false };

const setItems = (state, action) => {
  state.items = action.payload;
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchCart.rejected, (state) => {
        state.loading = false;
      })
      .addCase(addToCart.fulfilled, setItems)
      .addCase(updateCartItem.fulfilled, setItems)
      .addCase(updateCartOptions.fulfilled, setItems)
      .addCase(removeCartItem.fulfilled, setItems)
      .addCase(logout.fulfilled, () => initialState)
      .addCase(verifyOtp.fulfilled, () => initialState);
  },
});

export default cartSlice.reducer;