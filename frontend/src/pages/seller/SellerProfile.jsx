// import { useEffect, useMemo, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { Link } from "react-router-dom";
// import { State, City } from "country-state-city";
// import {
//   fetchApplication,
//   saveSellerProfile,
// } from "../../features/seller/sellerThunks";
// import BankSection from "./BankSection";

// const INDIA_STATES = State.getStatesOfCountry("IN")
//   .map((s) => ({ name: s.name, code: s.isoCode }))
//   .sort((a, b) => a.name.localeCompare(b.name));

// const citiesOf = (stateName) => {
//   const st = INDIA_STATES.find((s) => s.name === stateName);
//   if (!st) return [];
//   const names = City.getCitiesOfState("IN", st.code).map((c) => c.name);
//   return [...new Set(names)].sort((a, b) => a.localeCompare(b));
// };

// const emptyAddr = {
//   line1: "",
//   line2: "",
//   country: "India",
//   state: "",
//   city: "",
//   pincode: "",
// };

// const fromDb = (a, prefix) => ({
//   line1: a[`${prefix}_line1`] || "",
//   line2: a[`${prefix}_line2`] || "",
//   country: a[`${prefix}_country`] || "India",
//   state: a[`${prefix}_state`] || "",
//   city: a[`${prefix}_city`] || "",
//   pincode: a[`${prefix}_pincode`] || "",
// });

// function ReadOnly({ label, value, hint }) {
//   return (
//     <div className="field">
//       <label>{label}</label>
//       <input value={value || ""} disabled readOnly />
//       {hint && <small className="hint">{hint}</small>}
//     </div>
//   );
// }

// function AddressFields({ values, onChange, disabled, mobile }) {
//   const cities = useMemo(() => citiesOf(values.state), [values.state]);
//   const set = (key) => (e) => onChange(key, e.target.value);

//   return (
//     <div className="form-grid">
//       <div className="field span2">
//         <label>Address Line 1 *</label>
//         <input
//           value={values.line1}
//           onChange={set("line1")}
//           minLength={3}
//           maxLength={200}
//           disabled={disabled}
//           required
//         />
//       </div>
//       <div className="field span2">
//         <label>Address Line 2</label>
//         <input
//           value={values.line2}
//           onChange={set("line2")}
//           maxLength={200}
//           disabled={disabled}
//         />
//       </div>
//       <div className="field">
//         <label>Country *</label>
//         <select
//           value={values.country}
//           onChange={set("country")}
//           disabled={disabled}
//           required
//         >
//           <option value="India">India</option>
//         </select>
//       </div>
//       <div className="field">
//         <label>State *</label>
//         <select
//           value={values.state}
//           onChange={set("state")}
//           disabled={disabled}
//           required
//         >
//           <option value="">Select state</option>
//           {INDIA_STATES.map((s) => (
//             <option key={s.code} value={s.name}>
//               {s.name}
//             </option>
//           ))}
//         </select>
//       </div>
//       <div className="field">
//         <label>City *</label>
//         <select
//           value={values.city}
//           onChange={set("city")}
//           disabled={disabled || !values.state}
//           required
//         >
//           <option value="">
//             {values.state ? "Select city" : "Select state first"}
//           </option>
//           {cities.map((c) => (
//             <option key={c} value={c}>
//               {c}
//             </option>
//           ))}
//         </select>
//       </div>
//       <div className="field">
//         <label>Pin Code *</label>
//         <input
//           inputMode="numeric"
//           maxLength={6}
//           pattern="[1-9][0-9]{5}"
//           title="Enter a valid 6-digit pin code"
//           value={values.pincode}
//           onChange={(e) =>
//             onChange("pincode", e.target.value.replace(/\D/g, ""))
//           }
//           disabled={disabled}
//           required
//         />
//       </div>
//       <div className="field span2">
//         <ReadOnly label="Mobile" value={mobile} />
//       </div>
//     </div>
//   );
// }

