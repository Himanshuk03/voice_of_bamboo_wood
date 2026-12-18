import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyOrders } from '../features/orders/orderThunks';
import { optionsText } from '../utils/fluteOptions';
import { payText } from '../utils/payInfo';
import { imageUrl } from '../utils/imageUrl';
import { money, fmtDateTime } from '../utils/format';

const notPlaced = (o) => o.payment_status === 'PENDING' || o.payment_status === 'FAILED';

// New orders green, delivered green, not placed / cancelled / refunded red, others orange
const overall = (o) => {
  if (notPlaced(o)) return { label: 'ORDER NOT PLACED', cls: 'order-cancelled', badge: 'badge-red' };
  if (o.payment_status === 'REFUNDED') return { label: 'REFUNDED', cls: 'order-cancelled', badge: 'badge-red' };
  const st = o.items.map((i) => i.status);
  if (st.every((s) => s === 'CANCELLED')) return { label: 'CANCELLED', cls: 'order-cancelled', badge: 'badge-red' };
  if (st.every((s) => s === 'DELIVERED')) return { label: 'DELIVERED', cls: 'order-delivered', badge: 'badge-green' };
  if (st.every((s) => s === 'PLACED')) return { label: 'NEW ORDER', cls: 'order-new', badge: 'badge-green' };
  return { label: 'IN PROGRESS', cls: 'order-progress', badge: 'badge-orange' };
};

const itemBadge = { PLACED: 'badge-orange', SHIPPED: 'badge-orange', DELIVERED: 'badge-green', CANCELLED: 'badge-red', RETURNED: 'badge-red' };

export default function MyOrders() {
  const dispatch = useDispatch();
  const { items: orders, loading, error } = useSelector((s) => s.orders.mine);

  useEffect(() => {
    dispatch(fetchMyOrders());
    const timer = setInterval(() => !document.hidden && dispatch(fetchMyOrders()), 30000);
    return () => clearInterval(timer);
  }, [dispatch]);

  return (
    <div>
      <div className="page-head">
        <h2>My Orders</h2>
      </div>
      {error && <p className="msg msg-error">{error}</p>}
      {loading && orders.length === 0 && <p>Loading your orders...</p>}
      {!loading && !error && orders.length === 0 && (
        <p>
          You have no orders yet. <Link to="/buy" className="link-btn">Browse flutes</Link>
        </p>
      )}

      {orders.map((o) => {
        const st = overall(o);
        const np = notPlaced(o);
        return (
          <div className={`order-card ${st.cls}`} key={o.id}>
            <div className="order-head">
              <div>
                <strong>{np ? `Attempt #${o.id}` : `Order #${o.id}`}</strong>
                <small> · {fmtDateTime(o.paid_at || o.created_at)}</small>
              </div>
              <span className={`badge ${st.badge}`}>{st.label}</span>
            </div>

            {np && (
              <p className="msg msg-error">
                Your order was not placed because the payment was not completed
                {o.payment_note ? ` (${o.payment_note})` : ''}. Your cart is safe, so you can try again. If any amount
                was deducted from your account, it is confirmed or refunded automatically. Please contact support with
                attempt number #{o.id} if it does not reach you in 5 to 7 working days.
              </p>
            )}

            {o.items.map((i) => (
              <div className="order-line" key={i.id}>
                {i.image ? <img src={imageUrl(i.image)} alt={i.name} /> : <div className="no-image" />}
                <div className="order-line-info">
                  <strong>{i.name}</strong>
                  <small>{optionsText(i)}</small>
                  <small>
                    {i.qty} × {money(i.price)} = {money(Number(i.price) * i.qty)}
                  </small>
                  {i.tracking_number && (
                    <small>
                      Tracking: {i.tracking_courier} · {i.tracking_number}
                    </small>
                  )}
                  {i.delivered_at && <small>Delivered on {fmtDateTime(i.delivered_at)}</small>}
                </div>
                {!np && <span className={`badge ${itemBadge[i.status]}`}>{i.status}</span>}
              </div>
            ))}

            <div className="order-foot">
              <small>
                Deliver to: {o.ship_name}, {o.ship_mobile}, {o.ship_address}
              </small>
              <strong>
                {np ? `Not paid: ${money(o.total_amount)}` : `${o.payment_status === 'REFUNDED' ? 'Refunded' : 'Paid'} ${money(o.total_amount)}`}
              </strong>
            </div>

            {!np && (
              <div className="pay-box">
                <div><span>Paid via</span> {payText(o.payment_method, o.payment_info)}</div>
                {o.paid_at && <div><span>Paid on</span> {fmtDateTime(o.paid_at)}</div>}
                {o.razorpay_payment_id && <div><span>Payment reference (Razorpay)</span> {o.razorpay_payment_id}</div>}
                {o.razorpay_order_id && <div><span>Razorpay order ID</span> {o.razorpay_order_id}</div>}
                <div><span>Our order number</span> #{o.id}</div>
              </div>
            )}
            {!np && o.payment_note && <small className="hint">{o.payment_note}</small>}
          </div>
        );
      })}
    </div>
  );
}