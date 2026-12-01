import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ProductCard from '../components/ProductCard';
import { openLogin } from '../app/uiSlice';
import { fetchProducts } from '../features/products/productThunks';
import { addToCart } from '../features/cart/cartThunks';

const REFRESH_MS = 15000;

export default function BuyFlutes() {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((s) => s.products);
  const { user } = useSelector((s) => s.auth);
  const cartItems = useSelector((s) => s.cart.items);
  const [addingId, setAddingId] = useState(null);
  const [notice, setNotice] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    dispatch(fetchProducts());
    const refresh = () => dispatch(fetchProducts({ silent: true }));
    const interval = setInterval(() => {
      if (!document.hidden) refresh();
    }, REFRESH_MS);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', refresh);
    };
  }, [dispatch]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const showNotice = (type, text) => {
    clearTimeout(timerRef.current);
    setNotice({ type, text });
    timerRef.current = setTimeout(() => setNotice(null), 3500);
  };

  const handleAdd = async (product) => {
    if (!user) {
      dispatch(openLogin());
      return;
    }
    if (user.role !== 'CANDIDATE') {
      showNotice('error', 'Only candidate accounts can buy flutes.');
      return;
    }
    setAddingId(product.id);
    try {
      await dispatch(addToCart({ product_id: product.id, quantity: 1 })).unwrap();
      showNotice('success', `"${product.name}" added to cart`);
    } catch (errText) {
      showNotice('error', errText);
      dispatch(fetchProducts({ silent: true }));
    } finally {
      setAddingId(null);
    }
  };

  const qtyInCart = (productId) =>
    cartItems.find((c) => c.product_id === productId)?.quantity || 0;

  return (
    <div>
      <div className="page-head">
        <h2>Buy Flutes</h2>
      </div>
      {error && <p className="msg msg-error">{error}</p>}
      {loading && items.length === 0 && <p>Loading flutes...</p>}
      {!loading && !error && items.length === 0 && (
        <p>No flutes available right now. Please check back soon.</p>
      )}
      <div className="product-grid">
        {items.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            inCart={qtyInCart(p.id)}
            adding={addingId === p.id}
            onAdd={handleAdd}
          />
        ))}
      </div>
      {notice && (
        <div className={`toast msg ${notice.type === 'success' ? 'msg-success' : 'msg-error'}`}>
          {notice.text}
        </div>
      )}
    </div>
  );
}