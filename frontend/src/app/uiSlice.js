// import { createSlice } from '@reduxjs/toolkit';

// const uiSlice = createSlice({
//   name: 'ui',
//   initialState: { loginOpen: false, demoOpen: false },
//   reducers: {
//     openLogin(state) {
//       state.loginOpen = true;
//       state.demoOpen = false;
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

// export const { openLogin, closeLogin, openDemo, closeDemo } = uiSlice.actions;
// export default uiSlice.reducer;




import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: { loginOpen: false, loginMode: 'CANDIDATE', demoOpen: false },
  reducers: {
    openLogin(state, action) {
      state.loginOpen = true;
      state.demoOpen = false;
      state.loginMode = action.payload === 'SELLER' ? 'SELLER' : 'CANDIDATE';
    },
    setLoginMode(state, action) {
      state.loginMode = action.payload === 'SELLER' ? 'SELLER' : 'CANDIDATE';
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

export const { openLogin, setLoginMode, closeLogin, openDemo, closeDemo } = uiSlice.actions;
export default uiSlice.reducer;