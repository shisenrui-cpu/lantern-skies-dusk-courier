// Chase-view renderer: dusk sky, glittering sea, layered islands,
// glowing rings and pads, the home runway, and the courier plane
// herself — every pixel drawn by code, no image assets.
import { VIEW, COURSE, COLORS } from "./config.js";
import { project } from "./world.js";

export function drawScene(ctx, state) {
  const { plane, course, sortie, time } = state;
  const shakeX = plane.shake ? (Math.random() - 0.5) * plane.shake * 9 : 0;
  const shakeY = plane.shake ? (Math.random() - 0.5) * plane.shake * 7 : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);
  drawSky(ctx, plane, time);
  drawSea(ctx, plane, time);
  drawIslands(ctx, plane, course);
  drawRunway(ctx, plane, sortie);
  drawPads(ctx, plane, course, time);
  drawRings(ctx, plane, course, time);
  drawBalloons(ctx, plane, course, time);
  drawFallingLanterns(ctx, plane, sortie);
  drawClouds(ctx, plane, course, time);
  drawBirds(ctx, plane, course, time);
  drawPlane(ctx, plane, time);
  ctx.restore();
}

function drawSky(ctx, plane, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 90);
  g.addColorStop(0, "#232c5c");
  g.addColorStop(0.45, "#5a4a8a");
  g.addColorStop(0.78, "#e2705e");
  g.addColorStop(1, "#ffb36b");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.horizon + 90);
  // Early stars up top.
  ctx.fillStyle = "rgba(255,244,214,.85)";
  for (let i = 0; i < 70; i++) {
    const x = (i * 173.3 + 40) % VIEW.w;
    const y = (i * 67.7) % 150;
    const tw = 0.5 + 0.5 * Math.sin(time * 2 + i);
    ctx.globalAlpha = 0.25 + tw * 0.55;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // The low sun, sliding sideways as you turn.
  const sunX = VIEW.w / 2 - Math.sin(plane.heading) * 560;
  const sunY = VIEW.horizon - 46 + plane.pitch * 60;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 240);
  glow.addColorStop(0, "rgba(255,214,140,.95)");
  glow.addColorStop(0.25, "rgba(255,150,90,.45)");
  glow.addColorStop(1, "rgba(255,120,80,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 240, sunY - 240, 480, 480);
  ctx.fillStyle = "#ffd98c";
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  // Far mountain silhouettes, two soft ridges.
  for (const [alpha, base, amp, drift] of [[0.4, 52, 30, 1.4], [0.78, 30, 38, 2.3]]) {
    ctx.fillStyle = `rgba(52,48,96,${alpha})`;
    ctx.beginPath();
    ctx.moveTo(0, VIEW.horizon + 4);
    for (let x = 0; x <= VIEW.w; x += 40) {
      const h = base + amp * Math.abs(Math.sin(x * 0.006 + plane.heading * drift))
        + 12 * Math.sin(x * 0.021 + plane.heading * drift * 2);
      ctx.lineTo(x, VIEW.horizon - Math.max(10, h));
    }
    ctx.lineTo(VIEW.w, VIEW.horizon + 4);
    ctx.closePath(); ctx.fill();
  }
}

function drawSea(ctx, plane, time) {
  const g = ctx.createLinearGradient(0, VIEW.horizon, 0, VIEW.h);
  g.addColorStop(0, "#e88a63");
  g.addColorStop(0.18, "#7a5a8e");
  g.addColorStop(0.55, "#2e4470");
  g.addColorStop(1, "#1c2c52");
  ctx.fillStyle = g;
  ctx.fillRect(0, VIEW.horizon, VIEW.w, VIEW.h - VIEW.horizon);
  // Sun glitter path + moving wave flecks, denser near the bottom.
  for (let i = 0; i < 130; i++) {
    const row = (i * 37.7 + (plane.z * 0.9) % 400) % 400;
    const y = VIEW.horizon + 6 + row * row / 400;
    const spread = 30 + row * 1.5;
    const x = VIEW.w / 2 - Math.sin(plane.heading) * 560
      + Math.sin(i * 91.7) * spread + Math.sin(time * 1.6 + i) * 6;
    const w = 6 + row * 0.16;
    ctx.fillStyle = i % 3 ? "rgba(255,190,120,.5)" : "rgba(180,220,255,.35)";
    ctx.fillRect(x - w / 2, y, w, 2);
  }
  // Speed streaks low over the water.
  ctx.strokeStyle = "rgba(200,230,255,.18)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const y = VIEW.h - 30 - ((i * 53 + plane.z * 2.2) % 260);
    const x = (i * 211.3) % VIEW.w;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60 + plane.speed, y); ctx.stroke();
  }
}

