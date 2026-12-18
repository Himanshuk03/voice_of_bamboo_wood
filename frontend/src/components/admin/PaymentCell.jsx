import { useState } from 'react';
import { payText } from '../../utils/payInfo';
import { fmtDateTime, money } from '../../utils/format';

const Row = ({ k, v }) => (
  <div className="pay-row">
    <span>{k}</span>
    <strong>{v || '-'}</strong>
  </div>
);

export default function PaymentCell({ row: r }) {
  const [open, setOpen] = useState(false);
  const paid = r.payment_status === 'PAID' || r.payment_status === 'REFUNDED';
  const i = r.payment_info || {};
  const fee = r.razorpay_fee == null ? null : Number(r.razorpay_fee);
  const tax = r.razorpay_tax == null ? null : Number(r.razorpay_tax);
  const net = fee == null ? null : Number(r.total_amount) - fee - (tax || 0);

  if (!r.razorpay_order_id && !paid) return <span>-</span>;

  return (
    <div className="pay-cell">
      <button type="button" className="link-btn" onClick={() => setOpen(!open)}>
        {open ? 'Hide payment details' : 'Payment details'}
      </button>
      {open && (
        <div className="pay-detail">
          <Row k="Order total" v={money(r.total_amount)} />
          <Row k="Status" v={r.payment_status} />
          <Row k="Paid via" v={paid ? payText(r.payment_method, i) : '-'} />
          <Row k="Paid on" v={r.paid_at ? fmtDateTime(r.paid_at) : null} />
          <Row k="Razorpay order ID" v={r.razorpay_order_id} />
          <Row k="Razorpay payment ID" v={r.razorpay_payment_id} />
          {i.bank && <Row k="Bank" v={i.bank} />}
          {i.vpa && <Row k="UPI ID" v={i.vpa} />}
          {i.card_last4 && <Row k="Card" v={`${i.card_network || ''} ${i.card_type || ''} ****${i.card_last4}`} />}
          {i.wallet && <Row k="Wallet" v={i.wallet} />}
          <Row k="Payer email" v={i.email} />
          <Row k="Payer mobile" v={i.contact} />
          <Row k="Razorpay fee" v={fee == null ? null : money(fee)} />
          <Row k="GST on fee" v={tax == null ? null : money(tax)} />
          <Row k="Net after fee and GST" v={net == null ? null : money(net)} />
          {r.payment_note && <Row k="Note" v={r.payment_note} />}
        </div>
      )}
    </div>
  );
}