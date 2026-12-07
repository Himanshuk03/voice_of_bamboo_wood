// import { useState } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import { useNavigate } from 'react-router-dom';
// import Modal from './Modal';
// import { closeLogin, setLoginMode, setLoginPurpose } from '../app/uiSlice';
// import { sendOtp, verifyOtp } from '../features/auth/authThunks';
// import { resetOtpFlow } from '../features/auth/authSlice';

// const emptyForm = {
//   mobile: '', otp: '', name: '', email: '', address: '', class_type: '', shop_name: '',
// };

// export default function LoginPopup() {
//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const { loginOpen, loginMode, loginPurpose } = useSelector((s) => s.ui);
//   const { loading, error, otpSent } = useSelector((s) => s.auth);
//   const [form, setForm] = useState(emptyForm);

//   if (!loginOpen) return null;

//   const isAdmin = loginMode === 'ADMIN';
//   const isSeller = loginMode === 'SELLER';
//   const isRegister = !isAdmin && loginPurpose === 'REGISTER';
//   const purpose = isRegister ? 'REGISTER' : 'LOGIN';
//   const setField = (key) => (e) => setForm({ ...form, [key]: e.target.value });

//   const close = () => {
//     dispatch(closeLogin());
//     dispatch(resetOtpFlow());
//     setForm(emptyForm);
//   };

//   const switchMode = (mode) => {
//     if (mode === loginMode) return;
//     dispatch(setLoginMode(mode));
//     dispatch(resetOtpFlow());
//   };

//   const switchPurpose = (p) => {
//     if (p === loginPurpose) return;
//     dispatch(setLoginPurpose(p));
//     dispatch(resetOtpFlow());
//   };

//   const handleSend = (e) => {
//     e.preventDefault();
//     dispatch(
//       sendOtp({
//         mobile: form.mobile,
//         account_type: loginMode,
//         purpose,
//         email: isRegister ? form.email.trim() : '',
//       })
//     );
//   };

//   const handleVerify = (e) => {
//     e.preventDefault();
//     const payload = { mobile: form.mobile, otp: form.otp, account_type: loginMode, purpose };
//     if (isRegister) {
//       payload.name = form.name.trim();
//       payload.email = form.email.trim();
//       if (isSeller) {
//         payload.shop_name = form.shop_name.trim();
//       } else {
//         payload.address = form.address;
//         payload.class_type = form.class_type;
//       }
//     }
//     dispatch(verifyOtp(payload))
//       .unwrap()
//       .then((user) => {
//         close();
//         if (user.role === 'SELLER') navigate('/seller/products');
//         else if (user.role === 'ADMIN') navigate('/admin/demos'); // Admin lands on Demo-Requests
//       })
//       .catch(() => {});
//   };

//   const title = isAdmin
//     ? 'Admin Login'
//     : `${isSeller ? 'Seller' : 'Candidate'} ${isRegister ? 'Registration' : 'Login'}`;

//   return (
//     <Modal title={title} onClose={close}>
//       {!isAdmin && (
//         <>
//           <div className="tabs">
//             <button type="button" className={!isSeller ? 'tab active' : 'tab'} onClick={() => switchMode('CANDIDATE')}>
//               Candidate
//             </button>
//             <button type="button" className={isSeller ? 'tab active' : 'tab'} onClick={() => switchMode('SELLER')}>
//               Seller (Partner)
//             </button>
//           </div>
//           <div className="tabs">
//             <button type="button" className={!isRegister ? 'tab active' : 'tab'} onClick={() => switchPurpose('LOGIN')}>
//               Login
//             </button>
//             <button type="button" className={isRegister ? 'tab active' : 'tab'} onClick={() => switchPurpose('REGISTER')}>
//               New? Register
//             </button>
//           </div>
//         </>
//       )}

//       {!otpSent ? (
//         <form onSubmit={handleSend}>
//           {isRegister && (
//             <div className="field">
//               <label>Your Name *</label>
//               <input value={form.name} onChange={setField('name')} minLength={2} maxLength={100} required />
//             </div>
//           )}

//           <div className="field">
//             <label>{isAdmin ? 'Admin Mobile Number *' : 'Mobile Number *'}</label>
//             <input
//               type="tel"
//               inputMode="numeric"
//               maxLength={10}
//               placeholder="10-digit mobile number"
//               value={form.mobile}
//               onChange={(e) => setForm({ ...form, mobile: e.target.value.replace(/\D/g, '') })}
//               pattern="[6-9][0-9]{9}"
//               title="Enter a valid 10-digit mobile number"
//               required
//             />
//           </div>

