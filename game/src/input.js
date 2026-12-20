// Keyboard + mouse steering. Arrows / A,D bank, Up/Down pitch,
// Shift/Ctrl or W/S throttle, Space drops a lantern, P pause, R restart.
export function createInput(canvas) {
  const keys = new Set();
  const input = {
    bank: 0, pitch: 0, throttleUp: false, throttleDown: false,
    wheel: 0, drop: false, pause: false, restart: false, anyKey: false,
    mouseSteer: false, mouseX: 0, mouseY: 0,
  };
  addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
    keys.add(e.key.toLowerCase());
    input.anyKey = true;
    if (e.key === " ") input.drop = true;
    if (e.key.toLowerCase() === "p") input.pause = true;
    if (e.key.toLowerCase() === "r") input.restart = true;
  });
  addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = ((e.clientX - r.left) / r.width) * 2 - 1;
    input.mouseY = ((e.clientY - r.top) / r.height) * 2 - 1;
  });
  canvas.addEventListener("pointerdown", () => { input.mouseSteer = true; input.anyKey = true; });
  addEventListener("pointerup", () => { input.mouseSteer = false; });
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    input.wheel += e.deltaY < 0 ? 1 : -1;
  }, { passive: false });

  input.poll = () => {
    let bank = 0, pitch = 0;
    if (keys.has("arrowleft") || keys.has("a")) bank -= 1;
    if (keys.has("arrowright") || keys.has("d")) bank += 1;
    if (keys.has("arrowup")) pitch += 1;
    if (keys.has("arrowdown")) pitch -= 1;
    if (bank === 0 && pitch === 0 && input.mouseSteer) {
      bank = Math.max(-1, Math.min(1, input.mouseX * 1.5));
      pitch = Math.max(-1, Math.min(1, -input.mouseY * 1.4));
    }
    input.bank = bank;
    input.pitch = pitch;
    input.throttleUp = keys.has("shift") || keys.has("w");
    input.throttleDown = keys.has("control") || keys.has("s");
  };
  return input;
}
