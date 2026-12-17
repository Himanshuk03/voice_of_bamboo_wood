export const newRow = () => ({
    key: `n${Date.now()}${Math.random().toString(36).slice(2, 7)}`,
    id: null, ifsc: '', info: null, ifscMsg: '', checking: false,
    holder_name: '', account_number: '', confirm: '', file: null,
    hasCheque: false, last4: '', origIfsc: '', origHolder: '', error: '',
});

export const rowFromServer = (b) => ({
    key: `b${b.id}`,
    id: b.id, ifsc: b.ifsc, info: { bank_name: b.bank_name, branch_name: b.branch_name }, ifscMsg: '', checking: false,
    holder_name: b.holder_name, account_number: '', confirm: '', file: null,
    hasCheque: b.has_cheque, last4: b.account_last4, origIfsc: b.ifsc, origHolder: b.holder_name, error: '',
});

// Does this row need to be sent to the server?
export const isDirty = (r) =>
    !r.id || r.ifsc !== r.origIfsc || r.holder_name.trim() !== r.origHolder || !!r.account_number || !!r.file;

// Returns a message for the first problem, or '' if all rows are fine
export const checkRows = (rows) => {
  const banksSeen = new Set();
    for (let i = 0; i < rows.length; i += 1) {
        const r = rows[i];
        const n = `Bank account ${i + 1}`;
        if (!r.info) return `${n}: Enter a valid IFSC code and wait for "Verified".`;
    const code = r.ifsc.slice(0, 4);
    if (banksSeen.has(code)) {
      return `${n}: You already have an account of '${r.info.bank_name}'. Add different other then '${r.info.bank_name}'.`;
    }
    banksSeen.add(code);
        if (r.holder_name.trim().length < 3) return `${n}: Enter the Account Holder Name.`;
        if (!r.id && !r.account_number) return `${n}: Enter the account number.`;
        if (r.account_number && (r.account_number.length < 9 || r.account_number.length > 18)) {
            return `${n}: Account number must be 9 to 18 digits.`;
        }
        if (r.account_number && r.account_number !== r.confirm) return `${n}: Account numbers do not match.`;
        if (!r.hasCheque && !r.file) return `${n}: Upload the cancelled cheque image.`;
    }
    return '';
};