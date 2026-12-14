/* KALİTE KAÇIŞI — oyun motoru (yukarıdan bakış, joystick, 3 seviye).
   Sorular ve metinler questions.js dosyasındadır. */
(() => {
'use strict';
const G = window.GAME, Q = window.QUESTIONS;
/* Soru havuzu: her anahtar bir ya da birden çok soru içerir. Her soruya id verilir
   (ilk sorunun id'si anahtarın kendisi; ses dosyası audio/sorular/<id>.mp3). */
const POOL = {};
Object.keys(Q).forEach(slot => { POOL[slot] = [].concat(Q[slot]).map((q, i) => { q.id = q.id || (i ? slot + '_' + (i + 1) : slot); q.slot = slot; return q; }); });
const ALL_Q = Object.values(POOL).flat();
let lastQType = null; const typeCount = {}; // bu oyunda hangi türden kaç soru soruldu
function seenSet() { try { return new Set(JSON.parse(localStorage.getItem('kk_seen') || '[]')); } catch (e) { return new Set(); } }
function markSeen(id) { try { const s = seenSet(); s.add(id); localStorage.setItem('kk_seen', JSON.stringify([...s])); } catch (e) {} }
// Önceki soruyla aynı türden olmayanı ve daha önce görülmemiş olanı tercih eder.
function pickQuestion(slot, exclude) {
  let list = POOL[slot] || [];
  // Aynı soru aynı seviyede iki kez gelmesin (tekrar turunda başka bir biçimi seçilir).
  if (exclude && list.length > 1) { const other = list.filter(q => q.id !== exclude); if (other.length) list = other; }
  // Sıralama soruları sadece 3. seviyede.
  if (list.length > 1 && state.level < 2) { const noOrder = list.filter(q => q.type !== 'order'); if (noOrder.length) list = noOrder; }
  if (list.length > 1) { const diff = list.filter(q => (q.type || 'choice') !== lastQType); if (diff.length) list = diff; }
  if (list.length > 1) { const seen = seenSet(), fresh = list.filter(q => !seen.has(q.id)); if (fresh.length) list = fresh; }
  if (list.length > 1) { const min = Math.min(...list.map(q => typeCount[q.type || 'choice'] || 0)); list = list.filter(q => (typeCount[q.type || 'choice'] || 0) === min); }
  const q = list[(Math.random() * list.length) | 0];
  typeCount[q.type || 'choice'] = (typeCount[q.type || 'choice'] || 0) + 1;
  return q;
}
const $ = s => document.querySelector(s);
const TS = 48, WH = 34;               // karo boyu, duvar yüksekliği
const N = G.heroName;

/* ================= SEVİYELER =================
   # duvar · . zemin · S başlangıç · E çıkış · P belge · H kıvılcım
   1-9 kilitli kapı · w mahsur kişi · k masa · p bitki · t tank · m makine
   b laboratuvar tezgâhı · r raf · e elektrik dolabı · C arızalı pano · V sapma terminali */
const LEVELS = [
  {
    name: 'Quality Compliance Katı', theme: 'office', time: 150,
    map: [
      "######################",
      "#k.k.p#.....#.w.#....#",
      "#.....#..P..#...#..P.#",
      "#k.k..#.....##2##....#",
      "#..S..1..............#",
      "#.....#.....H........#",
      "#p..P.#..............#",
      "###########..P..###3##",
      "#.................#.E#",
      "#..P......H.......#..#",
      "#p................#..#",
      "######################"],
    doors: {
      1: { type: 'gate', q: 'q_gdp', label: 'OFİS KAPISI' },
      2: { type: 'rescue', q: 'q_ink', label: 'ARŞİV ODASI', people: [['Ayşe', 'office']] },
      3: { type: 'gate', q: 'q_report', label: 'MERDİVEN KAPISI' }
    },
    order: ['1', '2', '3'],
    signs: [{ c0: 1, c1: 5, text: 'QUALITY COMPLIANCE', col: '#2b6cd4' }, { c0: 7, c1: 11, text: 'SANDOZ', col: '#1f5fa8', big: true }, { c0: 17, c1: 20, text: 'ARŞİV', col: '#7a4fc9' }],
    beacons: [[9, 0], [18, 0], [10, 7]],
    exitText: 'MERDİVEN ↓'
  },
  {
    name: 'Üretim Katı', theme: 'production', time: 210,
    map: [
      "########################",
      "#S....#t.t.t..#w.#.....#",
      "#.....#.......#..#..P..#",
      "#..P..1.......##2#.....#",
      "#.....#..mm..P.........#",
      "#.....#..mm.....H......#",
      "#.P...#........#########",
      "#.....#..P.....#ww.....#",
      "#..H..#...mm...#.......#",
      "#.....#....mm..3...P...#",
      "#.....#############4####",
      "#..P..#########....E...#",
      "#.....#########........#",
      "########################"],
    doors: {
      1: { type: 'gate', q: 'q_date_spot', label: 'HAT 3 · HAVA KİLİDİ' },
      2: { type: 'rescue', q: 'q_date_input', label: 'DOLUM KABİNİ', people: [['Burak', 'op']] },
      3: { type: 'rescue', q: 'q_alcoa', label: 'QC LABORATUVARI', people: [['Zeynep', 'lab1'], ['Can', 'lab2']] },
      4: { type: 'gate', q: 'q_backdating', label: 'TEKNİK KAT MERDİVENİ' }
    },
    order: ['1', '2', '3', '4'],
    signs: [{ c0: 8, c1: 13, text: 'HAT 3 · STERİL DOLUM', col: '#0f8a7a' }, { c0: 18, c1: 22, text: 'SANDOZ', col: '#1f5fa8', big: true }, { c0: 1, c1: 5, text: 'GİYİNME', col: '#2b6cd4' }],
    beacons: [[4, 0], [12, 0], [20, 6], [10, 10]],
    exitText: 'TEKNİK KAT ↓'
  },
  {
    name: 'Teknik Kat ve Depo', theme: 'warehouse', time: 210,
    map: [
      "########################",
      "#S...e.e#..rr..rr..#ww.#",
      "#......C#..rr..rr..#...#",
      "#.P.....1..........##2##",
      "#.......#..............#",
      "#V.H....#..rr..rr..P...#",
      "#.......#..rr..rr......#",
      "#########..........H...#",
      "#.P........rr..rr......#",
      "#..........rr..rr...####",
      "#..P................3.E#",
      "#.......P...........#..#",
      "#...................#..#",
      "########################"],
    doors: {
      1: { type: 'auto', label: 'DEPO KAPISI' },
      2: { type: 'rescue', q: 'q_unlabeled', label: 'SOĞUK ODA', people: [['Hakan', 'wh1'], ['Selin', 'wh2']] },
      3: { type: 'gate', q: 'q_quarantine', label: 'ACİL ÇIKIŞ' }
    },
    objects: { C: { q: 'q_change', label: 'ELEKTRİK PANOSU' }, V: { q: 'q_assessment', label: 'SAPMA KAYDI · DEV-2147' } },
    order: ['C', 'V', '2', '3'],
    signs: [{ c0: 1, c1: 7, text: 'TEKNİK ODA', col: '#c46d00' }, { c0: 10, c1: 17, text: 'SANDOZ · DEPO', col: '#1f5fa8', big: true }, { c0: 20, c1: 22, text: 'SOĞUK ODA', col: '#2aa1c9' }],
    beacons: [[4, 0], [14, 0], [5, 7], [21, 9]],
    exitText: 'TOPLANMA ALANI →'
  }
];

const STY = {
  hero: { skin: '#f8cfae', hair: '#8a4f2a', coat: '#ffffff', shirt: '#46a3f0', pants: '#2f3a5c', shoe: '#f2f4f8', pony: true, badge: true },
  office: { skin: '#eab48e', hair: '#2b1d14', shirt: '#ff7aa2', pants: '#39406a', shoe: '#3a3f4a', bun: true },
  op: { skin: '#e3ad87', hair: '#3b2a1e', cap: '#7ec3ff', shirt: '#f3f7fb', coat: '#f3f7fb', pants: '#e3ebf3', shoe: '#c9d3dc', mask: true },
  lab1: { skin: '#f3c9a6', hair: '#b5652d', coat: '#ffffff', shirt: '#9b7cf0', pants: '#2a2f3a', shoe: '#444', bun: true, glasses: true },
  lab2: { skin: '#c98f6b', hair: '#1d1d1d', coat: '#ffffff', shirt: '#3fbf8f', pants: '#2a2f3a', shoe: '#444' },
  wh1: { skin: '#c8916e', hair: '#2a1a10', shirt: '#ff8a1f', vest: true, pants: '#2b3440', shoe: '#333', helmet: '#ffd23a' },
  wh2: { skin: '#f3c7a8', hair: '#d9a556', shirt: '#ff8a1f', vest: true, pants: '#2b3440', shoe: '#333', pony: true },
  e1: { skin: '#e0a882', hair: '#333333', shirt: '#5aa0e6', pants: '#333344', shoe: '#333333' },
  e2: { skin: '#f1c3a0', hair: '#6b3e1f', cap: '#7ec3ff', shirt: '#f3f7fb', coat: '#f3f7fb', pants: '#e3ebf3', shoe: '#ccccdd', mask: true },
  e3: { skin: '#b97a55', hair: '#111111', shirt: '#ff8a1f', vest: true, pants: '#2b3440', shoe: '#333333', helmet: '#ffd23a' }
};
const THEME = {
  office: { floorA: '#f0dfc4', floorB: '#e8d3b2', grout: 'rgba(150,110,60,.18)', wallTop: '#fff4e3', wallFront: '#d9b98f', wallEdge: '#b8946a' },
  production: { floorA: '#dbe9f3', floorB: '#d0e1ee', grout: 'rgba(80,120,160,.18)', wallTop: '#f4f8fc', wallFront: '#a9c2dc', wallEdge: '#7f9cbc' },
  warehouse: { floorA: '#d6dde3', floorB: '#ccd4db', grout: 'rgba(80,90,110,.2)', wallTop: '#eef1f4', wallFront: '#9aa9b8', wallEdge: '#788899' }
};
const SHOUTS = ['Çabuk çıkın!', 'Acil çıkış nerede?!', 'Koşun!', 'Herkes dışarı!', 'Asansöre binmeyin!', 'Sakin olun, çıkışa!', 'Yardım edin!'];

/* ================= TUVAL ================= */
const cv = $('#cv'), c = cv.getContext('2d');
let W = 0, H = 0, DPR = 1, Z = 1;
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  Z = Math.max(.62, Math.min(1.35, Math.min(W / (TS * 8), H / (TS * 10))));
}
addEventListener('resize', resize); resize();

/* ================= DURUM ================= */
const state = { level: 0, score: 0, levelStartScore: 0, hearts: 3, saved: 0, firstTry: 0, asked: 0, docs: 0, log: [], muted: false,
  review: [], reviewing: false, timeLeft: 0, playing: false, paused: true, finished: false, emergency: false, invuln: 0, causeFixed: false, assessed: false };
let LV = null, grid = [], cols = 0, rows = 0, floorLayer = null;
let doors = {}, objects = {}, trapped = [], docs = [], hazards = [], evacs = [], particles = [], bubbles = [], floaters = [];
const followers = [];
const hero = { x: 0, y: 0, dir: 'down', phase: 0, moving: false, hist: [] };
let T = 0, camX = 0, camY = 0, shake = 0, exitPos = null, flickerUntil = 0;
let nextAnnounce = 0, nextEvac = 0, nextShout = 0, annIdx = 0, msgCooldown = 0, tipIdx = 0;

/* ================= SES ================= */
let actx = null, noiseBuf = null, ambience = null;
const voiceCache = {};
function audio() {
  if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (actx.state === 'suspended') actx.resume();
  return actx;
}
function tone(f, d = .15, type = 'square', v = .05, w = 0) {
  const a = audio(); if (!a || state.muted) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + w;
  o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .05);
}
function noise(d = .5, v = .08, f = 800, q = 1) {
  const a = audio(); if (!a || state.muted) return;
  if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const x = noiseBuf.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
  const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
  s.buffer = noiseBuf; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = q;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(fl).connect(g).connect(a.destination); s.start(t, Math.random()); s.stop(t + d);
}
const sfx = {
  step() { tone(140 + Math.random() * 30, .04, 'triangle', .025); },
  coin() { tone(988, .08, 'square', .05); tone(1319, .18, 'square', .05, .08); },
  ok() { [660, 880, 1175].forEach((f, i) => tone(f, .16, 'triangle', .08, i * .08)); },
  bad() { tone(196, .25, 'sawtooth', .07); tone(147, .35, 'sawtooth', .07, .15); },
  hurt() { noise(.3, .12, 2500, 2); tone(120, .3, 'square', .06); },
  door() { noise(.6, .08, 600, .6); tone(330, .2, 'triangle', .05, .1); tone(494, .25, 'triangle', .05, .25); },
  power() { tone(90, 1, 'sawtooth', .08); noise(1, .1, 200); },
  rescue() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .18, 'triangle', .07, i * .09)); },
  win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, .22, 'square', .05, i * .13)); },
  chime() { tone(784, .9, 'sine', .09); tone(622, 1.1, 'sine', .09, .45); },
  crowd() { for (let i = 0; i < 12; i++) tone(90 + Math.random() * 60, .04, 'triangle', .025, i * .08 + Math.random() * .03); },
  tick() { tone(1400, .04, 'square', .02); }
};
/* ---------- Oyun müziği ----------
   audio/muzik.mp3 varsa o çalar (ör. Mureka ile üretilen parça); yoksa oyun kendi müziğini üretir:
   La minör, Am–F–C–G, 104 BPM. Gerilimli ama sıcak bir bulmaca/macera havası. */
