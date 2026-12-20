// Cockpit instruments: compass tape, altitude / speed / heading readouts,
// fuel and hull gauges, mission banner, target arrow and warnings.
import { VIEW, COLORS } from "./config.js";
import { headingDeg, compass } from "./plane.js";
import { currentTarget } from "./missions.js";
import { project } from "./world.js";

function panel(ctx, x, y, w, h, r = 12) {
  ctx.fillStyle = "rgba(18,24,48,.72)";
  ctx.strokeStyle = "rgba(255,214,150,.4)";
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.stroke();
}

function gauge(ctx, x, y, w, label, value, color) {
  ctx.fillStyle = "#ffe9c4";
  ctx.font = "bold 13px Trebuchet MS, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(label, x, y - 6);
  ctx.fillStyle = "rgba(255,255,255,.16)";
  ctx.beginPath(); ctx.roundRect(x, y, w, 13, 6); ctx.fill();
  ctx.fillStyle = value < 25 ? COLORS.rose : color;
  ctx.beginPath(); ctx.roundRect(x, y, Math.max(8, w * value / 100), 13, 6); ctx.fill();
  ctx.fillStyle = "#fff3d6";
  ctx.font = "bold 13px Trebuchet MS, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(`${Math.round(value)}%`, x + w, y - 6);
}

