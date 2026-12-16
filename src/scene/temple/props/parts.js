import { Mesh } from "three";

export function placeMesh(geometry, material, x, y, z) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
}

// A private copy of a shared material: lets one object glow without lighting up the others.
// Textures stay shared, and Material.dispose() does not release them.
export function ownMaterial(material, disposer) {
  return disposer.track(material.clone());
}
