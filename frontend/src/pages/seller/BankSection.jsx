// import { useEffect, useRef, useState } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import {
//   fetchBanks, addBank, setPrimaryBank, deleteBank, lookupIfsc,
// } from '../../features/seller/sellerThunks';

// const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;
// const MAX_BANKS = 3;
// const emptyForm = { holder_name: '', account_number: '', confirm_account_number: '', is_primary: false };

// export default function BankSection() {
//   const dispatch = useDispatch();
//   const banks = useSelector((s) => s.seller.banks);
//   const [loaded, setLoaded] = useState(false);
//   const [form, setForm] = useState(emptyForm);
//   const [ifsc, setIfsc] = useState('');
//   const [info, setInfo] = useState(null); // { bank_name, branch_name } from the live check
//   const [ifscMsg, setIfscMsg] = useState('');
//   const [checking, setChecking] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState('');
//   const [note, setNote] = useState('');
//   const seq = useRef(0);

//   useEffect(() => {
//     dispatch(fetchBanks()).finally(() => setLoaded(true));
//   }, [dispatch]);

//   // Live IFSC check: runs as soon as 11 valid characters are typed
//   const onIfsc = (e) => {
//     const v = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11);
//     setIfsc(v);
//     setInfo(null);
//     setIfscMsg('');
//     const id = ++seq.current; // ignore answers that arrive late for an older value
//     if (!IFSC_RE.test(v)) return;
//     setChecking(true);
//     dispatch(lookupIfsc(v))
//       .unwrap()
//       .then((d) => id === seq.current && setInfo(d))
//       .catch((m) => id === seq.current && setIfscMsg(m))
//       .finally(() => id === seq.current && setChecking(false));
//   };

//   const isFirst = banks.length === 0;
//   const full = banks.length >= MAX_BANKS;

//   const handleAdd = async (e) => {
//     e.preventDefault();
//     setError('');
//     setNote('');
//     if (!info) {
//       setError('Please enter a valid IFSC code and wait for the bank name to appear.');
//       return;
//     }
//     setSaving(true);
//     try {
//       await dispatch(
//         addBank({
//           holder_name: form.holder_name.trim(),
//           account_number: form.account_number,
//           confirm_account_number: form.confirm_account_number,
//           ifsc,
//           is_primary: isFirst ? true : form.is_primary,
//         })
//       ).unwrap();
//       setForm(emptyForm);
//       setIfsc('');
//       setInfo(null);
//       setNote('Bank account added.');
//     } catch (errText) {
//       setError(errText);
//     } finally {
//       setSaving(false);
//     }
//   };

//   const act = async (action) => {
//     setError('');
//     setNote('');
//     try {
//       await dispatch(action).unwrap();
//     } catch (errText) {
//       setError(errText);
//     }
//   };

//   const remove = (b) => {
//     if (!window.confirm(`Delete the ${b.bank_name} account ending ${b.account_last4}?`)) return;
//     act(deleteBank(b.id));
//   };

//   return (
//     <div className="bank-section">
//       <h3 className="form-section">Bank details (for receiving payments)</h3>
//       <p className="hint">
//         Add up to {MAX_BANKS} accounts and tick one as your Primary Account. Account numbers are stored encrypted.
//         The account holder name must match your bank documents.
//       </p>

//       {!loaded && <p>Loading...</p>}
//       {loaded && banks.length === 0 && (
//         <p className="msg msg-info">No bank account added yet. Admin can approve your seller account only after you add one.</p>
//       )}

//       {banks.length > 0 && (
//         <div className="table-wrap">
//           <table className="table">
//             <thead>
//               <tr>
//                 <th>Bank Name</th>
//                 <th>Branch</th>
//                 <th>IFSC</th>
//                 <th>Account No.</th>
//                 <th>Name (as per bank)</th>
//                 <th>Primary Account For Receive Money</th>
//                 <th />
//               </tr>
//             </thead>
//             <tbody>
//               {banks.map((b) => (
//                 <tr key={b.id}>
//                   <td>{b.bank_name}</td>
//                   <td>{b.branch_name}</td>
//                   <td>{b.ifsc}</td>
//                   <td>XXXXXX{b.account_last4}</td>
//                   <td>{b.holder_name}</td>
//                   <td>
//                     <label className="primary-check">
//                       <input
//                         type="checkbox"
//                         checked={b.is_primary}
//                         onChange={() => !b.is_primary && act(setPrimaryBank(b.id))}
//                       />
//                       {b.is_primary ? 'Primary ✔' : 'Make primary'}
//                     </label>
//                   </td>
//                   <td>
//                     <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(b)}>
//                       Delete
//                     </button>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}

//       {error && <p className="msg msg-error">{error}</p>}
//       {note && <p className="msg msg-success">{note}</p>}