const MUSIC_VOL = .55;
let music = null;
const CHORDS = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
const MELODY = [76, null, 74, 72, null, 72, 74, null, 72, null, 69, null, 67, 69, null, null,
                72, null, 71, 72, null, 74, 76, null, 79, null, 76, 74, null, 72, null, null];
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function mNote(dest, f, t, d, type, v, cutoff, attack = .01) {
  const a = actx, o = a.createOscillator(), gn = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  gn.gain.setValueAtTime(.0001, t); gn.gain.linearRampToValueAtTime(v, t + attack); gn.gain.exponentialRampToValueAtTime(.0001, t + d);
  let n = o; if (cutoff) { const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = cutoff; o.connect(fl); n = fl; }
  n.connect(gn).connect(dest); o.start(t); o.stop(t + d + .05);
}
function mKick(dest, t) { const a = actx, o = a.createOscillator(), gn = a.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + .14); gn.gain.setValueAtTime(.32, t); gn.gain.exponentialRampToValueAtTime(.0001, t + .2); o.connect(gn).connect(dest); o.start(t); o.stop(t + .22); }
function mHat(dest, t, v = .05) {
  const a = actx; if (!noiseBuf) noise(.01, .0001);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), gn = a.createGain();
  s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = 7000; gn.gain.setValueAtTime(v, t); gn.gain.exponentialRampToValueAtTime(.0001, t + .05);
  s.connect(f).connect(gn).connect(dest); s.start(t, Math.random()); s.stop(t + .06);
}
function scheduleStep(step, t, spb) {
  const m = music.master, beat = step % 8, bar = Math.floor(step / 8) % 4, ch = CHORDS[bar], lvl = state.level, calm = !state.emergency;
  mNote(m, mtof(ch[0] - 24 + (beat % 2 ? 12 : 0)), t, spb * .9, 'triangle', .2, 700);
  const arp = [0, 1, 2, 1, 0, 2, 1, 2][beat];
  mNote(m, mtof(ch[arp] + 12), t, spb * 1.5, 'square', calm ? .02 : .035, 1800);
  if (beat === 0) ch.forEach(n => mNote(m, mtof(n), t, spb * 8, 'sawtooth', .022, 900, .4));
  if (!calm) { if (beat % 4 === 0) mKick(m, t); if (beat % 2 === 1) mHat(m, t, lvl >= 1 ? .05 : .03); if (lvl >= 2 && beat % 2 === 0) mHat(m, t, .02); }
  const mel = MELODY[step % 32]; if (mel && !calm && (Math.floor(step / 32) % 2 === 1 || lvl >= 1)) mNote(m, mtof(mel), t, spb * 2.2, 'triangle', .07, 3000);
}
async function startMusic() {
  const a = audio(); if (!a || music) return;
  const master = a.createGain(); master.gain.value = state.muted ? 0 : MUSIC_VOL; master.connect(a.destination);
  music = { master, step: 0, next: a.currentTime + .1, timer: null, file: null };
  const buf = await loadVoice(G.music);
  if (!music) return;
  if (buf) { const s = a.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(master); s.start(); music.file = s; return; }
  const spb = 60 / 104 / 2;
  music.timer = setInterval(() => { if (!music) return; while (music.next < a.currentTime + .15) { scheduleStep(music.step, music.next, spb); music.next += spb; music.step++; } }, 30);
}
function stopMusic() { if (!music) return; clearInterval(music.timer); try { music.master.gain.setTargetAtTime(.0001, actx.currentTime, .3); music.file && music.file.stop(actx.currentTime + 1.2); } catch (e) {} music = null; }
function duck(on) { if (music && actx) music.master.gain.setTargetAtTime(state.muted ? 0 : (on ? MUSIC_VOL * .3 : MUSIC_VOL), actx.currentTime, .15); }
document.addEventListener('visibilitychange', () => { if (!actx) return; if (document.hidden) actx.suspend(); else actx.resume(); });

