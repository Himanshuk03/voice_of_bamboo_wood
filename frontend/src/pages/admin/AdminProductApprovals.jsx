import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import PriceTag from '../../components/PriceTag';
import ProductCarousel from '../../components/ProductCarousel';
import ProductSpecs from '../../components/ProductSpecs';
import { fetchProductApprovals, setProductStatus } from '../../features/admin/adminThunks';
import { fmtDateTime } from '../../utils/format';

const COLUMNS = [
  { status: 'PENDING', title: 'Requests - PENDING', cls: 'badge-orange' },
  { status: 'APPROVED', title: 'Requests - PASS', cls: 'badge-green' },
  { status: 'BLOCKED', title: 'Requests - HOLD', cls: 'badge-red' },
];

export default function AdminProductApprovals() {
  const dispatch = useDispatch();
  const { rows, loading, error } = useSelector((s) => s.admin.productApprovals);
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    dispatch(fetchProductApprovals());
  }, [dispatch]);

  const change = async (p, status) => {
    const word = status === 'APPROVED' ? 'Approve (PASS)' : 'Put on HOLD';
    if (!window.confirm(`${word}: "${p.name}"?`)) return;
    setActionError('');
    setBusyId(p.id);
    try {
      await dispatch(setProductStatus({ id: p.id, status })).unwrap();
    } catch (errText) {
      setActionError(errText);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <h2>Product Approval Requests</h2>
      {error && <p className="msg msg-error">{error}</p>}
      {actionError && <p className="msg msg-error">{actionError}</p>}
      {loading && rows.length === 0 && <p>Loading...</p>}

      <div className="approval-grid">
        {COLUMNS.map((col) => {
          const items = rows.filter((r) => r.approval_status === col.status);
          return (
            <div className="approval-col" key={col.status}>
              <h3>
                {col.title} <span className={`badge ${col.cls}`}>{items.length}</span>
              </h3>
              {items.length === 0 && <p className="hint">None</p>}
              {items.map((p) => (
                <div className="approval-card" key={p.id}>
                  <ProductCarousel product={p} />
                  <strong>{p.name}</strong>
                  <small>{p.type} flute</small>
                  <span>
                    Seller: {p.shop_name} · {p.seller_name} · {p.seller_mobile}
                  </span>
                  <ProductSpecs product={p} />
                  <PriceTag price={p.price} mrp={p.mrp} />
                  <small>Stock: {p.stock}</small>
                  <small>Updated {fmtDateTime(p.updated_at)}</small>
                  <div className="row-actions">
                    {p.approval_status !== 'APPROVED' && (
                      <button className="btn btn-primary btn-sm" disabled={busyId === p.id} onClick={() => change(p, 'APPROVED')}>
                        Approve
                      </button>
                    )}
                    {p.approval_status !== 'BLOCKED' && (
                      <button className="btn btn-danger btn-sm" disabled={busyId === p.id} onClick={() => change(p, 'BLOCKED')}>
                        Hold
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}