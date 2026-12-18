// One line describing how the candidate paid
export const payText = (method, info) => {
    const i = info || {};
    const m = (method || i.method || '').toLowerCase();
    if (m === 'upi') return `UPI${i.vpa ? ` (${i.vpa})` : ''}`;
    if (m === 'card') {
        return `Card${i.card_network ? ` ${i.card_network}` : ''}${i.card_type ? ` ${i.card_type}` : ''}${i.card_last4 ? ` ending ${i.card_last4}` : ''}`;
    }
    if (m === 'netbanking') return `Netbanking${i.bank ? ` (${i.bank})` : ''}`;
    if (m === 'wallet') return `Wallet${i.wallet ? ` (${i.wallet})` : ''}`;
    return m ? m.toUpperCase() : '-';
};

export const UPI_RE = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;