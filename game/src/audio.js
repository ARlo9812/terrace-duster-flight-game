// Terrace Duster — tiny WebAudio engine hum and spray hiss. Starts only
// after a user gesture; silent in screenshot scenes.
let ctx = null, osc = null, gain = null, noiseGain = null;
export function startAudio() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    osc = ctx.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = 82;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
    gain = ctx.createGain(); gain.gain.value = 0.0;
    osc.connect(filter).connect(gain).connect(ctx.destination); osc.start();
    const len = ctx.sampleRate * 1.2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 0.6;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const nf = ctx.createBiquadFilter(); nf.type = 'highpass'; nf.frequency.value = 2400;
    noiseGain = ctx.createGain(); noiseGain.gain.value = 0;
    src.connect(nf).connect(noiseGain).connect(ctx.destination); src.start();
  } catch { ctx = null; }
}
export function updateAudio(s) {
  if (!ctx) return;
  osc.frequency.value = 74 + s.speed * 0.55;
  gain.gain.value = 0.035;
  noiseGain.gain.value = s.spraying ? 0.05 : 0.006;
}
