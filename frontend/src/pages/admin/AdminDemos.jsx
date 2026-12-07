import { useState } from 'react';
import { useDispatch } from 'react-redux';
import AdminTable from '../../components/admin/AdminTable';
import useAdminList from '../../utils/useAdminList';
import { fetchDemos, setDemoStatus } from '../../features/admin/adminThunks';
import { fmtDateTime } from '../../utils/format';

export default function AdminDemos() {
  const dispatch = useDispatch();
  const list = useAdminList(fetchDemos, 'demos', { sort: 'date', dir: 'desc' });
  const [actionError, setActionError] = useState('');

  const setStatus = async (row, status) => {
    if (row.status === status) return; // only one box can be ticked at a time
    setActionError('');
    try {
      await dispatch(setDemoStatus({ id: row.id, status })).unwrap();
    } catch (errText) {
      setActionError(errText);
    }
  };

  const columns = [
    { label: 'Name', sort: 'name', render: (r) => r.name },
    { label: 'Mobile', render: (r) => r.mobile },
    { label: 'E-Mail', render: (r) => r.email || '-' },
    { label: 'Requested On', sort: 'date', render: (r) => fmtDateTime(r.created_at) },
    {
      label: 'Action',
      sort: 'status',
      render: (r) => (
        <div className="check-group">
          <label>
            <input type="checkbox" checked={r.status === 'CONTACTED'} onChange={() => setStatus(r, 'CONTACTED')} />
            Contacted
          </label>
          <label>
            <input type="checkbox" checked={r.status === 'NEW'} onChange={() => setStatus(r, 'NEW')} />
            Not Contacted
          </label>
        </div>
      ),
    },
  ];

  return (
    <div>
      <h2>Demo Requests</h2>
      {actionError && <p className="msg msg-error">{actionError}</p>}
      <AdminTable columns={columns} list={list} searchPlaceholder="Search name or mobile" emptyText="No demo requests yet." />
    </div>
  );
}