export function drawHud(ctx, state) {
  const { plane, course, sortie, wind, time } = state;
  const deg = headingDeg(plane);

  // Compass tape across the top.
  panel(ctx, VIEW.w / 2 - 250, 14, 500, 44);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(VIEW.w / 2 - 242, 18, 484, 36, 8); ctx.clip();
  ctx.textAlign = "center";
  for (let d = -90; d <= 90; d += 15) {
    const heading = ((Math.round(deg / 15) * 15 + d) % 360 + 360) % 360;
    const x = VIEW.w / 2 + (d - (deg % 15)) * 4.6;
    const major = heading % 45 === 0;
    ctx.fillStyle = major ? "#ffd98c" : "rgba(255,233,196,.55)";
    ctx.font = major ? "bold 19px Trebuchet MS, sans-serif" : "13px Trebuchet MS, sans-serif";
    ctx.fillText(major ? compass(heading) : String(Math.round(heading / 10) % 36), x, 44);
    ctx.fillRect(x - 1, 48, 2, 6);
  }
  ctx.restore();
  ctx.fillStyle = COLORS.amber;
  ctx.beginPath();
  ctx.moveTo(VIEW.w / 2 - 8, 14); ctx.lineTo(VIEW.w / 2 + 8, 14); ctx.lineTo(VIEW.w / 2, 26);
  ctx.closePath(); ctx.fill();

  // Left instrument stack: speed, altitude, heading — big and lit.
  panel(ctx, 18, 14, 218, 196);
  const rows = [
    ["SPEED", `${Math.round(plane.speed)} kt`, plane.speed < 52 ? COLORS.rose : COLORS.sky],
    ["ALTITUDE", `${Math.max(0, Math.round(plane.alt))} ft`, COLORS.good],
    ["HEADING", `${String(Math.round(deg)).padStart(3, "0")}° ${compass(deg)}`, COLORS.amber],
    ["THROTTLE", `${Math.round(plane.throttle * 100)}%`, "#ffb3c8"],
  ];
  rows.forEach(([label, value, color], i) => {
    const y = 52 + i * 42;
    ctx.fillStyle = "rgba(255,233,196,.75)";
    ctx.font = "bold 13px Trebuchet MS, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(label, 36, y - 14);
    ctx.fillStyle = color;
    ctx.font = "bold 29px Trebuchet MS, sans-serif";
    ctx.fillText(value, 36, y + 14);
  });
  // Vertical-speed needle.
  ctx.fillStyle = "rgba(255,233,196,.75)";
  ctx.font = "bold 12px Trebuchet MS, sans-serif";
  ctx.fillText(plane.vy > 4 ? "▲ CLIMBING" : plane.vy < -4 ? "▼ SINKING" : "● LEVEL", 150, 196);

  // Right stack: score, mission progress, fuel and hull.
  panel(ctx, VIEW.w - 268, 14, 250, 210);
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(255,233,196,.75)";
  ctx.font = "bold 13px Trebuchet MS, sans-serif";
  ctx.fillText("SCORE", VIEW.w - 248, 42);
  ctx.fillStyle = "#ffd98c";
  ctx.font = "bold 36px Trebuchet MS, sans-serif";
  ctx.fillText(String(sortie.score).padStart(5, "0"), VIEW.w - 248, 80);
  ctx.font = "bold 16px Trebuchet MS, sans-serif";
  ctx.fillStyle = "#ffe9c4";
  const mission = sortie.phase === "rings"
    ? `◯ Rings ${sortie.ringsHit}/${course.rings.length}`
    : sortie.phase === "drops"
      ? `✦ Pads lit ${sortie.padsHit}/${course.pads.length} · Lanterns ${plane.lanterns}`
      : "✈ Land on the home runway";
  ctx.fillText(mission, VIEW.w - 248, 108);
  if (sortie.combo > 1) {
    ctx.fillStyle = COLORS.rose;
    ctx.fillText(`COMBO ×${sortie.combo}`, VIEW.w - 248, 132);
  }
  gauge(ctx, VIEW.w - 248, 156, 210, "FUEL", plane.fuel, COLORS.amber);
  gauge(ctx, VIEW.w - 248, 196, 210, "HULL", plane.hull, COLORS.teal);

  // Artificial horizon, bottom left.
  panel(ctx, 18, VIEW.h - 158, 150, 140);
  ctx.save();
  ctx.beginPath(); ctx.arc(93, VIEW.h - 88, 52, 0, Math.PI * 2); ctx.clip();
  ctx.translate(93, VIEW.h - 88 + plane.pitch * 22);
  ctx.rotate(-plane.bank * 0.85);
  ctx.fillStyle = "#4a7ab5"; ctx.fillRect(-90, -90, 180, 90);
  ctx.fillStyle = "#8a5a3b"; ctx.fillRect(-90, 0, 180, 90);
  ctx.fillStyle = "#fff3d6"; ctx.fillRect(-90, -1.5, 180, 3);
  ctx.restore();
  ctx.strokeStyle = COLORS.amber; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(53, VIEW.h - 88); ctx.lineTo(80, VIEW.h - 88);
  ctx.moveTo(106, VIEW.h - 88); ctx.lineTo(133, VIEW.h - 88);
  ctx.stroke();
  ctx.fillStyle = "#ffe9c4";
  ctx.font = "bold 12px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("ATTITUDE", 93, VIEW.h - 26);

  // Minimap, bottom right: course, rings, pads, runway, you.
  panel(ctx, VIEW.w - 188, VIEW.h - 218, 170, 200);
  ctx.fillStyle = "rgba(255,233,196,.8)";
  ctx.font = "bold 12px Trebuchet MS, sans-serif";
  ctx.fillText("CHART · N ↑", VIEW.w - 103, VIEW.h - 196);
  const mapX = (x) => VIEW.w - 103 + x * 0.052;
  const mapY = (z) => VIEW.h - 34 - z * 0.0135;
  ctx.fillStyle = "#7ee08a";
  ctx.fillRect(mapX(0) - 4, mapY(11300), 8, 26);
  for (const ring of course.rings) {
    ctx.strokeStyle = ring.done ? "#7ee08a" : ring.missed ? "#888" : "#ffb84d";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(mapX(ring.x), mapY(ring.z), 5, 0, Math.PI * 2); ctx.stroke();
  }
  for (const pad of course.pads) {
    ctx.fillStyle = pad.done ? "#7ee08a" : "#ff7a45";
    ctx.beginPath(); ctx.arc(mapX(pad.x), mapY(pad.z), 4.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.save();
  ctx.translate(mapX(plane.x), mapY(plane.z));
  ctx.rotate(plane.heading);
  ctx.fillStyle = "#fff3d6";
  ctx.beginPath();
  ctx.moveTo(0, -9); ctx.lineTo(6, 7); ctx.lineTo(0, 3); ctx.lineTo(-6, 7);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  // Target marker + off-screen arrow.
  const target = currentTarget(course, sortie);
  const tp = project(plane, VIEW, target.x, target.alt, target.z);
  const dist = Math.round(Math.hypot(target.x - plane.x, target.z - plane.z) / 10) * 10;
  if (tp && tp.x > 60 && tp.x < VIEW.w - 60 && tp.y > 80 && tp.y < VIEW.h - 60) {
    ctx.strokeStyle = COLORS.teal; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(tp.x, tp.y, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#d8fffb";
    ctx.font = "bold 14px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${target.label} · ${dist}m`, tp.x, tp.y - 26);
  } else {
    const bearing = Math.atan2(target.x - plane.x, target.z - plane.z) - plane.heading;
    const ax = VIEW.w / 2 + Math.sin(bearing) * 430;
    const ay = 300 - Math.cos(bearing) * 130;
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(bearing);
    ctx.fillStyle = COLORS.teal;
    ctx.beginPath();
    ctx.moveTo(0, -22); ctx.lineTo(14, 12); ctx.lineTo(0, 4); ctx.lineTo(-14, 12);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#d8fffb";
    ctx.font = "bold 15px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${target.label} · ${dist}m`, ax, ay + 40);
  }

  // Wind + warnings + mission message.
  ctx.fillStyle = "rgba(255,233,196,.85)";
  ctx.font = "bold 14px Trebuchet MS, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`WIND ${wind >= 0 ? "→" : "←"} ${Math.abs(Math.round(wind))} kt`, 190, VIEW.h - 26);
  if (plane.stalled && Math.sin(time * 8) > -0.2) {
    ctx.fillStyle = COLORS.rose;
    ctx.font = "bold 34px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("⚠ STALL — nose down, throttle up!", VIEW.w / 2, 150);
  } else if (plane.fuel < 22 && plane.fuel > 0) {
    ctx.fillStyle = COLORS.amber;
    ctx.font = "bold 24px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("LOW FUEL — find a fuel balloon!", VIEW.w / 2, 150);
  }
  if (sortie.messageT > 0) {
    ctx.globalAlpha = Math.min(1, sortie.messageT);
    panel(ctx, VIEW.w / 2 - 330, 92, 660, 46, 23);
    ctx.fillStyle = "#fff3d6";
    ctx.font = "bold 22px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(sortie.message, VIEW.w / 2, 123);
    ctx.globalAlpha = 1;
  }
  // Controls reminder, bottom centre.
  ctx.fillStyle = "rgba(18,24,48,.62)";
  ctx.beginPath(); ctx.roundRect(VIEW.w / 2 - 392, VIEW.h - 46, 784, 34, 17); ctx.fill();
  ctx.fillStyle = "#ffe9c4";
  ctx.font = "bold 15.5px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("← → bank · ↑ ↓ pitch · Shift/Ctrl throttle · Space drop lantern · P pause · R restart",
    VIEW.w / 2, VIEW.h - 24);
}
