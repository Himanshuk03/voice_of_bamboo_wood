// import { createSlice } from '@reduxjs/toolkit';

// const uiSlice = createSlice({
//   name: 'ui',
//   initialState: { loginOpen: false, loginMode: 'CANDIDATE', demoOpen: false },
//   reducers: {
//     openLogin(state, action) {
//       state.loginOpen = true;
//       state.demoOpen = false;
//       state.loginMode = action.payload === 'SELLER' ? 'SELLER' : 'CANDIDATE';
//     },
//     setLoginMode(state, action) {
//       state.loginMode = action.payload === 'SELLER' ? 'SELLER' : 'CANDIDATE';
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

// export const { openLogin, setLoginMode, closeLogin, openDemo, closeDemo } = uiSlice.actions;
// export default uiSlice.reducer;




import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    loginOpen: false,
    loginMode: 'CANDIDATE', // which tab: CANDIDATE or SELLER
    loginPurpose: 'LOGIN', // LOGIN or REGISTER
    demoOpen: false,
  },
  reducers: {
    // openLogin() = candidate login, openLogin('SELLER') = seller registration
    openLogin(state, action) {
      const seller = action.payload === 'SELLER';
      state.loginOpen = true;
      state.demoOpen = false;
      state.loginMode = seller ? 'SELLER' : 'CANDIDATE';
      state.loginPurpose = seller ? 'REGISTER' : 'LOGIN';
    },
    setLoginMode(state, action) {
      state.loginMode = action.payload === 'SELLER' ? 'SELLER' : 'CANDIDATE';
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