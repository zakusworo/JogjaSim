/** Reads the baked files: gzip is undone by the browser itself, off the main thread. */
export async function ambil(url, onBytes) {
  const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const b = await r.arrayBuffer(), u = new Uint8Array(b, 0, Math.min(2, b.byteLength)); onBytes?.(b.byteLength);
  return u[0] === 31 && u[1] === 139 ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b;
}
/** Opens a "JSR1" file: { ...meta, buf(i) } where buf(i) is [ArrayBuffer, offset, length] of part i. */
export function buka(ab) {
  const u = new Uint8Array(ab); if (u[0] !== 74 || u[3] !== 49) throw new Error('not a JSR1 file');
  const n = new DataView(ab).getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(u.subarray(8, 8 + n))), base = 8 + n;
  return { ...meta, buf: i => [ab, base + meta.b[i][0], meta.b[i][1]] };
}
