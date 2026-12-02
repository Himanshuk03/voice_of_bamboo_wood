// import { useEffect, useState } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import { fetchSellers, setSellerStatus } from '../../features/admin/adminThunks';

// const statusClass = {
//   PENDING: 'badge-orange',
//   APPROVED: 'badge-green',
//   BLOCKED: 'badge-red',
// };

// export default function AdminSellers() {
//   const dispatch = useDispatch();
//   const { sellers, loading, error } = useSelector((s) => s.admin);
//   const [actionError, setActionError] = useState('');

//   useEffect(() => {
//     dispatch(fetchSellers());
//   }, [dispatch]);

//   const change = async (seller, status) => {
//     const word = status === 'APPROVED' ? 'Approve' : 'Block';
//     if (!window.confirm(`${word} seller "${seller.shop_name}"?`)) return;
//     setActionError('');
//     try {
//       await dispatch(setSellerStatus({ id: seller.id, status })).unwrap();
//     } catch (errText) {
//       setActionError(errText);
//     }
//   };

//   return (
//     <div>
//       <h2>Registered Sellers</h2>
//       {error && <p className="msg msg-error">{error}</p>}
//       {actionError && <p className="msg msg-error">{actionError}</p>}
//       {loading && <p>Loading...</p>}
//       {!loading && sellers.length === 0 && <p>No seller applications yet.</p>}

//       {sellers.length > 0 && (
//         <div className="table-wrap">
//           <table className="table">
//             <thead>
//               <tr>
//                 <th>Shop</th>
//                 <th>Name</th>
//                 <th>Mobile</th>
//                 <th>Email</th>
//                 <th>Products</th>
//                 <th>Applied</th>
//                 <th>Status</th>
//                 <th>Action</th>
//               </tr>
//             </thead>
//             <tbody>
//               {sellers.map((s) => (
//                 <tr key={s.id}>
//                   <td>{s.shop_name}</td>
//                   <td>{s.name}</td>
//                   <td>{s.mobile}</td>
//                   <td>{s.email || '-'}</td>
//                   <td>{s.product_count}</td>
//                   <td>{new Date(s.created_at).toLocaleDateString('en-IN')}</td>
//                   <td>
//                     <span className={`badge ${statusClass[s.approval_status]}`}>
//                       {s.approval_status}
//                     </span>
//                   </td>
//                   <td className="row-actions">
//                     {s.approval_status !== 'APPROVED' && (
//                       <button
//                         className="btn btn-primary btn-sm"
//                         onClick={() => change(s, 'APPROVED')}
//                       >
//                         Approve
//                       </button>
//                     )}
//                     {s.approval_status !== 'BLOCKED' && (
//                       <button
//                         className="btn btn-danger btn-sm"
//                         onClick={() => change(s, 'BLOCKED')}
//                       >
//                         Block
//                       </button>
//                     )}
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </div>
//   );
// }




import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSellers, setSellerStatus } from '../../features/admin/adminThunks';

const statusClass = { PENDING: 'badge-orange', APPROVED: 'badge-green', BLOCKED: 'badge-red' };

export default function AdminSellers() {
  const dispatch = useDispatch();
  const { sellers, loading, error } = useSelector((s) => s.admin);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    dispatch(fetchSellers());
  }, [dispatch]);

  const change = async (seller, status) => {
    const word = status === 'APPROVED' ? 'Approve' : 'Block';
    if (!window.confirm(`${word} seller "${seller.shop_name}"?`)) return;
    setActionError('');
    try {
      await dispatch(setSellerStatus({ id: seller.id, status })).unwrap();
    } catch (errText) {
      setActionError(errText);
    }
  };

  return (
    <div>
      <h2>Registered Sellers</h2>
      {error && <p className="msg msg-error">{error}</p>}
      {actionError && <p className="msg msg-error">{actionError}</p>}
      {loading && <p>Loading...</p>}
      {!loading && sellers.length === 0 && <p>No sellers registered yet.</p>}
      {sellers.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Shop</th>
                <th>Name</th>
                <th>Mobile</th>
                <th>Email</th>
                <th>PAN</th>
                <th>Aadhaar</th>
                <th>City / State</th>
                <th>KYC</th>
                <th>Products</th>
                <th>Registered</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {sellers.map((s) => (
                <tr key={s.id}>
                  <td>{s.shop_name}</td>
                  <td>{s.name}</td>
                  <td>{s.mobile}</td>
                  <td>{s.email || '-'}</td>
                  <td>{s.pan_last4 ? `XXXXXX${s.pan_last4}` : '-'}</td>
                  <td>{s.aadhaar_last4 ? `XXXX XXXX ${s.aadhaar_last4}` : '-'}</td>
                  <td>{s.cur_city ? `${s.cur_city}, ${s.cur_state}` : '-'}</td>
                  <td>
                    <span className={`badge ${s.profile_completed ? 'badge-green' : 'badge-orange'}`}>
                      {s.profile_completed ? 'Complete' : 'Incomplete'}
                    </span>
                  </td>
                  <td>{s.product_count}</td>
                  <td>{new Date(s.created_at).toLocaleDateString('en-IN')}</td>
                  <td><span className={`badge ${statusClass[s.approval_status]}`}>{s.approval_status}</span></td>
                  <td className="row-actions">
                    {s.approval_status !== 'APPROVED' && (
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={!s.profile_completed}
                        title={s.profile_completed ? '' : 'Seller has not completed the profile yet'}
                        onClick={() => change(s, 'APPROVED')}
                      >
                        Approve
                      </button>
                    )}
                    {s.approval_status !== 'BLOCKED' && (
                      <button className="btn btn-danger btn-sm" onClick={() => change(s, 'BLOCKED')}>Block</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}