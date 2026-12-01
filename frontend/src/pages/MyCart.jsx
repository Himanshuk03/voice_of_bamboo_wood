import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  fetchCart,
  updateCartItem,
  removeCartItem,
} from '../features/cart/cartThunks';
import { imageUrl } from '../utils/imageUrl';

const MAX_PER_ITEM = 10;

const getProblem = (item) => {
  if (!item.available) return 'No longer available. Please remove it.';
  if (item.stock < 1) return 'Out of stock. Please remove it.';
  if (item.quantity > item.stock) {
    return `Only ${item.stock} left. Please reduce the quantity.`;
  }
  return null;
};

export default function MyCart() {
  const dispatch = useDispatch();
  const { items, loading } = useSelector((s) => s.cart);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  const act = async (id, action) => {
    setBusyId(id);
    setError('');
    try {
      await dispatch(action).unwrap();
    } catch (errText) {
      setError(errText);
      dispatch(fetchCart());
    } finally {
      setBusyId(null);
    }
  };

  const changeQty = (item, qty) =>
    act(item.id, updateCartItem({ id: item.id, quantity: qty }));

  const remove = (item) => act(item.id, removeCartItem(item.id));

  const buyable = items.filter((i) => !getProblem(i));
  const hasProblem = items.some((i) => getProblem(i));
  const total = buyable.reduce(
    (sum, i) => sum + Number(i.price) * i.quantity,
    0
  );

  if (loading && items.length === 0) return <p>Loading your cart...</p>;

  return (
    <div>
      <div className="page-head">
        <h2>My Cart</h2>
      </div>
      {error && <p className="msg msg-error">{error}</p>}
      {items.length === 0 ? (
        <p>
          Your cart is empty.{' '}
          <Link to="/buy" className="link-btn">
            Browse flutes
          </Link>
        </p>
      ) : (
        <div className="cart-layout">
          <div className="cart-list">
            {items.map((item) => {
              const problem = getProblem(item);
              const maxQty = Math.min(item.stock, MAX_PER_ITEM);
              const busy = busyId === item.id;
              return (
                <div
                  className={`cart-row ${problem ? 'cart-row-problem' : ''}`}
                  key={item.id}
                >
                  {item.image_url ? (
                    <img src={imageUrl(item.image_url)} alt={item.name} />
                  ) : (
                    <div className="no-image">No image</div>
                  )}
                  <div className="cart-info">
                    <strong>{item.name}</strong>
                    <small>{item.type} flute</small>
                    <span className="price">
                      ₹{Number(item.price).toLocaleString('en-IN')}
                    </span>
                    {problem && (
                      <span className="msg msg-error cart-warn">{problem}</span>
                    )}
                    <div className="qty">
                      <button
                        disabled={busy || item.quantity <= 1 || !item.available}
                        onClick={() => changeQty(item, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        disabled={busy || item.quantity >= maxQty || !item.available}
                        onClick={() => changeQty(item, item.quantity + 1)}
                      >
                        +
                      </button>
                      <button
                        className="link-btn remove-link"
                        disabled={busy}
                        onClick={() => remove(item)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <div className="line-total">
                    ₹{(Number(item.price) * item.quantity).toLocaleString('en-IN')}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="cart-summary">
            <h3>Order Summary</h3>
            <div className="summary-line">
              <span>Items ({buyable.reduce((n, i) => n + i.quantity, 0)})</span>
              <strong>₹{total.toLocaleString('en-IN')}</strong>
            </div>
            {hasProblem && (
              <p className="msg msg-error">
                Fix the highlighted items to continue.
              </p>
            )}
            <button className="btn btn-primary" disabled>
              Proceed to Payment (next module)
            </button>
            <small>
              Final price and stock are checked again on the server at payment time.
            </small>
          </div>
        </div>
      )}
    </div>
  );
}