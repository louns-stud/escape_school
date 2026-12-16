import {
  BackSide,
  BoxGeometry,
  CanvasTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SphereGeometry,
  SRGBColorSpace,
} from "three";
import { PALETTE, cssColor } from "../procedural/palette.js";
import { scaleUV } from "./build-utils.js";

const BLOCK_SIZE = 2.5;
const SKY_RADIUS = 80;
const TRIM_HEIGHT = 0.35;

function skyDome(disposer) {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  // The horizon sits at the sphere's equator (middle of the canvas); the camera mostly sees the band just above it.
  gradient.addColorStop(0, cssColor(PALETTE.SKY_TOP));
  gradient.addColorStop(0.62, cssColor(PALETTE.SKY_HORIZON));
  gradient.addColorStop(1, cssColor(PALETTE.SKY_HORIZON));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 4, 256);
  const texture = disposer.track(new CanvasTexture(canvas));
  texture.colorSpace = SRGBColorSpace;
  const material = disposer.track(new MeshBasicMaterial({ map: texture, side: BackSide, fog: false, depthWrite: false }));
  return new Mesh(disposer.track(new SphereGeometry(SKY_RADIUS, 16, 12)), material);
}

function addFloor(group, hall, materials, disposer) {
  const width = hall.halfWidth * 2;
  const depth = hall.halfDepth * 2;
  const sand = new Mesh(scaleUV(disposer.track(new PlaneGeometry(width, depth)), width / 4, depth / 4), materials.sand);
  sand.rotation.x = -Math.PI / 2;
  // The paved path runs along the hall; a small lift avoids z-fighting with the sand.
  const pathWidth = 7;
  const path = new Mesh(scaleUV(disposer.track(new PlaneGeometry(pathWidth, depth)), pathWidth / 4, depth / 4), materials.flagstone);
  path.rotation.x = -Math.PI / 2;
  path.position.y = 0.01;
  group.add(sand, path);
}

function addWall(group, geometry, material, position, rotationY) {
  const wall = new Mesh(geometry, material);
  wall.position.set(...position);
  wall.rotation.y = rotationY;
  group.add(wall);
}

function addWalls(group, hall, materials, disposer) {
  const { halfWidth: hw, halfDepth: hd, wallHeight: h } = hall;
  const wallGeometry = (length) =>
    scaleUV(disposer.track(new PlaneGeometry(length, h)), length / BLOCK_SIZE, h / BLOCK_SIZE);
  const wide = wallGeometry(hw * 2);
  const deep = wallGeometry(hd * 2);
  const half = Math.PI / 2;
  addWall(group, wide, materials.wall, [0, h / 2, -hd], 0);
  addWall(group, wide, materials.wall, [0, h / 2, hd], Math.PI);
  addWall(group, deep, materials.wall, [-hw, h / 2, 0], half);
  addWall(group, deep, materials.wall, [hw, h / 2, 0], -half);

  // A cornice and a plinth give the flat walls some relief.
  const trimWide = disposer.track(new BoxGeometry(hw * 2 + 0.8, TRIM_HEIGHT, 0.6));
  const trimDeep = disposer.track(new BoxGeometry(hd * 2 + 0.8, TRIM_HEIGHT, 0.6));
  for (const y of [h, 0.18]) {
    addWall(group, trimWide, materials.trim, [0, y, -hd + 0.2], 0);
    addWall(group, trimWide, materials.trim, [0, y, hd - 0.2], 0);
    addWall(group, trimDeep, materials.trim, [-hw + 0.2, y, 0], half);
    addWall(group, trimDeep, materials.trim, [hw - 0.2, y, 0], half);
  }
}

export function createShell(hall, materials, disposer) {
  const group = new Group();
  addFloor(group, hall, materials, disposer);
  addWalls(group, hall, materials, disposer);
  group.add(skyDome(disposer));
  return group;
}
