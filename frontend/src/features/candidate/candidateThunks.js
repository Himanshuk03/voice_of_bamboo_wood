import { createAsyncThunk } from '@reduxjs/toolkit';
import {
    getCandidateProfileApi, saveCandidateProfileApi, sendEmailCodeApi, verifyEmailCodeApi,
} from './candidateService';
import { getError } from '../../utils/getError';

const run = (fn) => async (arg, { rejectWithValue }) => {
    try {
        return await fn(arg);
    } catch (err) {
        return rejectWithValue(getError(err));
    }
};

export const fetchCandidateProfile = createAsyncThunk(
    'candidate/fetch',
    run(async () => (await getCandidateProfileApi()).data.data.profile)
);
export const saveCandidateProfile = createAsyncThunk(
    'candidate/save',
    run(async (p) => (await saveCandidateProfileApi(p)).data.data.profile)
);
export const sendEmailCode = createAsyncThunk('candidate/sendCode', run(async (email) => (await sendEmailCodeApi(email)).data.data));
export const verifyEmailCode = createAsyncThunk(
    'candidate/verifyCode',
    run(async (code) => (await verifyEmailCodeApi(code)).data.data.profile)
);