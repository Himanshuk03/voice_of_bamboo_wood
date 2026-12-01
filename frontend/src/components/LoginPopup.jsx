// import { useState } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import Modal from './Modal';
// import { closeLogin } from '../app/uiSlice';
// import { sendOtp, verifyOtp } from '../features/auth/authThunks';
// import { resetOtpFlow } from '../features/auth/authSlice';

// const emptyForm = { mobile: '', email: '', otp: '', name: '', address: '', class_type: '' };

// export default function LoginPopup() {
//   const dispatch = useDispatch();
//   const { loginOpen } = useSelector((s) => s.ui);
//   const { loading, error, otpSent, isNewUser } = useSelector((s) => s.auth);
//   const [form, setForm] = useState(emptyForm);

//   if (!loginOpen) return null;

//   const setField = (key) => (e) => setForm({ ...form, [key]: e.target.value });

//   const close = () => {
//     dispatch(closeLogin());
//     dispatch(resetOtpFlow());
//     setForm(emptyForm);
//   };

//   const handleSend = (e) => {
//     e.preventDefault();
//     const payload = { mobile: form.mobile };
//     const trimmedEmail = form.email.trim();
//     if (trimmedEmail) {
//       payload.email = trimmedEmail;
//     }
//     dispatch(sendOtp(payload));
//   };

//   const handleVerify = (e) => {
//     e.preventDefault();
//     const payload = { mobile: form.mobile, otp: form.otp };
//     const trimmedEmail = form.email.trim();
//     if (trimmedEmail) {
//       payload.email = trimmedEmail;
//     }
//     if (isNewUser) {
//       payload.name = form.name.trim();
//       payload.address = form.address;
//       payload.class_type = form.class_type;
//     }
//     dispatch(verifyOtp(payload))
//       .unwrap()
//       .then(close)
//       .catch(() => {});
//   };

//   return (
//     <Modal title="Login / Register" onClose={close}>
//       {!otpSent ? (
//         <form onSubmit={handleSend}>
//           <div className="field">
//             <label>Mobile Number *</label>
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
//           <div className="field">
//             <label>Email (optional)</label>
//             <input
//               type="email"
//               placeholder="you@example.com"
//               value={form.email}
//               onChange={setField('email')}
//               maxLength={150}
//             />
//           </div>
//           {error && <p className="msg msg-error">{error}</p>}
//           <button className="btn btn-primary" disabled={loading}>
//             {loading ? 'Sending...' : 'Send OTP'}
//           </button>
//         </form>
//       ) : (
//         <form onSubmit={handleVerify}>
//           <p className="msg msg-info">
//             OTP sent to {form.email.trim() ? `${form.email.trim()} & ${form.mobile}` : form.mobile}.{' '}
//             <button type="button" className="link-btn" onClick={() => dispatch(resetOtpFlow())}>
//               Change details
//             </button>
//           </p>

//           {isNewUser ? (
//             <>
//               <div className="field">
//                 <label>Your Name *</label>
//                 <input value={form.name} onChange={setField('name')} minLength={2} maxLength={100} required />
//               </div>
//               <div className="field">
//                 <label>Email (optional)</label>
//                 <input
//                   type="email"
//                   placeholder="you@example.com"
//                   value={form.email}
//                   onChange={setField('email')}
//                   maxLength={150}
//                 />
//               </div>
//               <div className="field">
//                 <label>Current Address (optional)</label>
//                 <textarea rows={2} value={form.address} onChange={setField('address')} maxLength={500} />
//               </div>
//               <div className="field">
//                 <label>Class Type</label>
//                 <select value={form.class_type} onChange={setField('class_type')}>
//                   <option value="">Select</option>
//                   <option value="ONLINE">Online</option>
//                   <option value="OFFLINE">Offline</option>
//                 </select>
//               </div>
//             </>
//           ) : (
//             <div className="field">
//               <label>Email (optional)</label>
//               <input
//                 type="email"
//                 placeholder="you@example.com"
//                 value={form.email}
//                 onChange={setField('email')}
//                 maxLength={150}
//               />
//             </div>
//           )}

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
//             {loading ? 'Verifying...' : isNewUser ? 'Register & Login' : 'Login'}
//           </button>
//         </form>
//       )}
//     </Modal>
//   );
// }




import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import Modal from './Modal';
import { closeLogin, setLoginMode } from '../app/uiSlice';
import { sendOtp, verifyOtp } from '../features/auth/authThunks';
import { resetOtpFlow } from '../features/auth/authSlice';

const emptyForm = {
  mobile: '',
  otp: '',
  name: '',
  address: '',
  class_type: '',
  shop_name: '',
  email: '',
};

