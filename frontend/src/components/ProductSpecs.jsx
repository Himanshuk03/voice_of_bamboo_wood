import { FLUTE_TYPE_LABEL } from '../utils/fluteOptions';

export default function ProductSpecs({ product: p }) {
  const types = p.flute_types || [];
  if (types.length === 0) return null; // very old products

  return (
    <div className="chips" title="Flute types available">
      {types.map((t) => (
        <span className="chip" key={t}>{FLUTE_TYPE_LABEL[t]}</span>
      ))}
    </div>
  );
}