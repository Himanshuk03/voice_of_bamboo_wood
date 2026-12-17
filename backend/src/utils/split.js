const SELLER_PERCENT = 86; // the platform keeps the remaining 14%

// Razorpay's fee and GST, shared between flutes in proportion to their price.
exports.computeShares = (lines, orderPaise, feePaise, taxPaise) => {
    const net = Math.max(0, orderPaise - feePaise - taxPaise);
    let used = 0;
    return lines.map((l, i) => {
        const itemNet = i === lines.length - 1 ? net - used : Math.floor((net * l.paise) / orderPaise);
        used += itemNet;
        const seller = Math.floor((itemNet * SELLER_PERCENT) / 100);
        return { id: l.id, seller: seller / 100, platform: (itemNet - seller) / 100 };
    });
};

exports.SELLER_PERCENT = SELLER_PERCENT;