/* ---------- Soruların sesli okunması (gerçek ses dosyası) ---------- */
let qVoice = null;
const qVoicePath = key => (G.questionVoiceDir || 'audio/sorular/') + key + '.mp3';
async function playQuestionVoice(key) {
  stopQuestionVoice();
  const buf = await loadVoice(qVoicePath(key)); const btn = $('#qsay');
  if (btn) btn.hidden = !buf;
  if (!buf || state.muted || $('#qwrap').hidden) return;
  // Okuma bitince (ya da durdurulunca) çözülür: soru süresi ondan sonra başlar.
  return new Promise(done => {
    const a = audio(), s = a.createBufferSource(), gn = a.createGain(); s.buffer = buf; gn.gain.value = 1; s.connect(gn).connect(a.destination);
    s.onended = () => { if (qVoice && qVoice.s === s) { qVoice = null; duck(false); } done(); };
    duck(true); s.start(); qVoice = { s };
  });
}
function stopQuestionVoice() { if (qVoice) { try { qVoice.s.stop(); } catch (e) {} qVoice = null; } duck(false); }
async function loadVoice(src) {
  if (!src) return null; if (src in voiceCache) return voiceCache[src];
  const a = audio(); if (!a) return (voiceCache[src] = null);
  try { const r = await fetch(src); if (!r.ok) throw 0; const b = await r.arrayBuffer(); voiceCache[src] = await new Promise((ok, no) => a.decodeAudioData(b, ok, no)); }
  catch (e) { voiceCache[src] = null; }
  return voiceCache[src];
}
function playPA(buf) { // fabrika hoparlörü efekti
  const a = audio(); if (!a || state.muted) return;
  const s = a.createBufferSource(); s.buffer = buf;
  const hp = a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 280;
  const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800;
  const dl = a.createDelay(); dl.delayTime.value = .19; const fb = a.createGain(); fb.gain.value = .28; const wet = a.createGain(); wet.gain.value = .3;
  s.connect(hp).connect(lp); lp.connect(a.destination); lp.connect(dl); dl.connect(fb).connect(dl); dl.connect(wet).connect(a.destination); s.start();
}
function playPlain(buf, v = .5) { const a = audio(); if (!a || state.muted) return; const s = a.createBufferSource(), g = a.createGain(); s.buffer = buf; g.gain.value = v; s.connect(g).connect(a.destination); s.start(); }
async function startAmbience() {
  const a = audio(), cfg = G.ambience || {}; if (!a || ambience) return; ambience = {};
  const b = await loadVoice(cfg.loop); if (!b || !state.emergency) return;
  const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; s.loop = true; g.gain.value = state.muted ? 0 : (cfg.volume || .35);
  s.connect(g).connect(a.destination); s.start(); ambience = { s, g };
}
function stopAmbience() { if (ambience && ambience.s) try { ambience.g.gain.value = 0; ambience.s.stop(); } catch (e) {} ambience = null; }
$('#soundBtn').onclick = () => {
  state.muted = !state.muted; $('#soundBtn').textContent = state.muted ? '🔇' : '🔊';
  if (music) music.master.gain.value = state.muted ? 0 : MUSIC_VOL;
  if (state.muted) stopQuestionVoice();
  if (ambience && ambience.g) ambience.g.gain.value = state.muted ? 0 : ((G.ambience && G.ambience.volume) || .35);
};
// Çift dokunma ve iki parmakla yakınlaştırmayı engelle (iOS user-scalable=no'yu yok sayar).
let lastTouchEnd = 0;
document.addEventListener('touchend', e => {
  const now = Date.now();
  if (now - lastTouchEnd < 350 && e.target.tagName !== 'INPUT') { e.preventDefault(); const b = e.target.closest && e.target.closest('button'); if (b && !b.disabled) b.click(); } // hızlı ikinci dokunuş zoom yapmasın ama tıklama kaybolmasın
  lastTouchEnd = now;
}, { passive: false });
['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
const vibrate = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

/* ================= YARDIMCI ================= */
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fmt = s => { s = Math.max(0, Math.ceil(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); return `rgb(${Math.min(255, (n >> 16) * f) | 0},${Math.min(255, (n >> 8 & 255) * f) | 0},${Math.min(255, (n & 255) * f) | 0})`; }
const BOT = $('#botSvg').innerHTML;
document.querySelectorAll('.bot-mini, .bot-big').forEach(el => el.innerHTML = BOT);
function flash() { const f = $('#flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
function shakeEl(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
function getBest() { try { return +localStorage.getItem('kk_best') || 0; } catch (e) { return 0; } }
function saveBest(s) { try { if (s > getBest()) localStorage.setItem('kk_best', s); } catch (e) {} }

/* ================= ÇİZİM YARDIMCILARI ================= */
function R(x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function rr(x, y, w, h, r, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fill(); }
function circ(x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
function ell(x, y, rx, ry, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); }
function txt(s, x, y, size, col, align = 'center', weight = 900) { c.font = `${weight} ${size}px "Trebuchet MS", Arial, sans-serif`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function block(x, y, w, h, ht, top, front, edge) { // 3/4 bakış blok: üst yüz + ön yüz
  R(x, y + h - ht, w, ht, front); R(x, y - ht, w, h, top);
  if (edge) { c.strokeStyle = edge; c.lineWidth = 1.5; c.strokeRect(x + .75, y - ht + .75, w - 1.5, h - 1.5); }
}
const glow = (x, y, r, col, a = 1) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = Math.max(0, Math.min(1, a)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.globalAlpha = 1; };

/* ---------- Sevimli karakter ---------- */
function drawChibi(x, y, st, dir, ph, mov, o = {}) {
  c.save(); c.translate(x, y); if (o.alpha != null) c.globalAlpha = Math.max(0, o.alpha);
  ell(0, 0, 14, 5, 'rgba(0,0,0,.22)');
  const bob = mov ? -Math.abs(Math.sin(ph)) * 2.5 : Math.sin(T * 2.2 + (o.seed || 0)) * .7;
  const side = dir === 'left' || dir === 'right', back = dir === 'up';
  if (dir === 'left') c.scale(-1, 1);
  const sw = mov ? Math.sin(ph) : 0;
  // bacaklar
  if (side) { rr(-6 + sw * 4, -15, 7, 14, 3, shade(st.pants, .85)); rr(-1 - sw * 4, -15, 7, 14, 3, st.pants); ell(-2 + sw * 4, -1, 5, 3, st.shoe); ell(3 - sw * 4, -1, 5, 3, st.shoe); }
  else { rr(-8, -15, 7, 14 + sw * 2, 3, st.pants); rr(1, -15, 7, 14 - sw * 2, 3, st.pants); ell(-4.5, -1 + sw * 2, 5, 3, st.shoe); ell(4.5, -1 - sw * 2, 5, 3, st.shoe); }
  // gövde
  const by = -36 + bob, body = st.coat || st.shirt;
  rr(-11, by, 22, 23, 9, body);
  if (st.coat && !back && st.coat !== st.shirt) { R(-3, by + 2, 6, 15, st.shirt); c.strokeStyle = '#d5dde8'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-3, by + 2); c.lineTo(-1, by + 10); c.moveTo(3, by + 2); c.lineTo(1, by + 10); c.stroke(); }
  if (st.vest) { R(-11, by + 9, 22, 3, '#fff36b'); R(-11, by + 15, 22, 3, '#fff36b'); }
  // kollar
  const wave = o.wave ? Math.sin(T * 10 + (o.seed || 0)) : 0;
  const aSw = mov ? Math.sin(ph) * 4 : 0, armCol = st.coat || st.shirt;
  if (o.wave) { rr(-17, by - 10 + wave * 3, 6, 16, 3, armCol); rr(11, by - 10 - wave * 3, 6, 16, 3, armCol); circ(-14, by - 11 + wave * 3, 3.5, st.skin); circ(14, by - 11 - wave * 3, 3.5, st.skin); }
  else if (side) { rr(-3 - aSw, by + 3, 6, 15, 3, shade(armCol, .9)); circ(-aSw, by + 18, 3.3, st.skin); }
  else { rr(-16, by + 3 + aSw * .5, 6, 15, 3, armCol); rr(10, by + 3 - aSw * .5, 6, 15, 3, armCol); circ(-13, by + 18 + aSw * .5, 3.3, st.skin); circ(13, by + 18 - aSw * .5, 3.3, st.skin); }
  if (st.badge && !back) { R(4, by + 6, 6, 8, '#fff'); R(5, by + 7, 4, 2, '#2b6cd4'); }
  // baş
  const hy = by - 12;
  if (st.pony) { const pw = mov ? Math.sin(ph) * 3 : Math.sin(T * 2) * 1; ell(side ? -14 : 12, hy - 2 + pw, 6, 9, st.hair); circ(side ? -10 : 9, hy - 7, 3.5, '#ff6f91'); }
  if (back) {
    circ(0, hy, 15, st.cap || st.helmet || st.hair); if (st.bun) circ(0, hy - 13, 6, st.hair);
  } else {
    circ(0, hy, 15, st.skin);
    if (st.cap) { c.fillStyle = st.cap; c.beginPath(); c.arc(0, hy - 2, 16, Math.PI, 0); c.fill(); R(-16, hy - 3, 32, 4, st.cap); }
    else if (st.helmet) { c.fillStyle = st.helmet; c.beginPath(); c.arc(0, hy - 3, 16.5, Math.PI, 0); c.fill(); R(-18, hy - 4, 36, 4, shade(st.helmet, .85)); }
    else {
      c.fillStyle = st.hair; c.beginPath(); c.arc(0, hy - 1, 15.5, Math.PI * 1.02, Math.PI * 1.98); c.fill();
      if (side) { c.beginPath(); c.arc(-3, hy, 15, Math.PI * .5, Math.PI * 1.5); c.fill(); }
      else { c.beginPath(); c.ellipse(-6, hy - 9, 9, 6, -.4, 0, 7); c.fill(); c.beginPath(); c.ellipse(6, hy - 9, 9, 6, .4, 0, 7); c.fill(); }
      if (st.bun) circ(0, hy - 15, 6, st.hair);
    }
    const ex = side ? 7 : 0;
    if (side) { ell(ex, hy + 1, 2.6, 3.4, '#2a1d17'); circ(ex + .8, hy, 1, '#fff'); ell(ex - 3, hy + 6, 3, 2, 'rgba(255,120,140,.45)'); }
    else {
      ell(-5.5, hy + 1, 2.6, 3.4, '#2a1d17'); ell(5.5, hy + 1, 2.6, 3.4, '#2a1d17'); circ(-4.7, hy, 1, '#fff'); circ(6.3, hy, 1, '#fff');
      ell(-9, hy + 6, 3, 2, 'rgba(255,120,140,.45)'); ell(9, hy + 6, 3, 2, 'rgba(255,120,140,.45)');
      if (!st.mask) { c.strokeStyle = '#7a3b2e'; c.lineWidth = 1.5; c.beginPath(); if (o.scared) c.arc(0, hy + 9, 2.5, 0, 7); else c.arc(0, hy + 6, 3, .2, Math.PI - .2); c.stroke(); }
    }
    if (st.mask) rr(side ? 0 : -8, hy + 4, side ? 11 : 16, 8, 3, '#bfe6ff');
    if (st.glasses) { c.strokeStyle = '#333'; c.lineWidth = 1.3; if (side) c.strokeRect(ex - 3, hy - 2, 6, 5); else { c.strokeRect(-9, hy - 2, 7, 6); c.strokeRect(2, hy - 2, 7, 6); } }
  }
  c.restore();
}

/* ---------- Zemin katmanı ---------- */
function buildFloor() {
  const th = THEME[LV.theme];
  floorLayer = document.createElement('canvas'); floorLayer.width = cols * TS; floorLayer.height = rows * TS;
  const f = floorLayer.getContext('2d');
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
    const x = q * TS, y = r * TS;
    f.fillStyle = (q + r) % 2 ? th.floorA : th.floorB; f.fillRect(x, y, TS, TS);
    f.strokeStyle = th.grout; f.lineWidth = 1; f.strokeRect(x + .5, y + .5, TS - 1, TS - 1);
  }
  if (LV.theme === 'office') { f.fillStyle = 'rgba(70,120,210,.16)'; f.fillRect(1 * TS + 6, 1 * TS + 6, 5 * TS - 12, 6 * TS - 12); }
  else { f.fillStyle = 'rgba(255,200,40,.75)'; for (let q = 1; q < cols - 1; q++) if (grid[4][q] === '.') f.fillRect(q * TS, 4 * TS + TS - 5, TS, 3); }
  if (exitPos) { const x = exitPos.c * TS, y = exitPos.r * TS; f.fillStyle = '#2fbf71'; f.fillRect(x + 4, y + 4, TS - 8, TS - 8); f.fillStyle = '#fff'; f.font = '900 22px Arial'; f.textAlign = 'center'; f.textBaseline = 'middle'; f.fillText('➜', x + TS / 2, y + TS / 2); }
}

/* ---------- Duvar ve eşyalar ---------- */
const SOLID = '#kptmbreCV';
const isWall = (q, r) => (grid[r] && grid[r][q]) === '#';
function drawTile(q, r) {
  const ch = grid[r][q], x = q * TS, y = r * TS, th = THEME[LV.theme];
  if (ch === '#') {
    if (!isWall(q, r + 1)) { R(x, y + TS - WH, TS, WH, th.wallFront); R(x, y + TS - 4, TS, 4, th.wallEdge); }
    R(x, y - WH, TS, TS, th.wallTop);
    if (!isWall(q, r - 1)) R(x, y - WH, TS, 2, th.wallEdge);
    if (!isWall(q - 1, r)) R(x, y - WH, 2, TS, th.wallEdge);
    if (!isWall(q + 1, r)) R(x + TS - 2, y - WH, 2, TS, th.wallEdge);
    return;
  }
  const em = state.emergency;
  switch (ch) {
    case 'k': block(x + 3, y + 12, TS - 6, TS - 18, 18, '#d9a36c', '#a8743f', '#8f6233'); rr(x + 12, y - 22, 24, 17, 3, '#2b3242'); R(x + 14, y - 20, 20, 12, !em ? '#9fdcff' : (Math.sin(T * 6 + q) > 0 ? '#ff5a6e' : '#4fd1ff')); R(x + 22, y - 6, 4, 4, '#2b3242'); R(x + 6, y - 4, 10, 5, '#fff'); break;
    case 'p': block(x + 15, y + 26, 18, 14, 12, '#e98a4a', '#b8632d'); circ(x + 24, y + 4, 12, '#3fae5a'); circ(x + 16, y + 10, 9, '#2f9a4c'); circ(x + 32, y + 10, 9, '#2f9a4c'); circ(x + 24, y - 6, 8, '#55c46e'); break;
    case 't': { const g = c.createLinearGradient(x + 2, 0, x + TS - 2, 0); g.addColorStop(0, '#9fb0bf'); g.addColorStop(.35, '#f4f8fb'); g.addColorStop(.6, '#c9d4dd'); g.addColorStop(1, '#8a9aa9');
      c.fillStyle = g; c.fillRect(x + 3, y - 46, TS - 6, 80); ell(x + TS / 2, y + 34, TS / 2 - 3, 7, '#8a9aa9'); ell(x + TS / 2, y - 46, TS / 2 - 3, 8, '#e9eff4'); ell(x + TS / 2, y - 46, TS / 2 - 9, 5, '#cbd6df');
      R(x + 10, y - 20, 6, 30, 'rgba(255,255,255,.5)'); R(x + 18, y - 10, 12, 8, '#2b3242'); R(x + 19, y - 9, 10, 6, em ? '#ff5a6e' : '#5ff0a0'); break; }
    case 'm': block(x + 2, y + 6, TS - 4, TS - 10, 38, '#cfdbe6', '#8fa3b7', '#7790a8'); rr(x + 10, y - 26, 28, 18, 3, '#1d2638'); R(x + 12, y - 24, 24, 14, em ? (Math.sin(T * 7 + q) > 0 ? '#ff4d5e' : '#7a1020') : '#4fd18f'); circ(x + 40, y + 2, 3, '#ffc23a'); break;
    case 'b': block(x + 2, y + 10, TS - 4, TS - 16, 22, '#f2f6fa', '#b6c4d1', '#9fb0c0'); R(x + 8, y - 22, 6, 12, '#7fd0ff'); R(x + 18, y - 26, 6, 16, '#ffd36b'); R(x + 28, y - 20, 6, 10, '#ff8fb1'); R(x + 36, y - 24, 5, 14, '#9be3b5'); break;
    case 'r': R(x + 3, y - 58, 4, 90, '#2f6fbf'); R(x + TS - 7, y - 58, 4, 90, '#2f6fbf');
      for (let i = 0; i < 3; i++) { const yy = y - 50 + i * 28; R(x + 3, yy + 18, TS - 6, 4, '#ff8a1f'); R(x + 9, yy + 2, 14, 16, '#c9935a'); R(x + 25, yy + 6, 14, 12, '#b57f48'); R(x + 9, yy + 8, 14, 2, '#e6c08f'); } break;
    case 'e': block(x + 3, y + 6, TS - 6, TS - 10, 50, '#c9d2da', '#8d9aa6', '#76838f'); for (let i = 0; i < 3; i++) circ(x + 12 + i * 8, y - 36, 2.5, (Math.sin(T * 4 + i + q) > 0) ? (em ? '#ff4d5e' : '#35d07f') : '#556'); R(x + 14, y - 26, 18, 12, '#ffd23a'); txt('⚡', x + 23, y - 20, 10, '#222'); break;
    case 'C': block(x + 3, y + 6, TS - 6, TS - 10, 52, '#c9d2da', '#8d9aa6', '#76838f'); R(x + 8, y - 40, TS - 16, 36, '#22272e');
      c.strokeStyle = '#ffcc33'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + 12 + i * 7, y - 36); c.lineTo(x + 14 + i * 7, y - 8); c.stroke(); }
      R(x + 26, y - 32, 14, 12, state.causeFixed ? '#bff5cf' : '#fff59d');
      if (!state.causeFixed && Math.random() < .3) particles.push({ x: x + TS / 2, y: y - 30, vx: (Math.random() - .5) * 160, vy: -Math.random() * 140, life: .35, col: '#fff6a0' });
      if (!objects.C || !objects.C.solved) { const iy = y - WH - 34 + Math.sin(T * 3) * 3; glow(x + TS / 2, iy, 30, 'rgba(255,200,60,.55)'); shield(x + TS / 2, iy, '#ffb020', '!'); }
      break;
    case 'V': block(x + 10, y + 14, TS - 20, TS - 22, 30, '#dfe7f0', '#9fb0c4', '#8095ab'); rr(x + 8, y - 34, TS - 16, 24, 4, '#1d2638'); R(x + 11, y - 31, TS - 22, 18, state.assessed ? '#35d07f' : '#4f9dff'); txt('DEV', x + TS / 2, y - 22, 9, '#fff');
      if (state.causeFixed && !state.assessed) { const iy = y - 56 + Math.sin(T * 3) * 3; glow(x + TS / 2, iy, 30, 'rgba(255,200,60,.55)'); shield(x + TS / 2, iy, '#ffb020', '!'); }
      break;
    default: if (/\d/.test(ch)) drawDoor(doors[ch]);
  }
}
function drawDoor(d) {
  const x = d.c * TS, y = d.r * TS, ht = WH * (1 - d.open) + 2;
  if (d.open < .98) {
    const col = d.type === 'rescue' ? '#3fb6ff' : d.type === 'auto' ? '#9aa6b2' : '#ffb63a';
    block(x + 1, y + 2, TS - 2, TS - 4, ht, shade(col, 1.08), shade(col, .78), shade(col, .65));
    c.fillStyle = 'rgba(30,30,30,.25)'; for (let i = 0; i < 4; i++) c.fillRect(x + 4 + i * 11, y - ht + 4, 6, TS - 12);
  }
  const ix = x + TS / 2, iy = y - WH - 22 + Math.sin(T * 3 + d.c) * 3;
  if (!d.solved && d.type !== 'auto') { glow(ix, iy, 30, 'rgba(255,200,60,.55)'); shield(ix, iy, d.type === 'rescue' ? '#2b8cff' : '#ffb020', d.type === 'rescue' ? '♥' : '!'); }
  else if (d.solved === true && d.open < .99) shield(ix, iy - 10 * d.open, '#35d07f', '✓', 1 - d.open);
  else if (d.type === 'auto' && !d.solved) shield(ix, iy, '#8a97a6', '✕');
}
function shield(x, y, col, mark, alpha = 1) {
  c.save(); c.globalAlpha = Math.max(0, alpha); c.translate(x, y);
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -17); c.lineTo(15, -11); c.lineTo(13, 6); c.quadraticCurveTo(7, 15, 0, 19); c.quadraticCurveTo(-7, 15, -13, 6); c.lineTo(-15, -11); c.closePath(); c.fill();
  c.fillStyle = col; c.beginPath(); c.moveTo(0, -13); c.lineTo(11, -8); c.lineTo(10, 5); c.quadraticCurveTo(5, 12, 0, 15); c.quadraticCurveTo(-5, 12, -10, 5); c.lineTo(-11, -8); c.closePath(); c.fill();
  txt(mark, 0, 1, 14, '#fff'); c.restore();
}
function drawSigns() {
  (LV.signs || []).forEach(s => {
    const x0 = s.c0 * TS + 6, w = (s.c1 - s.c0 + 1) * TS - 12, y = TS - WH + 4, h = WH - 10;
    rr(x0, y, w, h, 6, s.col); rr(x0, y, w, h * .45, 6, 'rgba(255,255,255,.18)');
    txt(s.text, x0 + w / 2, y + h / 2 + 1, s.big ? 19 : 12, '#fff');
  });
}

/* ================= SEVİYE YÜKLEME ================= */
function loadLevel(i) {
  LV = LEVELS[i]; state.level = i; grid = LV.map.map(r => r.split('')); rows = grid.length; cols = grid[0].length;
  doors = {}; objects = {}; trapped = []; docs = []; hazards = []; evacs = []; particles = []; bubbles = []; floaters = []; exitPos = null;
  state.causeFixed = false; state.assessed = false; state.review = []; state.reviewing = false; state.timeLeft = LV.time; state.hearts = 3; state.levelStartScore = state.score; state.savedAtStart = state.saved;
  let start = null;
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
    const ch = grid[r][q], cx0 = q * TS + TS / 2, cy0 = r * TS + TS / 2 + 10;
    if (ch === 'S') { start = { x: cx0, y: cy0 }; grid[r][q] = '.'; }
    else if (ch === 'E') exitPos = { c: q, r };
    else if (ch === 'P') { docs.push({ x: cx0, y: cy0, got: false }); grid[r][q] = '.'; }
    else if (ch === 'H') { const vert = hazards.length % 2 === 1; hazards.push({ x: cx0, y: cy0, vx: vert ? 0 : 85, vy: vert ? 85 : 0 }); grid[r][q] = '.'; }
    else if (ch === 'w') { trapped.push({ c: q, r, x: cx0, y: cy0 }); grid[r][q] = '.'; }
    else if (/\d/.test(ch)) doors[ch] = Object.assign({ c: q, r, id: ch, open: 0, target: 0, solved: false }, LV.doors[ch]);
    else if (ch === 'C' || ch === 'V') objects[ch] = Object.assign({ c: q, r, id: ch, solved: false }, LV.objects[ch]);
  }
  trapped.forEach(t => {
    const seen = new Set([t.c + ',' + t.r]), qq = [[t.c, t.r]], found = [];
    while (qq.length) { const [x, y] = qq.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, ch = grid[ny] && grid[ny][nx]; if (!ch || ch === '#') continue; if (/\d/.test(ch)) { found.push(ch); continue; } const k = nx + ',' + ny; if (!seen.has(k)) { seen.add(k); qq.push([nx, ny]); } } }
    t.door = found.find(id => doors[id].type === 'rescue');
  });
  Object.values(doors).forEach(d => { if (d.type === 'rescue') trapped.filter(t => t.door === d.id).forEach((t, k) => { const p = d.people[k] || d.people[0]; t.name = p[0]; t.style = STY[p[1]]; t.seed = k * 2 + d.c; }); });
  buildFloor();
  hero.x = start.x; hero.y = start.y; hero.dir = 'down'; hero.hist = [];
  followers.forEach((f, k) => { f.x = start.x + 30 + (k % 3) * 22; f.y = start.y + 30 + Math.floor(k / 3) * 22; });
  camX = hero.x; camY = hero.y;
  renderHud();
}

