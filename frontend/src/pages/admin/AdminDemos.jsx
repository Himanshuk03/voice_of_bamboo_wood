import AdminTable from '../../components/admin/AdminTable';
import useAdminList from '../../utils/useAdminList';
import { fetchDemos } from '../../features/admin/adminThunks';
import { fmtDateTime } from '../../utils/format';

const columns = [
  { label: 'Name', sort: 'name', render: (r) => r.name },
  { label: 'Mobile', render: (r) => r.mobile },
  { label: 'Requested On', sort: 'date', render: (r) => fmtDateTime(r.created_at) },
  {
    label: 'Status',
    sort: 'status',
    render: (r) => <span className={`badge ${r.status === 'NEW' ? 'badge-orange' : 'badge-green'}`}>{r.status}</span>,
  },
];

export default function AdminDemos() {
  const list = useAdminList(fetchDemos, 'demos', { sort: 'date', dir: 'desc' });
  return (
    <div>
      <h2>Demo Requests</h2>
      <AdminTable columns={columns} list={list} searchPlaceholder="Search name or mobile" emptyText="No demo requests yet." />
    </div>
  );
}