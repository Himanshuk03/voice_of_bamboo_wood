import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSellerOrders, shipItem, deliverItem } from '../../features/orders/orderThunks';
import { optionsText } from '../../utils/fluteOptions';
import { imageUrl } from '../../utils/imageUrl';
import { money, fmtDateTime } from '../../utils/format';

function Actions({ item, onDone }) {
  const dispatch = useDispatch();
  const [courier, setCourier] = useState('');
  const [track, setTrack] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const run = async (action) => {
    setBusy(true);
    setErr('');
    try {
      await dispatch(action).unwrap();
      onDone();
    } catch (m) {
      setErr(m);
    } finally {
      setBusy(false);
    }
  };

  if (item.status === 'PLACED') {
    return (
      <form
        className="ship-form"
        onSubmit={(e) => {
          e.preventDefault();
          run(shipItem({ id: item.id, payload: { courier: courier.trim(), tracking_number: track.trim() } }));
        }}
      >
        <input placeholder="Courier name" value={courier} onChange={(e) => setCourier(e.target.value)} maxLength={60} required />
        <input placeholder="Tracking number" value={track} onChange={(e) => setTrack(e.target.value)} maxLength={60} required />
        <button className="btn btn-primary btn-sm" disabled={busy}>{busy ? 'Saving...' : 'Mark Shipped'}</button>
        {err && <small className="msg-error-text">{err}</small>}
      </form>
    );
  }
  if (item.status === 'SHIPPED') {
    return (
      <div className="ship-form">
        <small>{item.tracking_courier} · {item.tracking_number}</small>
        <button
          className="btn btn-primary btn-sm"
          disabled={busy}
          onClick={() => window.confirm('Confirm that the flute has been delivered to the candidate?') && run(deliverItem(item.id))}
        >
          Mark Delivered
        </button>
        {err && <small className="msg-error-text">{err}</small>}
      </div>
    );
  }
  if (item.status === 'DELIVERED') return <small>Delivered on {fmtDateTime(item.delivered_at)}</small>;
  return <small>{item.status}</small>;
}

const badge = { PLACED: 'badge-orange', SHIPPED: 'badge-orange', DELIVERED: 'badge-green', CANCELLED: 'badge-red', RETURNED: 'badge-red' };

export default function SellerOrders() {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((s) => s.orders.seller);

  useEffect(() => {
    dispatch(fetchSellerOrders());
    const timer = setInterval(() => !document.hidden && dispatch(fetchSellerOrders()), 20000);
    return () => clearInterval(timer);
  }, [dispatch]);

  const reload = () => dispatch(fetchSellerOrders());

  return (
    <div>
      <div className="page-head">
        <h2>Order Requests</h2>
      </div>
      {error && <p className="msg msg-error">{error}</p>}
      {loading && items.length === 0 && <p>Loading...</p>}
      {!loading && !error && items.length === 0 && <p>No orders yet. Paid orders from candidates appear here, newest first.</p>}

      {items.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Ordered On</th>
                <th>Candidate</th>
                <th>Delivery Address</th>
                <th>Flute</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((r, idx) => (
                <tr key={r.id} className={r.status === 'PLACED' ? 'row-new' : ''}>
                  <td>{idx + 1}</td>
                  <td>{fmtDateTime(r.paid_at)}</td>
                  <td>
                    <strong>{r.ship_name}</strong>
                    <br />
                    {r.ship_mobile}
                    {r.ship_email && (
                      <>
                        <br />
                        <small>{r.ship_email}</small>
                      </>
                    )}
                  </td>
                  <td><div className="wrap-cell">{r.ship_address}</div></td>
                  <td>
                    <div className="mini-product">
                      {r.product_image ? <img src={imageUrl(r.product_image)} alt={r.product_name} /> : <span className="no-image" />}
                      <div className="wrap-cell">
                        <strong>{r.product_name}</strong>
                        <br />
                        <small>Qty: {r.qty}</small>
                        <br />
                        <small>{optionsText(r)}</small>
                      </div>
                    </div>
                  </td>
                  <td>{money(Number(r.price) * r.qty)}</td>
                  <td><span className={`badge ${badge[r.status]}`}>{r.status}</span></td>
                  <td><Actions item={r} onDone={reload} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}