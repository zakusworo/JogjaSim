/** Small helpers for the interface: elements, icons and lists that keep their rows. */
export function el(tag, atr = {}, ...isi) {
  const e = document.createElement(tag); for (const [k, v] of Object.entries(atr)) { if (v === undefined || v === null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'teks') e.textContent = v; else if (k === 'gaya') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v); }
  e.append(...isi.flat().filter(q => q !== null && q !== undefined)); return e;
}
const isi = d => `<path d="${d}" fill="currentColor" stroke="none" fill-rule="evenodd"/>`;
const GAMBAR = {
  tutup: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>', jeda: isi('M7 5h3.6v14H7zM13.4 5H17v14h-3.6z'), main: isi('M8 4.6v14.8L19.4 12z'), cari: '<circle cx="10.8" cy="10.8" r="5.8"/><path d="M15.2 15.2L20 20"/>', turun: '<path d="M7 10l5 5 5-5"/>',
  kiri: '<path d="M18.5 16.5a7 7 0 1 0-12.5-5.5M5.5 5v6.5H12"/>', kanan: '<path d="M5.5 16.5a7 7 0 1 1 12.5-5.5M18.5 5v6.5H12"/>', dekat: '<path d="M12 5v14M5 12h14"/>', jauh: '<path d="M5 12h14"/>', pesawat: isi('M12 2c1 0 1.6 1.300 1.6 2.800v4.400l7.400 4.600v2l-7.400-2.300v4.200l2.200 1.700v1.500L12 19.900l-3.800 1v-1.500l2.200-1.700v-4.200L3 15.800v-2l7.400-4.600V4.800C10.4 3.300 11 2 12 2z'), atas: '<path d="M12 3.5l8.5 4.6L12 12.7 3.5 8.1zM3.5 12.6l8.5 4.6 8.5-4.6M3.5 16.4L12 21l8.5-4.6"/>', kamera: isi('M3 7.5h12v9H3zM16 10.7l5-2.7v8l-5-2.7z'), lensa: '<circle cx="12" cy="12" r="8.6"/><path d="M12 3.4l4.4 7.6M20 8.6l-8.8.2M19.6 16l-4.4-7.2M12 20.6L7.6 13M4 15.4l8.8-.2M4.4 8l4.4 7.2" stroke-width="1.5"/>',
  ringkas: isi('M3 3h8v11H3zM13 3h8v5h-8zM3 16h8v5H3zM13 10h8v11h-8z'), angkutan: isi('M5.5 3h13A1.5 1.5 0 0 1 20 4.5V18h-1.5v2.5h-3V18h-7v2.5h-3V18H4V4.5A1.5 1.5 0 0 1 5.5 3zM6.2 6v5.6h11.6V6zM6.4 14v1.8h2.8V14zM14.8 14v1.8h2.8V14z'),
  tempat: isi('M12 1.6l1.7 4.6h-3.4zM10 7.2h4l.9 7.6H9.1zM7.4 15.8h9.2v2.4H7.4zM5 19.2h14v2.4H5z'), harian: isi('M12 6.4a5.6 5.6 0 0 1 5.6 5.6v2.2H6.4V12A5.6 5.6 0 0 1 12 6.4zM11 1.8h2v3h-2zM3.7 5.9l1.4-1.4 2.2 2.2-1.4 1.4zM18.9 4.5l1.4 1.4-2.2 2.2-1.4-1.4zM2 16.2h20v2H2zM6 20h12v2H6z'),
  bencana: isi('M9.2 9.2h5.6L22 21.4H2zM10.4 7.6c-2.6-.4-3-3.8-.4-4.2.6-2.4 4.4-2.4 4.8 0 2.8.2 2.6 4-.4 4.2z'), tampilan: isi('M3 6.2h8.2a3 3 0 0 1 5.6 0H21v2h-4.2a3 3 0 0 1-5.6 0H3zM3 15.8h2.2a3 3 0 0 1 5.6 0H21v2H10.8a3 3 0 0 1-5.6 0H3z'), bantuan: isi('M12 2.4a9.6 9.6 0 1 1 0 19.2 9.6 9.6 0 0 1 0-19.2zM8.3 9.6h2.3c0-1 .6-1.6 1.5-1.6s1.4.5 1.4 1.2c0 .7-.4 1.1-1.2 1.6-1 .7-1.5 1.4-1.4 2.7v.3h2.2v-.2c0-.8.4-1.2 1.2-1.7 1-.7 1.7-1.5 1.7-2.8C16 7.2 14.4 6 12.2 6 9.9 6 8.3 7.3 8.3 9.600zM10.7 15.300h2.500v2.500h-2.500z'),
  cerah: isi('M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM11 1.500h2v3.500h-2zM11 19h2v3.500h-2zM1.5 11H5v2H1.500zM19 11h3.500v2H19zM3.9 5.300l1.4-1.4 2.5 2.5-1.4 1.400zM16.2 17.600l1.4-1.4 2.5 2.5-1.4 1.400zM18.7 3.900l1.4 1.4-2.5 2.5-1.4-1.400zM6.4 16.200l1.4 1.4-2.5 2.5-1.4-1.400z'), malam: isi('M14.5 2.500A9.7 9.7 0 1 0 21.5 15 8.2 8.2 0 0 1 14.5 2.500z'),
  nada: isi('M9 4.2l11-2.200v13.700a3.200 2.700 0 1 1-2.200-2.500V6.700L11.200 8v9.800a3.200 2.700 0 1 1-2.200-2.500z'),
  berawan: isi('M7.5 19a4.9 4.9 0 0 1-.6-9.800A6 6 0 0 1 18.3 10.9 4.1 4.1 0 0 1 17.9 19z'), hujan: isi('M7.5 14.500a4.4 4.4 0 0 1-.5-8.700A5.6 5.6 0 0 1 17.7 7.300a3.7 3.7 0 0 1-.2 7.200zM7 16.500h2l-1.4 5h-2zM11.5 16.500h2l-1.4 5h-2zM16 16.500h2l-1.4 5h-2z'), badai: isi('M7.5 13.500a4.4 4.4 0 0 1-.5-8.700A5.6 5.6 0 0 1 17.7 6.300a3.7 3.7 0 0 1-.2 7.200zM12.8 14.500h-4l-1 4.400h2.600l-1 3.9 5.4-5.800h-3z'),
};
export const ikon = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = GAMBAR[n]; return s; };
export const tombol = (atr, ...isi) => el('button', { type: 'button', ...atr, class: `tekan ${atr.class || ''}`.trim() }, ...isi);
/** A row of native radio buttons that look like keys. `opsi` lists [value, text]. */
export function pilihan(nama, opsi, kini, ubah) { return el('div', { class: 'pilihan' }, opsi.map(([v, t]) => { const i = el('input', { type: 'radio', name: nama, value: v, onchange: () => ubah(v) }); i.checked = v === kini; return el('label', {}, i, el('span', { class: 'tekan', teks: t })); })); }
export function saklar(teks, ket, nyala, ubah, atr = {}) { const i = el('input', { type: 'checkbox', role: 'switch', ...atr, onchange: () => ubah(i.checked) }); i.checked = nyala; return el('label', { class: 'saklar' }, el('span', {}, teks, ket ? el('small', { teks: ket }) : null), i); }
/** Writes only what changed, so a list can be refreshed every second without losing focus or selection. */
export const tulis = (e, t) => { t = String(t); if (e.textContent !== t) e.textContent = t; };
export function daftar(wadah, data, kunci, buat, isi) {
  const lama = wadah._baris ||= new Map(), ada = new Set(); let at = wadah.firstChild;
  for (const d of data) { const k = kunci(d); if (ada.has(k)) continue; ada.add(k); let r = lama.get(k); if (!r) lama.set(k, r = buat(d)); r._d = d; isi(r, d); if (r !== at) wadah.insertBefore(r, at); else at = at.nextSibling; }
  for (const [k, r] of lama) if (!ada.has(k)) { r.remove(); lama.delete(k); }
}
/** Dark or white text, whichever has more contrast with a colour. */
export function kontras(hex) { const n = parseInt(hex.slice(1), 16), f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, l = 0.2126 * f(n >> 16 & 255) + 0.7152 * f(n >> 8 & 255) + 0.0722 * f(n & 255); return 1.05 / (l + 0.05) > (l + 0.05) / 0.05 ? '#ffffff' : '#000000'; }
export const warnaKode = hex => `--w:${hex};--t:${kontras(hex)}`;
