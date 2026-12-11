import { useState } from 'react';
import { useDispatch } from 'react-redux';
import AdminTable from '../../components/admin/AdminTable';
import useAdminList from '../../utils/useAdminList';
import { fetchSellers, setSellerStatus, deleteSeller } from '../../features/admin/adminThunks';
import { fmtDate, STATUS_LABEL, STATUS_CLASS } from '../../utils/format';
import BankMiniTable from '../../components/admin/BankMiniTable';

import ProofCell from '../../components/admin/ProofCell';

export default function AdminSellers() {
  const dispatch = useDispatch();
  const list = useAdminList(fetchSellers, 'sellers', { sort: 'date', dir: 'desc' });
  const [actionError, setActionError] = useState('');

  const change = async (seller, status) => {
    const word = status === 'APPROVED' ? 'Approve (PASS)' : 'Put on HOLD';
    if (!window.confirm(`${word}: "${seller.shop_name}"?`)) return;
    setActionError('');
    try {
      await dispatch(setSellerStatus({ id: seller.id, status })).unwrap();
    } catch (errText) {
      setActionError(errText);
    }
  };

    const remove = async (seller) => {
    if (!window.confirm(`DELETE seller "${seller.shop_name}" and all their products? This cannot be undone.`)) return;
    setActionError('');
    try {
      await dispatch(deleteSeller(seller.id)).unwrap();
    } catch (errText) {
      setActionError(errText);
    }
  };

  const columns = [
    { label: 'Shop', sort: 'shop', render: (r) => r.shop_name },
    { label: 'Name', sort: 'name', render: (r) => r.name },
    { label: 'Mobile', render: (r) => r.mobile },
    { label: 'Email', render: (r) => r.email || '-' },
    { label: 'PAN', render: (r) => (r.pan_last4 ? `XXXXXX${r.pan_last4}` : '-') },
    { label: 'Aadhaar', render: (r) => (r.aadhaar_last4 ? `XXXX XXXX ${r.aadhaar_last4}` : '-') },
    { label: 'City / State', render: (r) => (r.cur_city ? `${r.cur_city}, ${r.cur_state}` : '-') },
    {
      label: 'KYC',
      render: (r) => (
        <span className={`badge ${r.profile_completed ? 'badge-green' : 'badge-orange'}`}>
          {r.profile_completed ? 'Complete' : 'Incomplete'}
        </span>
      ),
    },
    { label: 'Bank Details', render: (r) => <BankMiniTable seller={r} /> },

        { label: 'Address Proof', render: (r) => <ProofCell seller={r} /> },
    {
      label: 'Ships From',
      render: (r) => (r.ship_from === 'CURRENT' ? 'Current address' : r.ship_from === 'PERMANENT' ? 'Permanent address' : '-'),
    },

    { label: 'Products', render: (r) => r.product_count },
    { label: 'Registered', sort: 'date', render: (r) => fmtDate(r.created_at) },
    {
      label: 'Status',
      sort: 'status',
      render: (r) => <span className={`badge ${STATUS_CLASS[r.approval_status]}`}>{STATUS_LABEL[r.approval_status]}</span>,
    },
    {
      label: 'Action',
      render: (r) => (
        <div className="row-actions">
          {r.approval_status !== 'APPROVED' && (
            <button
              className="btn btn-primary btn-sm"
                            disabled={!r.profile_completed || !r.bank_count || !r.proof_count}
              title={r.profile_completed && r.bank_count && r.proof_count ? '' : 'Seller must complete KYC, add an address proof and a bank account first'}
              onClick={() => change(r, 'APPROVED')}
            >
              Approve
            </button>
          )}
          {r.approval_status !== 'BLOCKED' && (
            <button className="btn btn-danger btn-sm" onClick={() => change(r, 'BLOCKED')}>Hold</button>
          )}
                    <button className="btn btn-outline btn-sm" onClick={() => remove(r)}>Delete</button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <h2>Registered Sellers</h2>
      {actionError && <p className="msg msg-error">{actionError}</p>}
      <AdminTable columns={columns} list={list} searchPlaceholder="Search shop, name, mobile or email" emptyText="No sellers registered yet." />
    </div>
  );
}