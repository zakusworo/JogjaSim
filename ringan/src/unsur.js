/** Small helpers for the interface: elements, icons and lists that keep their rows. */
export function el(tag, atr = {}, ...isi) {
  const e = document.createElement(tag); for (const [k, v] of Object.entries(atr)) { if (v === undefined || v === null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'teks') e.textContent = v; else if (k === 'gaya') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v); }
  e.append(...isi.flat().filter(q => q !== null && q !== undefined)); return e;
}
const GAMBAR = {
  tutup: '<path d="M6 6l12 12M18 6L6 18"/>', jeda: '<path d="M8 6v12M16 6v12" stroke-width="3"/>', main: '<path d="M8 5v14l11-7z" fill="currentColor"/>',
  kiri: '<path d="M19 18a7 7 0 1 0-13-5M6 6v7h7"/>', kanan: '<path d="M5 18a7 7 0 1 1 13-5M18 6v7h-7"/>', dekat: '<path d="M12 5v14M5 12h14"/>', jauh: '<path d="M5 12h14"/>', atas: '<path d="M4 4h16v16H4zM4 12h16M12 4v16"/>', kamera: '<path d="M3 8h12v9H3zM15 11l6-3v9l-6-3"/>',
};
export const ikon = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = GAMBAR[n]; return s; };
export const tombol = (atr, ...isi) => el('button', { type: 'button', ...atr, class: `tekan ${atr.class || ''}`.trim() }, ...isi);
/** A row of native radio buttons that look like keys. `opsi` lists [value, text]. */
export function pilihan(nama, opsi, kini, ubah) { return el('div', { class: 'pilihan' }, opsi.map(([v, t]) => { const i = el('input', { type: 'radio', name: nama, value: v, onchange: () => ubah(v) }); i.checked = v === kini; return el('label', {}, i, el('span', { class: 'tekan', teks: t })); })); }
export function saklar(teks, ket, nyala, ubah, atr = {}) { const i = el('input', { type: 'checkbox', ...atr, onchange: () => ubah(i.checked) }); i.checked = nyala; return el('label', { class: 'saklar' }, i, el('span', {}, teks, ket ? el('small', { teks: ket }) : null)); }
/** Writes only what changed, so a list can be refreshed every second without losing focus or selection. */
export const tulis = (e, t) => { t = String(t); if (e.textContent !== t) e.textContent = t; };
export function daftar(wadah, data, kunci, buat, isi) {
  const lama = wadah._baris ||= new Map(), ada = new Set(); let at = wadah.firstChild;
  for (const d of data) { const k = kunci(d); if (ada.has(k)) continue; ada.add(k); let r = lama.get(k); if (!r) lama.set(k, r = buat(d)); r._d = d; isi(r, d); if (r !== at) wadah.insertBefore(r, at); else at = at.nextSibling; }
  for (const [k, r] of lama) if (!ada.has(k)) { r.remove(); lama.delete(k); }
}
/** Dark or white text, whichever has more contrast with a colour. */
export function kontras(hex) { const n = parseInt(hex.slice(1), 16), f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, l = 0.2126 * f(n >> 16 & 255) + 0.7152 * f(n >> 8 & 255) + 0.0722 * f(n & 255); return 1.05 / (l + 0.05) > (l + 0.05) / 0.0585 ? '#ffffff' : '#11152f'; }
export const warnaKode = hex => `--w:${hex};--t:${kontras(hex)}`;
