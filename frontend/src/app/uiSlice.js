import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: { loginOpen: false, demoOpen: false },
  reducers: {
    openLogin(state) {
      state.loginOpen = true;
      state.demoOpen = false;
    },
    closeLogin(state) {
      state.loginOpen = false;
    },
    openDemo(state) {
      if (!state.loginOpen) state.demoOpen = true;
    },
    closeDemo(state) {
      state.demoOpen = false;
    },
  },
});

export const { openLogin, closeLogin, openDemo, closeDemo } = uiSlice.actions;
export default uiSlice.reducer;