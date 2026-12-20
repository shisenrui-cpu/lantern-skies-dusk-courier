// Three sorties in one flight: thread the sky rings, drop lanterns on
// the glowing pads, then bring her home to the runway before dark.
import { COURSE, SCORE } from "./config.js";

export function newSortie() {
  return {
    phase: "rings",           // rings -> drops -> landing -> done
    score: 0, combo: 0, bestCombo: 0, time: 0,
    ringsHit: 0, padsHit: 0, message: "", messageT: 0,
    falling: [],              // lanterns in the air
    verdict: "", grade: "",
  };
}

export function currentTarget(course, sortie) {
  if (sortie.phase === "rings") {
    const ring = course.rings.find((r) => !r.done && !r.missed);
    if (ring) return { x: ring.x, alt: ring.alt, z: ring.z, label: "NEXT RING" };
  }
  if (sortie.phase === "drops") {
    const pad = course.pads.find((p) => !p.done);
    if (pad) return { x: pad.x, alt: 60, z: pad.z, label: pad.name.toUpperCase() };
  }
  return { x: 0, alt: 40, z: COURSE.runwayZ + 500, label: "HOME RUNWAY" };
}

function say(sortie, text) { sortie.message = text; sortie.messageT = 3.2; }

export function stepMissions(course, sortie, plane, prev, dt, sfx) {
  sortie.time += dt;
  sortie.messageT = Math.max(0, sortie.messageT - dt);

  if (sortie.phase === "rings") {
    for (const ring of course.rings) {
      if (ring.done || ring.missed) continue;
      if (prev.z < ring.z && plane.z >= ring.z) {
        const off = Math.hypot(plane.x - ring.x, plane.alt - ring.alt);
        if (off <= COURSE.ringRadius) {
          ring.done = true;
          sortie.ringsHit++;
          sortie.combo++;
          sortie.bestCombo = Math.max(sortie.bestCombo, sortie.combo);
          const centre = off <= COURSE.ringRadius * 0.38;
          const gain = SCORE.ring + (centre ? SCORE.ringCentre : 0) + (sortie.combo - 1) * 60;
          sortie.score += gain;
          say(sortie, centre ? `Dead centre! +${gain}` : `Ring threaded! +${gain}`);
          sfx.chime(sortie.combo);
        } else {
          ring.missed = true;
          sortie.combo = 0;
          plane.hull = Math.max(0, plane.hull - 6);
          say(sortie, "Ring missed — the lanterns dim a little.");
          sfx.thud();
        }
      }
    }
    if (course.rings.every((r) => r.done || r.missed)) {
      sortie.phase = "drops";
      say(sortie, "Now drop lanterns on the three glowing pads — Space to release!");
      sfx.fanfare();
    }
  }

  // Lanterns fall with a sway; a pad glows when one lands close.
  for (const drop of sortie.falling) {
    drop.vy -= 55 * dt;
    drop.alt += drop.vy * dt;
    drop.x += (drop.vx + Math.sin(sortie.time * 3 + drop.sway) * 14) * dt;
    drop.vx *= Math.max(0, 1 - dt * 0.7); // lantern drag bleeds forward speed
    drop.z += drop.vz * dt;
    if (drop.alt <= 8 && !drop.landed) {
      drop.landed = true;
      drop.alt = 8;
      const pad = course.pads.find((p) => !p.done && Math.hypot(drop.x - p.x, drop.z - p.z) < 300);
      if (pad) {
        pad.done = true;
        sortie.padsHit++;
        sortie.score += SCORE.pad;
        say(sortie, `${pad.name} lit! +${SCORE.pad}`);
        sfx.chime(3 + sortie.padsHit);
        if (course.pads.every((p) => p.done)) {
          sortie.phase = "landing";
          say(sortie, "All villages lit. Bring her home — land slow and gentle.");
          sfx.fanfare();
        }
      } else {
        say(sortie, "That lantern lit the sea instead.");
        sfx.splash();
      }
    }
  }
  sortie.falling = sortie.falling.filter((d) => !d.landed || sortie.time - d.born < 6);

  for (const balloon of course.balloons) {
    if (balloon.taken) continue;
    if (Math.hypot(plane.x - balloon.x, plane.alt - balloon.alt, plane.z - balloon.z) < 130) {
      balloon.taken = true;
      plane.fuel = Math.min(100, plane.fuel + 34);
      plane.hull = Math.min(100, plane.hull + 12);
      sortie.score += SCORE.balloon;
      say(sortie, `Fuel balloon! +${SCORE.balloon} · tanks topped up`);
      sfx.chime(5);
    }
  }
}

export function dropLantern(sortie, plane) {
  if (plane.lanterns <= 0) { say(sortie, "Out of lanterns!"); return false; }
  plane.lanterns--;
  sortie.falling.push({
    x: plane.x, alt: plane.alt - 14, z: plane.z,
    vx: Math.sin(plane.heading) * plane.speed * 1.1,
    vz: Math.cos(plane.heading) * plane.speed * 1.1,
    vy: -6, sway: Math.random() * 9, landed: false, born: sortie.time,
  });
  return true;
}

// Touchdown verdict once the wheels meet ground or sea.
export function judgeTouchdown(plane) {
  const onRunway =
    Math.abs(plane.x) < COURSE.runwayHalfWidth &&
    plane.z > COURSE.runwayZ && plane.z < COURSE.runwayZ + COURSE.runwayLength;
  const gentle = plane.vy > -26 && Math.abs(plane.bank) < 0.45;
  const slow = plane.speed < 92;
  if (onRunway && gentle && slow) {
    return { ok: true, gentle: plane.vy > -15, text: "Wheels kiss the strip. Home before dark!" };
  }
  if (onRunway && !slow) return { ok: false, text: "Too fast — she porpoised off the end of the strip." };
  if (onRunway) return { ok: false, text: "Hard arrival. The lanterns survived; the landing gear did not." };
  return { ok: false, text: "That was the sea, not the runway. The fish approve." };
}

export function finalGrade(sortie, plane) {
  const bonus = Math.round(plane.fuel * SCORE.fuelLeft + plane.hull * SCORE.hullLeft);
  const total = sortie.score + bonus;
  const grade = total >= 4600 ? "S" : total >= 3800 ? "A" : total >= 3000 ? "B" : total >= 2100 ? "C" : "D";
  return { total, bonus, grade };
}