/* ================= HAREKET ================= */
const keys = {};
addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
const joy = { id: null, dx: 0, dy: 0 };
(() => {
  const base = $('#joy'), knob = $('#knob'), R0 = 46;
  const setK = (dx, dy) => { knob.style.transform = `translate(${dx}px,${dy}px)`; };
  const move = e => { const b = base.getBoundingClientRect(); let dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2); const m = Math.hypot(dx, dy); if (m > R0) { dx *= R0 / m; dy *= R0 / m; } joy.dx = dx / R0; joy.dy = dy / R0; setK(dx, dy); };
  base.addEventListener('pointerdown', e => { joy.id = e.pointerId; try { base.setPointerCapture(e.pointerId); } catch (er) {} move(e); audio(); });
  base.addEventListener('pointermove', e => { if (e.pointerId === joy.id) move(e); });
  const end = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.dx = joy.dy = 0; setK(0, 0); };
  base.addEventListener('pointerup', end); base.addEventListener('pointercancel', end);
})();
function solidAt(px, py) {
  const q = Math.floor(px / TS), r = Math.floor(py / TS), ch = grid[r] && grid[r][q];
  if (!ch) return true;
  if (SOLID.includes(ch)) return true;
  if (/\d/.test(ch)) return doors[ch].open < .7;
  return false;
}
const canStand = (x, y) => !solidAt(x - 11, y - 8) && !solidAt(x + 11, y - 8) && !solidAt(x - 11, y + 4) && !solidAt(x + 11, y + 4);

