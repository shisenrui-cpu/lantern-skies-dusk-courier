// Flight model: throttle, bank-to-turn, pitch, stall, wind gusts,
// fuel and hull. Forgiving on purpose — this is a courier, not a fighter.
import { PLANE } from "./config.js";

export function newPlane() {
  return {
    x: 0, z: 0, alt: PLANE.startAlt, heading: 0,
    speed: PLANE.startSpeed, throttle: PLANE.cruiseThrottle,
    bank: 0, pitch: 0, vy: 0, fuel: 100, hull: 100,
    lanterns: 5, stalled: false, prop: 0, shake: 0,
  };
}

export function stepPlane(plane, input, dt, time) {
  // Throttle: Shift / W spool up, Ctrl / S spool down, mouse wheel trims.
  if (input.throttleUp) plane.throttle += dt * 0.55;
  if (input.throttleDown) plane.throttle -= dt * 0.55;
  plane.throttle = clamp(plane.throttle + input.wheel * 0.04, 0, 1);
  input.wheel = 0;

  // Bank and pitch ease toward the pilot's ask (keys or mouse steer).
  const wantBank = clamp(input.bank, -1, 1) * PLANE.maxBank;
  const wantPitch = clamp(input.pitch, -1, 1);
  plane.bank += (wantBank - plane.bank) * Math.min(1, dt * 3.4);
  plane.pitch += (wantPitch - plane.pitch) * Math.min(1, dt * 2.8);

  // Speed chases throttle; climbing bleeds it, diving feeds it.
  const target = 38 + plane.throttle * (PLANE.maxSpeed - 38);
  plane.speed += (target - plane.speed) * dt * 0.45;
  plane.speed -= plane.pitch * dt * 13;
  plane.speed = clamp(plane.speed, 24, PLANE.maxSpeed + 26);

  plane.stalled = plane.speed < PLANE.minSpeed;
  const lift = plane.stalled ? -58 : plane.pitch * PLANE.climbRate * (plane.speed / 110);
  plane.vy += (lift - plane.vy) * Math.min(1, dt * 2.2);
  plane.alt += plane.vy * dt;

  // Banked turns, plus a gentle dusk sea-breeze that pushes east.
  plane.heading += Math.sin(plane.bank) * PLANE.turnRate * dt * (96 / Math.max(52, plane.speed));
  const wind = Math.sin(time * 0.23) * 9 + 6;
  const fwd = plane.speed * 2.05; // knots to world units per second
  plane.x += (Math.sin(plane.heading) * fwd + wind) * dt;
  plane.z += Math.cos(plane.heading) * fwd * dt;

  plane.fuel = Math.max(0, plane.fuel - dt * (0.14 + plane.throttle * PLANE.fuelBurn));
  if (plane.fuel <= 0) plane.throttle = Math.max(0, plane.throttle - dt * 0.3);
  plane.prop += dt * (14 + plane.throttle * 46);
  plane.shake = Math.max(0, plane.shake - dt * 2.4);
  return wind;
}

export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function headingDeg(plane) {
  return ((plane.heading * 180 / Math.PI) % 360 + 360) % 360;
}
export function compass(deg) {
  return ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.round(deg / 45) % 8];
}
