const CASES = [
  { engraved: 'Name engraved', condition: 'Flute arrived in good condition', result: 'No return, no replacement', ok: false },
  { engraved: 'Name engraved', condition: 'Flute damaged by courier', result: 'Return or replacement at no extra cost', ok: true },
  { engraved: 'Name not engraved', condition: 'Flute arrived in good condition', result: 'No return, no replacement', ok: false },
  { engraved: 'Name not engraved', condition: 'Flute damaged by courier', result: 'Return or replacement at no extra cost', ok: true },
];

const REASONS = [
  'Our flutes are made from natural bamboo. Good bamboo has to be grown, and it takes years of cultivation before it is ready to be used.',
  'Bamboo availability changes with the season. Rain, weather and other environmental conditions decide how much good bamboo can be harvested and how much is lost.',
  'Making a flute is slow handwork. Cutting, seasoning, drilling and tuning each flute takes skill, and many pieces are rejected during making.',
  'Transport of bamboo from where it is grown to the workshop is a real cost, and the loss and damage on the way are also counted.',
  'A flute that has been played or handled cannot be sold again as new, and an engraved flute carries a personal name, so no other buyer will purchase it after a return.',
  'If a return of a flute in good condition were accepted, the amount we would have to deduct would include all the costs listed above. That is why we do not accept returns of flutes that arrive in good condition.',
];

export default function ReturnPolicy() {
  return (
    <section className="policy">
      <h3>Return and Replacement Policy</h3>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Engraving</th>
              <th>Condition on arrival</th>
              <th>Return / Replacement</th>
            </tr>
          </thead>
          <tbody>
            {CASES.map((c, i) => (
              <tr key={i} className={c.ok ? 'policy-ok' : 'policy-no'}>
                <td>{String.fromCharCode(97 + i)})</td>
                <td>{c.engraved}</td>
                <td>{c.condition}</td>
                <td><strong>{c.result}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h4>How to claim for a damaged flute</h4>
      <p>
        Please report the damage within the return period shown on your order (7 days from the delivery date) and keep
        the flute with its packing. Send clear photos of the damage and of the parcel. Return or replacement is then
        done without any extra charge to you.
      </p>

      <h4>Why a flute in good condition cannot be returned</h4>
      <ol>
        {REASONS.map((r, i) => (
          <li key={i}>{r}</li>
        ))}
      </ol>
      <small className="hint">
        Please choose the engraving option carefully. By placing an order you agree to this policy.
      </small>
    </section>
  );
}