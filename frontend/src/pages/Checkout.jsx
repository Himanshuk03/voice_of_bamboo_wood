import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCart } from '../features/cart/cartThunks';
import { fetchProducts } from '../features/products/productThunks';
import { createPaymentOrder, verifyPayment } from '../features/orders/orderThunks';
import { setFlash } from '../app/uiSlice';
import { loadRazorpay } from '../utils/loadRazorpay';
import { INDIA_STATES, citiesOf } from '../utils/indiaLocations';
import { optionsText } from '../utils/fluteOptions';
import { imageUrl } from '../utils/imageUrl';
import { money } from '../utils/format';

export default function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { items, loading } = useSelector((s) => s.cart);

  const [form, setForm] = useState({
    ship_name: user?.name || '', ship_email: '', ship_line1: '', ship_line2: '',
    ship_state: '', ship_city: '', ship_pincode: '',
  });
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');
  const paidRef = useRef(false);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  const cities = useMemo(() => citiesOf(form.ship_state), [form.ship_state]);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const bad = items.filter((i) => !i.available || i.stock < 1 || i.quantity > i.stock || !i.options_complete);
  const total = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);

  const pay = async (e) => {
    e.preventDefault();
    setError('');
    paidRef.current = false;
    setBusy(true);

    const ready = await loadRazorpay();
    if (!ready) {
      setError('Could not load the payment window. Please check your internet connection and try again.');
      setBusy(false);
      return;
    }

    let order;
    try {
      order = await dispatch(
        createPaymentOrder({
          ship_name: form.ship_name.trim(),
          ship_email: form.ship_email.trim(),
          ship_line1: form.ship_line1.trim(),
          ship_line2: form.ship_line2.trim(),
          ship_state: form.ship_state,
          ship_city: form.ship_city,
          ship_pincode: form.ship_pincode,
        })
      ).unwrap();
    } catch (message) {
      setError(message);
      setBusy(false);
      dispatch(fetchCart());
      return;
    }

    const rzp = new window.Razorpay({
      key: order.key_id,
      amount: order.amount,
      currency: order.currency,
      name: 'Voice of Bamboo Wood',
      description: 'Flute purchase',
      order_id: order.razorpay_order_id,
      prefill: { name: form.ship_name.trim(), contact: user.mobile, email: form.ship_email.trim() },
      theme: { color: '#2f6b3a' },
      modal: {
        ondismiss: () => {
          if (paidRef.current) return;
          setBusy(false);
          setError('Payment was cancelled. Your cart is safe. You can try again.');
        },
      },
      handler: async (resp) => {
        paidRef.current = true;
        setConfirming(true);
        try {
          await dispatch(verifyPayment(resp)).unwrap();
          dispatch(setFlash({ type: 'success', text: 'Payment successful! Your order has been placed.' }));
          dispatch(fetchCart());
          dispatch(fetchProducts({ silent: true }));
          navigate('/my-orders');
        } catch (message) {
          setConfirming(false);
          setBusy(false);
          setError(`${message} (Payment reference: ${resp.razorpay_payment_id})`);
        }
      },
    });
    rzp.on('payment.failed', (r) => {
      setError(`Payment failed: ${(r.error && r.error.description) || 'please try another payment method.'}`);
    });
    rzp.open();
  };

  if (loading && items.length === 0) return <p>Loading...</p>;

  if (items.length === 0) {
    return (
      <div>
        <h2>Checkout</h2>
        <p>
          Your cart is empty. <Link to="/buy" className="link-btn">Browse flutes</Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-head">
        <h2>Checkout</h2>
        <Link to="/my-cart" className="link-btn">← Back to cart</Link>
      </div>

      {confirming && <p className="msg msg-info">Confirming your payment. Please do not close or refresh this page...</p>}

      <div className="cart-layout">
        <form className="checkout-form" onSubmit={pay}>
          <h3 className="form-section">Delivery address</h3>
          <div className="form-grid">
            <div className="field">
              <label>Full Name *</label>
              <input value={form.ship_name} onChange={set('ship_name')} minLength={2} maxLength={100} required />
            </div>
            <div className="field">
              <label>Mobile</label>
              <input value={user.mobile} disabled readOnly />
            </div>
            <div className="field span2">
              <label>Email (optional)</label>
              <input type="email" value={form.ship_email} onChange={set('ship_email')} maxLength={150} />
            </div>
            <div className="field span2">
              <label>Address Line 1 *</label>
              <input value={form.ship_line1} onChange={set('ship_line1')} minLength={3} maxLength={200} required />
            </div>
            <div className="field span2">
              <label>Address Line 2</label>
              <input value={form.ship_line2} onChange={set('ship_line2')} maxLength={200} />
            </div>
            <div className="field">
              <label>State *</label>
              <select value={form.ship_state} onChange={(e) => setForm({ ...form, ship_state: e.target.value, ship_city: '' })} required>
                <option value="">Select state</option>
                {INDIA_STATES.map((s) => (
                  <option key={s.code} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>City *</label>
              <select value={form.ship_city} onChange={set('ship_city')} disabled={!form.ship_state} required>
                <option value="">{form.ship_state ? 'Select city' : 'Select state first'}</option>
                {cities.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Pin Code *</label>
              <input
                inputMode="numeric"
                maxLength={6}
                pattern="[1-9][0-9]{5}"
                title="Enter a valid 6-digit pin code"
                value={form.ship_pincode}
                onChange={(e) => setForm({ ...form, ship_pincode: e.target.value.replace(/\D/g, '') })}
                required
              />
            </div>
          </div>

          {bad.length > 0 && (
            <p className="msg msg-error">
              Some flutes in your cart need attention (unavailable, low stock or options not selected).{' '}
              <Link to="/my-cart" className="link-btn">Fix them in your cart</Link>
            </p>
          )}
          {error && <p className="msg msg-error">{error}</p>}

          <button className="btn btn-primary update-btn" disabled={busy || bad.length > 0}>
            {busy ? 'Please wait...' : `Pay ${money(total)} securely`}
          </button>
          <small className="hint">
            You can pay by UPI, card, netbanking or wallet in the secure Razorpay window. We never see your card or UPI details.
          </small>
        </form>

        <div className="cart-summary">
          <h3>Order Summary</h3>
          {items.map((i) => (
            <div className="sum-item" key={i.id}>
              {i.image_url ? <img src={imageUrl(i.image_url)} alt={i.name} /> : <div className="no-image" />}
              <div>
                <strong>{i.name}</strong>
                <small>{optionsText(i)}</small>
                <small>
                  {i.quantity} × {money(i.price)}
                </small>
              </div>
              <span>{money(Number(i.price) * i.quantity)}</span>
            </div>
          ))}
          <div className="summary-line">
            <span>Total</span>
            <strong>{money(total)}</strong>
          </div>
          <small>The final price is calculated again on our server.</small>
        </div>
      </div>
    </div>
  );
}