import { createSlice } from "@reduxjs/toolkit";
import {
  fetchApplication,
  applySeller,
  fetchMyProducts,
  createProduct,
  updateProduct,
  updateStock,
  deleteProduct,
  saveSellerProfile,
} from "./sellerThunks";
import { logout, verifyOtp } from "../auth/authThunks";

import { fetchBanks, addBank, updateBank, setPrimaryBank, deleteBank, saveAddressProof } from './sellerThunks';

const initialState = {
  application: null,
  applicationLoaded: false,
  products: [],
  banks: [],
  loading: false,
  error: null,
};

const replaceProduct = (state, action) => {
  const i = state.products.findIndex((p) => p.id === action.payload.id);
  if (i !== -1) state.products[i] = action.payload;
};

const setBanks = (state, action) => {
  const banks = action.payload.banks;
  state.banks = banks;
  if (state.application) state.application.bank_count = banks.filter((b) => b.has_cheque).length;
};

const sellerSlice = createSlice({
  name: "seller",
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
      .addCase(saveAddressProof.fulfilled, (state, action) => {
        state.application = action.payload;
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
      .addCase(fetchBanks.fulfilled, setBanks)
      .addCase(addBank.fulfilled, setBanks)
      .addCase(updateBank.fulfilled, setBanks)
      .addCase(setPrimaryBank.fulfilled, setBanks)
      .addCase(deleteBank.fulfilled, setBanks)
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter((p) => p.id !== action.payload);
      })
      .addCase(logout.fulfilled, () => initialState)
      .addCase(verifyOtp.fulfilled, () => initialState);
  },
});

export default sellerSlice.reducer;
