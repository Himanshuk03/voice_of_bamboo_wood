import { openCheque } from '../../utils/openCheque';
import { proofLabel } from '../../utils/proofOptions';

export default function ProofCell({ seller }) {
  const ids = seller.proof_ids || [];
  if (ids.length === 0) return <span className="badge badge-orange">Not added</span>;
  return (
    <div className="proof-cell">
      <strong>{proofLabel(seller.addr_proof_type, seller.addr_proof_other)}</strong>
      <div>
        {ids.map((id, i) => (
          <button
            key={id}
            type="button"
            className="link-btn"
            onClick={() => openCheque(`/admin/sellers/${seller.id}/address-proof/${id}`)}
          >
            Image {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}