import { createAsyncThunk } from '@reduxjs/toolkit';
import {
    createPaymentOrderApi, verifyPaymentApi, myOrdersApi, sellerOrdersApi, shipItemApi, deliverItemApi, paymentFailedApi,
} from './orderService';
import { getError } from '../../utils/getError';

const run = (fn) => async (arg, { rejectWithValue }) => {
    try {
        return await fn(arg);
    } catch (err) {
        return rejectWithValue(getError(err));
    }
};

export const createPaymentOrder = createAsyncThunk(
    'orders/createPaymentOrder',
    run(async (payload) => (await createPaymentOrderApi(payload)).data.data)
);

export const verifyPayment = createAsyncThunk(
    'orders/verifyPayment',
    run(async (payload) => (await verifyPaymentApi(payload)).data.data)
);

export const fetchMyOrders = createAsyncThunk('orders/fetchMy', run(async () => (await myOrdersApi()).data.data.orders));

export const fetchSellerOrders = createAsyncThunk(
    'orders/fetchSeller',
    run(async () => (await sellerOrdersApi()).data.data.orders)
);

export const shipItem = createAsyncThunk(
    'orders/ship',
    run(async ({ id, payload }) => {
        await shipItemApi(id, payload);
        return id;
    })
);

export const deliverItem = createAsyncThunk(
    'orders/deliver',
    run(async (id) => {
        await deliverItemApi(id);
        return id;
    })
);

// Fire and forget: failing to record a note must never disturb the candidate
export const reportPaymentFailed = createAsyncThunk('orders/reportFailed', async (payload) => {
    try {
        await paymentFailedApi(payload);
    } catch {
        /* ignore */
    }
});