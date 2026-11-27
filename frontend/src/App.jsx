import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Navbar from './components/Navbar';
import LoginPopup from './components/LoginPopup';
import DemoPopup from './components/DemoPopup';
import { fetchMe } from './features/auth/authThunks';
import { openDemo } from './app/uiSlice';

// Temporary pages. We replace these one by one in later modules.
const Placeholder = ({ title }) => (
  <div>
    <h2>{title}</h2>
    <p>This page will be built in a later module.</p>
  </div>
);

const pages = [
  ['/', 'About Us (Home)'],
  ['/buy', 'Buy Flutes'],
  ['/courses', 'Courses'],
  ['/history', 'History Of Flute'],
  ['/help', 'Get Help'],
  ['/my-profile', 'My Profile'],
  ['/my-cart', 'My Cart'],
  ['/my-orders', 'My Orders'],
  ['/seller/products', 'My Product List'],
  ['/seller/orders', 'Order Requests'],
  ['/seller/earnings', 'My Earnings'],
  ['/seller/profile', 'Seller Profile'],
  ['/admin/sellers', 'Registered Sellers'],
  ['/admin/candidates', 'Registered Candidates'],
  ['/admin/demos', 'Candidate Demo Requests'],
  ['/admin/orders', 'Candidate Orders'],
  ['/admin/profile', 'Admin Profile'],
];

export default function App() {
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const { user, initialized } = useSelector((s) => s.auth);

  // Restore the login session on page load
  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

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
          {pages.map(([path, title]) => (
            <Route key={path} path={path} element={<Placeholder title={title} />} />
          ))}
          <Route path="*" element={<Placeholder title="Page not found" />} />
        </Routes>
      </main>
      <LoginPopup />
      <DemoPopup />
    </>
  );
}