import { Box3, Group, Mesh, Vector3 } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

// Wraps a loaded model so its base is centred on the origin and its height is `height` metres,
// whatever units and origin the file was exported with.
export function fitModel(model, height) {
  const box = new Box3().setFromObject(model);
  const size = box.getSize(new Vector3());
  if (size.y <= 0) throw new Error("Model has no height");
  const scale = height / size.y;
  model.scale.multiplyScalar(scale);
  const fitted = new Box3().setFromObject(model);
  const center = fitted.getCenter(new Vector3());
  model.position.set(model.position.x - center.x, model.position.y - fitted.min.y, model.position.z - center.z);
  const wrapper = new Group();
  wrapper.add(model);
  return wrapper;
}

function eachMaterial(root, visit) {
  root.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const list = Array.isArray(node.material) ? node.material : [node.material];
    visit(node, list);
  });
}

// Each mesh gets private copies of its materials so a glow never leaks to another object.
function isolateMaterials(root) {
  const glowing = [];
  eachMaterial(root, (node, list) => {
    const copies = list.map((material) => material.clone());
    node.material = Array.isArray(node.material) ? copies : copies[0];
    for (const copy of copies) if (copy.emissive) glowing.push(copy);
  });
  return glowing;
}

function disposeModel(root) {
  eachMaterial(root, (node, list) => {
    node.geometry.dispose();
    for (const material of list) {
      for (const value of Object.values(material)) if (value?.isTexture) value.dispose();
      material.dispose();
    }
  });
}

// For a door model: the child named "door_leaf" slides down; without it the whole model sinks into the floor.
function createOpening(wrapper, height) {
  const leaf = wrapper.getObjectByName("door_leaf");
  const target = leaf ?? wrapper;
  const restY = target.position.y;
  const travel = leaf ? new Box3().setFromObject(leaf).getSize(new Vector3()).y : height;
  return (t) => {
    target.position.y = restY - t * travel;
  };
}

export function prepareModel(scene, spec) {
  const wrapper = fitModel(scene, spec.height);
  const glowMaterials = isolateMaterials(wrapper);
  return {
    object: wrapper,
    glowMaterials,
    setOpen: createOpening(wrapper, spec.height),
    dispose: () => disposeModel(wrapper),
  };
}

export async function loadPropModel(spec, { signal } = {}) {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(spec.url);
  signal?.throwIfAborted();
  return prepareModel(gltf.scene, spec);
}