//       {loaded && full && <p className="msg msg-info">Maximum {MAX_BANKS} bank accounts reached. Delete one to add another.</p>}

//       {loaded && !full && (
//         <form onSubmit={handleAdd} className="bank-form">
//           <h4>Add a bank account ({banks.length} of {MAX_BANKS})</h4>
//           <div className="form-grid">
//             <div className="field">
//               <label>IFSC Code *</label>
//               <input value={ifsc} onChange={onIfsc} maxLength={11} placeholder="e.g. SBIN0001234" required />
//               {checking && <small className="hint">Checking IFSC...</small>}
//               {ifscMsg && <small className="msg-error-text">{ifscMsg}</small>}
//               {info && <small className="ok-text">✔ Verified</small>}
//             </div>
//             <div className="field">
//               <label>Bank Name</label>
//               <input value={info?.bank_name || ''} disabled readOnly placeholder="Fills in automatically" />
//             </div>
//             <div className="field span2">
//               <label>Bank Branch Name</label>
//               <input value={info?.branch_name || ''} disabled readOnly placeholder="Fills in automatically" />
//             </div>
//             <div className="field span2">
//               <label>Your Name (as per Bank Documents) *</label>
//               <input
//                 value={form.holder_name}
//                 onChange={(e) => setForm({ ...form, holder_name: e.target.value })}
//                 minLength={3}
//                 maxLength={100}
//                 required
//               />
//             </div>
//             <div className="field">
//               <label>Bank Account Number *</label>
//               <input
//                 inputMode="numeric"
//                 value={form.account_number}
//                 onChange={(e) => setForm({ ...form, account_number: e.target.value.replace(/\D/g, '') })}
//                 minLength={9}
//                 maxLength={18}
//                 required
//               />
//             </div>
//             <div className="field">
//               <label>Confirm Account Number *</label>
//               <input
//                 inputMode="numeric"
//                 value={form.confirm_account_number}
//                 onChange={(e) => setForm({ ...form, confirm_account_number: e.target.value.replace(/\D/g, '') })}
//                 onPaste={(e) => e.preventDefault()}
//                 minLength={9}
//                 maxLength={18}
//                 required
//               />
//               {form.confirm_account_number && form.confirm_account_number !== form.account_number && (
//                 <small className="msg-error-text">Account numbers do not match</small>
//               )}
//             </div>
//           </div>
//           <label className="check-row">
//             <input
//               type="checkbox"
//               checked={isFirst ? true : form.is_primary}
//               disabled={isFirst}
//               onChange={(e) => setForm({ ...form, is_primary: e.target.checked })}
//             />
//             Primary Account For Receive Money {isFirst && '(your first account is primary)'}
//           </label>
//           <button className="btn btn-primary btn-sm" disabled={saving || checking}>
//             {saving ? 'Saving...' : 'Add Bank Account'}
//           </button>
//         </form>
//       )}
//     </div>
//   );
// }

import { useRef } from "react";
import { useDispatch } from "react-redux";
import { lookupIfsc } from "../../features/seller/sellerThunks";
import { newRow } from "../../utils/bankRows";
import { openCheque } from "../../utils/openCheque";

const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const MAX_BANKS = 3;

