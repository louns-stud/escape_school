import { describe, expect, it, vi } from "vitest";
import { Box3, PerspectiveCamera, Vector3 } from "three";
import { createCompanion } from "../../src/scene/robot-companion.js";

function setup(aspect = 16 / 9, reduced = false) {
  const view = new PerspectiveCamera();
  const companion = createCompanion({ matches: reduced });
  companion.resize(aspect);
  companion.camera.updateMatrixWorld();
  companion.update(view, 0);
  const object = companion.scene.children.find(child => child.isGroup);
  return { companion, view, object };
}

describe("flying companion", () => {
  it.each([0.45, 1, 16 / 9, 21 / 9])("leaves the reticle clear at aspect ratio %s", aspect => {
    const { companion, view, object } = setup(aspect);
    for (let frame = 0; frame < 100; frame++) {
      view.position.x += 0.1;
      view.rotation.y += frame < 50 ? 0.3 : -0.3;
      view.rotation.x = Math.sin(frame / 10);
      companion.update(view, 0.05);
      const bounds = new Box3().setFromObject(object, true);
      const min = bounds.min.project(companion.camera);
      const max = bounds.max.project(companion.camera);
      expect(min.x).toBeGreaterThan(0.25);
      expect(max.x).toBeLessThan(1);
      expect(min.y).toBeGreaterThan(-0.88);
      expect(max.y).toBeLessThan(-0.08);
    }
    companion.dispose();
  });

  it("hovers, reacts to a turn, and clears inertia on restart", () => {
    const { companion, view, object } = setup();
    const start = object.position.clone();
    view.rotation.y = 1;
    companion.update(view, 0.1);
    expect(object.position.x).toBeGreaterThan(start.x + 0.2);
    expect(object.position.y).not.toBe(start.y);
    companion.reset();
    view.rotation.y = 0;
    companion.update(view, 0);
    expect(Math.abs(object.position.x - start.x)).toBeLessThan(0.1);
    companion.dispose();
  });

  it("respects reduced motion", () => {
    const { companion, view, object } = setup(1, true);
    const start = new Vector3().copy(object.position);
    view.rotation.y = 1;
    view.position.z = -4;
    companion.update(view, 0.1);
    expect(object.position).toEqual(start);
    companion.dispose();
  });

  it("releases shared materials and geometries exactly once", () => {
    const { companion, object } = setup();
    const resources = new Set();
    object.traverse(node => {
      if (node.isMesh) {
        resources.add(node.geometry);
        resources.add(node.material);
      }
    });
    expect(resources.size).toBeGreaterThan(1);
    const calls = [...resources].map(resource => vi.spyOn(resource, "dispose"));
    companion.dispose();
    companion.dispose();
    for (const dispose of calls) expect(dispose).toHaveBeenCalledTimes(1);
  });
});