/* ================= GÜNCELLEME ================= */
function update(dt) {
  T += dt;
  if (!LV) return;
  const active = state.playing && !state.paused && !state.finished;
  let vx = 0, vy = 0;
  if (active) {
    vx = joy.dx + ((keys.arrowright || keys.d) ? 1 : 0) - ((keys.arrowleft || keys.a) ? 1 : 0);
    vy = joy.dy + ((keys.arrowdown || keys.s) ? 1 : 0) - ((keys.arrowup || keys.w) ? 1 : 0);
    const m = Math.hypot(vx, vy); if (m > 1) { vx /= m; vy /= m; }
    if (m < .15) { vx = vy = 0; }
  }
  const SP = 185;
  hero.moving = !!(vx || vy);
  if (hero.moving) {
    const nx = hero.x + vx * SP * dt, ny = hero.y + vy * SP * dt;
    if (canStand(nx, hero.y)) hero.x = nx; if (canStand(hero.x, ny)) hero.y = ny;
    hero.dir = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 'right' : 'left') : (vy > 0 ? 'down' : 'up');
    const before = Math.floor(hero.phase / Math.PI); hero.phase += dt * 13; if (Math.floor(hero.phase / Math.PI) !== before) sfx.step();
    const last = hero.hist[hero.hist.length - 1];
    if (!last || Math.hypot(last.x - hero.x, last.y - hero.y) > 4) { hero.hist.push({ x: hero.x, y: hero.y }); if (hero.hist.length > 400) hero.hist.shift(); }
  }
  followers.forEach((f, i) => {
    const h = hero.hist[hero.hist.length - 1 - (i + 1) * 9];
    if (!h) { f.moving = false; return; }
    const dx = h.x - f.x, dy = h.y - f.y, d = Math.hypot(dx, dy);
    f.moving = d > 3;
    if (f.moving) { const s = Math.min(d, 230 * dt); f.x += dx / d * s; f.y += dy / d * s; f.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); f.phase += dt * 13; }
  });
  Object.values(doors).forEach(d => d.open += (d.target - d.open) * Math.min(1, dt * 3));
  if (state.invuln > 0) state.invuln -= dt;
  msgCooldown -= dt;
  hazards.forEach(h => {
    if (!active && !state.emergency) return;
    const nx = h.x + h.vx * dt, ny = h.y + h.vy * dt;
    if (solidAt(nx + Math.sign(h.vx) * 14, ny + Math.sign(h.vy) * 14)) { h.vx *= -1; h.vy *= -1; } else { h.x = nx; h.y = ny; }
    if (Math.random() < dt * 8) particles.push({ x: h.x, y: h.y - 18, vx: (Math.random() - .5) * 140, vy: -Math.random() * 120, life: .4, col: Math.random() < .5 ? '#fff6a0' : '#7fe3ff' });
    if (active && state.invuln <= 0 && Math.hypot(h.x - hero.x, h.y - hero.y) < 26) hurt(h);
  });
  if (active) docs.forEach(d => { if (!d.got && Math.hypot(d.x - hero.x, d.y - hero.y) < 28) pickDoc(d); });
  for (let i = particles.length - 1; i >= 0; i--) { const p = particles[i]; p.life -= dt; if (p.life <= 0) { particles.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; }
  for (let i = floaters.length - 1; i >= 0; i--) { floaters[i].y -= 34 * dt; floaters[i].life -= dt; if (floaters[i].life <= 0) floaters.splice(i, 1); }
  const now = performance.now(); for (let i = bubbles.length - 1; i >= 0; i--) if (now > bubbles[i].until) bubbles.splice(i, 1);
  if (state.emergency && active) chaos();
  for (let i = evacs.length - 1; i >= 0; i--) { const e = evacs[i]; e.life -= dt; e.phase += dt * 14;
    const nx = e.x + e.vx * dt, ny = e.y + e.vy * dt;
    if (canStand(nx, ny)) { e.x = nx; e.y = ny; } else { const d = [[1, 0], [-1, 0], [0, 1], [0, -1]][(Math.random() * 4) | 0]; e.vx = d[0] * 150; e.vy = d[1] * 150; }
    e.dir = Math.abs(e.vx) > Math.abs(e.vy) ? (e.vx > 0 ? 'right' : 'left') : (e.vy > 0 ? 'down' : 'up');
    if (e.life <= 0) evacs.splice(i, 1); }
  if (active) { const before = Math.ceil(state.timeLeft); state.timeLeft -= dt; if (Math.ceil(state.timeLeft) !== before) renderHud(); if (state.timeLeft <= 0) { fail('time'); return; } }
  if (active) interactions();
  camX += (hero.x - camX) * Math.min(1, dt * 5); camY += (hero.y - camY) * Math.min(1, dt * 5);
  shake *= Math.pow(.03, dt);
}
function chaos() {
  if (T > nextAnnounce) { nextAnnounce = T + 22 + Math.random() * 10; announce(G.announcements[annIdx++ % G.announcements.length]); }
  if (T > nextShout) { nextShout = T + 4 + Math.random() * 4; const list = (G.ambience && G.ambience.shouts) || []; if (list.length) loadVoice(list[(Math.random() * list.length) | 0]).then(b => b && state.emergency && playPlain(b, .4)); }
  if (T > nextEvac && evacs.length < 3) {
    nextEvac = T + 3 + Math.random() * 3;
    for (let k = 0; k < 25; k++) {
      const q = 1 + ((Math.random() * (cols - 2)) | 0), r = 1 + ((Math.random() * (rows - 2)) | 0);
      const x = q * TS + TS / 2, y = r * TS + TS / 2 + 10, dist = Math.hypot(x - hero.x, y - hero.y);
      if (grid[r][q] !== '.' || !canStand(x, y) || dist > 380 || dist < 110) continue;
      if (trapped.some(t => !t.freed && Math.abs(t.c - q) < 3 && Math.abs(t.r - r) < 3)) continue;
      const d = [[1, 0], [-1, 0], [0, 1], [0, -1]][(Math.random() * 4) | 0];
      const e = { x, y, vx: d[0] * 150, vy: d[1] * 150, phase: 0, life: 6, style: [STY.e1, STY.e2, STY.e3][(Math.random() * 3) | 0], dir: 'down' };
      evacs.push(e); sfx.crowd();
      if (Math.random() < .75) bubbles.push({ anchor: () => ({ x: e.x, y: e.y - 62 }), text: SHOUTS[(Math.random() * SHOUTS.length) | 0], until: performance.now() + 2400, small: true });
      break;
    }
  }
}
function interactions() {
  const near = (q, r, rad = 1.05) => Math.hypot(hero.x - (q * TS + TS / 2), hero.y - (r * TS + TS / 2 + 6)) < TS * rad;
  for (const d of Object.values(doors)) {
    if (d.solved || !near(d.c, d.r)) continue;
    if (d.type === 'auto') { if (msgCooldown <= 0) { msgCooldown = 4; robotSay('Bu kapı kilitli. Önce arızanın kaynağını bul ve sapma kaydını aç!'); } continue; }
    openGate(d); return;
  }
  for (const o of Object.values(objects)) {
    if (o.solved || !near(o.c, o.r, 1.15)) continue;
    if (o.id === 'V' && !state.causeFixed) { if (msgCooldown <= 0) { msgCooldown = 4; robotSay('Önce elektrik panosuna bak. Sorunun kaynağını bulmalıyız!'); } continue; }
    openObject(o); return;
  }
  if (exitPos && Math.floor(hero.x / TS) === exitPos.c && Math.floor((hero.y - 6) / TS) === exitPos.r) {
    const left = trapped.filter(t => !t.freed).length;
    if (left) { if (msgCooldown <= 0) { msgCooldown = 4; robotSay(`Daha ${left} kişi mahsur! Önce onları kurtar.`); } }
    else if (state.review.length) reviewMissed();
    else levelComplete();
  }
}
// Seviyede ilk denemede yanlış yapılan sorular çıkışta bir kez daha sorulur (şıklar yeniden karışır).
async function reviewMissed() {
  if (state.reviewing) return; state.reviewing = true; state.paused = true;
  const list = state.review.splice(0);
  robotSay(`Çıkmadan önce kısa bir tekrar: ${list.length === 1 ? 'zorlandığın soruyu' : `zorlandığın ${list.length} soruyu`} bir kez daha soracağım.`, 3200);
  await sleep(1600);
  for (const it of list) { await ask(pickQuestion(it.q.slot, it.q.id), it.label, { review: true }); if (state.finished) return; }
  state.reviewing = false;
  levelComplete();
}

