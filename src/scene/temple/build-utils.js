import { InstancedMesh, Object3D } from "three";

// Stretches a geometry's UVs so a repeating texture keeps the same size on surfaces of different dimensions.
export function scaleUV(geometry, u, v) {
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i += 1) uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v);
  uv.needsUpdate = true;
  return geometry;
}

// One draw call for many copies. Placements: { x, y, z, rx, ry, rz, s } (all but x and z optional).
export function createInstanced(geometry, material, placements, disposer) {
  const mesh = new InstancedMesh(geometry, material, placements.length);
  const dummy = new Object3D();
  placements.forEach((p, index) => {
    dummy.position.set(p.x, p.y ?? 0, p.z);
    dummy.rotation.set(p.rx ?? 0, p.ry ?? 0, p.rz ?? 0);
    dummy.scale.setScalar(p.s ?? 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  return disposer.track(mesh);
}
