// ============================================================
// 🎵 聲音：四季配樂用 music/ 裡的真人演奏，動物叫聲用 sounds/ 裡的真實錄音；檔案載入失敗才用程式合成
//   想換曲子：換掉 music/ 裡的檔案，並改 PIECES 的循環起訖秒數、音量和出處（SONGS 是備用的合成版）
//   想改叫聲：換掉 sounds/ 裡的檔案，名單和出處在 RECORDED；沒有錄音的才用 CRIES 合成
// ============================================================
const RATE = 44100, STEP = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 };
const hz = n => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return 440 * 2 ** ((STEP[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
const rnd = (a = 0, b = 1) => a + Math.random() * (b - a);

// ---- 真人演奏：[檔名, 循環起點, 循環終點, 音量, 顯示名稱, 演奏者, 授權, 出處] ----
export const PIECES = {
  spring: ["spring", 13.1918, 84.859, 1.85, "春：德布西《第二號阿拉貝斯克》", "Patrizia Prati", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Claude_Debussy_-_Deuxi%C3%A8me_Arabesque_-_Patrizia_Prati.ogg"],
  summer: ["summer", 11.5946, 41.2203, 1.27, "夏：葛利格《清晨》", "Musopen Symphony", "公版", "https://commons.wikimedia.org/wiki/File:Grieg_-_Peer_Gynt_Suite_No._1,_Op._46_-_I._Morning_Mood_(Musopen_Symphony).flac"],
  autumn: ["autumn", 54.675, 107.3782, .9, "秋：帕海貝爾《卡農》", "United States Air Force Band, Strolling Strings", "公版", "https://commons.wikimedia.org/wiki/File:Canon_(2004)_-_Strolling_Strings_-_United_States_Air_Force_Band.mp3"],
  winter: ["winter", 2.2, 74.7601, 1.65, "冬：木製音樂盒《平安夜》", "Mark Robotham", "CC BY 3.0", "https://commons.wikimedia.org/wiki/File:Wooden_Christmas_Music_Box_Mark_Robotham_2021.opus"],
};
// ---- 備用樂譜 ----
const SONGS = {
  // 春：輕快的圓舞曲，鋼琴獨奏（右手旋律、左手伴奏）
  spring: { beat:.5, bar:3, lead:"piano", back:"piano", loud:.9,
    chords:"G3 B3 D4|F#3 A3 D4|E3 G3 B3|C3 E3 G3|G3 B3 D4|A3 C4 E4|D3 F#3 A3|D3 F#3 C4|G3 B3 D4|B3 D4 F#4|C3 E3 G3|G3 B3 D4|A3 C4 E4|D3 F#3 A3|G3 B3 D4|G3 B3 D4",
    tune:"B4:1 D5:1 G5:1 F#5:2 D5:1 E5:1 G5:1 B5:1 A5:2 G5:1 D5:1 B4:1 D5:1 C5:2 E5:1 D5:1 F#5:1 A5:1 A5:2 r:1 B5:1.5 A5:.5 G5:1 F#5:2 D5:1 E5:1 G5:1 C6:1 B5:2 G5:1 A5:1 C6:1 A5:1 F#5:1 E5:1 F#5:1 G5:3 r:3" },
  // 夏：慢慢搖的池塘夜曲，笛子 + 豎琴 + 蟲鳴
  summer: { beat:.42, bar:6, lead:"flute", back:"pad", crickets:true, loud:.58,
    chords:"D3 A3 F#4|G3 B3 F#4|D3 A3 F#4|A3 C#4 E4|B3 D4 F#4|G3 B3 D4|D3 A3 F#4|A3 C#4 E4|G3 B3 D4|A3 C#4 E4|D3 A3 F#4|D3 A3 F#4",
    tune:"A4:2 D5:1 F#5:3 E5:2 D5:1 B4:3 A4:2 D5:1 E5:3 E5:4 r:2 F#5:2 E5:1 D5:3 B4:2 D5:1 G5:3 F#5:3 D5:3 E5:5 r:1 B5:2 A5:1 G5:3 A5:2 G5:1 E5:3 F#5:2 E5:1 D5:3 D5:4 r:2" },
  // 秋：帕海貝爾《D 大調卡農》（1680 年代，公版曲），自己編的小提琴二重奏：第二把晚一輪、拉一樣的旋律，大提琴和撥弦走低音
  autumn: { beat:.92, bar:1, lead:"solo", back:"canon", follow:8, loud:.85,
    chords:Array(7).fill("D3 F#3 A3|A2 E3 C#4|B2 D3 F#3|F#2 C#3 A3|G2 D3 B3|D3 F#3 A3|G2 D3 B3|A2 E3 C#4").join("|"),
    tune:["F#5:1 E5:1 D5:1 C#5:1 B4:1 A4:1 B4:1 C#5:1",
      "D5:1 C#5:1 B4:1 A4:1 G4:1 F#4:1 G4:1 E4:1",
      "D4:.5 F#4:.5 A4:.5 G4:.5 F#4:.5 D4:.5 F#4:.5 E4:.5 D4:.5 B3:.5 D4:.5 A4:.5 G4:.5 B4:.5 A4:.5 G4:.5",
      "F#4:.5 D4:.5 E4:.5 C#5:.5 D5:.5 F#5:.5 A5:.5 A4:.5 B4:.5 G4:.5 A4:.5 F#4:.5 D4:.5 D5:.5 D5:.75 C#5:.25",
      "D5:.25 C#5:.25 D5:.25 D4:.25 C#4:.25 A4:.25 E4:.25 F#4:.25 D4:.25 D5:.25 C#5:.25 B4:.25 C#5:.25 F#5:.25 A5:.25 B5:.25 G5:.25 F#5:.25 E5:.25 G5:.25 F#5:.25 E5:.25 D5:.25 C#5:.25 B4:.25 A4:.25 G4:.25 F#4:.25 E4:.25 G4:.25 F#4:.25 E4:.25",
      "A5:.25 F#5:.125 G5:.125 A5:.25 F#5:.125 G5:.125 A5:.125 A4:.125 B4:.125 C#5:.125 D5:.125 E5:.125 F#5:.125 G5:.125 F#5:.25 D5:.125 E5:.125 F#5:.25 F#4:.125 G4:.125 A4:.125 B4:.125 A4:.125 G4:.125 A4:.125 F#4:.125 G4:.125 A4:.125 G4:.25 B4:.125 A4:.125 G4:.25 F#4:.125 E4:.125 F#4:.125 E4:.125 D4:.125 E4:.125 F#4:.125 G4:.125 A4:.125 B4:.125 G4:.25 B4:.125 A4:.125 B4:.25 C#5:.125 D5:.125 A4:.125 B4:.125 C#5:.125 D5:.125 E5:.125 F#5:.125 G5:.125 A5:.125",
      "D5:4 r:4"].join(" ") },
  // 冬：音樂盒，加上雪橇鈴鐺和每小節一聲的大鈴
  winter: { beat:.75, bar:4, lead:"box", back:"pad", bells:true, loud:.85,
    chords:"E3 G3 B3|C3 G3 E4|G3 B3 D4|D3 F#3 A3|E3 G3 B3|C3 G3 E4|A3 C4 E4|B2 F#3 D#4|C3 G3 E4|D3 F#3 A3|E3 G3 B3|E3 G3 B3",
    tune:"B5:1 G5:1 E5:1 G5:1 E5:1 G5:1 C6:2 B5:1 G5:1 D5:1 G5:1 A5:3 F#5:1 G5:1 F#5:1 E5:1 B4:1 C5:1 E5:1 G5:2 A5:1 G5:1 E5:1 C5:1 D#5:2 F#5:2 G5:1 E5:1 C6:1 G5:1 F#5:1 A5:1 D6:2 B5:1 G5:1 F#5:1 G5:1 E5:4" },
};

// ---- 合成的零件 ----
const curve = (param, pts, t0) => pts.forEach(([t, v], i) => i ? param.linearRampToValueAtTime(v, t0 + t) : param.setValueAtTime(v, t0 + t));
function osc(c, out, type, t0, dur, freq, env, detune = 0) { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.detune.value = detune; typeof freq === "number" ? o.frequency.value = freq : curve(o.frequency, freq, t0); curve(g.gain, env, t0); o.connect(g).connect(out); o.start(t0); o.stop(t0 + dur + .02); return o; }
const pool = new WeakMap(), shared = (out, id, make) => { let m = pool.get(out); if (!m) pool.set(out, m = {}); return m[id] ??= make(); };   // 同一條線上設定相同的零件共用一個，算起來快很多
const filt = (c, out, type, f, q = 1) => shared(out, type + Math.round(f) + "/" + q, () => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(out); return b; });
const gain = (c, out, v) => { const g = c.createGain(); g.gain.value = v; g.connect(out); return g; };
function hiss(c, out, t0, dur, env) { const n = Math.ceil((dur + .05) * RATE), b = c.createBuffer(1, n, RATE), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; curve(g.gain, env, t0); s.connect(g).connect(out); s.start(t0); }
function wobble(c, param, rate, depth, t0, dur, type = "sine") { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = rate; g.gain.value = depth; o.connect(g).connect(param); o.start(t0); o.stop(t0 + dur + .05); }
function room(c, out, secs, wet) { const n = Math.ceil(secs * RATE), b = c.createBuffer(2, n, RATE); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { y += (Math.random() * 2 - 1 - y) * .35; d[i] = y * (1 - i / n) ** 3; } } const v = c.createConvolver(), g = c.createGain(), bus = c.createGain(); v.buffer = b; g.gain.value = wet; bus.connect(out); bus.connect(v).connect(g).connect(out); return bus; }

function bow(c, out, f, t, d, tunes, v, attack, bright) {
  const lp = filt(c, out, "lowpass", bright, .4), body = filt(c, lp, "peaking", 480, 1.1), air = filt(c, body, "peaking", 1250, 1.4), a = Math.min(attack, d * .4); body.gain.value = 4; air.gain.value = 3;
  for (const k of tunes) { const o = osc(c, air, "sawtooth", t, d + .22, f, [[0, 0], [a, v * .85], [Math.max(a + .01, d * .55), v], [d, v * .7], [d + .2, 0]], k); if (d > .55) wobble(c, o.detune, rnd(5, 5.8), 11, t + .22, d - .1); }
}
const PLAY = {
  // 笛子：氣音先出來，音高從低一點滑上去，長音才慢慢抖
  flute(c, out, f, t, d) { const v = d > .6, o = [[1, .3], [2, .07], [3, .025]].map(([k, a]) => osc(c, out, "sine", t, d + .16, [[0, f * k * .985], [.06, f * k], [d + .16, f * k]], [[0, 0], [Math.min(.08, d * .3), a], [d * .8, a * .85], [d + .14, 0]]));
    if (v) for (const x of o) wobble(c, x.detune, 4.8, 16, t + .3, d - .2); hiss(c, filt(c, out, "bandpass", f * 2, 2.5), t, d, [[0, 0], [.025, .07], [.12, .018], [d * .8, .014], [d, 0]]); },
  // 鋼琴：越高的泛音越快消失，低音響得久，再加一點點琴槌敲弦的聲音
  piano(c, out, f, t) { const L = Math.max(.9, Math.min(3, 3 * (262 / f) ** .5)); for (let k = 1; k <= 7 && f * k < 9000; k++) { const a = .26 / k ** 1.35, D = L / (1 + (k - 1) * .45); for (const u of k < 3 ? [-1.5, 1.5] : [0]) osc(c, out, "sine", t, D, f * k * (1 + .00035 * k * k), [[0, 0], [.004, k < 3 ? a / 2 : a], [D * .12, (k < 3 ? a / 2 : a) * .45], [D * .5, (k < 3 ? a / 2 : a) * .13], [D, 0]], u); }
    hiss(c, filt(c, out, "bandpass", 1800, .8), t, .03, [[0, 0], [.002, .05], [.028, 0]]); },
  // 拉弦：幾把琴音準差一點點疊在一起，慢慢起音、晚一點才抖音，再過琴身的共鳴
  solo(c, out, f, t, d) { bow(c, out, f, t, d, [-3, 3], .13, .06, Math.min(3800, f * 5)); },
  cello(c, out, f, t, d) { bow(c, out, f, t, d, [-6, 5], .05, .22, Math.min(1500, f * 7)); },
  // 鈴鐺：不成倍數的泛音，聽起來才像金屬
  bell(c, out, f, t) { for (const [k, a, d] of [[.5, .05, 2.6], [1, .16, 2.8], [1.19, .06, 1.8], [2, .1, 1.6], [2.74, .06, 1], [4.07, .035, .6]]) osc(c, out, "sine", t, d, f * k, [[0, 0], [.003, a], [d * .25, a * .35], [d, 0]], rnd(-4, 4)); },
  // 雪橇鈴：一把小鈴鐺幾乎同時響
  jingle(c, out, t, v) { for (let i = 0; i < 9; i++) { const s = t + rnd(0, .045), d = rnd(.16, .34); osc(c, out, "sine", s, d, rnd(3100, 6800), [[0, 0], [.002, .028 * v], [d * .3, .011 * v], [d, 0]]); } hiss(c, filt(c, out, "bandpass", 7600, 3), t, .12, [[0, 0], [.004, .05 * v], [.11, 0]]); },
  marimba(c, out, f, t) { osc(c, out, "sine", t, 1.1, f, [[0, 0], [.004, .42], [.18, .16], [1.1, 0]]); osc(c, out, "sine", t, .12, f * 3.93, [[0, 0], [.002, .12], [.1, 0]]); },
  box(c, out, f, t) { osc(c, out, "sine", t, 2, f, [[0, 0], [.003, .3], [.3, .13], [2, 0]]); osc(c, out, "sine", t, .9, f * 2.01, [[0, 0], [.002, .09], [.8, 0]]); osc(c, out, "sine", t, .25, f * 5.42, [[0, 0], [.001, .045], [.22, 0]]); },
  harp(c, out, f, t) { osc(c, filt(c, out, "lowpass", 1900), "triangle", t, 1.3, f, [[0, 0], [.005, .2], [.25, .09], [1.3, 0]]); },
  pizz(c, out, f, t) { osc(c, filt(c, out, "lowpass", 1100), "sawtooth", t, .45, f, [[0, 0], [.006, .22], [.12, .07], [.45, 0]]); },
  pad(c, out, f, t, d) { const lp = filt(c, out, "lowpass", 780, .5); for (const k of [-6, 6]) osc(c, lp, "sawtooth", t, d + .7, f, [[0, 0], [.6, .032], [d, .028], [d + .7, 0]], k); },
};
const level = (c, out, v) => shared(out, "level" + v, () => gain(c, out, v));
function compose(c, out, s) {
  const line = (to, t, end) => { for (const n of s.tune.split(" ")) { const [p, b] = n.split(":"), d = b * s.beat; if (t >= end - .01) break; if (p !== "r") PLAY[s.lead](c, to, hz(p), t + rnd(0, Math.min(.012, d * .06)), d); t += d; } }, all = s.chords.split("|").length * s.bar * s.beat;
  if (s.follow) { const side = (v, x) => { const p = c.createStereoPanner(); p.pan.value = x; p.connect(gain(c, out, v)); return p; }; line(side(1, -.3), 0, all); line(side(.62, .4), s.follow * s.beat, all); } else line(out, 0, all);
  s.chords.split("|").forEach((bar, i) => { const N = bar.split(" ").map(hz), t0 = i * s.bar * s.beat;
    if (s.back === "canon") { PLAY.cello(c, out, N[0], t0, s.beat); PLAY.cello(c, level(c, out, .4), N[2], t0, s.beat); PLAY.pizz(c, level(c, out, .5), N[0], t0); PLAY.pizz(c, level(c, out, .3), N[1] * 2, t0 + s.beat / 2); }
    else if (s.back === "pad") { for (const f of N) PLAY.pad(c, out, f, t0, s.bar * s.beat); PLAY.harp(c, out, N[0], t0); if (s.bar === 6) PLAY.harp(c, out, N[1], t0 + 3 * s.beat); }
    else { const [lo, hi] = s.back === "piano" ? [.42, .3] : [1, .55]; PLAY[s.back](c, level(c, out, lo), N[0], t0); for (const b of [1, 2]) for (const f of N.slice(1)) PLAY[s.back](c, level(c, out, hi), f, t0 + b * s.beat + rnd(0, .01)); }
    if (s.bells) { PLAY.bell(c, out, N[0] * 4, t0); for (let b = 0; b < s.bar * 2; b++) PLAY.jingle(c, out, t0 + b * s.beat / 2 + rnd(0, .008), b % 4 === 0 ? 1 : b % 2 ? .4 : .65); }
    if (s.crickets && i % 2 === 0) for (let k = 0; k < 9; k++) osc(c, out, "sine", t0 + .9 + k * .055 + (k > 4 ? .3 : 0), .04, 4300, [[0, 0], [.012, .014], [.04, 0]]); });
}

// ---- 動物的聲音 ----
// 喉音：粗糙的聲源經過幾個共鳴，f = 音高變化，F = 共鳴頻率
function voice(c, out, t, dur, f, F, env, { type = "sawtooth", rough = 0, air = 0 } = {}) {
  const am = gain(c, out, 1), src = gain(c, am, 1); if (rough) { am.gain.value = .6; wobble(c, am.gain, rough, .4, t, dur, "square"); }
  for (const [fr, q, a] of F) osc(c, filt(c, gain(c, src, a), "bandpass", fr, q), type, t, dur, f, env);
  if (air) hiss(c, filt(c, src, "bandpass", F[0][0] * 1.3, 1.2), t, dur, env.map(([a, b]) => [a, b * air])); }
const CRIES = {
  兔: [1.1, (c, o) => { for (const t of [0, .2]) { hiss(c, filt(c, o, "lowpass", 170, .9), t, .16, [[0, 0], [.006, 3], [.05, 1], [.15, 0]]); hiss(c, filt(c, o, "bandpass", 900, .7), t, .05, [[0, 0], [.004, .22], [.045, 0]]); } for (let k = 0; k < 9; k++) hiss(c, filt(c, o, "bandpass", rnd(2200, 4800), .8), .42 + k * .05 + rnd(0, .03), .06, [[0, 0], [.01, rnd(.05, .2)], [.055, 0]]); }],   // 跺腳和撥草，全是雜訊做的，沒有音高
  雉: [1.5, (c, o) => { const F = [[1150, 4, 1], [2300, 5, .8], [3300, 5, .35]]; voice(c, o, 0, .16, [[0, 640], [.05, 820], [.16, 700]], F, [[0, 0], [.015, .8], [.16, 0]], { rough:70, air:.4 }); voice(c, o, .24, .34, [[0, 760], [.08, 940], [.34, 640]], F, [[0, 0], [.02, 1], [.2, .7], [.34, 0]], { rough:70, air:.4 }); for (let k = 0; k < 11; k++) hiss(c, filt(c, o, "bandpass", 620, 1), .7 + k * .05, .035, [[0, 0], [.012, .3 * (1 - k / 13)], [.035, 0]]); }],
  蝶: [1.3, (c, o) => { for (let k = 0; k < 11; k++) { const t = k * .1 + rnd(0, .02), v = Math.sin((k + 1) / 12 * Math.PI); hiss(c, filt(c, o, "bandpass", rnd(1100, 1900), .6), t, .075, [[0, 0], [.02, .5 * v], [.07, 0]]); } }],   // 紙翅膀輕輕拍
  鷺: [.9, (c, o) => voice(c, o, 0, .6, [[0, 230], [.12, 290], [.6, 170]], [[850, 3, 1], [1750, 4, .9], [2900, 5, .4]], [[0, 0], [.03, 1], [.4, .7], [.6, 0]], { rough:46, air:.7 })],
  蟾: [1.3, (c, o) => { for (const t of [0, .55]) voice(c, o, t, .42, [[0, 118], [.2, 150], [.42, 125]], [[480, 5, 1], [1250, 6, .6]], [[0, 0], [.05, 1], [.33, .9], [.42, 0]], { rough:31 }); }],
  蜓: [1.2, (c, o) => { const g = gain(c, o, .5), b = filt(c, g, "bandpass", 520, .8); wobble(c, g.gain, 34, .45, 0, 1.2); curve(b.frequency, [[0, 380], [.5, 760], [1.15, 420]], 0); hiss(c, b, 0, 1.15, [[0, 0], [.25, 1], [.7, .8], [1.15, 0]]); }],   // 薄翅快速振動
  狐: [1.1, (c, o) => [[0, 1], [.24, .9], [.5, 1.08]].forEach(([t, k]) => voice(c, o, t, .17, [[0, 420 * k], [.05, 880 * k], [.17, 430 * k]], [[950, 3, 1], [1900, 4, .7], [3000, 5, .25]], [[0, 0], [.02, 1], [.1, .7], [.17, 0]], { air:.35 }))],
  松鼠: [1.1, (c, o) => { for (let k = 0; k < 8; k++) { const t = k * .085 + rnd(0, .012), f = rnd(2500, 2900); osc(c, o, "triangle", t, .05, [[0, f], [.045, f * .6]], [[0, 0], [.005, .5], [.05, 0]]); hiss(c, filt(c, o, "bandpass", 3600, 2), t, .03, [[0, .3], [.03, 0]]); } voice(c, o, .8, .1, [[0, 900], [.1, 600]], [[1600, 3, 1]], [[0, 0], [.01, .7], [.1, 0]]); }],
  雁: [1, (c, o) => [[0, .2, 1], [.27, .3, 1.22]].forEach(([t, d, k]) => voice(c, o, t, d, [[0, 360 * k], [.05, 450 * k], [d, 380 * k]], [[1000, 4, 1], [2150, 5, .6]], [[0, 0], [.03, 1], [d * .7, .8], [d, 0]], { air:.2 }))],
  鹿: [2, (c, o) => { for (const t of [0, .16, .4, .56]) { osc(c, o, "sine", t, .07, [[0, 420], [.05, 190]], [[0, 0], [.003, .4], [.07, 0]]); hiss(c, filt(c, o, "bandpass", 1300, 2), t, .03, [[0, .25], [.03, 0]]); } voice(c, o, .8, 1, [[0, 125], [.3, 205], [.7, 185], [1, 120]], [[430, 4, 1], [950, 5, .6], [2100, 6, .15]], [[0, 0], [.15, 1], [.7, .8], [1, 0]], { air:.25 }); }],
  狼: [2.8, (c, o) => voice(c, o, 0, 2.5, [[0, 270], [.45, 460], [1.6, 480], [2.5, 330]], [[500, 2.5, 1], [1000, 5, .35]], [[0, 0], [.35, .9], [1.7, .8], [2.5, 0]], { type:"triangle", air:.06 })],
  鴞: [1.7, (c, o) => [[0, .22], [.36, .22], [.8, .55]].forEach(([t, d]) => { osc(c, o, "sine", t, d, [[0, 330], [d * .4, 372], [d, 325]], [[0, 0], [.06, .8], [d * .7, .6], [d, 0]]); osc(c, o, "sine", t, d, [[0, 660], [d, 650]], [[0, 0], [.06, .1], [d, 0]]); hiss(c, filt(c, o, "bandpass", 420, 2), t, d, [[0, 0], [.06, .14], [d, 0]]); })],
};
// 真實錄音：檔名、作者、授權、出處（都剪短、濾掉風聲、調過音量）
export const RECORDED = {
  雉: ["pheasant", "Jonathon Jongsma", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Phasianus_colchicus_-_Common_Pheasant_XC83152.mp3"],
  鷺: ["heron", "Stanislas Wroza", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:Great_Egret_(Ardea_alba_alba)_call.ogg"],
  蟾: ["toad", "Wikimedia Commons", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Bufo_bufo_call1.ogg"],
  松鼠: ["squirrel", "Jidanni", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Squirrels2024Taiwan_01.ogg"],
  鹿: ["deer", "Jugrü", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Hirsch_roehrt.ogg"],
  鴞: ["owl", "Vianney Bajart", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Strix_aluco_male.oga"],
  狼: ["wolf", "NPS & MSU Acoustic Atlas / Jennifer Jerrett", "公版", "https://www.nps.gov/yell/learn/photosmultimedia/sounds-wolves.htm"],
  狐: ["fox", "NPS / Shan Burson", "公版", "https://www.nps.gov/yell/learn/photosmultimedia/sounds-redfox.htm"],
  雁: ["goose", "NPS & MSU Acoustic Atlas / Jennifer Jerrett", "公版", "https://www.nps.gov/yell/learn/photosmultimedia/sounds-canadagoose.htm"],
};
export const NAMES = { 雉:"雉雞", 鷺:"鷺鷥", 蟾:"蟾蜍", 雁:"大雁", 狐:"狐狸", 狼:"狼", 鴞:"貓頭鷹" };
export const WHO = { spring:{ a:"兔", b:"雉", c:"蝶" }, summer:{ a:"鷺", b:"蟾", c:"蜓" }, autumn:{ a:"狐", b:"松鼠", c:"雁" }, winter:{ a:"鹿", b:"狼", c:"鴞" } };

// ---- 先算成一段聲音，播放時就不花力氣；wrap = 把尾音接回開頭，循環才聽不出接縫 ----
async function bake(secs, tail, wrap, wet, peak, build) {
  const c = new OfflineAudioContext(2, Math.ceil((secs + tail) * RATE), RATE); build(c, room(c, c.destination, wrap ? 1.8 : 1.1, wet));
  const b = await c.startRendering(), n = Math.round(secs * RATE), out = wrap ? new AudioBuffer({ numberOfChannels:2, length:n, sampleRate:RATE }) : b; let top = 0;
  for (let k = 0; k < 2; k++) { const s = b.getChannelData(k), d = out.getChannelData(k); if (wrap) { d.set(s.subarray(0, n)); for (let i = n; i < s.length; i++) d[i - n] += s[i]; } for (let i = 0; i < d.length; i++) top = Math.max(top, Math.abs(d[i])); }
  for (let k = 0; k < 2; k++) { const d = out.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] *= peak / (top || 1); }
  return out;
}
const kept = {}, once = (id, f) => kept[id] ??= f().catch(e => { delete kept[id]; throw e; });
const synthSong = key => { const s = SONGS[key]; return bake(s.chords.split("|").length * s.bar * s.beat, 3, true, .5, s.loud, (c, o) => compose(c, o, s)); };
const load = async path => { const r = await fetch(path); if (!r.ok) throw new Error(r.status); return new OfflineAudioContext(2, 1, RATE).decodeAudioData(await r.arrayBuffer()); };
export const song = key => once("song" + key, async () => { const [f, a, b, v] = PIECES[key]; try { return { buffer:await load(`./music/${f}.m4a`), a, b, v }; } catch { const buffer = await synthSong(key); return { buffer, a:0, b:buffer.duration, v:1 }; } });
const synth = who => bake(CRIES[who][0], .9, false, who === "狼" || who === "鴞" ? .9 : .3, .9, CRIES[who][1]);
const record = who => load(`./sounds/${RECORDED[who][0]}.m4a`);
export const cry = who => once("cry" + who, () => RECORDED[who] ? record(who).catch(() => synth(who)) : synth(who));

// ---- 播放 ----
let ctx = null, main, music, duck, now = null, want = null, on = true;
try { on = localStorage.getItem("sound") !== "off"; } catch {}
const MUSIC = .3, FX = .5;
export const isOn = () => on;
export function wake() {                                // 要在使用者點擊時呼叫，瀏覽器才准播放
  if (!ctx) { ctx = new AudioContext(); main = gain(ctx, ctx.destination, on ? 1 : 0); duck = gain(ctx, main, 1); music = gain(ctx, duck, MUSIC);
    document.addEventListener("visibilitychange", () => document.hidden ? ctx.suspend() : ctx.resume()); }
  if (!document.hidden) ctx.resume(); if (want) playSong(want); }
export function setOn(v) { on = v; try { localStorage.setItem("sound", v ? "on" : "off"); } catch {} if (v) wake(); if (ctx) main.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, .08); }
export async function playSong(key) {                   // 換季時兩首曲子慢慢交替
  want = key; if (!ctx) { song(key).catch(() => {}); return; } if (now?.key === key) return;   // 還不能出聲時先把曲子算好
  const p = await song(key); if (want !== key || now?.key === key) return;
  const t = ctx.currentTime, g = ctx.createGain(), s = ctx.createBufferSource(); s.buffer = p.buffer; s.loop = true; s.loopStart = p.a; s.loopEnd = p.b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(p.v, t + .8); s.connect(g).connect(music); s.start(t + .05);
  if (now) { now.g.gain.cancelScheduledValues(t); now.g.gain.setTargetAtTime(0, t, .4); now.s.stop(t + 2.5); } now = { key, s, g }; for (const w of Object.values(WHO[key])) cry(w).catch(() => {});   // 這一季的動物先準備好
  for (const k in PIECES) if (k !== key) { delete kept["song" + k]; fetch(`./music/${PIECES[k][0]}.m4a`).catch(() => {}); } }   // 只留正在播的這首在記憶體，其他先下載好
export async function sayAs(season, kind, pan = 0, vol = 1) {
  if (!ctx || !on || document.hidden) return; const b = await cry(WHO[season][kind]), t = ctx.currentTime, s = ctx.createBufferSource(), g = gain(ctx, main, FX * vol), p = ctx.createStereoPanner(); s.buffer = b; s.playbackRate.value = rnd(.97, 1.03); p.pan.value = Math.max(-.7, Math.min(.7, pan)); s.connect(p).connect(g); s.start();
  duck.gain.cancelScheduledValues(t); duck.gain.setTargetAtTime(.45, t, .08); duck.gain.setTargetAtTime(1, t + b.duration * .7, .5); }   // 動物叫的時候，配樂先小聲一點
export const state = () => ({ on, ctx:ctx?.state, key:now?.key, want });
