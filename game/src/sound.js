// All sound is synthesized: a puttering engine, wind, chimes for rings,
// a splash for stray lanterns. No audio files, nothing to load.
export function createSound() {
  let ctx = null, engineOsc = null, engineGain = null, windGain = null;
  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    engineOsc = ctx.createOscillator();
    engineOsc.type = "sawtooth";
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass"; filter.frequency.value = 420;
    engineGain = ctx.createGain(); engineGain.gain.value = 0.0;
    engineOsc.connect(filter).connect(engineGain).connect(ctx.destination);
    engineOsc.start();
    const noise = ctx.createBufferSource();
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noise.buffer = buf; noise.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass"; band.frequency.value = 900;
    windGain = ctx.createGain(); windGain.gain.value = 0.0;
    noise.connect(band).connect(windGain).connect(ctx.destination);
    noise.start();
  }
  function tone(freq, dur, type = "sine", vol = 0.16, when = 0) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    const t = ctx.currentTime + when;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  return {
    ensure,
    engine(throttle, speed, running) {
      if (!ctx) return;
      engineOsc.frequency.value = 52 + throttle * 88;
      engineGain.gain.value = running ? 0.028 + throttle * 0.05 : 0;
      windGain.gain.value = running ? Math.min(0.05, speed / 3200) : 0;
    },
    chime(step = 1) {
      const scale = [523, 587, 659, 784, 880, 1047];
      tone(scale[Math.min(step, scale.length - 1)], 0.5, "sine", 0.18);
      tone(scale[Math.min(step, scale.length - 1)] * 2, 0.3, "sine", 0.06);
    },
    fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.55, "triangle", 0.16, i * 0.11)); },
    thud() { tone(92, 0.35, "sine", 0.24); },
    splash() { tone(300, 0.4, "sine", 0.1); tone(190, 0.5, "sine", 0.08, 0.08); },
    crash() { tone(64, 0.9, "sawtooth", 0.22); tone(48, 1.2, "sine", 0.26, 0.05); },
  };
}
