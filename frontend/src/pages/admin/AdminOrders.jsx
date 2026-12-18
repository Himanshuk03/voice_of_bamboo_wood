import AdminTable from "../../components/admin/AdminTable";
import useAdminList from "../../utils/useAdminList";
import { fetchAdminOrders } from "../../features/admin/adminThunks";
import { fmtDateTime, money } from "../../utils/format";
import { optionsText } from "../../utils/fluteOptions";
import { imageUrl } from "../../utils/imageUrl";

import PaymentCell from "../../components/admin/PaymentCell";

const payClass = {
  PAID: "badge-green",
  PENDING: "badge-orange",
  FAILED: "badge-red",
  REFUNDED: "badge-red",
};
const itemClass = {
  PLACED: "badge-orange",
  SHIPPED: "badge-orange",
  DELIVERED: "badge-green",
  CANCELLED: "badge-red",
  RETURNED: "badge-red",
};

const statusOf = (r) =>
  r.payment_status === "PAID"
    ? r.item_status
    : r.payment_status === "PENDING" || r.payment_status === "FAILED"
      ? "ORDER NOT PLACED"
      : r.payment_status;

const columns = [
  { label: "Order No.", render: (r) => `#${r.order_id}` },
  { label: "Date", sort: "date", render: (r) => fmtDateTime(r.created_at) },
  { label: "Candidate Name", sort: "name", render: (r) => r.candidate_name },
  { label: "Candidate Mobile", render: (r) => r.candidate_mobile },
  {
    label: "Candidate Address",
    render: (r) => <div className="wrap-cell">{r.candidate_address}</div>,
  },
  {
    label: "Flute Ordered",
    render: (r) => (
      <div className="mini-product">
        {r.product_image ? (
          <img src={imageUrl(r.product_image)} alt={r.product_name} />
        ) : (
          <span className="no-image" />
        )}
        <div className="wrap-cell">
          <strong>{r.product_name}</strong>
          <br />
          <small>{optionsText(r)}</small>
        </div>
      </div>
    ),
  },
  { label: "Qty", render: (r) => r.qty },
  {
    label: "Amount",
    sort: "amount",
    render: (r) =>
      r.payment_status === "PAID" ? (
        <strong>{money(r.line_amount)} paid</strong>
      ) : (
        `${money(r.line_amount)} (not paid)`
      ),
  },
  {
    label: "Payment",
    render: (r) => (
      <>
        <span className={`badge ${payClass[r.payment_status] || ""}`}>
          {r.payment_status}
        </span>
        {r.payment_method && (
          <>
            <br />
            <small>{r.payment_method.toUpperCase()}</small>
          </>
        )}
      </>
    ),
  },

  { label: "Payment Details", render: (r) => <PaymentCell row={r} /> },

  {
    label: "Order Status",
    render: (r) => (
      <span
        className={`badge ${r.payment_status === "PAID" ? itemClass[r.item_status] : payClass[r.payment_status] || "badge-orange"}`}
      >
        {statusOf(r)}
      </span>
    ),
  },
  {
    label: "Tracking Details",
    render: (r) =>
      r.tracking_number ? `${r.tracking_courier} · ${r.tracking_number}` : "-",
  },
  {
    label: "Seller",
    render: (r) => (
      <div className="wrap-cell">
        <strong>{r.shop_name}</strong>
        <br />
        <small>{r.seller_name}</small>
      </div>
    ),
  },
  { label: "Seller Mobile", render: (r) => r.seller_mobile },
  {
    label: "Seller Address",
    render: (r) => <div className="wrap-cell">{r.seller_address || "-"}</div>,
  },
  {
    label: "Seller 86% / Platform 14%",
    render: (r) =>
      Number(r.seller_share) > 0 ? (
        <>
          {money(r.seller_share)}
          <br />
          <small>{money(r.platform_share)}</small>
        </>
      ) : (
        "-"
      ),
  },
];

export default function AdminOrders() {
  const list = useAdminList(fetchAdminOrders, "orders", {
    sort: "date",
    dir: "desc",
  });
  return (
    <div>
      <h2>Flute Orders</h2>
      <AdminTable
        columns={columns}
        list={list}
        searchPlaceholder="Search candidate, mobile, flute or order number"
        emptyText="No orders yet."
      />
    </div>
  );
}
