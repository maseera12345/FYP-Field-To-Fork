const esc = (v) => {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** rows = array of arrays. */
export const toCsv = (rows) => rows.map((r) => r.map(esc).join(",")).join("\r\n");

/** Small CSV parser (quotes, commas, CRLF). Returns array of arrays; blank lines skipped. */
export function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  const push = () => { row.push(cell.trim()); cell = ""; };
  const end = () => { push(); if (row.some((c) => c !== "")) rows.push(row); row = []; };
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (q) {
      if (c === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") push();
    else if (c === "\n") end();
    else if (c !== "\r") cell += c;
  }
  if (cell !== "" || row.length) end();
  return rows;
}

export function downloadFile(filename, content, mime = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob(["\uFEFF" + content], { type: mime }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
