import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  getCartApi,
  addToCartApi,
  updateCartItemApi,
  removeCartItemApi,
  updateCartOptionsApi,
} from './cartService';
import { getError } from '../../utils/getError';

const run = (fn) => async (arg, { rejectWithValue }) => {
  try {
    return await fn(arg);
  } catch (err) {
    return rejectWithValue(getError(err));
  }
};

export const fetchCart = createAsyncThunk(
  'cart/fetch',
  run(async () => (await getCartApi()).data.data.items)
);

export const addToCart = createAsyncThunk(
  'cart/add',
  run(async (payload) => (await addToCartApi(payload)).data.data.items)
);

export const updateCartItem = createAsyncThunk(
  'cart/update',
  run(async ({ id, quantity }) => (await updateCartItemApi(id, quantity)).data.data.items)
);

export const removeCartItem = createAsyncThunk(
  'cart/remove',
  run(async (id) => (await removeCartItemApi(id)).data.data.items)
);

export const updateCartOptions = createAsyncThunk(
  'cart/updateOptions',
  run(async ({ id, payload }) => (await updateCartOptionsApi(id, payload)).data.data.items)
);