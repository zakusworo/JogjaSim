/** Small helpers for the interface: elements, icons and lists that keep their rows. */
export function el(tag, atr = {}, ...isi) {
  const e = document.createElement(tag); for (const [k, v] of Object.entries(atr)) { if (v === undefined || v === null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'teks') e.textContent = v; else if (k === 'gaya') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v); }
  e.append(...isi.flat().filter(q => q !== null && q !== undefined)); return e;
}
const GAMBAR = {
  pantau: '<path d="M5 16V7c0-2 2.5-3 7-3s7 1 7 3v9M4 16h16v2H4zM5 11h14M8 18v2M16 18v2"/><path d="M8 14h.01M16 14h.01"/>', tempat: '<path d="M12 21c4-5 6-8 6-11a6 6 0 0 0-12 0c0 3 2 6 6 11z"/><circle cx="12" cy="10" r="2"/>', atas: '<path d="M4 8l8-4 8 4-8 4zM4 8v8l8 4 8-4V8"/>', bantuan: '<path d="M9 9a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 2.2M12 17.5h.01"/>',
  tutup: '<path d="M6 6l12 12M18 6L6 18"/>', jeda: '<path d="M8.5 6v12M15.5 6v12"/>', main: '<path d="M8 5.5l10 6.5-10 6.5z"/>', cerah: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
  berawan: '<path d="M7 18a4 4 0 0 1 .4-8A5.5 5.5 0 0 1 18 11.5a3.3 3.3 0 0 1-.5 6.5z"/>', hujan: '<path d="M7 14a4 4 0 0 1 .4-8A5.5 5.5 0 0 1 18 7.5a3.3 3.3 0 0 1-.5 6.5zM8 17l-1 3M12.5 17l-1 3M17 17l-1 3"/>', kamera: '<path d="M4 8l11-3 2 6-11 3zM17 8l3-1M8 14v6M5 20h6"/>',
};
export const ikon = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = GAMBAR[n]; return s; };
/** Writes only what changed, so a list can be refreshed every second without losing focus or selection. */
export const tulis = (e, t) => { t = String(t); if (e.textContent !== t) e.textContent = t; };
export function daftar(wadah, data, kunci, buat, isi) {
  const lama = wadah._baris ||= new Map(), ada = new Set(); let at = wadah.firstChild;
  for (const d of data) { const k = kunci(d); if (ada.has(k)) continue; ada.add(k); let r = lama.get(k); if (!r) lama.set(k, r = buat(d)); r._d = d; isi(r, d); if (r !== at) wadah.insertBefore(r, at); else at = at.nextSibling; }
  for (const [k, r] of lama) if (!ada.has(k)) { r.remove(); lama.delete(k); }
}
/** Black or white text, whichever reads better on a colour. */
export function kontras(hex) { const n = parseInt(hex.slice(1), 16), f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, l = 0.2126 * f(n >> 16 & 255) + 0.7152 * f(n >> 8 & 255) + 0.0722 * f(n & 255); return l > 0.3 ? '#14201a' : '#ffffff'; }
export const warnaKode = hex => `--w:${hex};--t:${kontras(hex)}`;
