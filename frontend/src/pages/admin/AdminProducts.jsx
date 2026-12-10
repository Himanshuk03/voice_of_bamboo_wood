import ListToolbar from '../../components/admin/ListToolbar';
import Pager from '../../components/admin/Pager';
import PriceTag from '../../components/PriceTag';
import ProductCarousel from '../../components/ProductCarousel';
import ProductSpecs from '../../components/ProductSpecs';
import useAdminList from '../../utils/useAdminList';
import { fetchAdminProducts } from '../../features/admin/adminThunks';
import { STATUS_LABEL, STATUS_CLASS } from '../../utils/format';

import { useNavigate } from 'react-router-dom';

const SORT_OPTIONS = [
  { value: 'date:desc', label: 'Newest first' },
  { value: 'date:asc', label: 'Oldest first' },
  { value: 'name:asc', label: 'Name A to Z' },
  { value: 'name:desc', label: 'Name Z to A' },
  { value: 'price:asc', label: 'Price: low to high' },
  { value: 'price:desc', label: 'Price: high to low' },
  { value: 'stock:asc', label: 'Stock: low to high' },
  { value: 'stock:desc', label: 'Stock: high to low' },
];

export default function AdminProducts() {
    const navigate = useNavigate();
  const list = useAdminList(fetchAdminProducts, 'products', { sort: 'date', dir: 'desc', limit: 10 });
  const { rows, total, loading, error, params, update } = list;

  return (
    <div>
      <h2>Flute Products</h2>
      <ListToolbar
        search={params.search}
        onSearch={(text) => update({ search: text, page: 1 })}
        placeholder="Search flute, type or seller"
      >
        <select
          className="sort-select"
          value={`${params.sort}:${params.dir}`}
          onChange={(e) => {
            const [sort, dir] = e.target.value.split(':');
            update({ sort, dir, page: 1 });
          }}
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </ListToolbar>

      {error && <p className="msg msg-error">{error}</p>}
      {loading && rows.length === 0 && <p>Loading...</p>}
      {!loading && rows.length === 0 && <p>No flute products yet.</p>}

      <div className="admin-product-grid">
        {rows.map((p) => (
          <div className={`product-card ${p.stock < 1 ? 'card-out' : ''}`} key={p.id}>
            <ProductCarousel product={p} />
                        <div
              className="product-body card-click"
              role="link"
              tabIndex={0}
              onClick={() => navigate(`/product/${p.id}`)}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`/product/${p.id}`)}
            >
              <h4>{p.name}</h4>
              <small>{p.type} flute · {p.shop_name}</small>
              <span className={`badge ${STATUS_CLASS[p.approval_status]}`}>Product: {STATUS_LABEL[p.approval_status]}</span>
              <ProductSpecs product={p} />
              <PriceTag price={p.price} mrp={p.mrp} />
              {p.stock < 1 ? (
                <span className="badge badge-red">Out of Stock</span>
              ) : (
                <span className="badge badge-green">In Stock · Qty: {p.stock}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <Pager page={params.page} limit={params.limit} total={total} onPage={(page) => update({ page })} />
    </div>
  );
}