/* ================= ÇİZİM ================= */
function draw() {
  c.setTransform(1, 0, 0, 1, 0, 0);
  const bg = c.createLinearGradient(0, 0, 0, cv.height); bg.addColorStop(0, '#1b2d5c'); bg.addColorStop(1, '#0f1a38'); c.fillStyle = bg; c.fillRect(0, 0, cv.width, cv.height);
  if (!LV) return;
  const sx = (Math.random() - .5) * shake, sy = (Math.random() - .5) * shake;
  const ox = W / 2 - camX * Z + sx, oy = H * .55 - camY * Z + sy;
  const wt = [DPR * Z, 0, 0, DPR * Z, DPR * ox, DPR * oy];
  c.setTransform(...wt);
  c.drawImage(floorLayer, 0, 0);
  const tg = target();
  if (tg && state.playing) { const p = .5 + .5 * Math.sin(T * 4); c.strokeStyle = `rgba(255,200,60,${.5 + .4 * p})`; c.lineWidth = 3; c.beginPath(); c.ellipse(tg.x, tg.y + 4, 24 + p * 6, 10 + p * 3, 0, 0, 7); c.stroke(); }
  if (exitPos) glow(exitPos.c * TS + TS / 2, exitPos.r * TS + TS / 2, 46, 'rgba(60,230,130,.5)', .6 + .3 * Math.sin(T * 3));
  const ents = [];
  ents.push({ y: hero.y, f: () => { if (state.invuln > 0 && Math.sin(T * 30) > 0) return; drawChibi(hero.x, hero.y, STY.hero, hero.dir, hero.phase, hero.moving); } });
  followers.forEach(f => ents.push({ y: f.y, f: () => drawChibi(f.x, f.y, f.style, f.dir, f.phase, f.moving, { seed: f.seed }) }));
  evacs.forEach(e => ents.push({ y: e.y, f: () => drawChibi(e.x, e.y, e.style, e.dir, e.phase, true, { alpha: Math.min(1, e.life) }) }));
  trapped.forEach(t => { if (!t.freed) ents.push({ y: t.y, f: () => drawChibi(t.x, t.y, t.style, 'down', 0, false, { wave: true, scared: true, seed: t.seed }) }); });
  docs.forEach(d => { if (!d.got) ents.push({ y: d.y, f: () => drawDoc(d) }); });
  hazards.forEach(h => ents.push({ y: h.y, f: () => drawHazard(h) }));
  ents.sort((a, b) => a.y - b.y);
  let ei = 0;
  for (let r = 0; r < rows; r++) {
    for (let q = 0; q < cols; q++) if (grid[r][q] !== '.' && grid[r][q] !== 'E') drawTile(q, r);
    if (r === 0) drawSigns();
    while (ei < ents.length && ents[ei].y < (r + 1) * TS + 8) ents[ei++].f();
  }
  while (ei < ents.length) ents[ei++].f();
  // mahsurların "YARDIM!" yazısı
  trapped.forEach(t => { if (!t.freed && state.emergency) txt('YARDIM!', t.x, t.y - 74 + Math.sin(T * 5 + t.seed) * 2, 13, `rgba(255,70,90,${.7 + .3 * Math.sin(T * 6)})`); });
  // acil durum ışıkları (karanlık değil, renkli)
  if (state.emergency || flickerUntil > T) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    const fl = flickerUntil > T && Math.random() < .5;
    c.fillStyle = `rgba(25,35,100,${fl ? .55 : .22})`; c.fillRect(0, 0, cv.width, cv.height);
    c.setTransform(...wt);
    if (state.emergency) {
      c.globalCompositeOperation = 'lighter';
      (LV.beacons || []).forEach(([q, r], i) => {
        const x = q * TS + TS / 2, y = r * TS + (r === 0 ? TS - WH : 0), a = T * 3 + i;
        glow(x, y + 40, 170, 'rgba(255,40,60,.2)', .6 + .4 * Math.sin(T * 6 + i));
        c.fillStyle = 'rgba(255,60,70,.12)'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 230, a - .35, a + .35); c.closePath(); c.fill();
      });
      glow(hero.x, hero.y - 20, 130, 'rgba(255,230,180,.2)');
      docs.forEach(d => !d.got && glow(d.x, d.y - 14, 50, 'rgba(255,210,80,.3)'));
      c.globalCompositeOperation = 'source-over';
      (LV.beacons || []).forEach(([q, r]) => { const x = q * TS + TS / 2, y = r * TS + (r === 0 ? TS - WH : 0); circ(x, y - 4, 7, '#ff3040'); circ(x - 2, y - 6, 2.5, '#ffd0d0'); });
    }
  }
  particles.forEach(p => circ(p.x, p.y, p.size || 2, p.col));
  bubbles.forEach(drawBubble);
  floaters.forEach(f => { c.globalAlpha = Math.max(0, Math.min(1, f.life * 1.5)); txt(f.text, f.x, f.y, f.size || 18, f.col); c.globalAlpha = 1; });
  if (tg && state.playing && !state.paused) {
    const dx = tg.x - hero.x, dy = tg.y - hero.y, d = Math.hypot(dx, dy);
    if (d > TS * 2.2) { const a = Math.atan2(dy, dx); c.save(); c.translate(hero.x + Math.cos(a) * 46, hero.y - 20 + Math.sin(a) * 34); c.rotate(a);
      c.fillStyle = 'rgba(255,194,58,.95)'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(14, 0); c.lineTo(-8, -10); c.lineTo(-3, 0); c.lineTo(-8, 10); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  }
}
function drawDoc(d) {
  const b = Math.sin(T * 3 + d.x) * 4, x = d.x, y = d.y - 18 + b;
  ell(d.x, d.y, 12, 4, 'rgba(0,0,0,.18)');
  glow(x, y, 26, 'rgba(255,214,90,.7)');
  c.save(); c.translate(x, y); c.rotate(-.12);
  rr(-10, -13, 20, 26, 3, '#fffbe8'); c.strokeStyle = '#ffc23a'; c.lineWidth = 2; c.strokeRect(-10, -13, 20, 26);
  R(-6, -7, 12, 2, '#d9a520'); R(-6, -2, 12, 2, '#d9a520'); R(-6, 3, 8, 2, '#d9a520');
  c.restore();
}
function drawHazard(h) {
  ell(h.x, h.y, 14, 5, 'rgba(0,0,0,.2)');
  const y = h.y - 20 + Math.sin(T * 9) * 2;
  glow(h.x, y, 34, 'rgba(120,220,255,.75)'); circ(h.x, y, 10, '#eaffff'); circ(h.x, y, 6, '#7fe3ff');
  c.strokeStyle = '#fff6a0'; c.lineWidth = 2;
  for (let i = 0; i < 4; i++) { const a = T * 12 + i * 1.6; c.beginPath(); c.moveTo(h.x + Math.cos(a) * 8, y + Math.sin(a) * 8); c.lineTo(h.x + Math.cos(a + .3) * 16, y + Math.sin(a + .3) * 16); c.lineTo(h.x + Math.cos(a) * 22, y + Math.sin(a) * 22); c.stroke(); }
}
function drawBubble(b) {
  const a = b.anchor(), fs = b.small ? 12 : 14, lh = fs + 4, maxW = b.small ? 130 : 190;
  c.font = `800 ${fs}px "Trebuchet MS", Arial`;
  const lines = []; let line = '';
  for (const w of b.text.split(' ')) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  lines.push(line);
  let w = Math.max(...lines.map(l => c.measureText(l).width)) + 20; if (b.name) w = Math.max(w, b.name.length * 8 + 20);
  const h = lines.length * lh + 12 + (b.name ? 14 : 0), x = a.x - w / 2, y = a.y - h - 10;
  rr(x, y, w, h, 10, b.small ? '#ffe4e8' : '#ffffff');
  c.beginPath(); c.moveTo(a.x - 7, y + h - 1); c.lineTo(a.x + 7, y + h - 1); c.lineTo(a.x, a.y - 2); c.closePath(); c.fill();
  let ty = y + 6; if (b.name) { txt(b.name, x + 10, ty + 6, 11, '#d47a00', 'left'); ty += 14; }
  lines.forEach((l, i) => txt(l, x + 10, ty + lh / 2 + i * lh, fs, b.small ? '#b0102a' : '#1b2a4e', 'left', 800));
}
function target() {
  if (!LV) return null;
  for (const id of LV.order) {
    const d = doors[id] || objects[id]; if (!d || d.solved === true) continue;
    if (id === 'V' && !state.causeFixed) continue;
    return { x: d.c * TS + TS / 2, y: d.r * TS + TS / 2 + 6 };
  }
  return exitPos ? { x: exitPos.c * TS + TS / 2, y: exitPos.r * TS + TS / 2 + 6 } : null;
}

let last = performance.now();
function loop(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; update(dt); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

/* ================= ARAYÜZ ================= */
function renderHud() {
  const t = $('#timer'); t.textContent = fmt(state.timeLeft); t.classList.toggle('danger', state.timeLeft <= 30);
  $('#levelName').textContent = `Seviye ${state.level + 1} / ${LEVELS.length}`;
  $('#bars').innerHTML = LEVELS.map((_, i) => `<i class="${i <= state.level ? 'on' : ''}"></i>`).join('');
  $('#score').textContent = state.score;
  $('#hearts').innerHTML = [0, 1, 2].map(i => `<span class="h ${i < state.hearts ? '' : 'lost'}">❤️</span>`).join('');
  if (LV) {
    const left = trapped.filter(t => !t.freed).length, total = trapped.length;
    const tg = LV.order.find(id => (doors[id] || objects[id]) && (doors[id] || objects[id]).solved !== true);
    const nm = tg ? (doors[tg] || objects[tg]).label : LV.exitText;
    $('#objective').innerHTML = `🎯 ${total ? `Kurtarılan: ${total - left}/${total} · ` : ''}Sıradaki: ${nm}`;
  }
}
function floatText(text, col, x, y, size) { floaters.push({ text, col, x: x ?? hero.x, y: y ?? hero.y - 70, size, life: 1.3 }); }
function addScore(n, x, y) { state.score += n; floatText(`+${n}`, '#ffc23a', x, y); renderHud(); }
let robotT = null;
function robotSay(text, ms) {
  const el = $('#robot'); $('#robotText').textContent = text; el.hidden = false;
  el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  clearTimeout(robotT); robotT = setTimeout(() => el.hidden = true, ms || Math.max(3500, text.length * 60));
}
let bannerT = null;
function announce(entry) {
  const b = $('#banner'); b.innerHTML = `<b>📢 ANONS</b>${entry.text}`; b.hidden = false;
  clearTimeout(bannerT); bannerT = setTimeout(() => b.hidden = true, 6000);
  if (state.muted) return; sfx.chime();
  loadVoice(entry.audio).then(buf => { if (buf) setTimeout(() => playPA(buf), 1300); });
}
let toastT = null;
function toast(html, ms = 4500) { const el = $('#toast'); el.innerHTML = html; el.hidden = false; el.onclick = () => el.hidden = true; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, ms); }
function say(anchor, name, text, ms) { bubbles.forEach(o => { if (!o.small) o.until = 0; }); bubbles.push({ anchor, name, text, until: performance.now() + (ms || 1600 + text.length * 45) }); }
const heroA = () => ({ x: hero.x, y: hero.y - 62 });

