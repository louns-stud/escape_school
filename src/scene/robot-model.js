import { Group, Mesh, MeshBasicMaterial, MeshPhongMaterial, SphereGeometry, TorusGeometry } from "three";
import { PALETTE as COLORS } from "./procedural/palette.js";

function createParts(track) {
  const enamel = (color, shininess = 36) => track(new MeshPhongMaterial({ color, shininess }));
  const lit = color => track(new MeshBasicMaterial({ color }));
  const sphere = track(new SphereGeometry(1, 24, 16));
  function place(parent, geometry, material, x, y, z) {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function oval(parent, material, x, y, z, width, height, depth) {
    const mesh = place(parent, sphere, material, x, y, z);
    mesh.scale.set(width, height, depth);
    return mesh;
  }
  return {
    oval, place, track,
    white: enamel(COLORS.ROBOT_LIGHT),
    trim: enamel(COLORS.ROBOT_TRIM),
    joint: enamel(COLORS.ROBOT_JOINT),
    glass: enamel(COLORS.ROBOT_VISOR, 90),
    light: lit(COLORS.ROBOT_DISPLAY),
    glint: lit(COLORS.ROBOT_LIGHT),
    blush: lit(COLORS.ROBOT_CHEEK),
  };
}

function buildFace(head, parts) {
  const { oval, place, track, light, white, glass, glint, blush, trim } = parts;
  oval(head, white, 0, 0, 0, 0.83, 0.73, 0.71);
  oval(head, trim, 0, 0, 0.335, 0.73, 0.584, 0.438);
  oval(head, glass, 0, 0, 0.403, 0.685, 0.545, 0.405);
  const eyes = new Group();
  eyes.position.set(0, 0.045, 0.77);
  head.add(eyes);
  for (const side of [-1, 1]) {
    const x = side * 0.285;
    oval(eyes, light, x, 0, 0, 0.094, 0.163, 0.025).rotation.y = side * 0.26;
    oval(eyes, glint, x - 0.025, 0.072, 0.032, 0.036, 0.049, 0.008);
    oval(head, blush, side * 0.43, -0.125, 0.707, 0.077, 0.034, 0.013).rotation.y = side * 0.48;
  }
  const smile = track(new TorusGeometry(0.097, 0.018, 6, 16, 2.5));
  place(head, smile, light, 0, -0.063, 0.796).rotation.z = (3 * Math.PI - 2.5) / 2;
  return eyes;
}

function buildBody(root, parts) {
  const { oval, joint, white, trim, light } = parts;
  oval(root, joint, 0, -0.29, 0, 0.32, 0.16, 0.31);
  oval(root, white, 0, -0.55, 0, 0.46, 0.43, 0.4);
  oval(root, trim, 0, -0.53, 0.385, 0.154, 0.15, 0.04);
  oval(root, light, 0, -0.53, 0.42, 0.084, 0.084, 0.02);
  oval(root, joint, 0, -0.91, 0, 0.29, 0.13, 0.26);
  const thruster = oval(root, light, 0, -1.02, 0, 0.21, 0.08, 0.18);
  return thruster;
}

function buildFin(root, head, side, parts) {
  const { oval, joint, white, trim, light } = parts;
  oval(head, joint, side * 0.75, 0, 0, 0.13, 0.3, 0.3);
  oval(head, trim, side * 0.8, 0, 0, 0.135, 0.25, 0.25);
  oval(head, light, side * 0.925, 0, 0, 0.03, 0.115, 0.115);
  const fin = new Group();
  root.add(fin);
  fin.position.set(side * 0.47, -0.5, 0);
  oval(fin, trim, 0, 0, 0, 0.145, 0.16, 0.16);
  oval(fin, white, 0, -0.32, 0, 0.13, 0.39, 0.21);
  oval(fin, trim, 0, -0.37, 0.135, 0.082, 0.29, 0.085);
  return fin;
}

export function buildRobot(track) {
  const parts = createParts(track);
  const object = new Group();
  const head = new Group();
  object.add(head);
  head.position.y = 0.36;
  const eyes = buildFace(head, parts);
  const thruster = buildBody(object, parts);
  const left = buildFin(object, head, -1, parts);
  const right = buildFin(object, head, 1, parts);
  parts.oval(head, parts.joint, 0, 0.79, -0.05, 0.036, 0.16, 0.036);
  parts.oval(head, parts.trim, 0, 0.92, -0.05, 0.117, 0.117, 0.117);
  parts.oval(head, parts.light, 0, 0.947, 0.013, 0.084, 0.084, 0.084);

  function animate(time, forward) {
    const blink = Math.abs((time % 4.3) - 3.8);
    eyes.scale.y = Math.max(0.09, Math.min(1, blink * 11));
    head.rotation.z = Math.sin(time * 1.7) * 0.085;
    const spread = 1.34 + 0.17 * Math.sin(time * 2.65 + 1) + Math.abs(forward);
    left.rotation.z = -spread;
    right.rotation.z = spread;
    thruster.scale.y = 0.08 + 0.02 * Math.sin(time * 5.3) + Math.abs(forward) * 0.1;
  }
  return { object, animate };
}
