export const MAX_PROOFS = 3;

export const PROOF_TYPES = [
    ['AADHAAR', 'Aadhaar Card'],
    ['VOTER_ID', 'Voter ID Card'],
    ['DRIVING_LICENCE', 'Driving Licence'],
    ['PASSPORT', 'Passport'],
    ['RATION_CARD', 'Ration Card'],
    ['UTILITY_BILL', 'Electricity / Water / Gas Bill (recent, within 3 months)'],
    ['BANK_STATEMENT', 'Bank Passbook / Statement showing address'],
    ['RENT_AGREEMENT', 'Rent Agreement'],
    ['OTHER', 'Others'],
];

export const proofLabel = (type, other) =>
    type === 'OTHER' ? `Other: ${other || ''}` : PROOF_TYPES.find(([v]) => v === type)?.[1] || '-';

// Returns a message for the first problem, or '' when the proof is fine
export const proofProblem = (p) => {
    if (!p.type) return 'Address proof: select the document type.';
    if (p.type === 'OTHER' && p.other.trim().length < 3) return 'Address proof: write the document type.';
    if (p.kept.length + p.newFiles.length < 1) return 'Address proof: upload at least 1 image.';
    return '';
};