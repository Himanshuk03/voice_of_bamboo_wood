require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse');
const pool = require('../src/config/db');

const file = process.argv[2] || path.join(__dirname, '../data/IFSC.csv');
const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const clean = (s) => String(s == null ? '' : s).trim().replace(/\s+/g, ' ');

// Finds a value by column name, ignoring upper/lower case
const get = (row, ...names) => {
    const map = {};
    Object.keys(row).forEach((k) => (map[k.trim().toLowerCase()] = row[k]));
    for (const n of names) if (map[n] !== undefined) return clean(map[n]);
    return '';
};

const toRecord = (row, fallbackIfsc) => {
    const ifsc = (get(row, 'ifsc') || fallbackIfsc || '').toUpperCase();
    return {
        ifsc,
        bank: get(row, 'bank', 'bank_name'),
        branch: get(row, 'branch', 'branch_name'),
        district: get(row, 'district'),
        state: get(row, 'state'),
        city: get(row, 'city', 'city1', 'centre'),
        address: get(row, 'address'),
    };
};

async function flush(map) {
    if (!map.size) return;
    const r = [...map.values()];
    await pool.query(
        `INSERT INTO ifsc_branches (ifsc, bank, branch, district, state, city, address)
     SELECT * FROM unnest($1::text[], $2::text[], $3::text[], $4::text[], $5::text[], $6::text[], $7::text[])
     ON CONFLICT (ifsc) DO UPDATE SET bank = EXCLUDED.bank, branch = EXCLUDED.branch,
       district = EXCLUDED.district, state = EXCLUDED.state, city = EXCLUDED.city, address = EXCLUDED.address`,
        [r.map((x) => x.ifsc), r.map((x) => x.bank), r.map((x) => x.branch), r.map((x) => x.district),
        r.map((x) => x.state), r.map((x) => x.city), r.map((x) => x.address)]
    );
    map.clear();
}

async function* rows() {
    if (/\.json$/i.test(file)) {
        const data = JSON.parse(fs.readFileSync(file, 'utf8'));
        if (Array.isArray(data)) for (const r of data) yield [r, ''];
        else for (const [k, r] of Object.entries(data)) yield [r, k];
        return;
    }
    const parser = fs.createReadStream(file).pipe(
        parse({ columns: true, skip_empty_lines: true, relax_quotes: true, relax_column_count: true, bom: true })
    );
    for await (const r of parser) yield [r, ''];
}

(async () => {
    if (!fs.existsSync(file)) {
        console.error(`File not found: ${file}\nPut the IFSC file at backend\\data\\IFSC.csv or pass its path.`);
        process.exit(1);
    }
    let seen = 0, kept = 0, skipped = 0, headerShown = false;
    const batch = new Map();
    for await (const [row, key] of rows()) {
        seen += 1;
        if (!headerShown) {
            console.log('Columns found:', Object.keys(row).join(', '));
            headerShown = true;
        }
        const rec = toRecord(row, key);
        if (!IFSC_RE.test(rec.ifsc) || !rec.bank || !rec.branch) {
            skipped += 1;
            continue;
        }
        batch.set(rec.ifsc, rec);
        kept += 1;
        if (batch.size >= 2000) await flush(batch);
    }
    await flush(batch);
    console.log(`Read ${seen} rows. Saved ${kept}. Skipped ${skipped}.`);
    if (kept === 0) console.log('Nothing was saved. Send me the "Columns found" line above.');
    await pool.end();
})().catch((e) => {
    console.error('Import failed:', e.message);
    process.exit(1);
});