import { createSlice } from '@reduxjs/toolkit';

const MODES = ['CANDIDATE', 'SELLER', 'ADMIN'];

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    loginOpen: false,
    loginMode: 'CANDIDATE', // CANDIDATE, SELLER or ADMIN
    loginPurpose: 'LOGIN', // LOGIN or REGISTER (Admin is always LOGIN)
    demoOpen: false,
    pendingCart: null, // a flute a guest wanted to buy; added automatically after login
    flash: null, // short message shown at the bottom of the screen
  },
  reducers: {
    openLogin(state, action) {
      const mode = MODES.includes(action.payload) ? action.payload : 'CANDIDATE';
      state.loginOpen = true;
      state.demoOpen = false;
      state.loginMode = mode;
      state.loginPurpose = mode === 'SELLER' ? 'REGISTER' : 'LOGIN';
    },
    setLoginMode(state, action) {
      state.loginMode = MODES.includes(action.payload) ? action.payload : 'CANDIDATE';
      if (state.loginMode === 'ADMIN') state.loginPurpose = 'LOGIN';
    },
    setLoginPurpose(state, action) {
      state.loginPurpose = action.payload === 'REGISTER' ? 'REGISTER' : 'LOGIN';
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
    setPendingCart(state, action) {
      state.pendingCart = action.payload;
    },
    clearPendingCart(state) {
      state.pendingCart = null;
    },
    setFlash: {
      reducer(state, action) {
        state.flash = action.payload;
      },
      prepare(flash) {
        return { payload: { ...flash, id: Date.now() } };
      },
    },
    clearFlash(state) {
      state.flash = null;
    },
  },
});

export const {
  openLogin, setLoginMode, setLoginPurpose, closeLogin, openDemo, closeDemo,
  setPendingCart, clearPendingCart, setFlash, clearFlash,
} = uiSlice.actions;
export default uiSlice.reducer;