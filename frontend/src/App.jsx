// import { useEffect } from 'react';
// import { Routes, Route, useLocation } from 'react-router-dom';
// import { useDispatch, useSelector } from 'react-redux';
// import Navbar from './components/Navbar';
// import LoginPopup from './components/LoginPopup';
// import DemoPopup from './components/DemoPopup';
// import RoleRoute from './routes/RoleRoute';
// import RegisterSeller from './pages/RegisterSeller';
// import BuyFlutes from './pages/BuyFlutes';
// import MyCart from './pages/MyCart';
// import SellerProducts from './pages/seller/SellerProducts';
// import AdminSellers from './pages/admin/AdminSellers';
// import { fetchMe } from './features/auth/authThunks';
// import { fetchCart } from './features/cart/cartThunks';
// import { openDemo } from './app/uiSlice';
// import SellerProfile from './pages/seller/SellerProfile';

// const Placeholder = ({ title }) => (
//   <div>
//     <h2>{title}</h2>
//     <p>This page will be built in a later module.</p>
//   </div>
// );

// // [path, title, roles allowed (null = everyone)]
// const placeholders = [
//   ['/', 'About Us (Home)', null],
//   ['/courses', 'Courses', null],
//   ['/history', 'History Of Flute', null],
//   ['/help', 'Get Help', null],
//   ['/my-profile', 'My Profile', ['CANDIDATE']],
//   ['/my-orders', 'My Orders', ['CANDIDATE']],
//   ['/seller/orders', 'Order Requests', ['SELLER']],
//   ['/seller/earnings', 'My Earnings', ['SELLER']],
//   // ['/seller/profile', 'Seller Profile', ['SELLER']],
//   ['/admin/candidates', 'Registered Candidates', ['ADMIN']],
//   ['/admin/demos', 'Candidate Demo Requests', ['ADMIN']],
//   ['/admin/orders', 'Candidate Orders', ['ADMIN']],
//   ['/admin/profile', 'Admin Profile', ['ADMIN']],
// ];

// export default function App() {
//   const dispatch = useDispatch();
//   const { pathname } = useLocation();
//   const { user, initialized } = useSelector((s) => s.auth);
//   const userId = user?.id;
//   const role = user?.role;

//   useEffect(() => {
//     dispatch(fetchMe());
//   }, [dispatch]);

//   useEffect(() => {
//     if (role === 'CANDIDATE') dispatch(fetchCart());
//   }, [userId, role, dispatch]);

//   useEffect(() => {
//     if (!initialized || user || pathname !== '/') return;
//     let shown = false;
//     try {
//       shown = sessionStorage.getItem('demoShown') === '1';
//     } catch {
//       shown = false;
//     }
//     if (shown) return;
//     const timer = setTimeout(() => {
//       dispatch(openDemo());
//       try {
//         sessionStorage.setItem('demoShown', '1');
//       } catch {
//         // ignore
//       }
//     }, 3000);
//     return () => clearTimeout(timer);
//   }, [initialized, user, pathname, dispatch]);

//   return (
//     <>
//       <Navbar />
//       <main className="page-container">
//         <Routes>
//           {placeholders.map(([path, title, roles]) => (
//             <Route
//               key={path}
//               path={path}
//               element={
//                 roles ? (
//                   <RoleRoute roles={roles}>
//                     <Placeholder title={title} />
//                   </RoleRoute>
//                 ) : (
//                   <Placeholder title={title} />
//                 )
//               }
//             />
//           ))}
//           <Route path="/buy" element={<BuyFlutes />} />
//           <Route
//             path="/my-cart"
//             element={
//               <RoleRoute roles={['CANDIDATE']}>
//                 <MyCart />
//               </RoleRoute>
//             }
//           />
//           <Route path="/register-seller" element={<RegisterSeller />} />
//           <Route
//             path="/seller/products"
//             element={
//               <RoleRoute roles={['SELLER']}>
//                 <SellerProducts />
//               </RoleRoute>
//             }
//           />
//           <Route path="/seller/profile" element={<RoleRoute roles={['SELLER']}><SellerProfile /></RoleRoute>} />
//           <Route
//             path="/admin/sellers"
//             element={
//               <RoleRoute roles={['ADMIN']}>
//                 <AdminSellers />
//               </RoleRoute>
//             }
//           />
//           <Route path="*" element={<Placeholder title="Page not found" />} />
//         </Routes>
//       </main>
//       <LoginPopup />
//       <DemoPopup />
//     </>
//   );
// }





