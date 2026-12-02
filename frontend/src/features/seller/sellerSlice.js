import { createSlice } from '@reduxjs/toolkit';
import {
  fetchApplication, applySeller, fetchMyProducts,
  createProduct, updateProduct, updateStock, deleteProduct,saveSellerProfile,
} from './sellerThunks';
import { logout, verifyOtp } from '../auth/authThunks';

const initialState = {
  application: null,
  applicationLoaded: false,
  products: [],
  loading: false,
  error: null,
};

const replaceProduct = (state, action) => {
  const i = state.products.findIndex((p) => p.id === action.payload.id);
  if (i !== -1) state.products[i] = action.payload;
};

const sellerSlice = createSlice({
  name: 'seller',
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(fetchApplication.fulfilled, (state, action) => {
        state.application = action.payload;
        state.applicationLoaded = true;
      })
      .addCase(fetchApplication.rejected, (state) => {
        state.applicationLoaded = true;
      })
      .addCase(applySeller.fulfilled, (state, action) => {
        state.application = action.payload;
      })
      .addCase(saveSellerProfile.fulfilled, (state, action) => {
  state.application = action.payload;
  state.applicationLoaded = true;
})
      .addCase(fetchMyProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload;
      })
      .addCase(fetchMyProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.products.unshift(action.payload);
      })
      .addCase(updateProduct.fulfilled, replaceProduct)
      .addCase(updateStock.fulfilled, replaceProduct)
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter((p) => p.id !== action.payload);
      })
      .addCase(logout.fulfilled, () => initialState)
      .addCase(verifyOtp.fulfilled, () => initialState);
  },
});

export default sellerSlice.reducer;