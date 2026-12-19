import { useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { lookupIfsc } from '../../features/seller/sellerThunks';
import { newRow } from '../../utils/bankRows';
import { openCheque } from '../../utils/openCheque';
import BranchFinder from './BranchFinder';

const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const MAX_BANKS = 3;

export default function BankSection({ rows, setRows, primaryKey, setPrimaryKey, serverCount, onDelete }) {
  const dispatch = useDispatch();
  const seq = useRef({});
  const [finderKey, setFinderKey] = useState(null);

  const patch = (key, changes) =>
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...changes } : r)));

  // Sets the IFSC and checks it right away (also used when a branch is picked from the finder)
  const applyIfsc = (row, v) => {
    patch(row.key, { ifsc: v, info: null, ifscMsg: '', checking: false });
    const id = (seq.current[row.key] = (seq.current[row.key] || 0) + 1); // ignore late answers
    if (!IFSC_RE.test(v)) return;
    patch(row.key, { checking: true });
    dispatch(lookupIfsc(v))
      .unwrap()
      .then((d) => id === seq.current[row.key] && patch(row.key, { info: d, checking: false }))
      .catch((m) => id === seq.current[row.key] && patch(row.key, { ifscMsg: m, checking: false }));
  };

  const onIfsc = (row, e) => applyIfsc(row, e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11));

  const addRow = () => {
    const r = newRow();
    setRows((prev) => [...prev, r]);
    if (rows.length === 0) setPrimaryKey(r.key);
  };

  const removeNew = (row) => {
    setRows((prev) => prev.filter((r) => r.key !== row.key));
    if (primaryKey === row.key) setPrimaryKey(rows.find((r) => r.key !== row.key)?.key || null);
  };

  // Another account in this form already uses the same bank (same first 4 letters of IFSC)?
  const isDuplicateBank = (row) =>
    row.ifsc.length >= 4 && rows.some((o) => o.key !== row.key && o.ifsc.slice(0, 4) === row.ifsc.slice(0, 4));

  return (
    <div className="bank-section">
      <h3 className="form-section">Bank details (for receiving payments)</h3>
      <p className="hint">
        Add up to {MAX_BANKS} accounts from different banks and tick one as your <b>Primary Account For Receive Money</b>.
        The Account Holder Name must match your profile name. A cancelled cheque image is compulsory for every account.
        At least one account must always remain. Changes are saved with the <b>Update Profile</b> button below.
      </p>

      {rows.length === 0 && (
        <p className="msg msg-info">No bank account yet. "VOICE OF BAMBOO WOOD (VOBW)" can approve your seller account only after you add one.</p>
      )}

      {rows.map((r, i) => (
        <div className="bank-card" key={r.key}>
          <div className="bank-card-head">
            <strong>Bank account {i + 1}</strong>
            <label className="primary-check">
              <input type="checkbox" checked={primaryKey === r.key} onChange={() => setPrimaryKey(r.key)} />
              Primary Account For Receive Money
            </label>
          </div>

          <div className="form-grid">
            <div className="field span2">
              <button type="button" className="link-btn finder-toggle" onClick={() => setFinderKey(finderKey === r.key ? null : r.key)}>
                {finderKey === r.key ? '▲ Hide branch search' : '▼ Find IFSC by Bank, State, District and Branch'}
              </button>
              {finderKey === r.key && (
                <BranchFinder onPick={(code) => { applyIfsc(r, code); setFinderKey(null); }} />
              )}
            </div>

            <div className="field">
              <label>IFSC Code *</label>
              <input value={r.ifsc} onChange={(e) => onIfsc(r, e)} maxLength={11} placeholder="e.g. SBIN0001234" />
              {r.checking && <small className="hint">Checking IFSC...</small>}
              {r.ifscMsg && <small className="msg-error-text">{r.ifscMsg}</small>}
              {r.info && <small className="ok-text">✔ Verified</small>}
              {isDuplicateBank(r) && (
                <small className="msg-error-text">
                  You already added an account of this bank. Only one account per bank is allowed.
                </small>
              )}
            </div>
            <div className="field">
              <label>Bank Name</label>
              <input value={r.info?.bank_name || ''} disabled readOnly placeholder="Fills in automatically" />
            </div>
            <div className="field span2">
              <label>Bank Branch Name</label>
              <input value={r.info?.branch_name || ''} disabled readOnly placeholder="Fills in automatically" />
            </div>
            <div className="field span2">
              <label>Your Name (as per Bank Documents) *</label>
              <input value={r.holder_name} onChange={(e) => patch(r.key, { holder_name: e.target.value })} maxLength={100} />
            </div>
            <div className="field">
              <label>Bank Account Number {r.id ? '' : '*'}</label>
              <input
                inputMode="numeric"
                value={r.account_number}
                onChange={(e) => patch(r.key, { account_number: e.target.value.replace(/\D/g, '') })}
                maxLength={18}
                placeholder={r.id ? `Saved: XXXXXX${r.last4} (leave blank to keep)` : ''}
              />
            </div>
            <div className="field">
              <label>Confirm Account Number {r.id ? '' : '*'}</label>
              <input
                inputMode="numeric"
                value={r.confirm}
                onChange={(e) => patch(r.key, { confirm: e.target.value.replace(/\D/g, '') })}
                onPaste={(e) => e.preventDefault()}
                maxLength={18}
                disabled={!!r.id && !r.account_number}
              />
              {r.confirm && r.confirm !== r.account_number && <small className="msg-error-text">Account numbers do not match</small>}
            </div>
            <div className="field span2">
              <label>Cancelled cheque image *</label>
              <small className="hint">
                Cut the blank cheque with a cross line. Account Holder Name, IFSC and Account Number must be clearly
                visible. JPG, PNG or WEBP, max 2 MB.
              </small>
              {r.id && r.hasCheque && (
                <span>
                  ✔ Uploaded{' '}
                  <button type="button" className="link-btn" onClick={() => openCheque(`/seller/banks/${r.id}/cheque`)}>
                    View
                  </button>
                </span>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => patch(r.key, { file: e.target.files[0] || null })}
              />
            </div>
          </div>

          {r.error && <p className="msg msg-error">{r.error}</p>}

          {r.id ? (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              disabled={serverCount <= 1}
              title={serverCount <= 1 ? 'One account must remain for settlement' : ''}
              onClick={() => onDelete(r)}
            >
              Delete this account
            </button>
          ) : (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => removeNew(r)}>
              Remove
            </button>
          )}
        </div>
      ))}

      {rows.length < MAX_BANKS ? (
        <button type="button" className="btn btn-outline btn-sm" onClick={addRow}>
          + Add {rows.length === 0 ? 'a bank account' : 'another bank account'} ({rows.length} of {MAX_BANKS})
        </button>
      ) : (
        <p className="msg msg-info">Maximum {MAX_BANKS} bank accounts reached.</p>
      )}
    </div>
  );
}