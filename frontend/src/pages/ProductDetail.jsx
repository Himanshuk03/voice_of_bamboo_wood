import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import ProductCarousel from '../components/ProductCarousel';
import PriceTag from '../components/PriceTag';
import OptionsPicker from '../components/OptionsPicker';
import { fetchProductDetail } from '../features/products/productThunks';
import useBuy from '../utils/useBuy';
import { money, STATUS_LABEL, STATUS_CLASS } from '../utils/format';
import { emptyOptions, optionsProblem, optionsPayload, FLUTE_TYPE_LABEL } from '../utils/fluteOptions';
import ReturnPolicy from '../components/ReturnPolicy';

function DetailBody({ p, role }) {
  const { buy, busyId } = useBuy();
  const [opts, setOpts] = useState(emptyOptions);
  const [qty, setQty] = useState(1);
  const [problem, setProblem] = useState('');

  const types = p.flute_types || [];
  const out = p.stock < 1;
  const canBuy = !role || role === 'CANDIDATE';
  const maxQty = Math.max(1, Math.min(p.stock, 10));
  const mrp = p.mrp ? Number(p.mrp) : 0;
  const price = Number(p.price);
  const off = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  const submit = () => {
    const msg = optionsProblem(opts, types);
    if (msg) {
      setProblem(msg);
      return;
    }
    setProblem('');
    buy(p, optionsPayload(opts, types), qty); // Add to Cart and Buy Now both open My Cart
  };

  return (
    <>
      <div className="detail">
        <div className="detail-media">
          

<ProductCarousel product={p} />
        </div>

        <div className="detail-info">
          <h2>{p.name}</h2>
          <p className="hint">
            {p.type} flute · Sold by {p.shop_name}
          </p>

          {role === 'ADMIN' && (
            <span className={`badge ${STATUS_CLASS[p.approval_status]}`}>Product: {STATUS_LABEL[p.approval_status]}</span>
          )}

          <div className="detail-price">
            <PriceTag price={p.price} mrp={p.mrp} />
            {off > 0 && (
              <p className="ok-text">
                Offer: {off}% discount on MRP. You save {money(mrp - price)}.
              </p>
            )}
          </div>

          {out ? (
            <span className="badge badge-red">Out of Stock</span>
          ) : p.stock <= 5 ? (
            <span className="badge badge-orange">Only {p.stock} left</span>
          ) : (
            <span className="badge badge-green">In Stock</span>
          )}

          {p.description && (
            <>
              <h4>Description</h4>
              <p className="detail-desc">{p.description}</p>
            </>
          )}

          <h4>Flute type provided by the seller</h4>
          <div className="chips">
            {types.length ? types.map((t) => <span className="chip" key={t}>{FLUTE_TYPE_LABEL[t]}</span>) : <small>Not specified</small>}
          </div>

          {canBuy ? (
            <>
              <h4>Choose your options</h4>
              <OptionsPicker uid={`p${p.id}`} value={opts} onChange={setOpts} types={types} />
              {types.length === 1 && <small className="hint">Flute type: {FLUTE_TYPE_LABEL[types[0]]} (the only type offered)</small>}

              <div className="field qty-field">
                <label>Quantity</label>
                <select value={qty} onChange={(e) => setQty(Number(e.target.value))} disabled={out}>
                  {Array.from({ length: maxQty }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>

              {problem && <p className="msg msg-error">{problem}</p>}
              {!role && <p className="msg msg-info">If not login/register, please do first login or registration.</p>}

              <div className="btn-pair">
                <button className="btn btn-outline" disabled={out || busyId === p.id} onClick={submit}>
                  {busyId === p.id ? 'Adding...' : 'Add to Cart'}
                </button>
                <button className="btn btn-primary" disabled={out || busyId === p.id} onClick={submit}>
                  {out ? 'Out of Stock' : 'Buy Now'}
                </button>
              </div>
            </>
          ) : (
            <>
              <h4>Options buyers can choose</h4>
              <ul className="detail-list">
                <li>Holding Style: Left Handed Flute or Right Handed Flute</li>
                <li>Thread Color Combination: Default Color, Without Thread, or any two colours</li>
                {types.length > 1 && <li>Flute Type: With Natural Knot Bamboo or Artificial Cork Flute</li>}
                <li>Optional engraving: the buyer's name (maximum 15 characters)</li>
              </ul>
              <p className="msg msg-info">
                {role === 'ADMIN' ? 'Viewing as Admin: this page is for viewing only.' : 'Only candidate accounts can buy flutes.'}
              </p>
            </>
          )}
        </div>
      </div>
      <ReturnPolicy />
    </>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { user, initialized } = useSelector((s) => s.auth);
  const { item, loading, error } = useSelector((s) => s.products.detail);
  const isAdmin = user?.role === 'ADMIN';

  useEffect(() => {
    if (!initialized) return; // wait until we know who is logged in
    dispatch(fetchProductDetail({ id, admin: isAdmin }));
  }, [dispatch, id, isAdmin, initialized]);

  return (
    <div>
      <p>
        <Link to={isAdmin ? '/admin/products' : '/buy'} className="link-btn">
          ← Back to {isAdmin ? 'Flute Products' : 'Buy Flutes'}
        </Link>
      </p>
      {(loading || !initialized) && <p>Loading...</p>}
      {error && <p className="msg msg-error">{error}</p>}
      {item && <DetailBody key={item.id} p={item} role={user?.role} />}
    </div>
  );
}