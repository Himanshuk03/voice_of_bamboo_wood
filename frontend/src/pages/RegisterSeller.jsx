// import { useEffect, useState } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import { Link } from 'react-router-dom';
// import { openLogin } from '../app/uiSlice';
// import { fetchApplication, applySeller } from '../features/seller/sellerThunks';

// export default function RegisterSeller() {
//   const dispatch = useDispatch();
//   const { user, initialized } = useSelector((s) => s.auth);
//   const { application, applicationLoaded } = useSelector((s) => s.seller);
//   const [form, setForm] = useState({ shop_name: '', email: '' });
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');

//   useEffect(() => {
//     if (user?.role === 'CANDIDATE') dispatch(fetchApplication());
//   }, [user, dispatch]);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError('');
//     try {
//       await dispatch(
//         applySeller({ shop_name: form.shop_name.trim(), email: form.email.trim() })
//       ).unwrap();
//     } catch (errText) {
//       setError(errText);
//     } finally {
//       setLoading(false);
//     }
//   };

//   let content;
//   if (!initialized) {
//     content = <p>Loading...</p>;
//   } else if (!user) {
//     content = (
//       <>
//         <p>Please login with your mobile number first. Then you can apply as a seller.</p>
//         <button className="btn btn-primary btn-sm" onClick={() => dispatch(openLogin())}>
//           Login / Register
//         </button>
//       </>
//     );
//   } else if (user.role === 'SELLER') {
//     content = (
//       <p>
//         You are an approved seller. <Link to="/seller/products">Go to My Product List</Link>
//       </p>
//     );
//   } else if (user.role === 'ADMIN') {
//     content = <p>Admin accounts cannot apply as a seller.</p>;
//   } else if (!applicationLoaded) {
//     content = <p>Loading...</p>;
//   } else if (application?.approval_status === 'PENDING') {
//     content = (
//       <p className="msg msg-info">
//         Your application for "{application.shop_name}" is pending admin approval.
//       </p>
//     );
//   } else if (application?.approval_status === 'BLOCKED') {
//     content = (
//       <p className="msg msg-error">
//         Your seller application was not approved. Please contact support.
//       </p>
//     );
//   } else if (application?.approval_status === 'APPROVED') {
//     content = (
//       <p className="msg msg-success">
//         Approved! Please refresh the page to see your seller menu.
//       </p>
//     );
//   } else {
//     content = (
//       <form onSubmit={handleSubmit}>
//         <div className="field">
//           <label>Shop / Brand Name *</label>
//           <input
//             value={form.shop_name}
//             onChange={(e) => setForm({ ...form, shop_name: e.target.value })}
//             minLength={2}
//             maxLength={150}
//             required
//           />
//         </div>
//         <div className="field">
//           <label>Email (optional)</label>
//           <input
//             type="email"
//             value={form.email}
//             onChange={(e) => setForm({ ...form, email: e.target.value })}
//             maxLength={150}
//           />
//         </div>
//         {error && <p className="msg msg-error">{error}</p>}
//         <button className="btn btn-primary" disabled={loading}>
//           {loading ? 'Submitting...' : 'Apply as Seller'}
//         </button>
//       </form>
//     );
//   }

//   return (
//     <div className="narrow-card">
//       <h2>Register as Seller</h2>
//       {content}
//     </div>
//   );
// }




import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { openLogin } from '../app/uiSlice';

export default function RegisterSeller() {
  const dispatch = useDispatch();
  const { user, initialized } = useSelector((s) => s.auth);

  let content;
  if (!initialized) {
    content = <p>Loading...</p>;
  } else if (!user) {
    content = (
      <>
        <p>
          Sell your flutes on Voice of Bamboo Wood. Register with your mobile number as a partner seller.
        </p>
        <button className="btn btn-primary" onClick={() => dispatch(openLogin('SELLER'))}>
          Register / Login as Seller
        </button>
      </>
    );
  } else if (user.role === 'SELLER') {
    content = (
      <p>
        You are logged in as a seller. <Link to="/seller/products">Go to My Product List</Link>
      </p>
    );
  } else {
    content = (
      <p className="msg msg-info">
        You are logged in as a {user.role.toLowerCase()}. To become a seller, please logout and register with a different mobile number on the Seller tab.
      </p>
    );
  }

  return (
    <div className="narrow-card">
      <h2>Become a Seller</h2>
      {content}
    </div>
  );
}