export default function BankSection({
  rows,
  setRows,
  primaryKey,
  setPrimaryKey,
  serverCount,
  onDelete,
}) {
  const dispatch = useDispatch();
  const seq = useRef({});

  const patch = (key, changes) =>
    setRows((prev) =>
      prev.map((r) => (r.key === key ? { ...r, ...changes } : r)),
    );

  // Live IFSC check as soon as 11 valid characters are typed
  const onIfsc = (row, e) => {
    const v = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 11);
    patch(row.key, { ifsc: v, info: null, ifscMsg: "", checking: false });
    const id = (seq.current[row.key] = (seq.current[row.key] || 0) + 1); // ignore late answers
    if (!IFSC_RE.test(v)) return;
    patch(row.key, { checking: true });
    dispatch(lookupIfsc(v))
      .unwrap()
      .then(
        (d) =>
          id === seq.current[row.key] &&
          patch(row.key, { info: d, checking: false }),
      )
      .catch(
        (m) =>
          id === seq.current[row.key] &&
          patch(row.key, { ifscMsg: m, checking: false }),
      );
  };

  const addRow = () => {
    const r = newRow();
    setRows((prev) => [...prev, r]);
    if (rows.length === 0) setPrimaryKey(r.key);
  };

  const removeNew = (row) => {
    setRows((prev) => prev.filter((r) => r.key !== row.key));
    if (primaryKey === row.key)
      setPrimaryKey(rows.find((r) => r.key !== row.key)?.key || null);
  };

  // Another account in this form already uses the same bank (same first 4 letters of IFSC)?
  const isDuplicateBank = (row) =>
    row.ifsc.length >= 4 &&
    rows.some(
      (o) => o.key !== row.key && o.ifsc.slice(0, 4) === row.ifsc.slice(0, 4),
    );

  return (
    <div className="bank-section">
      <h3 className="form-section">Bank details (for receiving payments)</h3>
      <p className="hint">
        Add up to {MAX_BANKS} accounts (You cannot have more than 1 bank account in same Bank) and tick one as your{" "}
        <b>Primary Account For Receive Money</b>. The Account Holder Name must
        match your profile name. A cancelled cheque image is compulsory for
        every account. At least one account must always remain. Changes are
        saved with the <b>Update Profile</b> button below.
      </p>

      {rows.length === 0 && (
        <p className="msg msg-info">
          No bank account yet. Admin can approve your seller account only after
          you add one.
        </p>
      )}

      {rows.map((r, i) => (
        <div className="bank-card" key={r.key}>
          <div className="bank-card-head">
            <strong>Bank account {i + 1}</strong>
            <label className="primary-check">
              <input
                type="checkbox"
                checked={primaryKey === r.key}
                onChange={() => setPrimaryKey(r.key)}
              />
              Primary Account For Receive Money
            </label>
          </div>

          <div className="form-grid">
            <div className="field">
              <label>IFSC Code *</label>
              <input
                value={r.ifsc}
                onChange={(e) => onIfsc(r, e)}
                maxLength={11}
                placeholder="e.g. SBIN0001234"
              />
              {r.checking && <small className="hint">Checking IFSC...</small>}
              {r.ifscMsg && (
                <small className="msg-error-text">{r.ifscMsg}</small>
              )}
              {r.info && <small className="ok-text">✔ Verified</small>}
              {isDuplicateBank(r) && (
                <small className="msg-error-text">
                  But you already added an account of this bank. You can't add '{r.info.bank_name}' again.
                </small>
              )}
            </div>
            <div className="field">
              <label>Bank Name</label>
              <input
                value={r.info?.bank_name || ""}
                disabled
                readOnly
                placeholder="Fills in automatically"
              />
            </div>
            <div className="field span2">
              <label>Bank Branch Name</label>
              <input
                value={r.info?.branch_name || ""}
                disabled
                readOnly
                placeholder="Fills in automatically"
              />
            </div>
            <div className="field span2">
              <label>Your Name (as per Bank Documents) *</label>
              <input
                value={r.holder_name}
                onChange={(e) => patch(r.key, { holder_name: e.target.value })}
                maxLength={100}
              />
            </div>
            <div className="field">
              <label>Bank Account Number {r.id ? "" : "*"}</label>
              <input
                inputMode="numeric"
                value={r.account_number}
                onChange={(e) =>
                  patch(r.key, {
                    account_number: e.target.value.replace(/\D/g, ""),
                  })
                }
                maxLength={18}
                placeholder={
                  r.id ? `Saved: XXXXXX${r.last4} (leave blank to keep)` : ""
                }
              />
            </div>
            <div className="field">
              <label>Confirm Account Number {r.id ? "" : "*"}</label>
              <input
                inputMode="numeric"
                value={r.confirm}
                onChange={(e) =>
                  patch(r.key, { confirm: e.target.value.replace(/\D/g, "") })
                }
                onPaste={(e) => e.preventDefault()}
                maxLength={18}
                disabled={!!r.id && !r.account_number}
              />
              {r.confirm && r.confirm !== r.account_number && (
                <small className="msg-error-text">
                  Account numbers do not match
                </small>
              )}
            </div>
            <div className="field span2">
              <label>Cancelled cheque image *</label>
              <small className="hint">
                Cut the blank cheque with a cross line. Account Holder Name,
                IFSC and Account Number must be clearly visible. JPG, PNG or
                WEBP, max 2 MB.
              </small>
              {r.id && r.hasCheque && (
                <span>
                  ✔ Uploaded{" "}
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => openCheque(`/seller/banks/${r.id}/cheque`)}
                  >
                    View
                  </button>
                </span>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) =>
                  patch(r.key, { file: e.target.files[0] || null })
                }
              />
            </div>
          </div>

          {r.error && <p className="msg msg-error">{r.error}</p>}

          {r.id ? (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              disabled={serverCount <= 1}
              title={
                serverCount <= 1 ? "One account must remain for settlement" : ""
              }
              onClick={() => onDelete(r)}
            >
              Delete this account
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => removeNew(r)}
            >
              Remove
            </button>
          )}
        </div>
      ))}

      {rows.length < MAX_BANKS ? (
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={addRow}
        >
          + Add {rows.length === 0 ? "a bank account" : "another bank account"}{" "}
          ({rows.length} of {MAX_BANKS})
        </button>
      ) : (
        <p className="msg msg-info">
          Maximum {MAX_BANKS} bank accounts reached.
        </p>
      )}
    </div>
  );
}
