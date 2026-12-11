import { useEffect, useMemo, useState } from 'react';
import { PROOF_TYPES, MAX_PROOFS } from '../../utils/proofOptions';
import { openCheque } from '../../utils/openCheque';

// proof = { type, other, kept: [saved image ids], newFiles: [File] }
export default function AddressProofSection({ proof, setProof }) {
  const [msg, setMsg] = useState('');
  const previews = useMemo(() => proof.newFiles.map((f) => URL.createObjectURL(f)), [proof.newFiles]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const total = proof.kept.length + proof.newFiles.length;

  const addFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = '';
    setMsg('');
    const room = MAX_PROOFS - total;
    const ok = [];
    picked.forEach((f) => {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) setMsg('Only JPG, PNG or WEBP images are allowed.');
      else if (f.size > 2 * 1024 * 1024) setMsg(`"${f.name}" is larger than 2 MB.`);
      else ok.push(f);
    });
    if (ok.length > room) setMsg(`You can upload a maximum of ${MAX_PROOFS} images.`);
    setProof((p) => ({ ...p, newFiles: [...p.newFiles, ...ok.slice(0, Math.max(room, 0))] }));
  };

  return (
    <div className="proof-section">
      <h3 className="form-section">Address proof</h3>
      <p className="hint">
        Select one document that shows your address, then upload up to {MAX_PROOFS} images of it (for example front
        and back). The images are private. Only you and the admin can see them.
      </p>

      <div className="form-grid">
        <div className="field">
          <label>Document type *</label>
          <select value={proof.type} onChange={(e) => setProof((p) => ({ ...p, type: e.target.value }))}>
            <option value="">Select document</option>
            {PROOF_TYPES.map(([val, text]) => (
              <option key={val} value={val}>{text}</option>
            ))}
          </select>
        </div>
        {proof.type === 'OTHER' && (
          <div className="field">
            <label>Write the document type *</label>
            <input
              value={proof.other}
              onChange={(e) => setProof((p) => ({ ...p, other: e.target.value }))}
              maxLength={100}
              placeholder="e.g. Gas connection book"
            />
          </div>
        )}
      </div>

      <div className="field">
        <label>Document images * ({total} of {MAX_PROOFS})</label>
        <small className="hint">JPG, PNG or WEBP, max 2 MB each. Make sure the name and address are clearly visible.</small>
        <div className="thumb-row">
          {proof.kept.map((id, i) => (
            <div className="proof-saved" key={`k${id}`}>
              <span>✔ Image {i + 1}</span>
              <button type="button" className="link-btn" onClick={() => openCheque(`/seller/address-proof/${id}/file`)}>View</button>
              <button
                type="button"
                className="link-btn remove-link"
                onClick={() => setProof((p) => ({ ...p, kept: p.kept.filter((x) => x !== id) }))}
              >
                Remove
              </button>
            </div>
          ))}
          {proof.newFiles.map((f, i) => (
            <div className="thumb" key={`n${f.name}${f.size}${i}`}>
              <img src={previews[i]} alt="New proof" />
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => setProof((p) => ({ ...p, newFiles: p.newFiles.filter((_, j) => j !== i) }))}
              >
                ×
              </button>
            </div>
          ))}
        </div>
        {total < MAX_PROOFS && (
          <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={addFiles} />
        )}
        {msg && <small className="msg-error-text">{msg}</small>}
      </div>
    </div>
  );
}