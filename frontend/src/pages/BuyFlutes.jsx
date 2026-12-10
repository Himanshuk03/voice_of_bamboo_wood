import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ProductCard from '../components/ProductCard';
import useBuy from '../utils/useBuy';
import { fetchProducts } from '../features/products/productThunks';

const REFRESH_MS = 15000;

export default function BuyFlutes() {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((s) => s.products);
  const cartItems = useSelector((s) => s.cart.items);
  const { buy, busyId } = useBuy();

  // Load the list, then keep it fresh: every 15 seconds and when the tab is focused again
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

  const qtyInCart = (productId) => cartItems.find((c) => c.product_id === productId)?.quantity || 0;

  return (
    <div>
      <div className="page-head">
        <h2>Buy Flutes</h2>
      </div>

      {error && <p className="msg msg-error">{error}</p>}
      {loading && items.length === 0 && <p>Loading flutes...</p>}
      {!loading && !error && items.length === 0 && <p>No flutes available right now. Please check back soon.</p>}

      <div className="product-grid">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} inCart={qtyInCart(p.id)} busy={busyId === p.id} onBuy={buy} />
        ))}
      </div>
    </div>
  );
}