export default function LoginPopup() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loginOpen, loginMode } = useSelector((s) => s.ui);
  const { loading, error, otpSent, isNewUser } = useSelector((s) => s.auth);
  const [form, setForm] = useState(emptyForm);

  if (!loginOpen) return null;

  const isSeller = loginMode === 'SELLER';
  const setField = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const close = () => {
    dispatch(closeLogin());
    dispatch(resetOtpFlow());
    setForm(emptyForm);
  };

  const switchMode = (mode) => {
    if (mode === loginMode) return;
    dispatch(setLoginMode(mode));
    dispatch(resetOtpFlow());
  };

  const handleSend = (e) => {
    e.preventDefault();
    dispatch(sendOtp({ mobile: form.mobile, account_type: loginMode }));
  };

  const handleVerify = (e) => {
    e.preventDefault();
    const payload = { mobile: form.mobile, otp: form.otp, account_type: loginMode };
    if (isNewUser) {
      payload.name = form.name.trim();
      payload.address = form.address;
      if (isSeller) {
        payload.shop_name = form.shop_name.trim();
        payload.email = form.email.trim();
      } else {
        payload.class_type = form.class_type;
      }
    }
    dispatch(verifyOtp(payload))
      .unwrap()
      .then((user) => {
        close();
        if (user.role === 'SELLER') navigate('/seller/products');
        else if (user.role === 'ADMIN') navigate('/admin/sellers');
      })
      .catch(() => {});
  };

  return (
    <Modal
      title={isSeller ? 'Seller Login / Register' : 'Candidate Login / Register'}
      onClose={close}
    >
      <div className="tabs">
        <button
          type="button"
          className={!isSeller ? 'tab active' : 'tab'}
          onClick={() => switchMode('CANDIDATE')}
        >
          Candidate
        </button>
        <button
          type="button"
          className={isSeller ? 'tab active' : 'tab'}
          onClick={() => switchMode('SELLER')}
        >
          Seller (Partner)
        </button>
      </div>

      {!otpSent ? (
        <form onSubmit={handleSend}>
          <div className="field">
            <label>Mobile Number *</label>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="10-digit mobile number"
              value={form.mobile}
              onChange={(e) =>
                setForm({ ...form, mobile: e.target.value.replace(/\D/g, '') })
              }
              pattern="[6-9][0-9]{9}"
              title="Enter a valid 10-digit mobile number"
              required
            />
          </div>
          {error && <p className="msg msg-error">{error}</p>}
          <button className="btn btn-primary" disabled={loading}>
            {loading ? 'Sending...' : 'Send OTP'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerify}>
          <p className="msg msg-info">
            OTP sent to {form.mobile}.{' '}
            <button
              type="button"
              className="link-btn"
              onClick={() => dispatch(resetOtpFlow())}
            >
              Change number
            </button>
          </p>

          {isNewUser && (
            <>
              <div className="field">
                <label>Your Name *</label>
                <input
                  value={form.name}
                  onChange={setField('name')}
                  minLength={2}
                  maxLength={100}
                  required
                />
              </div>

              {isSeller && (
                <>
                  <div className="field">
                    <label>Shop / Brand Name *</label>
                    <input
                      value={form.shop_name}
                      onChange={setField('shop_name')}
                      minLength={2}
                      maxLength={150}
                      required
                    />
                  </div>
                  <div className="field">
                    <label>Email (optional)</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={setField('email')}
                      maxLength={150}
                    />
                  </div>
                </>
              )}

              <div className="field">
                <label>
                  {isSeller ? 'Shop / Pickup Address' : 'Current Address (optional)'}
                </label>
                <textarea
                  rows={2}
                  value={form.address}
                  onChange={setField('address')}
                  maxLength={500}
                />
              </div>

              {!isSeller && (
                <div className="field">
                  <label>Class Type</label>
                  <select value={form.class_type} onChange={setField('class_type')}>
                    <option value="">Select</option>
                    <option value="ONLINE">Online</option>
                    <option value="OFFLINE">Offline</option>
                  </select>
                </div>
              )}

              {isSeller && (
                <p className="msg msg-info">
                  After registering, our admin will review and approve your seller account before you can list flutes.
                </p>
              )}
            </>
          )}

          <div className="field">
            <label>Enter OTP *</label>
            <input
              inputMode="numeric"
              maxLength={6}
              placeholder="6-digit OTP"
              value={form.otp}
              onChange={(e) =>
                setForm({ ...form, otp: e.target.value.replace(/\D/g, '') })
              }
              required
            />
          </div>
          {error && <p className="msg msg-error">{error}</p>}
          <button className="btn btn-primary" disabled={loading}>
            {loading ? 'Please wait...' : isNewUser ? 'Register & Login' : 'Login'}
          </button>
        </form>
      )}
    </Modal>
  );
}