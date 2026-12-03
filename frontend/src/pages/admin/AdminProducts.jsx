import AdminTable from '../../components/admin/AdminTable';
import ListToolbar from '../../components/admin/ListToolbar';
import Pager from '../../components/admin/Pager';
import PriceTag from '../../components/PriceTag';
import useAdminList from '../../utils/useAdminList';
import { fetchAdminProducts } from '../../features/admin/adminThunks';
import { imageUrl } from '../../utils/imageUrl';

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
            {p.image_url ? <img src={imageUrl(p.image_url)} alt={p.name} loading="lazy" /> : <div className="no-image">No image</div>}
            <div className="product-body">
              <h4>{p.name}</h4>
              <small>{p.type} flute · {p.shop_name}</small>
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