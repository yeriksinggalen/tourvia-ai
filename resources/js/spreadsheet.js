export function parseRows(text) {
    const rows = [];
    let row = [],
        value = '',
        quoted = false;
    const separator = text.split('\n')[0].includes(';') ? ';' : ',';
    for (let i = 0; i <= text.length; i++) {
        const ch = text[i] ?? '\n';
        if (ch === '"') {
            if (quoted && text[i + 1] === '"') {
                value += '"';
                i++;
            } else quoted = !quoted;
        } else if (!quoted && (ch === separator || ch === '\n')) {
            row.push(value.trim());
            value = '';
            if (ch === '\n') {
                if (row.some(Boolean)) rows.push(row);
                row = [];
            }
        } else value += ch;
    }
    if (quoted) throw Error('Tanda kutip CSV belum ditutup.');
    return rows;
}

// Read only cell values. Never follow relationships, evaluate formulas or load embedded assets.
export async function readSheet(file) {
    if (file.size > 512000) throw Error('Ukuran berkas maksimal 500 KB.');
    if (/\.csv$/i.test(file.name)) return parseRows(await file.text());
    const buffer = await file.arrayBuffer(),
        view = new DataView(buffer);
    const u16 = (i) => view.getUint16(i, true),
        u32 = (i) => view.getUint32(i, true);
    const decode = (bytes) => new TextDecoder().decode(bytes);
    const xml = {};
    let end = buffer.byteLength - 22;
    while (end >= 0 && u32(end) !== 0x06054b50) end--;
    if (end < 0) throw Error('Berkas XLSX tidak terbaca.');
    let at = u32(end + 16);
    for (let n = 0; n < u16(end + 10); n++) {
        if (u32(at) !== 0x02014b50 || n > 500) throw Error('Struktur XLSX tidak didukung.');
        const length = u16(at + 28),
            name = decode(buffer.slice(at + 46, at + 46 + length));
        const local = u32(at + 42),
            method = u16(at + 10),
            size = u32(at + 20);
        at += 46 + length + u16(at + 30) + u16(at + 32);
        if (!['xl/worksheets/sheet1.xml', 'xl/sharedStrings.xml'].includes(name)) continue;
        const start = local + 30 + u16(local + 26) + u16(local + 28);
        let stream = new Blob([buffer.slice(start, start + size)]).stream();
        if (method === 8) stream = stream.pipeThrough(new DecompressionStream('deflate-raw'));
        const reader = stream.getReader(),
            chunks = [];
        let bytes = 0;
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            bytes += value.length;
            if (bytes > 1500000) {
                await reader.cancel();
                throw Error('Lembar terlalu besar.');
            }
            chunks.push(value);
        }
        const text = await new Blob(chunks).text();
        if (/<!DOCTYPE|<!ENTITY/i.test(text)) throw Error('Format XML tidak didukung.');
        xml[name] = new DOMParser().parseFromString(text, 'application/xml');
    }
    const strings = Array.from(xml['xl/sharedStrings.xml']?.querySelectorAll('si') || [], (s) => s.textContent);
    const sheet = xml['xl/worksheets/sheet1.xml'];
    if (!sheet || sheet.querySelector('parsererror, f')) throw Error('Gunakan sheet1 dengan nilai tanpa rumus.');
    return Array.from(sheet.querySelectorAll('sheetData row'), (row) => {
        const record = ['', '', ''];
        for (const cell of row.querySelectorAll('c')) {
            const col = cell.getAttribute('r').replace(/[0-9]/g, '');
            if (!/^[ABC]$/.test(col)) throw Error('Gunakan kolom A, B dan C saja.');
            const value = cell.querySelector('v, is')?.textContent || '';
            record[col.charCodeAt(0) - 65] = (
                cell.getAttribute('t') === 's' ? strings[Number(value)] || '' : value
            ).trim();
        }
        return record;
    }).filter((row) => row.some(Boolean));
}