//           {isRegister && (
//             <>
//               <div className="field">
//                 <label>Email (optional)</label>
//                 <input type="email" value={form.email} onChange={setField('email')} maxLength={150} />
//               </div>

//               {isSeller ? (
//                 <>
//                   <div className="field">
//                     <label>Shop / Brand Name *</label>
//                     <input value={form.shop_name} onChange={setField('shop_name')} minLength={2} maxLength={150} required />
//                   </div>
//                   <p className="msg msg-info">
//                     After registering you will complete your profile (PAN, Aadhaar and address). Our admin then
//                     approves your seller account.
//                   </p>
//                 </>
//               ) : (
//                 <>
//                   <div className="field">
//                     <label>Current Address (optional)</label>
//                     <textarea rows={2} value={form.address} onChange={setField('address')} maxLength={500} />
//                   </div>
//                   <div className="field">
//                     <label>Class Type</label>
//                     <select value={form.class_type} onChange={setField('class_type')}>
//                       <option value="">Select</option>
//                       <option value="ONLINE">Online</option>
//                       <option value="OFFLINE">Offline</option>
//                     </select>
//                   </div>
//                 </>
//               )}
//             </>
//           )}

//           {error && <p className="msg msg-error">{error}</p>}
//           <button className="btn btn-primary" disabled={loading}>
//             {loading ? 'Sending...' : 'Send OTP'}
//           </button>
//         </form>
//       ) : (
//         <form onSubmit={handleVerify}>
//           <p className="msg msg-info">
//             OTP sent to {form.mobile}.{' '}
//             <button type="button" className="link-btn" onClick={() => dispatch(resetOtpFlow())}>
//               Change details
//             </button>
//           </p>
//           <div className="field">
//             <label>Enter OTP *</label>
//             <input
//               inputMode="numeric"
//               maxLength={6}
//               placeholder="6-digit OTP"
//               value={form.otp}
//               onChange={(e) => setForm({ ...form, otp: e.target.value.replace(/\D/g, '') })}
//               required
//             />
//           </div>
//           {error && <p className="msg msg-error">{error}</p>}
//           <button className="btn btn-primary" disabled={loading}>
//             {loading ? 'Please wait...' : isRegister ? 'Register & Login' : 'Login'}
//           </button>
//         </form>
//       )}

//       <p className="admin-link-row">
//         {isAdmin ? (
//           <button type="button" className="link-btn" onClick={() => switchMode('CANDIDATE')}>
//             ← Back to Candidate / Seller login
//           </button>
//         ) : (
//           <button type="button" className="link-btn admin-link" onClick={() => switchMode('ADMIN')}>
//             Admin Login
//           </button>
//         )}
//       </p>
//     </Modal>
//   );
// }



import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import Modal from './Modal';
import { closeLogin, setLoginMode, setLoginPurpose } from '../app/uiSlice';
import { sendOtp, verifyOtp } from '../features/auth/authThunks';
import { resetOtpFlow } from '../features/auth/authSlice';

const emptyForm = {
  mobile: '', otp: '', name: '', email: '', address: '', class_type: '', shop_name: '',
};

