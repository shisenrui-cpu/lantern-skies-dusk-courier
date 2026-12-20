// Lantern Skies — Dusk Courier. Game loop and state machine:
// title -> flying (rings, drops, landing) -> home or down in the dusk.
import { VIEW, COURSE, SCORE } from "./config.js";
import { buildCourse, groundHeightAt } from "./world.js";
import { newPlane, stepPlane } from "./plane.js";
import { newSortie, stepMissions, dropLantern, judgeTouchdown } from "./missions.js";
import { createInput } from "./input.js";
import { createSound } from "./sound.js";
import { drawScene } from "./render.js";
import { drawHud } from "./hud.js";
import { drawTitle, drawPause, drawEnd } from "./screens.js";
import { applyShot } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const input = createInput(canvas);
const sfx = createSound();

const state = {
  mode: "title", // title | flying | paused | won | lost
  plane: newPlane(),
  course: buildCourse(),
  sortie: newSortie(),
  time: 0, wind: 0, started: false,
};

function reset() {
  state.plane = newPlane();
  state.course = buildCourse();
  state.sortie = newSortie();
  state.mode = "flying";
}

function takeOff() {
  sfx.ensure();
  reset();
  state.started = true;
  state.sortie.message = "Thread the lantern rings — follow the teal marker!";
  state.sortie.messageT = 4;
}

canvas.addEventListener("pointerdown", () => {
  sfx.ensure();
  if (state.mode === "title" || state.mode === "won" || state.mode === "lost") takeOff();
});
addEventListener("keydown", (e) => {
  if (e.key === "Enter" && state.mode === "title") takeOff();
});

function endFlight(won, verdict) {
  state.mode = won ? "won" : "lost";
  state.sortie.verdict = verdict;
  if (won) sfx.fanfare(); else sfx.crash();
}

function step(dt) {
  if (state.frozen) { state.time += dt * 0.25; return; }
  state.time += dt;
  input.poll();
  if (input.restart && state.mode !== "title") { input.restart = false; takeOff(); return; }
  if (input.pause) {
    input.pause = false;
    if (state.mode === "flying") state.mode = "paused";
    else if (state.mode === "paused") state.mode = "flying";
  }
  if (state.mode === "title") {
    // Attract mode: the courier cruises the dusk behind the title card.
    state.plane.bank = Math.sin(state.time * 0.35) * 0.34;
    state.plane.pitch = Math.sin(state.time * 0.5) * 0.16;
    state.plane.prop += dt * 34;
    state.plane.z += dt * 120;
    if (state.plane.z > 5200) state.plane.z = 0;
    state.plane.x = Math.sin(state.time * 0.22) * 260;
    state.plane.alt = 470 + Math.sin(state.time * 0.4) * 70;
    return;
  }
  if (state.mode !== "flying") return;

  const prev = { x: state.plane.x, z: state.plane.z, alt: state.plane.alt };
  state.wind = stepPlane(state.plane, input, dt, state.time);
  if (input.drop) {
    input.drop = false;
    if (dropLantern(state.sortie, state.plane)) sfx.chime(2);
  }
  stepMissions(state.course, state.sortie, state.plane, prev, dt, sfx);
  sfx.engine(state.plane.throttle, state.plane.speed, true);

  // Ground, sea and island contact.
  const ground = groundHeightAt(state.course, state.plane.x, state.plane.z);
  const onStrip = Math.abs(state.plane.x) < COURSE.runwayHalfWidth
    && state.plane.z > COURSE.runwayZ && state.plane.z < COURSE.runwayZ + COURSE.runwayLength;
  if (state.plane.alt <= Math.max(ground, 0) + 6) {
    if (state.sortie.phase === "landing" || onStrip) {
      const verdict = judgeTouchdown(state.plane);
      if (verdict.ok) {
        state.sortie.score += SCORE.landing + (verdict.gentle ? SCORE.gentleLanding : 0);
      }
      state.plane.shake = verdict.ok ? 0.3 : 1;
      endFlight(verdict.ok, verdict.text);
    } else if (ground > 24) {
      state.plane.shake = 1;
      endFlight(false, "Clipped an island ridge in the half-light.");
    } else {
      state.plane.shake = 1;
      endFlight(false, "Splashed down short of home. The lanterns float, at least.");
    }
  }
  if (state.plane.hull <= 0) endFlight(false, "Too many knocks — she settles onto the waves.");
  // Flew past home without landing: turn her around, gently.
  if (state.plane.z > COURSE.runwayZ + COURSE.runwayLength + 2600) {
    state.sortie.message = "You overshot home — bank around and line up again!";
    state.sortie.messageT = 3.5;
    state.plane.z = COURSE.runwayZ - 2400;
  }
}

function draw() {
  drawScene(ctx, state);
  if (state.mode === "flying" || state.mode === "paused") drawHud(ctx, state);
  if (state.mode === "title") drawTitle(ctx, state.time);
  if (state.mode === "paused") drawPause(ctx);
  if (state.mode === "won") { drawHud(ctx, state); drawEnd(ctx, state, true); }
  if (state.mode === "lost") { drawHud(ctx, state); drawEnd(ctx, state, false); }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(dt);
  draw();
  requestAnimationFrame(frame);
}

applyShot(state, new URLSearchParams(location.search).get("shot"));
draw();
requestAnimationFrame(frame);
