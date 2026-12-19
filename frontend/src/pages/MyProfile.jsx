import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchCandidateProfile, saveCandidateProfile, sendEmailCode, verifyEmailCode,
} from '../features/candidate/candidateThunks';
import { fetchMe } from '../features/auth/authThunks';
import { INDIA_STATES, citiesOf } from '../utils/indiaLocations';

function EmailBox({ profile }) {
  const dispatch = useDispatch();
  const verified = !!(profile.email && profile.email_verified);
  const [email, setEmail] = useState(profile.email || '');
  const [editing, setEditing] = useState(!verified);
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const send = async () => {
    setMsg({ type: '', text: '' });
    setBusy(true);
    try {
      await dispatch(sendEmailCode(email.trim().toLowerCase())).unwrap();
      setSent(true);
      setMsg({ type: 'info', text: `A 6-digit code was sent to ${email.trim()}. It is valid for 10 minutes. Check your spam folder too.` });
    } catch (m) {
      setMsg({ type: 'error', text: m });
    } finally {
      setBusy(false);
    }
  };

  const verify = async () => {
    setMsg({ type: '', text: '' });
    setBusy(true);
    try {
      await dispatch(verifyEmailCode(code)).unwrap();
      setSent(false);
      setCode('');
      setEditing(false);
      setMsg({ type: 'success', text: 'Email verified. You can now buy flutes.' });
    } catch (m) {
      setMsg({ type: 'error', text: m });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="email-box">
      {verified && !editing ? (
        <div className="field">
          <label>Email *</label>
          <input value={profile.email} disabled readOnly />
          <span className="badge badge-green">✔ Verified</span>
          <button type="button" className="link-btn" onClick={() => { setEditing(true); setEmail(''); setMsg({ type: '', text: '' }); }}>
            Change email
          </button>
        </div>
      ) : (
        <>
          <div className="field">
            <label>Email * (compulsory to buy flutes)</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={150} placeholder="you@example.com" />
            {profile.email && !profile.email_verified && <span className="badge badge-orange">Not verified</span>}
            <button type="button" className="btn btn-outline btn-sm" disabled={busy || !email.trim()} onClick={send}>
              {busy && !sent ? 'Sending...' : sent ? 'Send code again' : 'Send verification code'}
            </button>
          </div>
          {sent && (
            <div className="field">
              <label>Enter the 6-digit code</label>
              <input
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                placeholder="6-digit code"
              />
              <button type="button" className="btn btn-primary btn-sm" disabled={busy || code.length !== 6} onClick={verify}>
                {busy ? 'Verifying...' : 'Verify email'}
              </button>
            </div>
          )}
          {verified && (
            <button type="button" className="link-btn" onClick={() => { setEditing(false); setSent(false); setMsg({ type: '', text: '' }); }}>
              Cancel
            </button>
          )}
        </>
      )}
      {msg.text && <p className={`msg ${msg.type === 'error' ? 'msg-error' : msg.type === 'success' ? 'msg-success' : 'msg-info'}`}>{msg.text}</p>}
    </div>
  );
}

function ProfileForm({ profile }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    name: profile.name || '',
    class_type: profile.class_type || '',
    addr_line1: profile.addr_line1 || '',
    addr_line2: profile.addr_line2 || '',
    addr_state: profile.addr_state || '',
    addr_city: profile.addr_city || '',
    addr_pincode: profile.addr_pincode || '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const cities = useMemo(() => citiesOf(form.addr_state), [form.addr_state]);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSaved(false);
    setLoading(true);
    try {
      await dispatch(
        saveCandidateProfile({
          ...form,
          name: form.name.trim(),
          addr_line1: form.addr_line1.trim(),
          addr_line2: form.addr_line2.trim(),
        })
      ).unwrap();
      await dispatch(fetchMe()); // refresh the name in the navbar
      setSaved(true);
    } catch (m) {
      setError(m);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit}>
      {saved && <p className="msg msg-success">Profile saved.</p>}

      <h3 className="form-section">Account details</h3>
      <div className="form-grid">
        <div className="field">
          <label>Name *</label>
          <input value={form.name} onChange={set('name')} minLength={2} maxLength={100} required />
        </div>
        <div className="field">
          <label>Mobile</label>
          <input value={profile.mobile} disabled readOnly />
          <small className="hint">Your login number. It cannot be changed.</small>
        </div>
        <div className="field span2">
          <EmailBox profile={profile} />
        </div>
        <div className="field">
          <label>Class Type</label>
          <select value={form.class_type} onChange={set('class_type')}>
            <option value="">Select</option>
            <option value="ONLINE">Online</option>
            <option value="OFFLINE">Offline</option>
          </select>
        </div>
      </div>

      <h3 className="form-section">Current address</h3>
      <div className="form-grid">
        <div className="field span2">
          <label>Address Line 1 *</label>
          <input value={form.addr_line1} onChange={set('addr_line1')} minLength={3} maxLength={200} required />
        </div>
        <div className="field span2">
          <label>Address Line 2</label>
          <input value={form.addr_line2} onChange={set('addr_line2')} maxLength={200} />
        </div>
        <div className="field">
          <label>State *</label>
          <select value={form.addr_state} onChange={(e) => setForm({ ...form, addr_state: e.target.value, addr_city: '' })} required>
            <option value="">Select state</option>
            {INDIA_STATES.map((s) => (
              <option key={s.code} value={s.name}>{s.name}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>City *</label>
          <select value={form.addr_city} onChange={set('addr_city')} disabled={!form.addr_state} required>
            <option value="">{form.addr_state ? 'Select city' : 'Select state first'}</option>
            {cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Pin Code *</label>
          <input
            inputMode="numeric"
            maxLength={6}
            pattern="[1-9][0-9]{5}"
            title="Enter a valid 6-digit pin code"
            value={form.addr_pincode}
            onChange={(e) => setForm({ ...form, addr_pincode: e.target.value.replace(/\D/g, '') })}
            required
          />
        </div>
      </div>

      {error && <p className="msg msg-error">{error}</p>}
      <button className="btn btn-primary update-btn" disabled={loading}>
        {loading ? 'Saving...' : 'Save Profile'}
      </button>
    </form>
  );
}

export default function MyProfile() {
  const dispatch = useDispatch();
  const { profile, loaded, error } = useSelector((s) => s.candidate);

  useEffect(() => {
    dispatch(fetchCandidateProfile());
  }, [dispatch]);

  if (!loaded) return <p>Loading...</p>;
  if (error || !profile) return <p className="msg msg-error">{error || 'Profile not found.'}</p>;

  const ready = profile.email && profile.email_verified && profile.addr_line1;

  return (
    <div className="profile-page">
      <div className="page-head">
        <h2>My Profile</h2>
        <span className={`badge ${ready ? 'badge-green' : 'badge-orange'}`}>
          {ready ? 'Ready to buy' : 'Incomplete'}
        </span>
      </div>
      {!ready && (
        <p className="msg msg-info">
          To buy flutes please add your address and a verified email. The email is used for your order and payment details.
        </p>
      )}
      {/* The email box refreshes by itself, the form keeps what you typed */}
      <ProfileForm key={profile.id} profile={profile} />
    </div>
  );
}