export default function LoginPopup() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loginOpen, loginMode, loginPurpose } = useSelector((s) => s.ui);
  const { loading, error, otpSent } = useSelector((s) => s.auth);
  const [form, setForm] = useState(emptyForm);

  if (!loginOpen) return null;

  const isAdmin = loginMode === 'ADMIN';
  const isSeller = loginMode === 'SELLER';
  const isRegister = !isAdmin && loginPurpose === 'REGISTER';
  const purpose = isRegister ? 'REGISTER' : 'LOGIN';
  const setField = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const close = () => {
    dispatch(closeLogin());
    dispatch(resetOtpFlow());
    setForm(emptyForm);
  };

  const goCandidate = () => {
    dispatch(setLoginMode('CANDIDATE'));
    dispatch(setLoginPurpose('LOGIN'));
    dispatch(resetOtpFlow());
  };
  const goSeller = () => {
    dispatch(setLoginMode('SELLER'));
    dispatch(setLoginPurpose('REGISTER'));
    dispatch(resetOtpFlow());
  };
  const goAdmin = () => {
    dispatch(setLoginMode('ADMIN'));
    dispatch(resetOtpFlow());
  };

  const switchPurpose = (p) => {
    if (p === loginPurpose) return;
    dispatch(setLoginPurpose(p));
    dispatch(resetOtpFlow());
  };

  const handleSend = (e) => {
    e.preventDefault();
    dispatch(
      sendOtp({
        mobile: form.mobile,
        account_type: loginMode,
        purpose,
        email: isRegister || isAdmin ? form.email.trim() : '',
      })
    );
  };

  const handleVerify = (e) => {
    e.preventDefault();
    const payload = { mobile: form.mobile, otp: form.otp, account_type: loginMode, purpose };
    if (isAdmin) payload.email = form.email.trim();
    if (isRegister) {
      payload.name = form.name.trim();
      payload.email = form.email.trim();
      if (isSeller) {
        payload.shop_name = form.shop_name.trim();
      } else {
        payload.address = form.address;
        payload.class_type = form.class_type;
      }
    }
    dispatch(verifyOtp(payload))
      .unwrap()
      .then((user) => {
        close();
        if (user.role === 'SELLER') navigate('/seller/products');
        else if (user.role === 'ADMIN') navigate('/admin/demos');
      })
      .catch(() => {});
  };

  const title = isAdmin
    ? 'Admin Login'
    : `${isSeller ? 'Seller' : 'Candidate'} ${isRegister ? 'Registration' : 'Login'}`;

  return (
    <Modal title={title} onClose={close}>
      {!isAdmin && (
        <div className="tabs">
          <button type="button" className={!isRegister ? 'tab active' : 'tab'} onClick={() => switchPurpose('LOGIN')}>
            Login
          </button>
          <button type="button" className={isRegister ? 'tab active' : 'tab'} onClick={() => switchPurpose('REGISTER')}>
            New? Register
          </button>
        </div>
      )}

      {!otpSent ? (
        <form onSubmit={handleSend}>
          {isRegister && (
            <div className="field">
              <label>Your Name *</label>
              <input value={form.name} onChange={setField('name')} minLength={2} maxLength={100} required />
            </div>
          )}

          <div className="field">
            <label>{isAdmin ? 'Admin Mobile Number *' : 'Mobile Number *'}</label>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="10-digit mobile number"
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value.replace(/\D/g, '') })}
              pattern="[6-9][0-9]{9}"
              title="Enter a valid 10-digit mobile number"
              required
            />
          </div>

          {(isRegister || isAdmin) && (
            <div className="field">
              <label>Email (optional)</label>
              <input type="email" value={form.email} onChange={setField('email')} maxLength={150} />
              {isAdmin && <small className="hint">If you type an email, both mobile and email are checked.</small>}
            </div>
          )}

          {isRegister && isSeller && (
            <>
              <div className="field">
                <label>Shop / Brand Name *</label>
                <input value={form.shop_name} onChange={setField('shop_name')} minLength={2} maxLength={150} required />
              </div>
              <p className="msg msg-info">
                After registering you will complete your profile (PAN, Aadhaar, address and bank details). Our admin
                then approves your seller account.
              </p>
            </>
          )}

          {isRegister && !isSeller && (
            <>
              <div className="field">
                <label>Current Address (optional)</label>
                <textarea rows={2} value={form.address} onChange={setField('address')} maxLength={500} />
              </div>
              <div className="field">
                <label>Class Type</label>
                <select value={form.class_type} onChange={setField('class_type')}>
                  <option value="">Select</option>
                  <option value="ONLINE">Online</option>
                  <option value="OFFLINE">Offline</option>
                </select>
              </div>
            </>
          )}

          {error && <p className="msg msg-error">{error}</p>}
          <button className="btn btn-primary" disabled={loading}>
            {loading ? 'Sending...' : 'Send OTP'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerify}>
          <p className="msg msg-info">
            OTP sent to {form.mobile}.{' '}
            <button type="button" className="link-btn" onClick={() => dispatch(resetOtpFlow())}>
              Change details
            </button>
          </p>
          <div className="field">
            <label>Enter OTP *</label>
            <input
              inputMode="numeric"
              maxLength={6}
              placeholder="6-digit OTP"
              value={form.otp}
              onChange={(e) => setForm({ ...form, otp: e.target.value.replace(/\D/g, '') })}
              required
            />
          </div>
          {error && <p className="msg msg-error">{error}</p>}
          <button className="btn btn-primary" disabled={loading}>
            {loading ? 'Please wait...' : isRegister ? 'Register & Login' : 'Login'}
          </button>
        </form>
      )}

      <div className="popup-links">
        {(isSeller || isAdmin) && (
          <button type="button" className="link-btn" onClick={goCandidate}>
            ← Candidate Login
          </button>
        )}
        {!isSeller && (
          <button type="button" className="link-btn" onClick={goSeller}>
            Seller New? Register or Login
          </button>
        )}
        {!isAdmin && (
          <button type="button" className="link-btn" onClick={goAdmin}>
            Admin Login
          </button>
        )}
      </div>
    </Modal>
  );
}