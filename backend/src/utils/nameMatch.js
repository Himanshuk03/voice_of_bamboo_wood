const tokens = (s) =>
    String(s).toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter(Boolean);

// "Ravi Kumar" matches "Kumar Ravi" and "Ravi K Sharma". Initials match the first letter.
exports.namesMatch = (a, b) => {
    const A = tokens(a);
    const B = tokens(b);
    if (!A.length || !B.length) return false;
    const [small, big] = A.length <= B.length ? [A, B] : [B, A];
    return small.every((t) =>
        big.some((u) => u === t || (t.length === 1 && u.startsWith(t)) || (u.length === 1 && t.startsWith(u)))
    );
};