function pickDoc(d) {
  d.got = true; state.docs++; sfx.coin(); addScore(10, d.x, d.y - 30);
  for (let i = 0; i < 10; i++) particles.push({ x: d.x, y: d.y - 18, vx: (Math.random() - .5) * 160, vy: -Math.random() * 160, life: .5, col: '#ffd36b' });
  toast(`<span class="k">📄 BELGE BULUNDU · KALİTE İPUCU</span>${G.tips[tipIdx++ % G.tips.length]}`);
}
function hurt(h) {
  state.invuln = 1.6; state.hearts--; renderHud(); sfx.hurt(); vibrate([120, 60, 120]); flash(); shake = 10;
  const dx = hero.x - h.x, dy = hero.y - h.y, d = Math.hypot(dx, dy) || 1;
  for (let k = 0; k < 6; k++) { const nx = hero.x + dx / d * 8, ny = hero.y + dy / d * 8; if (canStand(nx, ny)) { hero.x = nx; hero.y = ny; } }
  floatText('−1 ❤️', '#ff4d5e');
  say(heroA, N, 'Ah! Elektrik çarptı!', 1500);
  if (state.hearts <= 0) fail('hearts');
}

/* ---------- Soru paneli ---------- */
function ask(q, label, opt = {}) {
  const review = !!opt.review;
  return new Promise(res => {
    const qkey = q.id; if (!review) { lastQType = q.type || 'choice'; markSeen(q.id); }
    state.paused = true; joy.dx = joy.dy = 0; joy.id = null; $('#knob').style.transform = '';
    const kind = q.type || 'choice', LIMIT = 25; let body = '';
    if (kind === 'truefalse') body = `<div class="tf"><button class="opt tfb ok" data-k="1">✔ DOĞRU</button><button class="opt tfb no" data-k="0">✖ YANLIŞ</button></div>`;
    else if (kind === 'order') body = `<div class="order">${shuffle(q.steps.map((t, i) => ({ t, i }))).map(x => `<button class="opt ord" data-i="${x.i}"><b class="num"></b><span>${x.t}</span></button>`).join('')}</div><p class="small muted">👆 Adımlara doğru sırayla dokun.</p>`;
    else if (kind === 'spot') body = `<div class="paper"><div class="paper-title">${q.docTitle || 'KAYIT'}</div>${q.rows.map((r, k) => `<button class="paper-row" data-k="${k}"><span>${r.label}</span><span class="hand">${r.value}</span></button>`).join('')}</div><p class="small muted">👆 Hatalı satıra dokun.</p>`;
    else if (kind === 'input') body = `<input class="field" id="inp" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="${q.placeholder || ''}"><button class="btn" id="submit">ONAYLA</button>`;
    else body = shuffle(q.options.map((o, k) => ({ o, k }))).map((x, n) => `<button class="opt" data-k="${x.k}"><b>${'ABCD'[n]}.</b><span>${x.o}</span></button>`).join('');
    const TITLES = { truefalse: 'Doğru mu, Yanlış mı?', order: 'Sırala!', spot: 'Hatayı Bul!', input: 'Yaz ve Aç!', choice: 'Kalite Kontrolü!' };
    $('#qtitle').textContent = review ? 'Tekrar Kontrol!' : (TITLES[kind] || 'Kalite Kontrolü!');
    $('#qbody').innerHTML = `<div class="small muted" style="font-weight:900;margin-bottom:6px">${review ? '↻ TEKRAR · ' : '🔒 '}${label}</div>${q.scenario ? `<p class="scenario">${q.scenario}</p>` : ''}<p class="q">${kind === 'truefalse' ? `“${q.statement}”` : q.question}</p><div id="answers">${body}</div><div id="fb"></div>`;
    $('#qbot').textContent = review ? 'Bunu az önce birlikte gördük. Hatırlıyor musun?' : ['Doğru kararı birlikte verelim!', 'Dikkatli oku, sen yaparsın!', 'Hızlı cevap = bonus puan!', 'Kalite önce gelir!'][(Math.random() * 4) | 0];
    $('#qwrap').hidden = false; $('#qpanel').scrollTop = 0;
    $('#qsay').hidden = true; $('#qsay').onclick = () => playQuestionVoice(qkey);
    let t0 = performance.now(), started = false, first = true, tries = 0, solved = false, lastSec = 0;
    // Süre (ve hız bonusu) sesli okuma bittikten sonra başlar; dinleyen oyuncu cezalanmaz.
    Promise.resolve(playQuestionVoice(qkey)).then(() => { if (!solved) { t0 = performance.now(); started = true; } });
    const tick = setInterval(() => {
      const left = started ? Math.max(0, LIMIT - (performance.now() - t0) / 1000) : LIMIT, f = $('#qfill');
      f.style.width = (left / LIMIT * 100) + '%'; f.classList.toggle('low', left < 7);
      const s = Math.ceil(left); if (s !== lastSec) { lastSec = s; if (s <= 5 && s > 0) sfx.tick(); }
    }, 100);
    // Yanlış cevap can götürmez: nedenini gösterir. Bedeli daha düşük puan ve seviye sonunda tekrar sorulmasıdır.
    const wrong = btn => {
      tries++; first = false;
      sfx.bad(); vibrate([120, 60, 120]); shakeEl($('#qpanel'));
      if (btn) { btn.classList.add('wrong'); btn.disabled = true; }
      const k = btn ? +btn.dataset.k : -1, why = Array.isArray(q.why) ? q.why[k] : q.why;
      $('#qbot').textContent = 'Olmadı! Nedenini oku, sonra tekrar dene.';
      $('#fb').innerHTML = `<div class="verdict bad">✖ Bu olmaz. Kapı açılmadı.</div>${why ? `<p class="why">💡 ${why}</p>` : ''}${kind === 'input' && tries >= 2 && q.correctText ? `<p class="hint">İpucu: ${q.correctText}</p>` : ''}`;
    };
    const right = btn => {
      if (solved) return; solved = true; clearInterval(tick);
      $('#answers').querySelectorAll('button,input').forEach(b => b.disabled = true);
      if (btn) btn.classList.add('correct');
      const el = (performance.now() - t0) / 1000;
      let speed = 0, pts;
      if (review) {
        pts = first ? 50 : 20;
        const entry = state.log.find(l => l.slot === q.slot); if (entry && first) entry.fixed = true;
      } else {
        speed = first ? Math.max(0, Math.round((LIMIT - el) * 2)) : 0; pts = (first ? 100 : 40) + speed;
        state.asked++; if (first) state.firstTry++;
        state.log.push({ key: qkey, slot: q.slot, ok: first, fact: q.fact });
        if (!first) state.review.push({ key: qkey, label, q });
      }
      sfx.ok(); vibrate(30);
      $('#qbot').textContent = review ? (first ? 'İşte bu! Artık bu bilgi senin. 🎯' : 'Doğru! Bu kuralı aklında tut 💪') : first ? 'Harika! Tam bir kalite uzmanı gibi! 🎉' : 'Doğru! Seviye sonunda bunu bir kez daha soracağım 💪';
      $('#fb').innerHTML = `<div class="verdict ok">✔ Doğru! +${pts} puan${speed ? ' (hız bonusu dahil)' : ''}</div><div class="scenario" style="background:#e3f2ff;border-color:#2b6cd4;color:#173a6e;margin-top:8px">💊 <b>HAP BİLGİ:</b> ${q.fact}</div><button class="btn" id="cont">DEVAM ▸</button>`;
      $('#cont').onclick = () => { stopQuestionVoice(); $('#qwrap').hidden = true; state.paused = false; state.score += pts; floatText(`+${pts}`, '#ffc23a'); renderHud(); res(); };
      setTimeout(() => { const c2 = $('#cont'); c2 && c2.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 50);
    };
    if (kind === 'input') {
      const inp = $('#inp'); setTimeout(() => inp.focus(), 200);
      const go = () => { const v = inp.value.trim().replace(/\s*[,\/]\s*|\s+/g, '.'); if (!v) { shakeEl(inp); return; } if (q.accept.some(re => new RegExp(re, 'i').test(v))) { inp.classList.add('correct'); right(); } else { inp.classList.add('wrong'); setTimeout(() => inp.classList.remove('wrong'), 600); wrong(); } };
      $('#submit').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
    } else if (kind === 'order') {
      let picked = [];
      const btns = [...$('#answers').querySelectorAll('[data-i]')];
      btns.forEach(b => b.onclick = () => {
        if (solved || b.classList.contains('picked')) return;
        picked.push(+b.dataset.i); b.classList.add('picked'); b.querySelector('.num').textContent = picked.length; sfx.tick();
        if (picked.length < q.steps.length) return;
        if (picked.every((v, i) => v === i)) { btns.forEach(x => x.classList.add('correct')); right(); }
        else {
          btns.forEach(x => x.classList.add('wrong')); wrong(null);
          setTimeout(() => { if (solved) return; picked = []; btns.forEach(x => { x.classList.remove('picked', 'wrong'); x.querySelector('.num').textContent = ''; }); }, 1100);
        }
      });
    } else if (kind === 'truefalse') {
      $('#answers').querySelectorAll('[data-k]').forEach(b => b.onclick = () => ((+b.dataset.k === 1) === !!q.answer ? right(b) : wrong(b)));
    } else $('#answers').querySelectorAll('[data-k]').forEach(b => b.onclick = () => (+b.dataset.k === q.answer ? right(b) : wrong(b)));
  });
}

async function openGate(d) {
  d.solved = 'pending';
  if (d.type === 'rescue') { const t = trapped.find(t => t.door === d.id); if (t) say(() => ({ x: t.x, y: t.y - 62 }), t.name, `${N}! Kapı kilitlendi, bizi çıkar!`, 2600); }
  await ask(pickQuestion(d.q), d.label);
  if (state.finished) return;
  d.solved = true; d.target = 1; sfx.door(); shake = 4; renderHud();
  if (d.type === 'rescue') {
    await sleep(400);
    trapped.filter(t => t.door === d.id).forEach((t, k) => { t.freed = true; followers.push({ x: t.x, y: t.y, style: t.style, name: t.name, dir: 'down', phase: k, moving: false, seed: t.seed }); state.saved++; });
    sfx.rescue(); addScore(150, d.c * TS + TS / 2, d.r * TS - 30); floatText('KURTARILDI!', '#35d07f', d.c * TS + TS / 2, d.r * TS - 60, 20);
    const f = followers[followers.length - 1];
    say(() => ({ x: f.x, y: f.y - 62 }), f.name, ['Teşekkürler Elif! Seninle geliyorum!', 'Sağ ol! Hadi çıkalım buradan!', 'Kahramanımızsın! Takipteyim!'][(Math.random() * 3) | 0]);
    renderHud();
  }
}
async function openObject(o) {
  o.solved = 'pending';
  if (o.id === 'C') {
    say(heroA, N, 'Panodan kıvılcımlar çıkıyor... Üstünde bir not var!', 2600);
    toast('<span class="k">📝 PANODAKİ NOT</span>“Sensör değiştirildi. Kaydı sonra açarım.” Kayıt yok, change control yok!', 6000);
    await sleep(1200);
  }
  await ask(pickQuestion(o.q), o.label);
  if (state.finished) return;
  o.solved = true; sfx.door();
  if (o.id === 'C') { state.causeFixed = true; robotSay('Kök neden bulundu: kayıtsız değişiklik! Şimdi sapma terminaline git ve kaydı aç.'); }
  if (o.id === 'V') { state.assessed = true; const d = doors['1']; d.solved = true; d.target = 1; announce(G.voice.backup); robotSay('Kayıt açıldı! Yedek güç geldi, depo kapısı açıldı. Soğuk odadakileri kurtar!'); }
  renderHud();
}

/* ---------- Seviye akışı ---------- */
function card(html) { clearTimeout(bannerT); $('#banner').hidden = true; $('#toast').hidden = true; $('#robot').hidden = true; $('#screen').innerHTML = `<div class="card">${html}</div>`; }
function clearCard() { $('#screen').innerHTML = ''; }
function showControls(on) { $('#hud').hidden = !on; $('#joy').hidden = !on; if (!on) { $('#robot').hidden = true; } }
function levelIntro(i) {
  loadLevel(i); state.paused = true; state.playing = false; showControls(false);
  const texts = [
    `Saat 21:47. ${N} Quality Compliance ofisinde son sapma kaydını kapatıyor... Birden ışıklar sönüyor ve alarmlar çalmaya başlıyor!`,
    `Üretim katında kaos var! Hat 3 kilitlendi; Burak dolum kabininde, Zeynep ve Can laboratuvarda mahsur. Kıvılcımlara dikkat!`,
    `Teknik kat ve depo. Arızanın kaynağını bul, sapma kaydını aç ve soğuk odada mahsur kalanları kurtar!`
  ];
  card(`<div class="bot">${BOT}</div><span class="tag">SEVİYE ${i + 1} / ${LEVELS.length}</span><h2>${LEVELS[i].name}</h2><p>${texts[i]}</p>
    <p class="hint-keys">🕹️ Joystick ile hareket et (bilgisayarda ok tuşları) · 📄 belgeleri topla · ⚡ kıvılcımlardan kaç · ❤️ 3 can</p>
    <button class="btn" id="go">${i === 0 ? 'BAŞLA ▸' : 'DEVAM ▸'}</button>`);
  $('#go').onclick = () => { audio(); startMusic(); clearCard(); startLevel(i); };
}
async function startLevel(i) {
  showControls(true); renderHud(); state.playing = true;
  if (i === 0) {
    state.paused = true; state.emergency = false;
    say(heroA, N, 'Son sapma kaydı da kapandı. Eve gidiyorum!', 2400);
    await sleep(2200);
    flickerUntil = T + 1.3; sfx.power(); shake = 8; vibrate([200, 100, 300]);
    await sleep(1300);
    state.emergency = true; startMusic(); startAmbience(); nextAnnounce = T + 24; nextEvac = T + 2; nextShout = T + 3;
    announce(G.voice.start);
    say(heroA, N, 'Ne oluyor?! Tahliye mi?', 2200);
    robotSay(`Merhaba ${N}, ben ${G.botName}! Kapılar kilitlendi, açmak için kalite sorularını çöz. Sarı ok sana yolu gösterecek!`, 6500);
    state.paused = false;
  } else {
    state.emergency = true; startMusic(); nextAnnounce = T + 20; nextEvac = T + 1;
    if (i === 1) { announce(G.voice.line3); robotSay('Üretim katı! Önce Hat 3 hava kilidi. Kıvılcımlara değme, can kaybedersin!'); }
    if (i === 2) robotSay('Arızanın kaynağı burada bir yerde. Önce elektrik panosunu kontrol et!');
    state.paused = false;
  }
}
function levelComplete() {
  state.paused = true; showControls(false);
  const bonus = Math.round(state.timeLeft) * 2 + state.hearts * 50; state.score += bonus;
  const stars = state.hearts >= 3 ? 3 : state.hearts >= 2 ? 2 : 1;
  sfx.win(); renderHud();
  if (state.level === LEVELS.length - 1) return finale(bonus);
  card(`<div class="bot">${BOT}</div><span class="tag">SEVİYE ${state.level + 1} TAMAMLANDI</span>
    <div class="stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div><h2>Harika iş, ${N}!</h2>
    <div class="stats"><div><b>${state.saved}</b><span>KURTARILAN</span></div><div><b>+${bonus}</b><span>SÜRE + CAN BONUSU</span></div><div><b>${state.score}</b><span>PUAN</span></div></div>
    <p>Sıradaki: <b>${LEVELS[state.level + 1].name}</b></p><button class="btn" id="go">SONRAKİ SEVİYE ▸</button>`);
  $('#go').onclick = () => { clearCard(); levelIntro(state.level + 1); };
}
function fail(why) {
  if (state.finished || $('#screen').innerHTML) return;
  state.paused = true; state.playing = false; showControls(false); $('#qwrap').hidden = true; sfx.bad(); vibrate([300, 100, 300]);
  card(`<div class="bot">${BOT}</div><span class="tag" style="background:#d7263d">${why === 'time' ? 'SÜRE DOLDU' : 'CANLAR BİTTİ'}</span>
    <h2>${why === 'time' ? 'Kapılar kilitlendi!' : 'Biraz dikkat!'}</h2>
    <p>${why === 'time' ? 'Yedek güç tükendi.' : 'Tüm canlarını kaybettin.'} Merak etme, bu seviyeyi baştan deneyebilirsin. Öğrendiklerin seninle!</p>
    <button class="btn" id="go">↻ SEVİYEYİ TEKRAR DENE</button>`);
  $('#go').onclick = () => {
    state.score = state.levelStartScore; followers.length = state.savedAtStart; state.saved = state.savedAtStart;
    clearCard(); levelIntro(state.level);
  };
}
function finale(bonus) {
  state.finished = true; state.emergency = false; stopMusic(); stopAmbience();
  sfx.chime(); loadVoice(G.voice.end.audio).then(b => b && setTimeout(() => playPA(b), 1300));
  const total = 1 + state.saved, pct = state.asked ? Math.round(state.firstTry / state.asked * 100) : 0;
  saveBest(state.score);
  card(`<div class="bot">${BOT}</div><span class="tag" style="background:#2fbf71">TAHLİYE TAMAMLANDI</span>
    <h1>Herkes Güvende!</h1>
    <p>Işıklar geri geldi. Toplanma alanında <b>${total} kişi</b> var. Kök neden: <b>kayıt dışı yapılan tek bir değişiklik</b>. Bir kalite adımı atlandı... ve bütün fabrika karanlıkta kaldı.</p>
    <div class="stats"><div><b>${state.score}</b><span>PUAN</span></div><div><b>%${pct}</b><span>İLK SEFERDE DOĞRU</span></div><div><b>${state.saved}</b><span>KURTARILAN</span></div></div>
    <p class="teaser">Ama o sensörü kim değiştirdi? · BÖLÜM 2 YAKINDA</p>
    <ul class="facts">${state.log.map(l => `<li class="${l.ok || l.fixed ? '' : 'bad'}"><span>${l.ok ? '✔' : l.fixed ? '↻✔' : '↻'}</span><div>${l.fact}</div></li>`).join('')}</ul>
    <button class="btn" id="share">📲 Skorunu WhatsApp'ta paylaş</button>
    <button class="btn ghost" id="again">↻ Baştan oyna</button>`);
  for (let i = 0; i < 140; i++) particles.push({ x: camX + (Math.random() - .5) * 600, y: camY - 300 - Math.random() * 200, vx: (Math.random() - .5) * 120, vy: Math.random() * 60, life: 3 + Math.random() * 2, size: 3.5, col: ['#ffc23a', '#35d07f', '#4fd1ff', '#ff7aa2', '#fff'][(Math.random() * 5) | 0] });
  $('#share').onclick = () => {
    const url = location.protocol.startsWith('http') ? ' ' + location.href.split('#')[0].split('?')[0] : '';
    location.href = 'https://wa.me/?text=' + encodeURIComponent(G.shareText.replace('{score}', state.score).replace('{saved}', state.saved) + url);
  };
  $('#again').onclick = () => location.reload();
}

/* ---------- Başlık ekranı ---------- */
function titleScreen() {
  loadLevel(0); state.paused = true;
  const best = getBest();
  card(`<div class="bot">${BOT}</div><span class="tag">${G.company} · KALİTE OYUNU</span><h1>${G.title}</h1>
    <p>Fabrikada elektrikler kesildi, kapılar kilitlendi! ${N}'e yardım et: kalite sorularını çöz, mahsur kalan arkadaşlarını kurtar ve herkesi güvenle dışarı çıkar.</p>
    <p class="hint-keys">🎧 Sesi aç · 3 seviye · yaklaşık 10 dakika${best ? ` · En iyi skor: ${best}` : ''}</p>
    <button class="btn" id="go">▶ OYUNA BAŞLA</button>`);
  $('#go').onclick = () => { audio(); hideInstall(); const amb = G.ambience || {}; [G.voice.start, G.voice.line3, G.voice.backup, G.voice.end, ...G.announcements].forEach(v => v && loadVoice(v.audio)); [amb.loop, ...(amb.shouts || [])].forEach(loadVoice); loadVoice(G.music); ALL_Q.forEach(q => loadVoice(qVoicePath(q.id))); levelIntro(0); };
}

/* ---------- Telefona kurulum ---------- */
let deferredPrompt = null;
const isStandalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function hideInstall() { $('#installHint').hidden = true; }
function showInstall(kind) {
  if (isStandalone) return;
  const el = $('#installHint'); el.hidden = false;
  el.innerHTML = kind === 'ios' ? `<span class="grow">📲 Telefonuna kur: Safari'de <b>Paylaş ⬆︎</b> → <b>Ana Ekrana Ekle</b></span><button id="x">✕</button>`
    : `<span class="grow">📲 Oyunu telefonuna kur</span><button class="mini" id="inst">KUR</button><button id="x">✕</button>`;
  $('#x').onclick = hideInstall;
  const inst = $('#inst'); if (inst) inst.onclick = () => { hideInstall(); if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt = null; } };
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; if (!state.playing) showInstall('android'); });
if (isIOS) showInstall('ios');
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});

// Test yardımcısı
window.__kk = { state, hero, followers, joy, target: () => target(), get doors() { return doors; }, get objects() { return objects; }, get trapped() { return trapped; }, step(n = 1, dt = 1 / 30) { for (let i = 0; i < n; i++) update(dt); draw(); }, TS };
titleScreen();
})();
