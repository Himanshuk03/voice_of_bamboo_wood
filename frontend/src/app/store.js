// import { configureStore } from '@reduxjs/toolkit';
// import authReducer from '../features/auth/authSlice';
// import uiReducer from './uiSlice';

// export const store = configureStore({
//   reducer: {
//     auth: authReducer,
//     ui: uiReducer,
//   },
// });



import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import uiReducer from './uiSlice';
import sellerReducer from '../features/seller/sellerSlice';
import adminReducer from '../features/admin/adminSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    seller: sellerReducer,
    admin: adminReducer,
  },
});