import { imageUrl } from '../utils/imageUrl';
import PriceTag from './PriceTag';

export default function ProductCard({ product, inCart, adding, onAdd }) {
  const out = product.stock < 1;

  return (
    <div className={`product-card ${out ? 'card-out' : ''}`}>
      {product.image_url ? (
        <img src={imageUrl(product.image_url)} alt={product.name} loading="lazy" />
      ) : (
        <div className="no-image">No image</div>
      )}
      <div className="product-body">
        <h4>{product.name}</h4>
        <small>
          {product.type} flute · by {product.shop_name || 'Seller'}
        </small>
        {product.description && <p className="desc">{product.description}</p>}
                <PriceTag price={product.price} mrp={product.mrp} />
        {out ? (
          <span className="badge badge-red">Out of Stock</span>
        ) : product.stock <= 5 ? (
          <span className="badge badge-orange">Only {product.stock} left</span>
        ) : (
          <span className="badge badge-green">In Stock</span>
        )}
        {inCart > 0 && <span className="in-cart">In your cart: {inCart}</span>}
        <button
          className="btn btn-primary btn-block"
          disabled={out || adding}
          onClick={() => onAdd(product)}
        >
          {out ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}