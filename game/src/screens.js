// Title, pause, victory and crash screens — drawn over the live dusk
// scene so every screenshot still shows the flight itself.
import { VIEW } from "./config.js";
import { finalGrade } from "./missions.js";

function card(ctx, w, h) {
  const x = (VIEW.w - w) / 2, y = (VIEW.h - h) / 2;
  ctx.fillStyle = "rgba(16,20,44,.84)";
  ctx.strokeStyle = "rgba(255,214,150,.65)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 22); ctx.fill(); ctx.stroke();
  return { x, y };
}

function lanternRow(ctx, cx, y, time) {
  for (let i = -3; i <= 3; i++) {
    const x = cx + i * 74;
    const sway = Math.sin(time * 1.6 + i * 1.3) * 5;
    ctx.strokeStyle = "rgba(255,214,150,.6)";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.lineTo(x + sway, y - 12); ctx.stroke();
    const glow = ctx.createRadialGradient(x + sway, y, 2, x + sway, y, 34);
    glow.addColorStop(0, "rgba(255,214,140,.95)");
    glow.addColorStop(1, "rgba(255,140,70,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x + sway, y, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i % 2 ? "#ffb84d" : "#ff7a45";
    ctx.beginPath(); ctx.ellipse(x + sway, y, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawTitle(ctx, time) {
  lanternRow(ctx, VIEW.w / 2, 92, time);
  const { y } = card(ctx, 820, 468);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd98c";
  ctx.font = "bold 74px Georgia, 'Trebuchet MS', serif";
  ctx.fillText("Lantern Skies", VIEW.w / 2, y + 96);
  ctx.fillStyle = "#ffb3c8";
  ctx.font = "bold 27px Trebuchet MS, sans-serif";
  ctx.fillText("— DUSK COURIER —", VIEW.w / 2, y + 140);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "21px Trebuchet MS, sans-serif";
  ctx.fillText("Dusk is falling on the archipelago. One little plane, five lanterns,", VIEW.w / 2, y + 188);
  ctx.fillText("three villages waiting for light — and home before dark.", VIEW.w / 2, y + 218);
  const jobs = [
    ["◯", "Thread 6 sky rings", "centre hits + combos pay extra"],
    ["✦", "Drop lanterns on 3 glowing pads", "Space releases · mind your speed"],
    ["✈", "Land on the home runway", "slow, gentle, wheels on the strip"],
  ];
  jobs.forEach(([icon, head, sub], i) => {
    const jy = y + 266 + i * 52;
    ctx.fillStyle = "#39d0c4";
    ctx.font = "bold 30px Trebuchet MS, sans-serif";
    ctx.fillText(icon, VIEW.w / 2 - 300, jy);
    ctx.textAlign = "left";
    ctx.fillStyle = "#fff3d6";
    ctx.font = "bold 23px Trebuchet MS, sans-serif";
    ctx.fillText(head, VIEW.w / 2 - 258, jy);
    ctx.fillStyle = "rgba(255,233,196,.75)";
    ctx.font = "17px Trebuchet MS, sans-serif";
    ctx.fillText(sub, VIEW.w / 2 - 258, jy + 24);
    ctx.textAlign = "center";
  });
  const blink = 0.65 + 0.35 * Math.sin(time * 3.2);
  ctx.globalAlpha = blink;
  ctx.fillStyle = "#7ee08a";
  ctx.font = "bold 27px Trebuchet MS, sans-serif";
  ctx.fillText("Press ENTER or click to take off", VIEW.w / 2, y + 448);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "rgba(255,233,196,.85)";
  ctx.font = "bold 16.5px Trebuchet MS, sans-serif";
  ctx.fillText("← → bank · ↑ ↓ pitch · Shift/Ctrl throttle · mouse-drag steers · fuel balloons refill you",
    VIEW.w / 2, VIEW.h - 22);
}

export function drawPause(ctx) {
  card(ctx, 460, 220);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd98c";
  ctx.font = "bold 48px Georgia, serif";
  ctx.fillText("Holding pattern", VIEW.w / 2, VIEW.h / 2 - 18);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "20px Trebuchet MS, sans-serif";
  ctx.fillText("P to resume · R to restart the sortie", VIEW.w / 2, VIEW.h / 2 + 34);
}

export function drawEnd(ctx, state, won) {
  const { sortie, plane } = state;
  const { total, bonus, grade } = finalGrade(sortie, plane);
  lanternRow(ctx, VIEW.w / 2, 84, state.time);
  const { y } = card(ctx, 760, 500);
  ctx.textAlign = "center";
  ctx.fillStyle = won ? "#7ee08a" : "#ff6b8a";
  ctx.font = "bold 58px Georgia, serif";
  ctx.fillText(won ? "Home before dark!" : "Down in the dusk", VIEW.w / 2, y + 84);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "21px Trebuchet MS, sans-serif";
  ctx.fillText(sortie.verdict, VIEW.w / 2, y + 126);
  const lines = [
    [`Rings threaded`, `${sortie.ringsHit} / 6`],
    [`Villages lit`, `${sortie.padsHit} / 3`],
    [`Best combo`, `×${Math.max(1, sortie.bestCombo)}`],
    [`Flight time`, `${Math.floor(sortie.time / 60)}:${String(Math.floor(sortie.time % 60)).padStart(2, "0")}`],
    [`Fuel + hull bonus`, `+${bonus}`],
  ];
  lines.forEach(([label, value], i) => {
    const ly = y + 182 + i * 44;
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(255,233,196,.8)";
    ctx.font = "21px Trebuchet MS, sans-serif";
    ctx.fillText(label, VIEW.w / 2 - 250, ly);
    ctx.textAlign = "right";
    ctx.fillStyle = "#fff3d6";
    ctx.font = "bold 24px Trebuchet MS, sans-serif";
    ctx.fillText(value, VIEW.w / 2 + 150, ly);
  });
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd98c";
  ctx.font = "bold 44px Trebuchet MS, sans-serif";
  ctx.fillText(`SCORE ${total}`, VIEW.w / 2 - 70, y + 452);
  ctx.fillStyle = grade === "S" || grade === "A" ? "#7ee08a" : "#ffb84d";
  ctx.font = "bold 76px Georgia, serif";
  ctx.fillText(grade, VIEW.w / 2 + 238, y + 458);
  ctx.fillStyle = "rgba(255,233,196,.9)";
  ctx.font = "bold 20px Trebuchet MS, sans-serif";
  ctx.fillText("Press R or click to fly again", VIEW.w / 2, y + 492);
}
