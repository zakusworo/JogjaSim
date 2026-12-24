import * as THREE from 'three';
import { IS_KOTA, isYogyaX } from '../../../city.js';

/**
 * Shared boot modules still build some pieces at fixed Jakarta coordinates. They lie at least 1.8 km west
 * of this map, so any mesh wholly on that side is dropped before it costs GPU memory. Meshes around the
 * origin stay: those are unit shapes that the simulation moves into place.
 * The separate maps reach further west, to x = 750. The only Jakarta piece beyond that line is at (802, -1978).
 */
const jakartan = s => (IS_KOTA ? !isYogyaX(s.center.x + s.radius) : s.center.x + s.radius < 740 || (s.radius < 13 && Math.hypot(s.center.x - 802, s.center.z + 1978) < 6));

export function dropJakartaMeshes(scene) {
  const s = new THREE.Sphere(), drop = [];
  scene.updateMatrixWorld(true);
  scene.traverse(o => {
    if (!o.geometry?.attributes?.position || !(o.isMesh || o.isLine || o.isPoints)) return;
    if (o.isInstancedMesh) {
      if (!o.count || !o.instanceMatrix?.array || !o.geometry.attributes.position.array) return;
      if (!o.boundingSphere) o.computeBoundingSphere();
      s.copy(o.boundingSphere);
      o.boundingSphere = null; // instances may still move
    } else {
      if (!o.geometry.boundingSphere) { if (!o.geometry.attributes.position.array) return; o.geometry.computeBoundingSphere(); }
      s.copy(o.geometry.boundingSphere);
    }
    s.applyMatrix4(o.matrixWorld);
    if (s.radius > 0.01 && Math.hypot(s.center.x, s.center.z) > 60 + s.radius * 0.01 && jakartan(s)) drop.push(o);
  });
  for (const o of drop) { o.removeFromParent(); o.geometry.dispose(); }
  return drop.length;
}