// function ProfileForm({ application }) {
//   const dispatch = useDispatch();
//   const a = application;
//   const [shopName, setShopName] = useState(a.shop_name || "");
//   const [pan, setPan] = useState("");
//   const [aadhaar, setAadhaar] = useState("");
//   const [cur, setCur] = useState(a.cur_line1 ? fromDb(a, "cur") : emptyAddr);
//   const [same, setSame] = useState(
//     a.profile_completed ? a.perm_same_as_current : false,
//   );
//   const [perm, setPerm] = useState(
//     a.perm_line1 ? fromDb(a, "perm") : emptyAddr,
//   );
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [saved, setSaved] = useState(false);

//   // Changing the state clears the city, so a wrong state/city pair is impossible
//   const updater = (setter) => (key, value) =>
//     setter((prev) => ({
//       ...prev,
//       [key]: value,
//       ...(key === "state" ? { city: "" } : {}),
//     }));

//   const shownPerm = same ? cur : perm;

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError("");
//     setSaved(false);
//     const payload = {
//       shop_name: shopName.trim(),
//       cur_line1: cur.line1.trim(),
//       cur_line2: cur.line2.trim(),
//       cur_country: cur.country,
//       cur_state: cur.state,
//       cur_city: cur.city,
//       cur_pincode: cur.pincode,
//       perm_same_as_current: same,
//     };
//     if (!a.has_pan) payload.pan = pan;
//     if (!a.has_aadhaar) payload.aadhaar = aadhaar;
//     if (!same) {
//       payload.perm_line1 = perm.line1.trim();
//       payload.perm_line2 = perm.line2.trim();
//       payload.perm_country = perm.country;
//       payload.perm_state = perm.state;
//       payload.perm_city = perm.city;
//       payload.perm_pincode = perm.pincode;
//     }
//     try {
//       await dispatch(saveSellerProfile(payload)).unwrap();
//       setSaved(true);
//       window.scrollTo({ top: 0, behavior: "smooth" });
//     } catch (errText) {
//       setError(errText);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <form onSubmit={handleSubmit}>
//       {saved && (
//         <p className="msg msg-success">
//           Profile saved.{" "}
//           <Link to="/seller/products">Go to My Product List</Link>
//         </p>
//       )}
//       <h3 className="form-section">Account details</h3>
//       <div className="form-grid">
//         <ReadOnly label="Name" value={a.name} />
//         <ReadOnly
//           label="Mobile"
//           value={a.mobile}
//           hint="Your login number. It cannot be changed."
//         />
//         {a.email && <ReadOnly label="Email" value={a.email} />}
//         <div className="field">
//           <label>Shop / Brand Name *</label>
//           <input
//             value={shopName}
//             onChange={(e) => setShopName(e.target.value)}
//             minLength={2}
//             maxLength={150}
//             required
//           />
//         </div>
//       </div>

//       <h3 className="form-section">Identity (KYC)</h3>
//       <div className="form-grid">
//         {a.has_pan ? (
//           <ReadOnly
//             label="PAN Number"
//             value={`XXXXXX${a.pan_last4}`}
//             hint="Saved securely. Contact support to change."
//           />
//         ) : (
//           <div className="field">
//             <label>PAN Number *</label>
//             <input
//               value={pan}
//               onChange={(e) =>
//                 setPan(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))
//               }
//               maxLength={10}
//               placeholder="ABCDE1234F"
//               pattern="[A-Z]{5}[0-9]{4}[A-Z]"
//               title="PAN format: 5 letters, 4 digits, 1 letter"
//               required
//             />
//           </div>
//         )}
//         {a.has_aadhaar ? (
//           <ReadOnly
//             label="Aadhaar Number"
//             value={`XXXX XXXX ${a.aadhaar_last4}`}
//             hint="Saved securely. Contact support to change."
//           />
//         ) : (
//           <div className="field">
//             <label>Aadhaar Number *</label>
//             <input
//               inputMode="numeric"
//               value={aadhaar}
//               onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, ""))}
//               maxLength={12}
//               placeholder="12-digit Aadhaar number"
//               pattern="[2-9][0-9]{11}"
//               title="Enter a valid 12-digit Aadhaar number"
//               required
//             />
//           </div>
//         )}
//       </div>
//       <p className="hint">
//         PAN and Aadhaar are stored encrypted. Only the last 4 characters are
//         ever shown, and they cannot be edited after saving.
//       </p>

