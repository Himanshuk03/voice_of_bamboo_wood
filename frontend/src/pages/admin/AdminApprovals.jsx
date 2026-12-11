import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchApprovals,
  setSellerStatus,
} from "../../features/admin/adminThunks";
import { fmtDateTime } from "../../utils/format";

const COLUMNS = [
  { status: "PENDING", title: "Requests - PENDING", cls: "badge-orange" },
  { status: "APPROVED", title: "Requests - PASS", cls: "badge-green" },
  { status: "BLOCKED", title: "Requests - HOLD", cls: "badge-red" },
];

export default function AdminApprovals() {
  const dispatch = useDispatch();
  const { rows, loading, error } = useSelector((s) => s.admin.approvals);
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    dispatch(fetchApprovals());
  }, [dispatch]);

  const change = async (seller, status) => {
    const word = status === "APPROVED" ? "Approve (PASS)" : "Put on HOLD";
    if (!window.confirm(`${word}: "${seller.shop_name}"?`)) return;
    setActionError("");
    setBusyId(seller.id);
    try {
      await dispatch(setSellerStatus({ id: seller.id, status })).unwrap();
    } catch (errText) {
      setActionError(errText);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <h2>Seller Approval Requests</h2>
      {error && <p className="msg msg-error">{error}</p>}
      {actionError && <p className="msg msg-error">{actionError}</p>}
      {loading && rows.length === 0 && <p>Loading...</p>}

      <div className="approval-grid">
        {COLUMNS.map((col) => {
          const items = rows.filter((r) => r.approval_status === col.status);
          return (
            <div className="approval-col" key={col.status}>
              <h3>
                {col.title}{" "}
                <span className={`badge ${col.cls}`}>{items.length}</span>
              </h3>
              {items.length === 0 && <p className="hint">None</p>}
              {items.map((s) => (
                <div className="approval-card" key={s.id}>
                  <strong>{s.shop_name}</strong>
                  <span>
                    {s.name} · {s.mobile}
                  </span>
                  <small>
                    {s.cur_city
                      ? `${s.cur_city}, ${s.cur_state}`
                      : "Address not added yet"}
                  </small>
                  <small>Registered {fmtDateTime(s.created_at)}</small>
                  <span
                    className={`badge ${s.profile_completed ? "badge-green" : "badge-orange"}`}
                  >
                    KYC {s.profile_completed ? "complete" : "incomplete"}
                  </span>

                  <span
                    className={`badge ${s.bank_count > 0 ? "badge-green" : "badge-orange"}`}
                  >
                    Bank Details{" "}
                    {s.bank_count > 0 ? "Complete" : "Not-Complete"}
                  </span>

                  <span
                    className={`badge ${s.proof_count > 0 ? "badge-green" : "badge-orange"}`}
                  >
                    Address Proof{" "}
                    {s.proof_count > 0 ? "Complete" : "Not-Complete"}
                  </span>

                  <div className="row-actions">
                    {s.approval_status !== "APPROVED" && (
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={
                          !s.profile_completed ||
                          !s.bank_count ||
                          !s.proof_count ||
                          busyId === s.id
                        }
                        title={
                          s.profile_completed && s.bank_count && s.proof_count
                            ? ""
                            : "Seller must complete KYC, add an address proof and a bank account first"
                        }
                        onClick={() => change(s, "APPROVED")}
                      >
                        Approve
                      </button>
                    )}
                    {s.approval_status !== "BLOCKED" && (
                      <button
                        className="btn btn-danger btn-sm"
                        disabled={busyId === s.id}
                        onClick={() => change(s, "BLOCKED")}
                      >
                        Hold
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
