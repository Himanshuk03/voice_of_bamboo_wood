import { useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Navbar from "./components/Navbar";
import LoginPopup from "./components/LoginPopup";
import DemoPopup from "./components/DemoPopup";
import RoleRoute from "./routes/RoleRoute";
import RegisterSeller from "./pages/RegisterSeller";
import BuyFlutes from "./pages/BuyFlutes";
import MyCart from "./pages/MyCart";
import SellerProducts from "./pages/seller/SellerProducts";
import SellerProfile from "./pages/seller/SellerProfile";
import AdminSellers from "./pages/admin/AdminSellers";
import AdminCandidates from "./pages/admin/AdminCandidates";
import AdminDemos from "./pages/admin/AdminDemos";
import AdminApprovals from "./pages/admin/AdminApprovals";
import AdminProducts from "./pages/admin/AdminProducts";

import AdminProductApprovals from "./pages/admin/AdminProductApprovals";

import AdminOrders from "./pages/admin/AdminOrders";
import { fetchMe } from "./features/auth/authThunks";
import { fetchCart } from "./features/cart/cartThunks";
import { openDemo, clearPendingCart, setFlash } from "./app/uiSlice";

import Flash from "./components/Flash";
import ProductDetail from "./pages/ProductDetail";
import { addToCart } from "./features/cart/cartThunks";

import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import SellerOrders from "./pages/seller/SellerOrders";

import MyProfile from "./pages/MyProfile";

// Temporary pages. We replace these one by one in later modules.
const Placeholder = ({ title }) => (
  <div>
    <h2>{title}</h2>
    <p>Loading... Please wait</p>
  </div>
);

// [path, title, roles allowed (null = everyone)]
const placeholders = [
  ["/", "About Us (Home)", null],
  ["/courses", "Courses", null],
  ["/history", "History Of Flute", null],
  ["/help", "Get Help", null],
  // ["/my-profile", "My Profile", ["CANDIDATE"]],
  // ["/my-orders", "My Orders", ["CANDIDATE"]],
  // ["/seller/orders", "Order Requests", ["SELLER"]],
  ["/seller/earnings", "My Earnings", ["SELLER"]],
  ["/admin/profile", "Admin Profile", ["ADMIN"]],
];

const admin = (element) => <RoleRoute roles={["ADMIN"]}>{element}</RoleRoute>;

export default function App() {
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const { user, initialized } = useSelector((s) => s.auth);
  const userId = user?.id;
  const role = user?.role;

  const navigate = useNavigate();
  const pendingCart = useSelector((s) => s.ui.pendingCart);

  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  useEffect(() => {
    if (role === "CANDIDATE") dispatch(fetchCart());
  }, [userId, role, dispatch]);

  // A guest clicked Buy Now / Add to Cart, then logged in or registered: add the flute and open the cart
  useEffect(() => {
    if (!user || !pendingCart) return;
    dispatch(clearPendingCart());
    if (user.role !== "CANDIDATE") {
      dispatch(
        setFlash({
          type: "error",
          text: "Only candidate accounts can buy flutes. Please login with a candidate account.",
        }),
      );
      return;
    }
    dispatch(addToCart(pendingCart))
      .unwrap()
      .then(() => {
        dispatch(
          setFlash({
            type: "success",
            text: "Welcome! The flute has been added to your cart.",
          }),
        );
        navigate("/my-cart");
      })
      .catch((message) => {
        dispatch(
          setFlash({
            type: "error",
            text: `The flute could not be added to your cart. ${message}`,
          }),
        );
        navigate("/buy");
      });
  }, [user, pendingCart, dispatch, navigate]);

  // Auto-open the Get Demo popup for guests, once per browser session
  useEffect(() => {
    if (!initialized || user || pathname !== "/") return;
    let shown = false;
    try {
      shown = sessionStorage.getItem("demoShown") === "1";
    } catch {
      shown = false;
    }
    if (shown) return;

    const timer = setTimeout(() => {
      dispatch(openDemo());
      try {
        sessionStorage.setItem("demoShown", "1");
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
                  <RoleRoute roles={roles}>
                    <Placeholder title={title} />
                  </RoleRoute>
                ) : (
                  <Placeholder title={title} />
                )
              }
            />
          ))}

          <Route path="/buy" element={<BuyFlutes />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route
            path="/my-cart"
            element={
              <RoleRoute roles={["CANDIDATE"]}>
                <MyCart />
              </RoleRoute>
            }
          />

          <Route
            path="/my-profile"
            element={
              <RoleRoute roles={["CANDIDATE"]}>
                <MyProfile />
              </RoleRoute>
            }
          />

          <Route
            path="/checkout"
            element={
              <RoleRoute roles={["CANDIDATE"]}>
                <Checkout />
              </RoleRoute>
            }
          />
          <Route
            path="/my-orders"
            element={
              <RoleRoute roles={["CANDIDATE"]}>
                <MyOrders />
              </RoleRoute>
            }
          />
          <Route
            path="/seller/orders"
            element={
              <RoleRoute roles={["SELLER"]}>
                <SellerOrders />
              </RoleRoute>
            }
          />

          <Route path="/register-seller" element={<RegisterSeller />} />
          <Route
            path="/seller/products"
            element={
              <RoleRoute roles={["SELLER"]}>
                <SellerProducts />
              </RoleRoute>
            }
          />
          <Route
            path="/seller/profile"
            element={
              <RoleRoute roles={["SELLER"]}>
                <SellerProfile />
              </RoleRoute>
            }
          />

          <Route
            path="/admin"
            element={<Navigate to="/admin/demos" replace />}
          />
          <Route path="/admin/demos" element={admin(<AdminDemos />)} />
          <Route path="/admin/sellers" element={admin(<AdminSellers />)} />
          <Route
            path="/admin/candidates"
            element={admin(<AdminCandidates />)}
          />
          <Route path="/admin/approvals" element={admin(<AdminApprovals />)} />
          <Route
            path="/admin/product-approvals"
            element={admin(<AdminProductApprovals />)}
          />
          <Route path="/admin/products" element={admin(<AdminProducts />)} />
          <Route path="/admin/orders" element={admin(<AdminOrders />)} />

          <Route path="*" element={<Placeholder title="Page not found" />} />
        </Routes>
      </main>
      <LoginPopup />
      <DemoPopup />
      <Flash />
    </>
  );
}