function drawIslands(ctx, plane, course) {
  const sorted = [...course.islands]
    .map((isle) => ({ isle, p: project(plane, VIEW, isle.x, 0, isle.z) }))
    .filter((e) => e.p && e.p.fwd < 9000)
    .sort((a, b) => b.p.fwd - a.p.fwd);
  for (const { isle, p } of sorted) {
    const w = isle.r * p.scale * 1.7;
    const peakY = p.y - isle.peak * p.scale * 1.35;
    if (w < 6 || p.x + w < 0 || p.x - w > VIEW.w) continue;
    const body = ctx.createLinearGradient(0, peakY, 0, p.y);
    body.addColorStop(0, isle.hue > 0.5 ? "#3d6b57" : "#46624e");
    body.addColorStop(1, "#22354a");
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(p.x - w, p.y + 4);
    ctx.quadraticCurveTo(p.x - w * 0.45, peakY + (p.y - peakY) * 0.35, p.x, peakY);
    ctx.quadraticCurveTo(p.x + w * 0.5, peakY + (p.y - peakY) * 0.3, p.x + w, p.y + 4);
    ctx.closePath(); ctx.fill();
    // Sandy rim.
    ctx.strokeStyle = "rgba(255,214,150,.55)";
    ctx.lineWidth = Math.max(1, p.scale * 3);
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 3, w, Math.max(2, w * 0.07), 0, 0, Math.PI);
    ctx.stroke();
    // Village windows lighting up for the night.
    if (p.fwd < 4200) {
      ctx.fillStyle = "#ffd98c";
      for (let i = 0; i < isle.houses; i++) {
        const hx = p.x + Math.sin(i * 47.3 + isle.x) * w * 0.55;
        const hy = p.y - 4 - Math.abs(Math.cos(i * 31.7)) * (p.y - peakY) * 0.4;
        const s = Math.max(1.6, p.scale * 7);
        ctx.fillRect(hx, hy, s, s * 0.8);
      }
    }
  }
}

function drawRunway(ctx, plane, sortie) {
  const near = project(plane, VIEW, 0, 0, COURSE.runwayZ);
  const far = project(plane, VIEW, 0, 0, COURSE.runwayZ + COURSE.runwayLength);
  if (!near && !far) return;
  const a = near || { x: VIEW.w / 2, y: VIEW.h + 200, scale: 2 };
  const b = far || { x: VIEW.w / 2, y: VIEW.horizon, scale: 0.05 };
  const aw = COURSE.runwayHalfWidth * a.scale, bw = COURSE.runwayHalfWidth * b.scale;
  ctx.fillStyle = "#2b3040";
  ctx.beginPath();
  ctx.moveTo(a.x - aw, a.y); ctx.lineTo(a.x + aw, a.y);
  ctx.lineTo(b.x + bw, b.y); ctx.lineTo(b.x - bw, b.y);
  ctx.closePath(); ctx.fill();
  // Edge lights + centreline dashes rushing toward you.
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
    const w = aw + (bw - aw) * t;
    ctx.fillStyle = "#ffe9a8";
    const s = Math.max(1.5, 5 * (1 - t));
    ctx.beginPath(); ctx.arc(x - w, y, s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w, y, s, 0, Math.PI * 2); ctx.fill();
    if (i % 2 === 0) ctx.fillRect(x - s * 0.7, y - s * 2.4, s * 1.4, s * 4.2);
  }
  // Threshold chevrons.
  ctx.fillStyle = "#fff3d6";
  for (let i = -2; i <= 2; i++) {
    ctx.fillRect(a.x + i * aw * 0.36 - aw * 0.07, a.y - 4, aw * 0.14, Math.max(3, aw * 0.16));
  }
  if (sortie.phase === "landing") {
    ctx.fillStyle = "rgba(126,224,138,.9)";
    ctx.font = "bold 20px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("▼ LAND HERE ▼", b.x, Math.max(90, b.y - 46));
  }
}

