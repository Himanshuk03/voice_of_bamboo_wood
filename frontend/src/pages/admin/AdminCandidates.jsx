import AdminTable from '../../components/admin/AdminTable';
import useAdminList from '../../utils/useAdminList';
import { fetchCandidates } from '../../features/admin/adminThunks';
import { fmtDate } from '../../utils/format';

const columns = [
  { label: 'Name', sort: 'name', render: (r) => r.name },
  { label: 'Mobile', render: (r) => r.mobile },
  { label: 'Email', render: (r) => r.email || '-' },
  { label: 'Class Type', render: (r) => (r.class_type ? r.class_type.charAt(0) + r.class_type.slice(1).toLowerCase() : '-') },
  { label: 'Address', render: (r) => r.address || '-' },
  { label: 'Paid Orders', render: (r) => r.paid_orders },
  { label: 'Registered', sort: 'date', render: (r) => fmtDate(r.created_at) },
];

export default function AdminCandidates() {
  const list = useAdminList(fetchCandidates, 'candidates', { sort: 'date', dir: 'desc' });
  return (
    <div>
      <h2>Registered Candidates</h2>
      <AdminTable columns={columns} list={list} searchPlaceholder="Search name, mobile or email" emptyText="No candidates registered yet." />
    </div>
  );
}