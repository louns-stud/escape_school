import {
  AmbientLight,
  BoxGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  PointLight,
} from "three";

// Placeholder room: no universe identity yet, neutral volumes only.
const HALF_WIDTH = 6;
const HALF_DEPTH = 8;
const HEIGHT = 3.2;
const PLAYER_MARGIN = 0.4;

const WALL_COLOR = 0x3a506b;
const FLOOR_COLOR = 0x1c2541;
const CEILING_COLOR = 0x0b132b;
const PROP_COLOR = 0x5a6f8c;

const PROP_POSITIONS = [
  [-3, -4],
  [3.5, -2],
  [-2.5, 3],
  [2, 5],
];
const PROP_SIZE = 1;

export const ROOM_BOUNDS = Object.freeze({
  minX: -HALF_WIDTH + PLAYER_MARGIN,
  maxX: HALF_WIDTH - PLAYER_MARGIN,
  minZ: -HALF_DEPTH + PLAYER_MARGIN,
  maxZ: HALF_DEPTH - PLAYER_MARGIN,
});

function addSurface(group, geometry, material, position, rotation) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  group.add(mesh);
}

function addShell(group, materials, geometries) {
  const quarter = Math.PI / 2;
  addSurface(group, geometries.floor, materials.floor, [0, 0, 0], [-quarter, 0, 0]);
  addSurface(group, geometries.floor, materials.ceiling, [0, HEIGHT, 0], [quarter, 0, 0]);
  addSurface(group, geometries.longWall, materials.wall, [-HALF_WIDTH, HEIGHT / 2, 0], [0, quarter, 0]);
  addSurface(group, geometries.longWall, materials.wall, [HALF_WIDTH, HEIGHT / 2, 0], [0, -quarter, 0]);
  addSurface(group, geometries.shortWall, materials.wall, [0, HEIGHT / 2, -HALF_DEPTH], [0, 0, 0]);
  addSurface(group, geometries.shortWall, materials.wall, [0, HEIGHT / 2, HALF_DEPTH], [0, 2 * quarter, 0]);
}

function addProps(group, material, geometry) {
  for (const [x, z] of PROP_POSITIONS) {
    const prop = new Mesh(geometry, material);
    prop.position.set(x, PROP_SIZE / 2, z);
    group.add(prop);
  }
}

export function createRoom() {
  const geometries = {
    floor: new PlaneGeometry(HALF_WIDTH * 2, HALF_DEPTH * 2),
    longWall: new PlaneGeometry(HALF_DEPTH * 2, HEIGHT),
    shortWall: new PlaneGeometry(HALF_WIDTH * 2, HEIGHT),
    prop: new BoxGeometry(PROP_SIZE, PROP_SIZE, PROP_SIZE),
  };
  const materials = {
    wall: new MeshStandardMaterial({ color: WALL_COLOR, roughness: 0.9 }),
    floor: new MeshStandardMaterial({ color: FLOOR_COLOR, roughness: 0.8 }),
    ceiling: new MeshStandardMaterial({ color: CEILING_COLOR, roughness: 1 }),
    prop: new MeshStandardMaterial({ color: PROP_COLOR, roughness: 0.6 }),
  };

  const group = new Group();
  addShell(group, materials, geometries);
  addProps(group, materials.prop, geometries.prop);

  const lamp = new PointLight(0xffffff, 40, 0, 2);
  lamp.position.set(0, HEIGHT - 0.4, 0);
  group.add(new AmbientLight(0xffffff, 0.9), lamp);

  function dispose() {
    for (const geometry of Object.values(geometries)) geometry.dispose();
    for (const material of Object.values(materials)) material.dispose();
    lamp.dispose();
  }

  return { object: group, bounds: ROOM_BOUNDS, dispose };
}
