// import { createSlice } from '@reduxjs/toolkit';

// const uiSlice = createSlice({
//   name: 'ui',
//   initialState: {
//     loginOpen: false,
//     loginMode: 'CANDIDATE', // which tab: CANDIDATE or SELLER
//     loginPurpose: 'LOGIN', // LOGIN or REGISTER
//     demoOpen: false,
//   },
//   reducers: {
//     // openLogin() = candidate login, openLogin('SELLER') = seller registration
//     openLogin(state, action) {
//       const seller = action.payload === 'SELLER';
//       state.loginOpen = true;
//       state.demoOpen = false;
//       state.loginMode = seller ? 'SELLER' : 'CANDIDATE';
//       state.loginPurpose = seller ? 'REGISTER' : 'LOGIN';
//     },
//     setLoginMode(state, action) {
//       state.loginMode = action.payload === 'SELLER' ? 'SELLER' : 'CANDIDATE';
//     },
//     setLoginPurpose(state, action) {
//       state.loginPurpose = action.payload === 'REGISTER' ? 'REGISTER' : 'LOGIN';
//     },
//     closeLogin(state) {
//       state.loginOpen = false;
//     },
//     openDemo(state) {
//       if (!state.loginOpen) state.demoOpen = true;
//     },
//     closeDemo(state) {
//       state.demoOpen = false;
//     },
//   },
// });

// export const { openLogin, setLoginMode, setLoginPurpose, closeLogin, openDemo, closeDemo } = uiSlice.actions;
// export default uiSlice.reducer;




import { createSlice } from '@reduxjs/toolkit';

const MODES = ['CANDIDATE', 'SELLER', 'ADMIN'];

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    loginOpen: false,
    loginMode: 'CANDIDATE', // CANDIDATE, SELLER or ADMIN
    loginPurpose: 'LOGIN', // LOGIN or REGISTER (Admin is always LOGIN)
    demoOpen: false,
  },
  reducers: {
    // openLogin() = candidate login, openLogin('SELLER') = seller registration, openLogin('ADMIN') = admin login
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
  },
});

export const { openLogin, setLoginMode, setLoginPurpose, closeLogin, openDemo, closeDemo } = uiSlice.actions;
export default uiSlice.reducer;