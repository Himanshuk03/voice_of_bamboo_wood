import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import {
  fetchIfscBanks, fetchIfscStates, fetchIfscDistricts, fetchIfscBranches,
} from '../../features/seller/sellerThunks';

// Pick Bank, then State, then District, then Branch. onPick(ifsc) gives the IFSC code back.
export default function BranchFinder({ onPick }) {
  const dispatch = useDispatch();
  const [banks, setBanks] = useState(null);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [branches, setBranches] = useState([]);
  const [sel, setSel] = useState({ bank: '', state: '', district: '' });
  const [err, setErr] = useState('');

  useEffect(() => {
    dispatch(fetchIfscBanks()).unwrap().then(setBanks).catch((m) => { setBanks([]); setErr(m); });
  }, [dispatch]);

  const pickBank = (bank) => {
    setSel({ bank, state: '', district: '' });
    setStates([]); setDistricts([]); setBranches([]); setErr('');
    if (bank) dispatch(fetchIfscStates(bank)).unwrap().then(setStates).catch(setErr);
  };
  const pickState = (state) => {
    setSel((s) => ({ ...s, state, district: '' }));
    setDistricts([]); setBranches([]); setErr('');
    if (state) dispatch(fetchIfscDistricts({ bank: sel.bank, state })).unwrap().then(setDistricts).catch(setErr);
  };
  const pickDistrict = (district) => {
    setSel((s) => ({ ...s, district }));
    setBranches([]); setErr('');
    if (district) dispatch(fetchIfscBranches({ bank: sel.bank, state: sel.state, district })).unwrap().then(setBranches).catch(setErr);
  };

  if (banks === null) return <small className="hint">Loading bank list...</small>;
  if (banks.length === 0) {
    return (
      <small className="msg-error-text">
        {err || 'The bank list is not loaded yet. Please type the IFSC code directly.'}
      </small>
    );
  }

  return (
    <div className="finder">
      <div className="form-grid">
        <div className="field">
          <label>Bank</label>
          <select value={sel.bank} onChange={(e) => pickBank(e.target.value)}>
            <option value="">Select bank</option>
            {banks.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
        <div className="field">
          <label>State</label>
          <select value={sel.state} onChange={(e) => pickState(e.target.value)} disabled={!sel.bank}>
            <option value="">{sel.bank ? 'Select state' : 'Select bank first'}</option>
            {states.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="field">
          <label>District</label>
          <select value={sel.district} onChange={(e) => pickDistrict(e.target.value)} disabled={!sel.state}>
            <option value="">{sel.state ? 'Select district' : 'Select state first'}</option>
            {districts.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div className="field">
          <label>Branch</label>
          <select value="" onChange={(e) => e.target.value && onPick(e.target.value)} disabled={!sel.district}>
            <option value="">{sel.district ? 'Select branch' : 'Select district first'}</option>
            {branches.map((b) => (
              <option key={b.ifsc} value={b.ifsc}>{b.branch} ({b.ifsc})</option>
            ))}
          </select>
        </div>
      </div>
      {err && <small className="msg-error-text">{err}</small>}
    </div>
  );
}