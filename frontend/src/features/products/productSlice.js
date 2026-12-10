import { createSlice } from '@reduxjs/toolkit';
import { fetchProducts, fetchProductDetail } from './productThunks';

const initialState = {
  items: [],
  loading: false,
  error: null,
  detail: { item: null, loading: false, error: null },
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state, action) => {
        if (!action.meta.arg?.silent) state.loading = true;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        if (!action.meta.arg?.silent) state.error = action.payload;
      })
      .addCase(fetchProductDetail.pending, (state) => {
        state.detail = { item: null, loading: true, error: null };
      })
      .addCase(fetchProductDetail.fulfilled, (state, action) => {
        state.detail = { item: action.payload, loading: false, error: null };
      })
      .addCase(fetchProductDetail.rejected, (state, action) => {
        state.detail = { item: null, loading: false, error: action.payload };
      });
  },
});

export default productSlice.reducer;