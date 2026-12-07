// import { useState } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import Modal from './Modal';
// import { closeDemo } from '../app/uiSlice';
// import { requestDemo } from '../features/demo/demoThunks';

// const emptyDemo = { name: '', mobile: '', email: '' };

// export default function DemoPopup() {
//   const dispatch = useDispatch();
//   const { demoOpen } = useSelector((s) => s.ui);
//   const [form, setForm] = useState(emptyDemo);
//   const [loading, setLoading] = useState(false);
//   const [msg, setMsg] = useState({ type: '', text: '' });

//   if (!demoOpen) return null;

//   const close = () => {
//     dispatch(closeDemo());
//     setMsg({ type: '', text: '' });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setMsg({ type: '', text: '' });

//     const payload = {
//       name: form.name.trim(),
//       mobile: form.mobile,
//     };
//     if (form.email.trim()) {
//       payload.email = form.email.trim();
//     }

//     try {
//       const text = await dispatch(requestDemo(payload)).unwrap();
//       setMsg({ type: 'success', text });
//       setForm(emptyDemo);
//     } catch (errText) {
//       setMsg({ type: 'error', text: errText });
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <Modal title="Get a Free Demo Class" onClose={close}>
//       <form onSubmit={handleSubmit}>
//         <div className="field">
//           <label>Your Name *</label>
//           <input
//             value={form.name}
//             onChange={(e) => setForm({ ...form, name: e.target.value })}
//             minLength={2}
//             maxLength={100}
//             required
//           />
//         </div>
//         <div className="field">
//           <label>Mobile Number *</label>
//           <input
//             type="tel"
//             inputMode="numeric"
//             maxLength={10}
//             value={form.mobile}
//             onChange={(e) => setForm({ ...form, mobile: e.target.value.replace(/\D/g, '') })}
//             pattern="[6-9][0-9]{9}"
//             title="Enter a valid 10-digit mobile number"
//             required
//           />
//         </div>
//         <div className="field">
//           <label>Email (optional)</label>
//           <input
//             type="email"
//             placeholder="you@example.com"
//             value={form.email}
//             onChange={(e) => setForm({ ...form, email: e.target.value })}
//             maxLength={150}
//           />
//         </div>
//         {msg.text && (
//           <p className={`msg ${msg.type === 'success' ? 'msg-success' : 'msg-error'}`}>{msg.text}</p>
//         )}
//         <button className="btn btn-primary" disabled={loading}>
//           {loading ? 'Submitting...' : 'Request Demo'}
//         </button>
//       </form>
//     </Modal>
//   );
// }



import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Modal from './Modal';
import { closeDemo } from '../app/uiSlice';
import { requestDemo } from '../features/demo/demoThunks';

const empty = { name: '', mobile: '', email: '' };

export default function DemoPopup() {
  const dispatch = useDispatch();
  const { demoOpen } = useSelector((s) => s.ui);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  if (!demoOpen) return null;

  const close = () => {
    dispatch(closeDemo());
    setMsg({ type: '', text: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg({ type: '', text: '' });
    try {
      const text = await dispatch(
        requestDemo({ name: form.name.trim(), mobile: form.mobile, email: form.email.trim() })
      ).unwrap();
      setMsg({ type: 'success', text });
      setForm(empty);
    } catch (errText) {
      setMsg({ type: 'error', text: errText });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Get a Free Demo Class" onClose={close}>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Your Name *</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            minLength={2}
            maxLength={100}
            required
          />
        </div>
        <div className="field">
          <label>Mobile Number *</label>
          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value.replace(/\D/g, '') })}
            pattern="[6-9][0-9]{9}"
            title="Enter a valid 10-digit mobile number"
            required
          />
        </div>
        <div className="field">
          <label>Email (optional)</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            maxLength={150}
          />
        </div>
        {msg.text && (
          <p className={`msg ${msg.type === 'success' ? 'msg-success' : 'msg-error'}`}>{msg.text}</p>
        )}
        <button className="btn btn-primary" disabled={loading}>
          {loading ? 'Submitting...' : 'Request Demo'}
        </button>
      </form>
    </Modal>
  );
}