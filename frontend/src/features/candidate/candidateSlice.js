import { createSlice } from '@reduxjs/toolkit';
import { fetchCandidateProfile, saveCandidateProfile, verifyEmailCode } from './candidateThunks';
import { logout, verifyOtp } from '../auth/authThunks';

const initialState = { profile: null, loaded: false, loading: false, error: null };

const setProfile = (state, action) => {
    state.profile = action.payload;
    state.loaded = true;
    state.loading = false;
    state.error = null;
};

const candidateSlice = createSlice({
    name: 'candidate',
    initialState,
    extraReducers: (builder) => {
        builder
            .addCase(fetchCandidateProfile.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchCandidateProfile.fulfilled, setProfile)
            .addCase(fetchCandidateProfile.rejected, (state, action) => {
                state.loading = false;
                state.loaded = true;
                state.error = action.payload;
            })
            .addCase(saveCandidateProfile.fulfilled, setProfile)
            .addCase(verifyEmailCode.fulfilled, setProfile)
            .addCase(logout.fulfilled, () => initialState)
            .addCase(verifyOtp.fulfilled, () => initialState);
    },
});

export default candidateSlice.reducer;