import AdminTable from '../../components/admin/AdminTable';
import useAdminList from '../../utils/useAdminList';
import { fetchAdminOrders } from '../../features/admin/adminThunks';
import { fmtDateTime, money } from '../../utils/format';

const payClass = { PAID: 'badge-green', PENDING: 'badge-orange', FAILED: 'badge-red', REFUNDED: 'badge-red' };
const orderClass = {
  DELIVERED: 'badge-green',
  CANCELLED: 'badge-red',
  'IN PROGRESS': 'badge-orange',
};

const columns = [
  { label: 'Order No.', render: (r) => `#${r.id}` },
  { label: 'Date', sort: 'date', render: (r) => fmtDateTime(r.created_at) },
  {
    label: 'Candidate',
    sort: 'name',
    render: (r) => (
      <>
        {r.ship_name}
        <br />
        <small>{r.ship_mobile}</small>
      </>
    ),
  },
  { label: 'Flutes Ordered', render: (r) => r.items },
  { label: 'Total Qty', render: (r) => r.total_qty },
  {
    label: 'Amount',
    sort: 'amount',
    render: (r) => (r.payment_status === 'PAID' ? <strong>{money(r.total_amount)} paid</strong> : `${money(r.total_amount)} (not paid)`),
  },
  { label: 'Payment', render: (r) => <span className={`badge ${payClass[r.payment_status] || ''}`}>{r.payment_status}</span> },
  { label: 'Order Status', render: (r) => <span className={`badge ${orderClass[r.order_status] || 'badge-orange'}`}>{r.order_status}</span> },
];

export default function AdminOrders() {
  const list = useAdminList(fetchAdminOrders, 'orders', { sort: 'date', dir: 'desc' });
  return (
    <div>
      <h2>Flute Orders</h2>
      <AdminTable
        columns={columns}
        list={list}
        searchPlaceholder="Search name, mobile or order number"
        emptyText="No orders yet. Orders appear here after candidates pay (next module)."
      />
    </div>
  );
}