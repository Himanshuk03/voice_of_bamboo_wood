import { useNavigate } from 'react-router-dom';
import PriceTag from './PriceTag';
import ProductCarousel from './ProductCarousel';
import ProductSpecs from './ProductSpecs';

export default function ProductCard({ product, inCart, busy, onBuy }) {
  const navigate = useNavigate();
  const out = product.stock < 1;
  const open = () => navigate(`/product/${product.id}`);

  return (
    <div className={`product-card ${out ? 'card-out' : ''}`}>
      <ProductCarousel product={product} />
      <div className="product-body">
        {/* Clicking this part opens the full product page */}
        <div
          className="card-click"
          role="link"
          tabIndex={0}
          onClick={open}
          onKeyDown={(e) => e.key === 'Enter' && open()}
        >
          <h4>{product.name}</h4>
          <small>
            "{product.type} flute"
          </small>
          {product.description && <p className="desc">{product.description}</p>}
          <ProductSpecs product={product} />
          <PriceTag price={product.price} mrp={product.mrp} />
          {out ? (
            <span className="badge badge-red">Out of Stock</span>
          ) : product.stock <= 5 ? (
            <span className="badge badge-orange">Only {product.stock} left</span>
          ) : (
            <span className="badge badge-green">In Stock</span>
          )}
          <span className="view-link">View details →</span>
        </div>

        {inCart > 0 && <span className="in-cart">In your cart: {inCart}</span>}

        <div className="btn-pair">
          <button className="btn btn-outline" disabled={out || busy} onClick={() => onBuy(product)}>
            {busy ? 'Adding...' : 'Add to Cart'}
          </button>
          <button className="btn btn-primary" disabled={out || busy} onClick={() => onBuy(product)}>
            {out ? 'Out of Stock' : 'Buy Now'}
          </button>
        </div>
      </div>
    </div>
  );
}