import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Navbar from './components/Navbar';
import LoginPopup from './components/LoginPopup';
import DemoPopup from './components/DemoPopup';
import RoleRoute from './routes/RoleRoute';
import RegisterSeller from './pages/RegisterSeller';
import BuyFlutes from './pages/BuyFlutes';
import MyCart from './pages/MyCart';
import SellerProducts from './pages/seller/SellerProducts';
import SellerProfile from './pages/seller/SellerProfile';
import AdminSellers from './pages/admin/AdminSellers';
import AdminCandidates from './pages/admin/AdminCandidates';
import AdminDemos from './pages/admin/AdminDemos';
import AdminApprovals from './pages/admin/AdminApprovals';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import { fetchMe } from './features/auth/authThunks';
import { fetchCart } from './features/cart/cartThunks';
import { openDemo } from './app/uiSlice';

// Temporary pages. We replace these one by one in later modules.
const Placeholder = ({ title }) => (
  <div>
    <h2>{title}</h2>
    <p>This page will be built in a later module.</p>
  </div>
);

// [path, title, roles allowed (null = everyone)]
const placeholders = [
  ['/', 'About Us (Home)', null],
  ['/courses', 'Courses', null],
  ['/history', 'History Of Flute', null],
  ['/help', 'Get Help', null],
  ['/my-profile', 'My Profile', ['CANDIDATE']],
  ['/my-orders', 'My Orders', ['CANDIDATE']],
  ['/seller/orders', 'Order Requests', ['SELLER']],
  ['/seller/earnings', 'My Earnings', ['SELLER']],
  ['/admin/profile', 'Admin Profile', ['ADMIN']],
];

const admin = (element) => <RoleRoute roles={['ADMIN']}>{element}</RoleRoute>;

export default function App() {
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const { user, initialized } = useSelector((s) => s.auth);
  const userId = user?.id;
  const role = user?.role;

  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  useEffect(() => {
    if (role === 'CANDIDATE') dispatch(fetchCart());
  }, [userId, role, dispatch]);

  // Auto-open the Get Demo popup for guests, once per browser session
  useEffect(() => {
    if (!initialized || user || pathname !== '/') return;
    let shown = false;
    try {
      shown = sessionStorage.getItem('demoShown') === '1';
    } catch {
      shown = false;
    }
    if (shown) return;

    const timer = setTimeout(() => {
      dispatch(openDemo());
      try {
        sessionStorage.setItem('demoShown', '1');
      } catch {
        // ignore
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, [initialized, user, pathname, dispatch]);

  return (
    <>
      <Navbar />
      <main className="page-container">
        <Routes>
          {placeholders.map(([path, title, roles]) => (
            <Route
              key={path}
              path={path}
              element={
                roles ? (
                  <RoleRoute roles={roles}><Placeholder title={title} /></RoleRoute>
                ) : (
                  <Placeholder title={title} />
                )
              }
            />
          ))}

          <Route path="/buy" element={<BuyFlutes />} />
          <Route path="/my-cart" element={<RoleRoute roles={['CANDIDATE']}><MyCart /></RoleRoute>} />
          <Route path="/register-seller" element={<RegisterSeller />} />
          <Route path="/seller/products" element={<RoleRoute roles={['SELLER']}><SellerProducts /></RoleRoute>} />
          <Route path="/seller/profile" element={<RoleRoute roles={['SELLER']}><SellerProfile /></RoleRoute>} />

          <Route path="/admin" element={<Navigate to="/admin/demos" replace />} />
          <Route path="/admin/demos" element={admin(<AdminDemos />)} />
          <Route path="/admin/sellers" element={admin(<AdminSellers />)} />
          <Route path="/admin/candidates" element={admin(<AdminCandidates />)} />
          <Route path="/admin/approvals" element={admin(<AdminApprovals />)} />
          <Route path="/admin/products" element={admin(<AdminProducts />)} />
          <Route path="/admin/orders" element={admin(<AdminOrders />)} />

          <Route path="*" element={<Placeholder title="Page not found" />} />
        </Routes>
      </main>
      <LoginPopup />
      <DemoPopup />
    </>
  );
}