//       <h3 className="form-section">Current address</h3>
//       <AddressFields
//         values={cur}
//         onChange={updater(setCur)}
//         disabled={false}
//         mobile={a.mobile}
//       />

//       <h3 className="form-section">Permanent address</h3>
//       <label className="check-row">
//         <input
//           type="checkbox"
//           checked={same}
//           onChange={(e) => setSame(e.target.checked)}
//         />
//         Same as current address
//       </label>
//       <AddressFields
//         values={shownPerm}
//         onChange={updater(setPerm)}
//         disabled={same}
//         mobile={a.mobile}
//       />

//       {error && <p className="msg msg-error">{error}</p>}
//       <button className="btn btn-primary" disabled={loading}>
//         {loading
//           ? "Saving..."
//           : a.profile_completed
//             ? "Update Profile"
//             : "Save Profile"}
//       </button>
//     </form>
//   );
// }

// export default function SellerProfile() {
//   const dispatch = useDispatch();
//   const { application } = useSelector((s) => s.seller);
//   const [ready, setReady] = useState(false);

//   // Wait for fresh data before building the form, so it never starts with stale values
//   useEffect(() => {
//     dispatch(fetchApplication()).finally(() => setReady(true));
//   }, [dispatch]);

//   if (!ready) return <p>Loading...</p>;
//   if (!application)
//     return <p className="msg msg-error">Seller profile not found.</p>;

//   const status = application.approval_status;

//   return (
//     <div className="profile-page">
//       <div className="page-head">
//         <h2>My Seller Profile</h2>
//         <span
//           className={`badge ${status === "APPROVED" ? "badge-green" : status === "BLOCKED" ? "badge-red" : "badge-orange"}`}
//         >
//           {status}
//         </span>
//       </div>
//       {!application.profile_completed && (
//         <p className="msg msg-info">
//           You can Add Products only after completion of your Seller Profile.
//           Please complete your profile as soon as possible so that admin can
//           approve your seller account.
//         </p>
//       )}
//       {application.profile_completed && status === "PENDING" && (
//         <p className="msg msg-info">
//           {application.bank_count > 0
//             ? "Your profile is submitted. Waiting for admin approval."
//             : "Profile saved. Please add at least one bank account below. Admin can approve you only after that."}
//         </p>
//       )}
//       <ProfileForm application={application} />
//       <BankSection />
//     </div>
//   );
// }




import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { State, City } from 'country-state-city';
import {
  fetchApplication, saveSellerProfile, fetchBanks, addBank, updateBank, setPrimaryBank, deleteBank,
} from '../../features/seller/sellerThunks';
import { fetchMe } from '../../features/auth/authThunks';
import { rowFromServer, isDirty, checkRows } from '../../utils/bankRows';
import BankSection from './BankSection';

const INDIA_STATES = State.getStatesOfCountry('IN')
  .map((s) => ({ name: s.name, code: s.isoCode }))
  .sort((a, b) => a.name.localeCompare(b.name));

const citiesOf = (stateName) => {
  const st = INDIA_STATES.find((s) => s.name === stateName);
  if (!st) return [];
  const names = City.getCitiesOfState('IN', st.code).map((c) => c.name);
  return [...new Set(names)].sort((a, b) => a.localeCompare(b));
};

const emptyAddr = { line1: '', line2: '', country: 'India', state: '', city: '', pincode: '' };

const fromDb = (a, prefix) => ({
  line1: a[`${prefix}_line1`] || '',
  line2: a[`${prefix}_line2`] || '',
  country: a[`${prefix}_country`] || 'India',
  state: a[`${prefix}_state`] || '',
  city: a[`${prefix}_city`] || '',
  pincode: a[`${prefix}_pincode`] || '',
});

