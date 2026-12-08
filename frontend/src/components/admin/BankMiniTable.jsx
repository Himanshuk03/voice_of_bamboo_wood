import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { revealBank } from "../../features/admin/adminThunks";

import { openCheque } from "../../utils/openCheque";

export default function BankMiniTable({ seller }) {
  const dispatch = useDispatch();
  const banks = seller.bank_accounts || [];
  const [shown, setShown] = useState({}); // bank id -> full number (kept only for 30 seconds)
  const [err, setErr] = useState("");
  const timers = useRef({});

  useEffect(() => {
    const t = timers.current;
    return () => Object.values(t).forEach(clearTimeout);
  }, []);

  const hide = (id) =>
    setShown((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });

  const reveal = async (b) => {
    setErr("");
    try {
      const d = await dispatch(
        revealBank({ sellerId: seller.id, bankId: b.id }),
      ).unwrap();
      setShown((prev) => ({ ...prev, [b.id]: d.account_number }));
      clearTimeout(timers.current[b.id]);
      timers.current[b.id] = setTimeout(() => hide(b.id), 30000);
    } catch (m) {
      setErr(m);
    }
  };

  if (banks.length === 0)
    return <span className="badge badge-orange">Not added</span>;

  return (
    <div className="bank-mini">
      <table>
        <thead>
          <tr>
            <th>Bank Name</th>
            <th>Bank Branch Name</th>
            <th>Bank IFSCode</th>
            <th>Account No.</th>
            <th>Holder</th>
            <th>Primary Bank</th>
            <th>Cheque</th>
          </tr>
        </thead>
        <tbody>
          {banks.map((b) => (
            <tr key={b.id}>
              <td>{b.bank_name}</td>
              <td>{b.branch_name}</td>
              <td>{b.ifsc}</td>
              <td>
                {shown[b.id] ? (
                  <>
                    <strong>{shown[b.id]}</strong>{" "}
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => hide(b.id)}
                    >
                      Hide
                    </button>
                  </>
                ) : (
                  <>
                    XXXXXX{b.account_last4}{" "}
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => reveal(b)}
                    >
                      Show
                    </button>
                  </>
                )}
              </td>
              <td>{b.holder_name}</td>
              <td className="center">
                <input
                  type="checkbox"
                  checked={b.is_primary}
                  readOnly
                  disabled
                />
              </td>
              <td>
                {b.has_cheque ? (
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() =>
                      openCheque(
                        `/admin/sellers/${seller.id}/banks/${b.id}/cheque`,
                      )
                    }
                  >
                    View
                  </button>
                ) : (
                  <span className="badge badge-orange">Missing</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {err && <small className="msg-error-text">{err}</small>}
    </div>
  );
}
