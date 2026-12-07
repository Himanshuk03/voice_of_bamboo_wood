import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchBanks, addBank, setPrimaryBank, deleteBank, lookupIfsc,
} from '../../features/seller/sellerThunks';

const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const MAX_BANKS = 3;
const emptyForm = { holder_name: '', account_number: '', confirm_account_number: '', is_primary: false };

export default function BankSection() {
  const dispatch = useDispatch();
  const banks = useSelector((s) => s.seller.banks);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [ifsc, setIfsc] = useState('');
  const [info, setInfo] = useState(null); // { bank_name, branch_name } from the live check
  const [ifscMsg, setIfscMsg] = useState('');
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const seq = useRef(0);

  useEffect(() => {
    dispatch(fetchBanks()).finally(() => setLoaded(true));
  }, [dispatch]);

  // Live IFSC check: runs as soon as 11 valid characters are typed
  const onIfsc = (e) => {
    const v = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11);
    setIfsc(v);
    setInfo(null);
    setIfscMsg('');
    const id = ++seq.current; // ignore answers that arrive late for an older value
    if (!IFSC_RE.test(v)) return;
    setChecking(true);
    dispatch(lookupIfsc(v))
      .unwrap()
      .then((d) => id === seq.current && setInfo(d))
      .catch((m) => id === seq.current && setIfscMsg(m))
      .finally(() => id === seq.current && setChecking(false));
  };

  const isFirst = banks.length === 0;
  const full = banks.length >= MAX_BANKS;

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    setNote('');
    if (!info) {
      setError('Please enter a valid IFSC code and wait for the bank name to appear.');
      return;
    }
    setSaving(true);
    try {
      await dispatch(
        addBank({
          holder_name: form.holder_name.trim(),
          account_number: form.account_number,
          confirm_account_number: form.confirm_account_number,
          ifsc,
          is_primary: isFirst ? true : form.is_primary,
        })
      ).unwrap();
      setForm(emptyForm);
      setIfsc('');
      setInfo(null);
      setNote('Bank account added.');
    } catch (errText) {
      setError(errText);
    } finally {
      setSaving(false);
    }
  };

  const act = async (action) => {
    setError('');
    setNote('');
    try {
      await dispatch(action).unwrap();
    } catch (errText) {
      setError(errText);
    }
  };

  const remove = (b) => {
    if (!window.confirm(`Delete the ${b.bank_name} account ending ${b.account_last4}?`)) return;
    act(deleteBank(b.id));
  };

  return (
    <div className="bank-section">
      <h3 className="form-section">Bank details (for receiving payments)</h3>
      <p className="hint">
        Add up to {MAX_BANKS} accounts and tick one as your Primary Account. Account numbers are stored encrypted.
        The account holder name must match your bank documents.
      </p>

      {!loaded && <p>Loading...</p>}
      {loaded && banks.length === 0 && (
        <p className="msg msg-info">No bank account added yet. Admin can approve your seller account only after you add one.</p>
      )}

      {banks.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Bank Name</th>
                <th>Branch</th>
                <th>IFSC</th>
                <th>Account No.</th>
                <th>Name (as per bank)</th>
                <th>Primary Account For Receive Money</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {banks.map((b) => (
                <tr key={b.id}>
                  <td>{b.bank_name}</td>
                  <td>{b.branch_name}</td>
                  <td>{b.ifsc}</td>
                  <td>XXXXXX{b.account_last4}</td>
                  <td>{b.holder_name}</td>
                  <td>
                    <label className="primary-check">
                      <input
                        type="checkbox"
                        checked={b.is_primary}
                        onChange={() => !b.is_primary && act(setPrimaryBank(b.id))}
                      />
                      {b.is_primary ? 'Primary ✔' : 'Make primary'}
                    </label>
                  </td>
                  <td>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(b)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {error && <p className="msg msg-error">{error}</p>}
      {note && <p className="msg msg-success">{note}</p>}

      {loaded && full && <p className="msg msg-info">Maximum {MAX_BANKS} bank accounts reached. Delete one to add another.</p>}

      {loaded && !full && (
        <form onSubmit={handleAdd} className="bank-form">
          <h4>Add a bank account ({banks.length} of {MAX_BANKS})</h4>
          <div className="form-grid">
            <div className="field">
              <label>IFSC Code *</label>
              <input value={ifsc} onChange={onIfsc} maxLength={11} placeholder="e.g. SBIN0001234" required />
              {checking && <small className="hint">Checking IFSC...</small>}
              {ifscMsg && <small className="msg-error-text">{ifscMsg}</small>}
              {info && <small className="ok-text">✔ Verified</small>}
            </div>
            <div className="field">
              <label>Bank Name</label>
              <input value={info?.bank_name || ''} disabled readOnly placeholder="Fills in automatically" />
            </div>
            <div className="field span2">
              <label>Bank Branch Name</label>
              <input value={info?.branch_name || ''} disabled readOnly placeholder="Fills in automatically" />
            </div>
            <div className="field span2">
              <label>Your Name (as per Bank Documents) *</label>
              <input
                value={form.holder_name}
                onChange={(e) => setForm({ ...form, holder_name: e.target.value })}
                minLength={3}
                maxLength={100}
                required
              />
            </div>
            <div className="field">
              <label>Bank Account Number *</label>
              <input
                inputMode="numeric"
                value={form.account_number}
                onChange={(e) => setForm({ ...form, account_number: e.target.value.replace(/\D/g, '') })}
                minLength={9}
                maxLength={18}
                required
              />
            </div>
            <div className="field">
              <label>Confirm Account Number *</label>
              <input
                inputMode="numeric"
                value={form.confirm_account_number}
                onChange={(e) => setForm({ ...form, confirm_account_number: e.target.value.replace(/\D/g, '') })}
                onPaste={(e) => e.preventDefault()}
                minLength={9}
                maxLength={18}
                required
              />
              {form.confirm_account_number && form.confirm_account_number !== form.account_number && (
                <small className="msg-error-text">Account numbers do not match</small>
              )}
            </div>
          </div>
          <label className="check-row">
            <input
              type="checkbox"
              checked={isFirst ? true : form.is_primary}
              disabled={isFirst}
              onChange={(e) => setForm({ ...form, is_primary: e.target.checked })}
            />
            Primary Account For Receive Money {isFirst && '(your first account is primary)'}
          </label>
          <button className="btn btn-primary btn-sm" disabled={saving || checking}>
            {saving ? 'Saving...' : 'Add Bank Account'}
          </button>
        </form>
      )}
    </div>
  );
}