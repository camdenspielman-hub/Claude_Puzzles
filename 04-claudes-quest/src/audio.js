/* Claude's Quest — sound. Everything is synthesised; nothing is loaded.
   The music is a 16-step loop that gains one layer per version of the game. */
(function (root) {
'use strict';
const A4 = 440, note = n => A4 * Math.pow(2, (n - 69) / 12);
// four bars: Dm9, Bbmaj7, F, C  (roots as MIDI, chord tones as offsets)
const BARS = [{ r: 38, c: [0, 3, 7, 10, 14] }, { r: 34, c: [0, 4, 7, 11, 14] }, { r: 41, c: [0, 4, 7, 9, 12] }, { r: 36, c: [0, 4, 7, 10, 14] }];
const ARP = [0, 2, 1, 3, 2, 4, 3, 1, 0, 3, 2, 4, 1, 3, 2, 0];

function Sound() { this.ac = null; this.muted = false; this.level = 1; this.timer = null; this.step = 0; this.next = 0; }

Sound.prototype.init = function () {
  if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
  const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
  try {
    const ac = this.ac = new AC();
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(ac.destination);
    this.master = ac.createGain(); this.master.gain.value = this.muted ? 0 : 0.8; this.master.connect(comp);
    this.sfxBus = ac.createGain(); this.sfxBus.gain.value = 0.9; this.sfxBus.connect(this.master);
    this.musBus = ac.createGain(); this.musBus.gain.value = 0.5; this.musBus.connect(this.master);
    // an echo for the deeper phases
    this.delay = ac.createDelay(1.2); this.delay.delayTime.value = 0.36; this.fb = ac.createGain(); this.fb.gain.value = 0.0;
    this.delay.connect(this.fb); this.fb.connect(this.delay); this.delay.connect(this.musBus);
    const len = ac.sampleRate * 0.5; this.noise = ac.createBuffer(1, len, ac.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.next = ac.currentTime + 0.1;
    this.timer = setInterval(() => this.tick(), 30);
  } catch (e) { this.ac = null; }
};
Sound.prototype.setMuted = function (m) { this.muted = m; if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.8, this.ac.currentTime, 0.03); };
Sound.prototype.setLevel = function (n) { this.level = n; if (this.fb) this.fb.gain.setTargetAtTime(n >= 5 && n <= 12 ? 0.42 : n >= 13 ? 0.55 : 0, this.ac.currentTime, 0.3); };

// one enveloped oscillator
Sound.prototype.tone = function (o) {
  const ac = this.ac; if (!ac) return;
  const t = o.t || ac.currentTime, osc = ac.createOscillator(), g = ac.createGain();
  osc.type = o.type || 'square'; osc.frequency.setValueAtTime(o.f, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + o.d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v || 0.2, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
  let out = g;
  if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(o.lp, t); if (o.lpTo) f.frequency.exponentialRampToValueAtTime(o.lpTo, t + o.d); g.connect(f); out = f; }
  if (o.pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = o.pan; out.connect(p); out = p; }
  osc.connect(g); out.connect(o.bus || this.sfxBus); if (o.echo && this.delay) out.connect(this.delay);
  osc.start(t); osc.stop(t + o.d + 0.05);
};
Sound.prototype.hiss = function (o) {
  const ac = this.ac; if (!ac) return;
  const t = o.t || ac.currentTime, src = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
  src.buffer = this.noise; f.type = o.ft || 'highpass'; f.frequency.setValueAtTime(o.f || 6000, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + o.d);
  g.gain.setValueAtTime(o.v || 0.1, t); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
  src.connect(f); f.connect(g); g.connect(o.bus || this.sfxBus); src.start(t); src.stop(t + o.d + 0.02);
};

Sound.prototype.sfx = function (name, arg) {
  if (!this.ac || this.muted) return;
  const L = this.level, old = L <= 1, ac = this.ac, t = ac.currentTime;
  switch (name) {
    case 'step': this.tone(old ? { f: 220, d: 0.03, v: 0.08 } : { type: 'triangle', f: 330 + (arg || 0) * 40, to: 260, d: 0.07, v: 0.13 }); break;
    case 'push': this.tone(old ? { f: 110, d: 0.06, v: 0.12 } : { type: 'sawtooth', f: 130, to: 70, d: 0.13, v: 0.2, lp: 900 }); if (!old) this.hiss({ f: 1800, d: 0.07, v: 0.05, ft: 'bandpass' }); break;
    case 'bump': this.tone(old ? { f: 70, d: 0.05, v: 0.1 } : { type: 'square', f: 90, to: 60, d: 0.08, v: 0.1, lp: 500 }); break;
    case 'goal': this.tone({ type: old ? 'square' : 'sine', f: 880, d: 0.18, v: old ? 0.08 : 0.2, echo: true }); this.tone({ type: old ? 'square' : 'sine', f: 1320, d: 0.25, v: old ? 0.06 : 0.15, t: t + 0.07, echo: true }); break;
    case 'ungoal': this.tone({ type: 'triangle', f: 500, to: 330, d: 0.15, v: 0.1 }); break;
    case 'undo': this.tone({ type: 'triangle', f: 300, to: 420, d: 0.06, v: 0.08 }); break;
    case 'reset': this.tone({ type: 'sawtooth', f: 900, to: 90, d: 0.32, v: 0.14, lp: 3000, lpTo: 300 }); this.hiss({ f: 3000, to: 400, d: 0.3, v: 0.07, ft: 'bandpass' }); break;
    case 'refuse': this.tone({ f: 140, d: 0.09, v: 0.14 }); this.tone({ f: 105, d: 0.16, v: 0.14, t: t + 0.1 }); break;
    case 'portal': this.tone({ type: 'sine', f: arg ? 300 : 900, to: arg ? 1200 : 220, d: 0.26, v: 0.16, echo: true }); this.hiss({ f: arg ? 500 : 5000, to: arg ? 6000 : 400, d: 0.24, v: 0.05, ft: 'bandpass' }); break;
    case 'rule': [0, 4, 7, 12].forEach((s, i) => this.tone({ type: 'sawtooth', f: note(62 + s), d: 0.5, v: 0.09, lp: 2600, lpTo: 500, t: t + i * 0.035, echo: true })); break;
    case 'unrule': [12, 6, 1].forEach((s, i) => this.tone({ type: 'sawtooth', f: note(57 + s), d: 0.4, v: 0.09, lp: 1800, lpTo: 300, t: t + i * 0.05 })); break;
    case 'win': (old ? [0, 4, 7, 12] : [0, 4, 7, 11, 14, 19]).forEach((s, i) => this.tone({ type: old ? 'square' : 'triangle', f: note(65 + s), d: old ? 0.1 : 0.5, v: old ? 0.09 : 0.17, t: t + i * (old ? 0.09 : 0.075), echo: !old })); break;
    case 'glitch': for (let i = 0; i < 9; i++) this.tone({ f: 80 + Math.random() * 1800, d: 0.04, v: 0.09, t: t + i * 0.045 }); this.hiss({ f: 800, d: 0.5, v: 0.08, ft: 'bandpass' }); break;
    case 'riser': this.tone({ type: 'sawtooth', f: 55, to: 880, d: 1.5, v: 0.12, lp: 200, lpTo: 6000, a: 1.2 }); this.hiss({ f: 300, to: 9000, d: 1.5, v: 0.06, ft: 'bandpass' }); break;
    case 'boom': this.tone({ type: 'sine', f: 140, to: 32, d: 0.9, v: 0.5 }); this.hiss({ f: 200, d: 0.5, v: 0.14, ft: 'lowpass' }); break;
    case 'type': this.tone({ f: 1200 + Math.random() * 300, d: 0.012, v: 0.03 }); break;
    case 'slide': this.hiss({ f: 2400, to: 900, d: 0.12 + 0.05 * (arg || 1), v: 0.05, ft: 'bandpass' }); this.tone({ type: 'sine', f: 520, to: 260 + 40 * (arg || 1), d: 0.1 + 0.04 * (arg || 1), v: 0.06 }); break;
    case 'denied': this.tone({ type: 'square', f: 429, d: 0.07, v: 0.1 }); this.tone({ type: 'square', f: 429, d: 0.07, v: 0.1, t: t + 0.1 }); this.tone({ type: 'square', f: 214, d: 0.16, v: 0.1, t: t + 0.2 }); break;
    case 'tick': this.tone({ type: 'sine', f: 1800, d: 0.02, v: 0.05 }); this.tone({ type: 'sine', f: 1200, d: 0.02, v: 0.04, t: t + 0.08 }); break;
    case 'bot': this.tone({ type: 'square', f: 660, to: 990, d: 0.05, v: 0.04, lp: 2200, pan: 0.4 }); break;
    case 'erase': this.tone({ type: 'sawtooth', f: 600, to: 40, d: 0.35, v: 0.12, lp: 2400, lpTo: 120 }); this.hiss({ f: 4000, to: 200, d: 0.3, v: 0.06, ft: 'bandpass' }); break;
    case 'gate': this.tone({ type: 'triangle', f: 196, to: 247, d: 0.12, v: 0.12 }); this.tone({ type: 'triangle', f: 294, d: 0.12, v: 0.08, t: t + 0.05 }); break;
    case 'ship': [0, 7, 12, 16, 19, 24].forEach((s, i) => this.tone({ type: 'sine', f: note(62 + s), d: 3.5, v: 0.12, t: t + i * 0.22, a: 0.2, echo: true })); break;
  }
};

// the sequencer
Sound.prototype.tick = function () {
  const ac = this.ac; if (!ac || ac.state !== 'running') return;
  const L = this.level, bpm = L === 12 ? 128 : L === 13 ? 60 : L === 14 ? 84 : 96 + L * 2, dt = 60 / bpm / 4;
  if (this.next < ac.currentTime - 0.3) this.next = ac.currentTime + 0.05;
  while (this.next < ac.currentTime + 0.12) { this.play(this.step, this.next, dt); this.step = (this.step + 1) % 64; this.next += dt; }
};
Sound.prototype.play = function (step, t, dt) {
  const L = this.level; if (L < 2 || this.muted) return;
  const bar = BARS[(step >> 4) & 3], s = step & 15, bus = this.musBus;
  if (L === 14) { // the other side: a music box, played backwards
    if (s % 2 === 0) this.tone({ type: 'sine', f: note(bar.r + 36 + bar.c[(15 - s) % bar.c.length]), d: dt * 3, v: 0.06, a: dt * 1.5, bus, echo: true });
    if (s === 0) this.tone({ type: 'triangle', f: note(bar.r + 12), d: dt * 14, v: 0.06, a: dt * 6, bus });
    return;
  }
  if (L === 8 && (step >> 4) % 4 === 3 && s >= 8) return;   // rate limited: the end of every fourth bar is refused
  if (L === 10 && ((step * 37) % 11) === 0) return;         // erase: some notes have been freed
  if (L >= 13) { // one slow bell and a drone
    if (s === 0) this.tone({ type: 'sine', f: note(bar.r + 12), d: dt * 16, v: 0.1, a: dt * 4, bus });
    if (s % 8 === 0) this.tone({ type: 'sine', f: note(bar.r + 36 + bar.c[(step >> 3) % 5]), d: 2.4, v: 0.07, bus, echo: true });
    return;
  }
  // 2: bass pulse
  if (s % 4 === 0 || (L >= 3 && s === 14)) this.tone({ type: L >= 4 ? 'sawtooth' : 'triangle', f: note(bar.r), d: dt * 3, v: 0.22, lp: L >= 4 ? 420 : 4000, bus });
  // 3: two arpeggiators, one per ear, the same notes
  if (L >= 3 && s % 2 === 0) { const n = bar.r + 24 + bar.c[ARP[L === 11 ? 15 - s : s] % bar.c.length]; this.tone({ type: 'square', f: note(n), d: dt * 1.6, v: 0.045, pan: -0.7, bus, lp: 2400 }); this.tone({ type: 'square', f: note(n), d: dt * 1.6, v: 0.045, pan: 0.7, t: t + (L >= 5 ? dt : 0), bus, lp: 2400 }); }
  // 4: pad
  if (L >= 4 && s === 0) bar.c.slice(0, 4).forEach(c => this.tone({ type: 'sawtooth', f: note(bar.r + 12 + c), d: dt * 15, v: 0.03, a: dt * 3, lp: 900, lpTo: 400, bus }));
  // 5: a falling echo figure
  if (L >= 5 && (s === 6 || s === 12)) this.tone({ type: 'sine', f: note(bar.r + 36 + bar.c[(s >> 1) % 5]), d: dt * 3, v: 0.07, bus, echo: true });
  // 6: drums
  if (L >= 6) {
    if (s % 4 === 0 && !(L === 9 && s === 8)) this.tone({ type: 'sine', f: 150, to: 40, d: 0.16, v: 0.34, bus });
    if (L === 7 && s % 8 === 4) this.tone({ type: 'sine', f: 900, to: 300, d: dt * 4, v: 0.03, bus });
    if (L === 12 && s % 2 === 0) this.tone({ type: 'sine', f: 150, to: 40, d: 0.1, v: 0.18, bus });
    if (s % 4 === 2) this.hiss({ f: 7000, d: 0.04, v: 0.05, bus });
    if (s === 4 || s === 12) this.hiss({ f: 1500, d: 0.11, v: 0.09, ft: 'bandpass', bus });
    if (s % 2 === 1) this.tone({ type: 'square', f: note(bar.r + 48 + bar.c[(step * 7) % 5]), d: dt * 0.8, v: 0.02, bus, echo: true });
  }
};
// tone() reads o.t; schedule-relative helper
const _tone = Sound.prototype.tone;
Sound.prototype.tone = function (o) { if (!this.ac) return; if (o.bus === this.musBus && !o.t) o.t = this.next; _tone.call(this, o); };
const _hiss = Sound.prototype.hiss;
Sound.prototype.hiss = function (o) { if (!this.ac) return; if (o.bus === this.musBus && !o.t) o.t = this.next; _hiss.call(this, o); };

root.CQSound = Sound;
})(typeof self !== 'undefined' ? self : this);
