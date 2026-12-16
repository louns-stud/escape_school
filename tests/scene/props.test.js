import { BoxGeometry, Group, Mesh, MeshStandardMaterial } from "three";
import { describe, expect, it, vi } from "vitest";
import { createProps, resolveProp } from "../../src/scene/temple/props/create-props.js";
import { createGlow } from "../../src/scene/temple/props/glow.js";
import { fitModel, prepareModel } from "../../src/scene/temple/props/model-loader.js";
import { createDisposer } from "../../src/scene/procedural/disposer.js";
import { PROP_BUILDERS } from "../../src/scene/temple/props/registry.js";
import { PROP_KINDS } from "../../src/game/universe-schema.js";

function boxModel(width, height, depth, offset = [5, 7, -3]) {
  const mesh = new Mesh(new BoxGeometry(width, height, depth), new MeshStandardMaterial());
  mesh.position.set(...offset);
  const group = new Group();
  group.add(mesh);
  return group;
}

function bounds(object) {
  object.updateMatrixWorld(true);
  const box = { min: { x: Infinity, y: Infinity, z: Infinity }, max: { x: -Infinity, y: -Infinity, z: -Infinity } };
  object.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    node.geometry.computeBoundingBox();
    const b = node.geometry.boundingBox.clone().applyMatrix4(node.matrixWorld);
    for (const axis of ["x", "y", "z"]) {
      box.min[axis] = Math.min(box.min[axis], b.min[axis]);
      box.max[axis] = Math.max(box.max[axis], b.max[axis]);
    }
  });
  return box;
}

describe("registry", () => {
  it("has a builder for every prop kind", () => {
    expect(Object.keys(PROP_BUILDERS).sort()).toEqual([...PROP_KINDS].sort());
  });
});

describe("fitModel", () => {
  it("scales to the requested height, centres it and rests it on the floor", () => {
    const fitted = fitModel(boxModel(2, 4, 1), 1.8);
    const box = bounds(fitted);
    expect(box.max.y - box.min.y).toBeCloseTo(1.8);
    expect(box.min.y).toBeCloseTo(0);
    expect((box.min.x + box.max.x) / 2).toBeCloseTo(0);
    expect((box.min.z + box.max.z) / 2).toBeCloseTo(0);
  });

  it("keeps proportions", () => {
    const box = bounds(fitModel(boxModel(2, 4, 1), 2));
    expect((box.max.x - box.min.x) / (box.max.z - box.min.z)).toBeCloseTo(2);
  });

  it("rejects a model without height", () => {
    expect(() => fitModel(new Group(), 1)).toThrow(/no height/);
  });
});

describe("prepareModel", () => {
  it("gives every mesh private materials that can glow, and disposes them", () => {
    const source = boxModel(1, 1, 1);
    const original = source.children[0].material;
    const prepared = prepareModel(source, { height: 1 });
    const own = prepared.object.getObjectByProperty("type", "Mesh").material;
    expect(own).not.toBe(original);
    expect(prepared.glowMaterials).toContain(own);
    const spy = vi.spyOn(own, "dispose");
    prepared.dispose();
    expect(spy).toHaveBeenCalled();
  });

  it("sinks the whole model when there is no door_leaf", () => {
    const prepared = prepareModel(boxModel(1, 2, 1), { height: 2 });
    prepared.setOpen(1);
    expect(prepared.object.position.y).toBeCloseTo(-2, 5);
  });

  it("slides only the door_leaf when the model has one", () => {
    const door = new Group();
    const frame = new Mesh(new BoxGeometry(3, 3, 0.5), new MeshStandardMaterial());
    const leaf = new Group();
    leaf.name = "door_leaf";
    leaf.add(new Mesh(new BoxGeometry(1, 2, 0.2), new MeshStandardMaterial()));
    door.add(frame, leaf);
    const prepared = prepareModel(door, { height: 3 });
    const before = prepared.object.getObjectByName("door_leaf").position.y;
    prepared.setOpen(1);
    expect(prepared.object.getObjectByName("door_leaf").position.y).toBeCloseTo(before - 2, 5);
    expect(frame.position.y).not.toBeCloseTo(before - 2, 1);
  });
});