function drawPads(ctx, plane, course, time) {
  for (const pad of course.pads) {
    const p = project(plane, VIEW, pad.x, 10, pad.z);
    if (!p || p.fwd > 7000) continue;
    const r = Math.max(6, 190 * p.scale);
    const pulse = 0.75 + 0.25 * Math.sin(time * 3.4);
    ctx.strokeStyle = pad.done ? "rgba(126,224,138,.95)" : `rgba(255,184,77,${pulse})`;
    ctx.lineWidth = Math.max(2, p.scale * 7);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(255,243,214,.8)";
    ctx.lineWidth = Math.max(1, p.scale * 3);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r * 0.55, r * 0.19, 0, 0, Math.PI * 2); ctx.stroke();
    // Light pillar so the pad reads from far away.
    const beam = ctx.createLinearGradient(0, p.y - r * 2.6, 0, p.y);
    beam.addColorStop(0, "rgba(255,184,77,0)");
    beam.addColorStop(1, pad.done ? "rgba(126,224,138,.35)" : "rgba(255,184,77,.4)");
    ctx.fillStyle = beam;
    ctx.fillRect(p.x - r * 0.16, p.y - r * 2.6, r * 0.32, r * 2.6);
    if (p.fwd < 3800) {
      ctx.fillStyle = "#fff3d6";
      ctx.font = `bold ${Math.max(13, Math.min(24, p.scale * 46))}px Trebuchet MS, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(pad.done ? `✓ ${pad.name}` : pad.name, p.x, p.y - r * 0.62);
    }
  }
}

function drawRings(ctx, plane, course, time) {
  const sorted = [...course.rings]
    .map((ring) => ({ ring, p: project(plane, VIEW, ring.x, ring.alt, ring.z) }))
    .filter((e) => e.p && e.p.fwd < 8000)
    .sort((a, b) => b.p.fwd - a.p.fwd);
  const next = course.rings.find((r) => !r.done && !r.missed);
  for (const { ring, p } of sorted) {
    const r = Math.max(7, 150 * p.scale);
    const isNext = ring === next;
    const pulse = 1 + Math.sin(time * 3 + ring.pulse) * 0.045;
    // Lantern bulbs around the hoop.
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + time * 0.25;
      const bx = p.x + Math.cos(a) * r * pulse;
      const by = p.y + Math.sin(a) * r * pulse;
      const s = Math.max(2, p.scale * 15);
      ctx.fillStyle = ring.done ? "#7ee08a" : ring.missed ? "rgba(160,160,180,.6)"
        : i % 2 ? "#ffb84d" : "#ff7a45";
      ctx.beginPath(); ctx.arc(bx, by, s, 0, Math.PI * 2); ctx.fill();
      if (isNext) {
        ctx.fillStyle = "rgba(255,190,100,.22)";
        ctx.beginPath(); ctx.arc(bx, by, s * 2.3, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.strokeStyle = ring.done ? "rgba(126,224,138,.9)"
      : ring.missed ? "rgba(150,150,175,.45)" : isNext ? "#ffd98c" : "rgba(255,184,77,.65)";
    ctx.lineWidth = Math.max(2, p.scale * (isNext ? 11 : 7));
    ctx.beginPath(); ctx.arc(p.x, p.y, r * pulse, 0, Math.PI * 2); ctx.stroke();
    if (isNext && p.fwd < 3600) {
      ctx.fillStyle = "#fff3d6";
      ctx.font = "bold 19px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("FLY THROUGH", p.x, p.y - r - 18);
    }
  }
}

function drawBalloons(ctx, plane, course, time) {
  for (const b of course.balloons) {
    if (b.taken) continue;
    const bob = Math.sin(time * 1.4 + b.z) * 16;
    const p = project(plane, VIEW, b.x, b.alt + bob, b.z);
    if (!p || p.fwd > 6000) continue;
    const r = Math.min(92, Math.max(6, 62 * p.scale));
    const g = ctx.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, r * 0.15, p.x, p.y, r);
    g.addColorStop(0, "#ffe9a8"); g.addColorStop(1, "#e2705e");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r * 0.86, r, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,243,214,.85)";
    ctx.lineWidth = Math.max(1.5, p.scale * 4);
    for (const s of [-0.5, 0, 0.5]) {
      ctx.beginPath();
      ctx.ellipse(p.x + s * r, p.y, r * 0.3, r, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#7a4a2b";
    ctx.fillRect(p.x - r * 0.3, p.y + r * 1.08, r * 0.6, r * 0.42);
    if (p.fwd < 3000) {
      ctx.fillStyle = "#fff3d6";
      ctx.font = "bold 15px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("FUEL", p.x, p.y + 5);
    }
  }
}

function drawFallingLanterns(ctx, plane, sortie) {
  for (const drop of sortie.falling) {
    const p = project(plane, VIEW, drop.x, drop.alt, drop.z);
    if (!p) continue;
    const r = Math.max(4, 26 * p.scale);
    const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r * 3);
    glow.addColorStop(0, "rgba(255,214,140,.95)");
    glow.addColorStop(1, "rgba(255,140,70,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(p.x, p.y, r * 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffb84d";
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r * 0.8, r, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(122,74,43,.9)";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(p.x, p.y - r); ctx.lineTo(p.x, p.y - r * 1.7); ctx.stroke();
  }
}

function drawClouds(ctx, plane, course, time) {
  for (const cloud of course.clouds) {
    const driftX = cloud.x + Math.sin(time * 0.05 + cloud.z) * 60;
    const p = project(plane, VIEW, driftX, cloud.alt, cloud.z);
    if (!p || p.fwd > 8500) continue;
    const w = cloud.size * p.scale;
    if (w < 14) continue;
    ctx.fillStyle = p.fwd < 900 ? "rgba(255,214,190,.34)" : "rgba(255,205,180,.5)";
    for (const [ox, oy, s] of [[0, 0, 1], [-0.55, 0.16, 0.7], [0.55, 0.14, 0.75], [0.1, -0.3, 0.62]]) {
      ctx.beginPath();
      ctx.ellipse(p.x + ox * w, p.y + oy * w * 0.4, w * 0.52 * s, w * 0.2 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBirds(ctx, plane, course, time) {
  ctx.strokeStyle = "rgba(30,34,64,.85)";
  ctx.lineWidth = 2.4;
  for (const bird of course.birds) {
    const p = project(plane, VIEW, bird.x + Math.sin(time * 0.4 + bird.phase) * 160, bird.alt, bird.z);
    if (!p || p.fwd > 3200) continue;
    const s = Math.max(5, 26 * p.scale);
    const flap = Math.sin(time * 9 + bird.phase) * s * 0.55;
    for (let i = 0; i < 3; i++) {
      const bx = p.x + (i - 1) * s * 2.6, by = p.y + Math.abs(i - 1) * s * 0.8;
      ctx.beginPath();
      ctx.moveTo(bx - s, by - flap);
      ctx.quadraticCurveTo(bx - s * 0.3, by + s * 0.25, bx, by);
      ctx.quadraticCurveTo(bx + s * 0.3, by + s * 0.25, bx + s, by - flap);
      ctx.stroke();
    }
  }
}

// The courier: a little teal-and-cream taildragger seen from behind,
// banking and pitching with the pilot, lantern crate slung below.
function drawPlane(ctx, plane, time) {
  const cx = VIEW.w / 2, cy = 512 - plane.pitch * 26;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(plane.bank * 0.82);
  const bob = Math.sin(time * 2.1) * 3;
  ctx.translate(0, bob);
  // Contrails from the wingtips.
  ctx.strokeStyle = "rgba(255,240,220,.4)";
  ctx.lineWidth = 5;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 252, 26);
    ctx.quadraticCurveTo(s * 300, 90, s * 270, 190);
    ctx.stroke();
  }
  // Tailplane + fin.
  ctx.fillStyle = "#1f7a72";
  ctx.beginPath();
  ctx.moveTo(-96, 44); ctx.lineTo(96, 44); ctx.lineTo(70, 66); ctx.lineTo(-70, 66);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ff7a45";
  ctx.beginPath();
  ctx.moveTo(-9, 52); ctx.lineTo(0, -34); ctx.lineTo(13, 52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff3d6";
  ctx.beginPath(); ctx.arc(2, 8, 7, 0, Math.PI * 2); ctx.fill();
  // Main wing with cream tips and lit lanterns at each end.
  const wing = ctx.createLinearGradient(-260, 0, 260, 0);
  wing.addColorStop(0, "#fff3d6"); wing.addColorStop(0.16, "#2a9d8f");
  wing.addColorStop(0.5, "#1f7a72"); wing.addColorStop(0.84, "#2a9d8f");
  wing.addColorStop(1, "#fff3d6");
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(-262, 30); ctx.quadraticCurveTo(0, -6, 262, 30);
  ctx.lineTo(246, 56); ctx.quadraticCurveTo(0, 28, -246, 56);
  ctx.closePath(); ctx.fill();
  for (const s of [-1, 1]) {
    const lx = s * 252;
    const glow = ctx.createRadialGradient(lx, 44, 2, lx, 44, 44);
    glow.addColorStop(0, "rgba(255,214,140,.95)");
    glow.addColorStop(1, "rgba(255,140,70,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, 44, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffb84d";
    ctx.beginPath(); ctx.ellipse(lx, 44, 10, 13, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Fuselage.
  const body = ctx.createLinearGradient(0, -70, 0, 78);
  body.addColorStop(0, "#3fb3a4"); body.addColorStop(0.6, "#1f7a72"); body.addColorStop(1, "#14524c");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 6, 44, 74, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffb84d";
  ctx.fillRect(-44, 30, 88, 10);
  // Canopy with the pilot's silhouette and scarf.
  const canopy = ctx.createLinearGradient(0, -66, 0, -6);
  canopy.addColorStop(0, "#bfeaff"); canopy.addColorStop(1, "#4a7ab5");
  ctx.fillStyle = canopy;
  ctx.beginPath(); ctx.ellipse(0, -34, 27, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2b2118";
  ctx.beginPath(); ctx.arc(0, -42, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ff6b8a";
  ctx.beginPath();
  ctx.moveTo(8, -34);
  ctx.quadraticCurveTo(38 + Math.sin(time * 7) * 6, -26, 46, -12 + Math.cos(time * 6) * 5);
  ctx.quadraticCurveTo(26, -16, 8, -24);
  ctx.closePath(); ctx.fill();
  // Propeller blur at the nose (top of frame from chase view).
  ctx.strokeStyle = "rgba(240,240,255,.32)";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(0, -74, 54, 9, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(60,50,40,.75)";
  ctx.lineWidth = 7;
  const pa = plane.prop;
  ctx.beginPath();
  ctx.moveTo(Math.cos(pa) * 62, -76 + Math.sin(pa) * 11);
  ctx.lineTo(-Math.cos(pa) * 62, -76 - Math.sin(pa) * 11);
  ctx.stroke();
  // Lantern crate slung underneath, count shown as glowing dots.
  ctx.fillStyle = "#7a4a2b";
  ctx.fillRect(-30, 66, 60, 26);
  ctx.strokeStyle = "#5a3520"; ctx.lineWidth = 3;
  ctx.strokeRect(-30, 66, 60, 26);
  for (let i = 0; i < plane.lanterns; i++) {
    ctx.fillStyle = "#ffd98c";
    ctx.beginPath(); ctx.arc(-20 + i * 10, 79, 4, 0, Math.PI * 2); ctx.fill();
  }
  // Wheels.
  ctx.fillStyle = "#22263a";
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(s * 52, 74, 11, 16, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
