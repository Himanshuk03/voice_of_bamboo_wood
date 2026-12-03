import { money } from '../utils/format';

export default function PriceTag({ price, mrp }) {
  const buyAt = Number(price);
  const m = mrp ? Number(mrp) : 0;
  const off = m > buyAt ? Math.round(((m - buyAt) / m) * 100) : 0;

  return (
    <div className="price-tag">
      {off > 0 && (
        <div className="price-row">
          <span className="price-lbl">MRP</span>
          <s className="price-mrp">{money(m)}</s>
          <span className="price-off">{off}% off</span>
        </div>
      )}
      <div className="price-row">
        <span className="price-lbl">Buy-At</span>
        <strong className="price-buy">{money(buyAt)}</strong>
      </div>
    </div>
  );
}