import * as THREE from 'three';

/** Box on a local frame, same arguments as the toolkit's `box`: offset (du, dv), base y0, size lu x h x lv. */
export function landmarkBox(fr, du, dv, y0, lu, h, lv) {
  const [x, z] = fr.P(du, dv);
  return new THREE.BoxGeometry(lu, h, lv).rotateY(fr.ry).translate(x, y0 + h / 2, z);
}