function ReadOnly({ label, value, hint }) {
  return (
    <div className="field">
      <label>{label}</label>
      <input value={value || ''} disabled readOnly />
      {hint && <small className="hint">{hint}</small>}
    </div>
  );
}

function AddressFields({ values, onChange, disabled, mobile }) {
  const cities = useMemo(() => citiesOf(values.state), [values.state]);
  const set = (key) => (e) => onChange(key, e.target.value);

  return (
    <div className="form-grid">
      <div className="field span2">
        <label>Address Line 1 *</label>
        <input value={values.line1} onChange={set('line1')} minLength={3} maxLength={200} disabled={disabled} required />
      </div>
      <div className="field span2">
        <label>Address Line 2</label>
        <input value={values.line2} onChange={set('line2')} maxLength={200} disabled={disabled} />
      </div>
      <div className="field">
        <label>Country *</label>
        <select value={values.country} onChange={set('country')} disabled={disabled} required>
          <option value="India">India</option>
        </select>
      </div>
      <div className="field">
        <label>State *</label>
        <select value={values.state} onChange={set('state')} disabled={disabled} required>
          <option value="">Select state</option>
          {INDIA_STATES.map((s) => (
            <option key={s.code} value={s.name}>{s.name}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>City *</label>
        <select value={values.city} onChange={set('city')} disabled={disabled || !values.state} required>
          <option value="">{values.state ? 'Select city' : 'Select state first'}</option>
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
          value={values.pincode}
          onChange={(e) => onChange('pincode', e.target.value.replace(/\D/g, ''))}
          disabled={disabled}
          required
        />
      </div>
      <div className="field span2">
        <ReadOnly label="Mobile" value={mobile} />
      </div>
    </div>
  );
}

function ProfileForm({ application, initialBanks }) {
  const dispatch = useDispatch();
  const a = application;

  const [name, setName] = useState(a.name);
  const [editingName, setEditingName] = useState(false);
  const [shopName, setShopName] = useState(a.shop_name || '');
  const [pan, setPan] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [cur, setCur] = useState(a.cur_line1 ? fromDb(a, 'cur') : emptyAddr);
  const [same, setSame] = useState(a.profile_completed ? a.perm_same_as_current : false);
  const [perm, setPerm] = useState(a.perm_line1 ? fromDb(a, 'perm') : emptyAddr);
  const [rows, setRows] = useState(() => initialBanks.map(rowFromServer));
  const [primaryKey, setPrimaryKey] = useState(() => {
    const p = initialBanks.find((b) => b.is_primary);
    return p ? `b${p.id}` : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const nameLocked = a.name_edit_count >= 1;
  const serverCount = rows.filter((r) => r.id).length;

  const updater = (setter) => (key, value) =>
    setter((prev) => ({ ...prev, [key]: value, ...(key === 'state' ? { city: '' } : {}) }));

  const shownPerm = same ? cur : perm;

  const deleteExisting = async (row) => {
    if (!window.confirm(`Delete the bank account ending ${row.last4}?`)) return;
    setError('');
    try {
      const d = await dispatch(deleteBank(row.id)).unwrap();
      setRows((prev) => prev.filter((r) => r.key !== row.key));
      if (primaryKey === row.key) {
        const p = d.banks.find((b) => b.is_primary);
        setPrimaryKey(p ? `b${p.id}` : null);
      }
      dispatch(fetchApplication());
    } catch (m) {
      setError(m);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaved(false);

    const problem = checkRows(rows);
    if (problem) {
      setError(problem);
      return;
    }
    setLoading(true);

    // 1) Profile (and name, if it was edited)
    const payload = {
      shop_name: shopName.trim(),
      cur_line1: cur.line1.trim(),
      cur_line2: cur.line2.trim(),
      cur_country: cur.country,
      cur_state: cur.state,
      cur_city: cur.city,
      cur_pincode: cur.pincode,
      perm_same_as_current: same,
    };
    if (editingName && name.trim() && name.trim() !== a.name) payload.name = name.trim();
    if (!a.has_pan) payload.pan = pan;
    if (!a.has_aadhaar) payload.aadhaar = aadhaar;
    if (!same) {
      payload.perm_line1 = perm.line1.trim();
      payload.perm_line2 = perm.line2.trim();
      payload.perm_country = perm.country;
      payload.perm_state = perm.state;
      payload.perm_city = perm.city;
      payload.perm_pincode = perm.pincode;
    }

    try {
      await dispatch(saveSellerProfile(payload)).unwrap();
    } catch (errText) {
      setError(errText);
      setLoading(false);
      return;
    }
    await dispatch(fetchMe()); // refresh the name shown in the navbar
    setEditingName(false);

    // 2) Bank accounts, one by one (so each can show its own error)
    const keyToId = {};
    let failedKey = null;
    let failedMsg = '';
    for (const r of rows) {
      if (!isDirty(r)) {
        keyToId[r.key] = r.id;
        continue;
      }
      const fd = new FormData();
      fd.append('ifsc', r.ifsc);
      fd.append('holder_name', r.holder_name.trim());
      if (r.account_number) {
        fd.append('account_number', r.account_number);
        fd.append('confirm_account_number', r.confirm);
      }
      if (r.file) fd.append('cheque', r.file);
      try {
        if (r.id) {
          await dispatch(updateBank({ id: r.id, formData: fd })).unwrap();
          keyToId[r.key] = r.id;
        } else {
          const d = await dispatch(addBank(fd)).unwrap();
          keyToId[r.key] = d.id;
        }
      } catch (m) {
        failedKey = r.key;
        failedMsg = m;
        break;
      }
    }

    // 3) Primary account, then reload everything from the server
    let list = (await dispatch(fetchBanks()).unwrap()).banks;
    if (!failedKey) {
      const wanted = keyToId[primaryKey];
      const current = list.find((b) => b.is_primary);
      if (wanted && current?.id !== wanted) {
        try {
          list = (await dispatch(setPrimaryBank(wanted)).unwrap()).banks;
        } catch (m) {
          failedMsg = m;
        }
      }
    }

    const failedRow = rows.find((r) => r.key === failedKey);
    const rebuilt = list.map((b) =>
      failedRow && failedRow.id === b.id ? { ...failedRow, error: failedMsg } : rowFromServer(b)
    );
    if (failedRow && !failedRow.id) rebuilt.push({ ...failedRow, error: failedMsg });
    // new rows after the failed one were not saved yet, so keep them
    if (failedKey) {
      const after = rows.slice(rows.findIndex((r) => r.key === failedKey) + 1).filter((r) => !r.id);
      rebuilt.push(...after);
    }
    setRows(rebuilt);
    const p = list.find((b) => b.is_primary);
    if (p && !failedKey) setPrimaryKey(`b${p.id}`);

    await dispatch(fetchApplication());
    setLoading(false);
    if (failedKey || failedMsg) {
      setError('Your profile was saved, but a bank account could not be saved. See the message on that account.');
    } else {
      setSaved(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {saved && (
        <p className="msg msg-success">
          Profile updated. <Link to="/seller/products">Go to My Product List</Link>
        </p>
      )}

      <h3 className="form-section">Account details</h3>
      <div className="form-grid">
        <div className="field">
          <label>Name *</label>
          <input value={name} onChange={(e) => setName(e.target.value)} disabled={!editingName} maxLength={100} />
          {nameLocked ? (
            <button type="button" className="btn btn-outline btn-sm" disabled>
              You already Edited One Time Your Name, maximum Edit allowed 1 time
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setEditingName(!editingName);
                setName(a.name);
              }}
            >
              {editingName ? 'Cancel name edit' : 'You Can Edit Your Name'}
            </button>
          )}
          <small className="hint">Your name must match the Account Holder Name on your bank documents.</small>
        </div>
        <ReadOnly label="Mobile" value={a.mobile} hint="Your login number. It cannot be changed." />
        {a.email && <ReadOnly label="Email" value={a.email} />}
        <div className="field">
          <label>Shop / Brand Name *</label>
          <input value={shopName} onChange={(e) => setShopName(e.target.value)} minLength={2} maxLength={150} required />
        </div>
      </div>

      <h3 className="form-section">Identity (KYC)</h3>
      <div className="form-grid">
        {a.has_pan ? (
          <ReadOnly label="PAN Number" value={`XXXXXX${a.pan_last4}`} hint="Saved securely. Contact support to change." />
        ) : (
          <div className="field">
            <label>PAN Number *</label>
            <input
              value={pan}
              onChange={(e) => setPan(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
              maxLength={10}
              placeholder="ABCDE1234F"
              pattern="[A-Z]{5}[0-9]{4}[A-Z]"
              title="PAN format: 5 letters, 4 digits, 1 letter"
              required
            />
          </div>
        )}
        {a.has_aadhaar ? (
          <ReadOnly label="Aadhaar Number" value={`XXXX XXXX ${a.aadhaar_last4}`} hint="Saved securely. Contact support to change." />
        ) : (
          <div className="field">
            <label>Aadhaar Number *</label>
            <input
              inputMode="numeric"
              value={aadhaar}
              onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, ''))}
              maxLength={12}
              placeholder="12-digit Aadhaar number"
              pattern="[2-9][0-9]{11}"
              title="Enter a valid 12-digit Aadhaar number"
              required
            />
          </div>
        )}
      </div>
      <p className="hint">
        PAN and Aadhaar are stored encrypted. Only the last 4 characters are ever shown, and they cannot be edited
        after saving.
      </p>

      <h3 className="form-section">Current address</h3>
      <AddressFields values={cur} onChange={updater(setCur)} disabled={false} mobile={a.mobile} />

      <h3 className="form-section">Permanent address</h3>
      <label className="check-row">
        <input type="checkbox" checked={same} onChange={(e) => setSame(e.target.checked)} />
        Same as current address
      </label>
      <AddressFields values={shownPerm} onChange={updater(setPerm)} disabled={same} mobile={a.mobile} />

      <BankSection
        rows={rows}
        setRows={setRows}
        primaryKey={primaryKey}
        setPrimaryKey={setPrimaryKey}
        serverCount={serverCount}
        onDelete={deleteExisting}
      />

      {error && <p className="msg msg-error">{error}</p>}
      <button className="btn btn-primary update-btn" disabled={loading}>
        {loading ? 'Saving...' : 'Update Profile'}
      </button>
    </form>
  );
}

export default function SellerProfile() {
  const dispatch = useDispatch();
  const { application, banks } = useSelector((s) => s.seller);
  const [ready, setReady] = useState(false);

  // Wait for fresh data before building the form, so it never starts with stale values
  useEffect(() => {
    Promise.all([dispatch(fetchApplication()), dispatch(fetchBanks())]).finally(() => setReady(true));
  }, [dispatch]);

  if (!ready) return <p>Loading...</p>;
  if (!application) return <p className="msg msg-error">Seller profile not found.</p>;

  const status = application.approval_status;

  return (
    <div className="profile-page">
      <div className="page-head">
        <h2>My Seller Profile</h2>
        <span className={`badge ${status === 'APPROVED' ? 'badge-green' : status === 'BLOCKED' ? 'badge-red' : 'badge-orange'}`}>
          {status === 'APPROVED' ? 'PASS' : status === 'BLOCKED' ? 'HOLD' : 'PENDING'}
        </span>
      </div>

      {!application.profile_completed && (
        <p className="msg msg-info">
          You can Add Products only after completion of your Seller Profile. Please complete your profile as soon as
          possible so that admin can approve your seller account.
        </p>
      )}
      {application.profile_completed && status === 'PENDING' && (
        <p className="msg msg-info">
          {application.bank_count > 0
            ? 'Your profile is submitted. Waiting for admin approval.'
            : 'Profile saved. Please add a bank account with its cancelled cheque image below. Admin can approve you only after that.'}
        </p>
      )}

      <ProfileForm application={application} initialBanks={banks} />
    </div>
  );
}