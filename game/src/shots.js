// Deterministic showcase states for screenshots: ?shot=play|drops|
// landing|title|win|crash. Each stages a real moment of the game —
// same renderer, same HUD, nothing composited.
export function applyShot(state, shot) {
  if (!shot) return;
  const { plane, course, sortie } = state;
  state.time = 12.4;
  state.frozen = true; // staged moment: hold position, keep the glow alive
  if (shot === "title") {
    state.mode = "title";
    plane.z = -700; plane.x = -120; plane.alt = 500; plane.bank = 0.22;
    return;
  }
  state.mode = "flying";
  plane.speed = 118; plane.throttle = 0.68; plane.bank = -0.3; plane.pitch = 0.18;
  plane.fuel = 76; plane.hull = 94;
  if (shot === "play") {
    plane.z = 2380; plane.x = 70; plane.alt = 435;
    course.rings[0].done = true; course.rings[1].done = true;
    course.balloons[0].taken = true;
    sortie.ringsHit = 2; sortie.combo = 2; sortie.bestCombo = 2;
    sortie.score = 1450;
    sortie.message = "Ring threaded! +420";
    sortie.messageT = 3;
  } else if (shot === "drops") {
    plane.z = 6880; plane.x = -40; plane.alt = 450; plane.bank = 0.26; plane.speed = 104;
    course.balloons[2].taken = true;
    course.rings.forEach((r) => { r.done = true; });
    course.pads[0].done = true;
    sortie.phase = "drops";
    sortie.ringsHit = 6; sortie.padsHit = 1; sortie.bestCombo = 4;
    sortie.score = 3650; plane.lanterns = 3;
    sortie.falling.push({
      x: 330, alt: 300, z: 7350, vx: 0, vz: 0, vy: -30, sway: 2, landed: false, born: 10,
    });
    sortie.message = "Fisher's Dock lit! +500";
    sortie.messageT = 3;
  } else if (shot === "landing") {
    plane.z = 9050; plane.x = 40; plane.alt = 300; plane.bank = 0.1;
    plane.pitch = -0.22; plane.speed = 82; plane.throttle = 0.34; plane.vy = -12;
    course.rings.forEach((r) => { r.done = true; });
    course.pads.forEach((p) => { p.done = true; });
    sortie.phase = "landing";
    sortie.ringsHit = 6; sortie.padsHit = 3; sortie.bestCombo = 4;
    sortie.score = 5150; plane.lanterns = 1; plane.fuel = 41;
    sortie.message = "All villages lit. Bring her home — slow and gentle.";
    sortie.messageT = 3;
  } else if (shot === "win" || shot === "crash") {
    plane.z = 10200; plane.x = 0; plane.alt = 26; plane.bank = 0.04; plane.speed = 64;
    course.rings.forEach((r) => { r.done = true; });
    course.pads.forEach((p) => { p.done = true; });
    sortie.phase = "landing";
    sortie.ringsHit = 6; sortie.padsHit = 3; sortie.bestCombo = 5;
    sortie.score = shot === "win" ? 6350 : 4180;
    sortie.time = 168;
    plane.fuel = 38; plane.hull = shot === "win" ? 92 : 54;
    state.mode = shot === "win" ? "won" : "lost";
    sortie.verdict = shot === "win"
      ? "Wheels kiss the strip. Home before dark!"
      : "Too fast — she porpoised off the end of the strip.";
  }
}
