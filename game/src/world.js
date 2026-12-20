// The archipelago: a fixed, hand-placed course of rings, lantern pads,
// fuel balloons, islands and the home runway, all in world units where
// +z is north, +x is east and altitude is feet above the sea.
import { COURSE } from "./config.js";

function seeded(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export function buildCourse() {
  const rand = seeded(20261220);
  const rings = [];
  const ringAlt = [430, 560, 380, 640, 470, 360];
  const ringX = [0, -260, 240, -140, 300, 60];
  for (let i = 0; i < COURSE.ringCount; i++) {
    rings.push({
      x: ringX[i], alt: ringAlt[i], z: 1200 + i * COURSE.ringSpacing,
      done: false, missed: false, pulse: rand() * Math.PI * 2,
    });
  }
  const pads = [
    { x: -420, z: 7050, done: false, name: "Fisher's Dock" },
    { x: 380, z: 7900, done: false, name: "Temple Steps" },
    { x: -180, z: 8750, done: false, name: "Night Market" },
  ];
  const balloons = [
    { x: 180, alt: 520, z: 2600, taken: false },
    { x: -320, alt: 470, z: 4800, taken: false },
    { x: 120, alt: 400, z: 7450, taken: false },
  ];
  const islands = [];
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1;
    islands.push({
      x: side * (650 + rand() * 1900),
      z: 300 + i * 430 + rand() * 260,
      r: 260 + rand() * 520,
      peak: 60 + rand() * 190,
      hue: rand(),
      houses: 3 + Math.floor(rand() * 7),
    });
  }
  // The three pad islands sit under their pads so drops read clearly.
  for (const pad of pads) {
    islands.push({ x: pad.x, z: pad.z, r: 330, peak: 46, hue: 0.4, houses: 9, padIsland: true });
  }
  islands.push({ x: 0, z: COURSE.runwayZ + 900, r: 1250, peak: 70, hue: 0.2, houses: 14, home: true });
  const clouds = [];
  for (let i = 0; i < 40; i++) {
    clouds.push({
      x: (rand() - 0.5) * 5200, alt: 700 + rand() * 650,
      z: rand() * 11500, size: 130 + rand() * 260, drift: 2 + rand() * 5,
    });
  }
  const birds = [];
  for (let i = 0; i < 5; i++) {
    birds.push({ x: (rand() - 0.5) * 900, alt: 480 + rand() * 220, z: 1500 + i * 1700, phase: rand() * 9 });
  }
  return { rings, pads, balloons, islands, clouds, birds };
}

// Project a world point into chase-view screen space. Returns null when
// the point is behind the camera.
export function project(plane, view, x, alt, z) {
  const dx = x - plane.x, dz = z - plane.z;
  const sin = Math.sin(plane.heading), cos = Math.cos(plane.heading);
  const right = dx * cos - dz * sin;
  const fwd = dx * sin + dz * cos;
  if (fwd < 30) return null;
  const scale = view.focal / fwd;
  return {
    x: view.w / 2 + right * scale,
    y: view.horizon + (plane.alt - alt) * scale * 0.62 + plane.pitch * 130,
    scale, fwd, right,
  };
}

export function groundHeightAt(course, x, z) {
  let h = 0;
  for (const isle of course.islands) {
    const d = Math.hypot(x - isle.x, z - isle.z);
    if (d < isle.r) h = Math.max(h, isle.peak * (1 - d / isle.r));
  }
  return h;
}