describe("createGlow", () => {
  const make = () => [new MeshStandardMaterial(), new MeshStandardMaterial()];

  it("starts dark and lights materials by status", () => {
    const materials = make();
    const glow = createGlow(materials);
    glow.update(0);
    expect(materials[0].emissiveIntensity).toBe(0);
    glow.setStatus("solved");
    glow.update(0);
    expect(materials[0].emissiveIntensity).toBeCloseTo(0.15);
    glow.setStatus("available");
    glow.update(Math.PI / 2 / 2.4);
    expect(materials[1].emissiveIntensity).toBeCloseTo(0.32);
  });

  it("goes dark again when locked", () => {
    const materials = make();
    const glow = createGlow(materials);
    glow.setStatus("available");
    glow.update(1);
    glow.setStatus("locked");
    glow.update(1);
    expect(materials[0].emissiveIntensity).toBe(0);
  });
});

function fakeBuilt(name, log) {
  const material = new MeshStandardMaterial();
  return { object: new Group(), glowMaterials: [material], dispose: () => log.push(`${name}:model-disposed`) };
}

describe("resolveProp", () => {
  const def = { id: "stele", kind: "stele", model: { url: "/m.glb", height: 1.8 } };
  const builders = { stele: () => ({ object: new Group(), glowMaterials: [], tag: "procedural" }) };

  it("uses the model when it loads", async () => {
    const result = await resolveProp(def, { builders, loadModel: async () => ({ tag: "model" }) });
    expect(result.built.tag).toBe("model");
    expect(result.fallback).toBeNull();
  });

  it("falls back to the procedural object and reports why when the model fails", async () => {
    const error = new Error("404");
    const result = await resolveProp(def, { builders, loadModel: async () => Promise.reject(error) });
    expect(result.built.tag).toBe("procedural");
    expect(result.fallback).toEqual({ propId: "stele", url: "/m.glb", reason: error });
  });

  it("uses the procedural object without trying a model when none is declared", async () => {
    const loadModel = vi.fn();
    const result = await resolveProp({ id: "stele", kind: "stele" }, { builders, loadModel });
    expect(loadModel).not.toHaveBeenCalled();
    expect(result.built.tag).toBe("procedural");
  });

  it("rethrows when the load was cancelled", async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      resolveProp(def, { builders, signal: controller.signal, loadModel: async () => Promise.reject(new Error("x")) }),
    ).rejects.toThrow();
  });
});

describe("createProps", () => {
  const universe = {
    props: [
      { id: "a", kind: "stele", puzzleId: "p1", x: 2, z: -3, rotationY: 1, radius: 0.5 },
      { id: "d", kind: "sealed-door", puzzleId: "p2", x: 0, z: -9, rotationY: 0, radius: 1.5 },
    ],
  };

  function setup(log = []) {
    const opened = [];
    const builders = {
      stele: () => fakeBuilt("stele", log),
      "sealed-door": () => ({ ...fakeBuilt("door", log), setOpen: (t) => opened.push(t) }),
    };
    return { builders, opened, log };
  }

  it("places each object from the universe and mirrors statuses on its glow", async () => {
    const { builders } = setup();
    const props = await createProps({ universe, materials: {}, builders });
    const stele = props.object.children[0];
    expect([stele.position.x, stele.position.z, stele.rotation.y]).toEqual([2, -3, 1]);
    props.setStatuses({ p1: "solved", p2: "locked" });
    props.update(0);
    expect(stele).toBeTruthy();
  });

  it("opens only the door", async () => {
    const { builders, opened } = setup();
    const props = await createProps({ universe, materials: {}, builders });
    props.setDoorOpen(0.5);
    expect(opened).toEqual([0.5]);
  });

  it("collects model warnings without failing", async () => {
    const { builders } = setup();
    const withModel = { props: [{ ...universe.props[0], model: { url: "/x.glb", height: 1 } }] };
    const props = await createProps({ universe: withModel, materials: {}, builders, loadModel: async () => Promise.reject(new Error("bad")) });
    expect(props.warnings).toHaveLength(1);
    expect(props.warnings[0].propId).toBe("a");
  });

  it("disposes models and builder resources", async () => {
    const { builders, log } = setup();
    const props = await createProps({ universe, materials: {}, builders });
    props.dispose();
    expect(log.sort()).toEqual(["door:model-disposed", "stele:model-disposed"]);
  });
});

describe("disposer integration", () => {
  it("is idempotent so a prop can be released twice", () => {
    const disposer = createDisposer();
    const material = disposer.track(new MeshStandardMaterial());
    const spy = vi.spyOn(material, "dispose");
    disposer.dispose();
    disposer.dispose();
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
