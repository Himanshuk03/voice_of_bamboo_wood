import { createSlice } from '@reduxjs/toolkit';
import { fetchProducts } from './productThunks';

const initialState = { items: [], loading: false, error: null };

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
      });
  },
});

export default productSlice.reducer;