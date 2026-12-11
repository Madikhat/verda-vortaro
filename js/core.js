/* Ядро: утилиты, профили, словарь, интервальное повторение, озвучка */
'use strict';
const VV = window.VV = {};
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
const DAY = 864e5, MIN = 6e4;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/* x-система и нормализация */
const XS = {c:'ĉ',g:'ĝ',h:'ĥ',j:'ĵ',s:'ŝ',u:'ŭ',C:'Ĉ',G:'Ĝ',H:'Ĥ',J:'Ĵ',S:'Ŝ',U:'Ŭ'};
const xsys = s => s.replace(/([cghjsuCGHJSU])[xX^]/g, (m, a) => XS[a]);
const strip = s => s.replace(/[ĉĝĥĵŝŭ]/g, c => ({'ĉ':'c','ĝ':'g','ĥ':'h','ĵ':'j','ŝ':'s','ŭ':'u'}[c]));
const normEo = s => xsys(String(s)).toLowerCase().replace(/[.,!?;:"«»—–\-()]/g, ' ').replace(/\s+/g, ' ').trim();
const normRu = s => String(s).toLowerCase().replace(/ё/g, 'е').replace(/\(.*?\)/g, '').replace(/[.,!?;:"«»—–\-]/g, ' ').replace(/\s+/g, ' ').trim();
const lev = (a, b) => { if (Math.abs(a.length - b.length) > 3) return 9; const d = Array.from({length: a.length + 1}, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] == b[j-1] ? 0 : 1)); return d[a.length][b.length]; };
/* сравнение ответа: 2 = верно, 1 = почти (опечатка/диакритика), 0 = неверно */
function judge(input, answers, lang) {
  const n = lang === 'ru' ? normRu : normEo, a = n(input);
  if (!a) return 0;
  const list = answers.flatMap(x => lang === 'ru' ? [x, ...String(x).split(/[,;\/]/)] : [x]).map(n).filter(Boolean);
  if (list.includes(a)) return 2;
  const noArt = s => s.replace(/^la /, '');
  if (lang !== 'ru' && list.some(x => noArt(x) === noArt(a))) return 2;
  if (list.some(x => strip(x) === strip(a) || (x.length > 4 && lev(a, x) <= (x.length > 12 ? 2 : 1)))) return 1;
  return 0;
}

/* ---------- хранилище и профили ---------- */
const KEY = 'verda-vortaro-v2';
let DB;
function loadDB() {
  try { DB = JSON.parse(localStorage.getItem(KEY)); } catch (e) { DB = null; }
  if (!DB || !Array.isArray(DB.profiles)) DB = {profiles: [], cur: null};
}
function saveDB() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { toast('Не удалось сохранить: память браузера недоступна'); } }
function newProfile(name) {
  return {id: uid(), name, created: Date.now(), cards: {}, custom: [], lessons: {}, grammar: {}, reading: {}, days: {}, xp: 0,
    set: {newPer: 10, goal: 50, mode: 'auto', unlockAll: false}};
}
const P = () => DB.profiles.find(p => p.id === DB.cur);

/* ---------- словарь: общий + слова уроков + свои ---------- */
const TOPICS = {phrases:'Фразы',pronouns:'Местоимения',function:'Служебные слова',questions:'Вопросы и коррелятивы',numbers:'Числа',time:'Время',
  verbs:'Глаголы',adjectives:'Прилагательные',adverbs:'Наречия',people:'Люди',family:'Семья',body:'Тело',health:'Здоровье',home:'Дом',food:'Еда',
  clothes:'Одежда',colors:'Цвета',emotions:'Чувства',character:'Характер',city:'Город',transport:'Транспорт',travel:'Путешествия',nature:'Природа',
  animals:'Животные',weather:'Погода',work:'Работа',school:'Учёба',shop:'Магазин',money:'Деньги',hobby:'Хобби',sport:'Спорт',tech:'Техника',
  society:'Общество',abstract:'Абстрактное',lesson:'Из уроков',custom:'Мои слова'};
const LVL = ['', 'A1', 'A2', 'B1', 'B2'];
let VOC = [], VMAP = new Map(), LESSONS = [];
const key = eo => normEo(eo);
function buildVocab() {
  VOC = []; VMAP = new Map();
  const add = (w, src) => { const k = key(w.eo); if (!k || VMAP.has(k)) return; const e = {eo: w.eo, ru: w.ru, r: w.r || '', l: w.l || 1, t: w.t || 'lesson', ex: w.ex || '', src}; VOC.push(e); VMAP.set(k, e); };
  [window.VOCAB_1, window.VOCAB_2, window.VOCAB_3, window.VOCAB_4, window.VOCAB_5].forEach(v => (v || []).forEach(w => add(w, 'base')));
  LESSONS = [1, 2, 3, 4, 5, 6].flatMap(i => window['LESSONS_' + i] || []);
  LESSONS.forEach(L => (L.words || []).forEach(([eo, ru]) => add({eo, ru, l: lessonLevel(L), t: 'lesson'}, 'lesson')));
}
const lessonLevel = L => L.id.startsWith('a1') ? 1 : L.id.startsWith('a2') ? 2 : 3;
const LEVEL_NAME = {1: 'A1 — начальный', 2: 'A2 — базовый', 3: 'B1 — средний'};
/* поиск слова в тексте по любой грамматической форме: hundojn → hundo, legis → legi, leganta → legi */
function lookup(tok, gloss) {
  const t = normEo(tok).replace(/\s/g, ''); if (!t) return null;
  const tries = [t], b = t.replace(/j?n$|j$/, ''); tries.push(b);
  let m = b.match(/^(.*?)(as|is|os|us|u)$/); if (m) tries.push(m[1] + 'i');
  m = b.match(/^(.*?)(ant|int|ont|at|it|ot)(a|o|e)$/); if (m) tries.push(m[1] + 'i');
  m = b.match(/^(.*?)(ante|inte|onte)$/); if (m) tries.push(m[1] + 'i');
  m = b.match(/^(.*)[oaeiu]$/); if (m) ['o', 'a', 'i', 'e'].forEach(e => tries.push(m[1] + e));
  for (const x of tries) { const g = (gloss || []).find(([eo]) => normEo(eo) === x); if (g) return {eo: g[0], ru: g[1], k: key(g[0])}; const w = W(x); if (w) return {eo: w.eo, ru: w.ru, k: key(w.eo)}; }
  return null;
}
function addCustomToMap(p) { VOC = VOC.filter(w => w.src !== 'custom'); for (const [k, w] of [...VMAP]) if (w.src === 'custom') VMAP.delete(k);
  (p?.custom || []).forEach(w => { const k = key(w.eo); if (!VMAP.has(k)) { const e = {...w, l: w.l || 1, t: 'custom', src: 'custom'}; VOC.push(e); VMAP.set(k, e); } }); }
const W = k => VMAP.get(k);
const rootOf = w => (w.r || w.eo.toLowerCase().replace(/(oj?n?|aj?n?|i|e|as|is|os|us|u)$/, '')).toLowerCase();
const family = w => { const r = rootOf(w); if (r.length < 3) return []; return VOC.filter(x => x !== w && (rootOf(x) === r || (x.eo.toLowerCase().includes(r) && r.length >= 4))).slice(0, 12); };

/* ---------- интервальное повторение (SM-2 с шагами обучения, как в Anki) ----------
   статус: 'l' — учу (в тренажёре), 'k' — выучено (повтор выученного, длинные интервалы)
   ivl = 0 — слово на шагах обучения (повтор через минуты внутри сессии) */
const card = k => P().cards[k];
function addCard(k, status = 'l') {
  const p = P(); if (p.cards[k]) { if (status === 'k') markKnown(k); return; }
  p.cards[k] = {s: status, due: status === 'k' ? Date.now() + 14 * DAY : 0, ivl: status === 'k' ? 14 : 0, ease: 2.5, reps: 0, lapses: 0, ok: 0, bad: 0, added: Date.now(), last: 0, seen: status === 'k'};
}
function markKnown(k) { const c = card(k); if (!c) return addCard(k, 'k'); c.s = 'k'; c.seen = true; c.ivl = Math.max(c.ivl, 14); c.due = Date.now() + c.ivl * DAY; }
function markLearning(k) { const c = card(k); if (!c) return addCard(k); c.s = 'l'; c.ivl = Math.min(c.ivl, 3); c.due = Date.now(); }
function removeCard(k) { delete P().cards[k]; }
function grade(k, q) { /* q: 0 снова, 1 трудно, 2 хорошо, 3 легко */
  const c = card(k); if (!c) return; const now = Date.now(); c.last = now; c.seen = true;
  if (q === 0) { c.bad++; if (c.ivl >= 1) c.lapses++; c.ease = Math.max(1.3, c.ease - .2); c.ivl = 0; c.due = now + MIN; if (c.s === 'k') c.s = 'l'; addXP(1); return 'again'; }
  c.ok++; c.reps++;
  if (c.ivl < 1) c.ivl = q === 1 ? (c.step ? 1 : 0) : q === 2 ? 1 : 4;
  else c.ivl = Math.round(c.ivl * [0, 1.2, c.ease, c.ease * 1.3][q] * 10) / 10;
  if (q === 1) c.ease = Math.max(1.3, c.ease - .15); if (q === 3) c.ease += .15;
  c.step = c.ivl < 1 ? 1 : 0;
  c.due = c.ivl < 1 ? now + 10 * MIN : now + c.ivl * DAY;
  addXP(q === 1 ? 1 : 2);
  if (c.s === 'l' && c.ivl >= 21) { c.s = 'k'; return 'graduated'; }
  return c.ivl < 1 ? 'again' : 'ok';
}
const ivlTxt = d => d < 1 ? 'сегодня' : d < 1.5 ? '1 день' : d < 30 ? Math.round(d) + ' дн.' : d < 365 ? Math.round(d / 30) + ' мес.' : Math.round(d / 365) + ' г.';
const strength = c => !c || !c.seen ? 0 : c.s === 'k' ? Math.max(70, Math.min(100, Math.round(c.ivl / 60 * 100))) : Math.min(95, Math.round(c.ivl / 21 * 100));
function queues() {
  const p = P(), now = Date.now(), ent = Object.entries(p.cards);
  const learnDue = ent.filter(([k, c]) => c.s === 'l' && c.seen && c.due <= now).sort((a, b) => a[1].due - b[1].due);
  const fresh = ent.filter(([k, c]) => c.s === 'l' && !c.seen).sort((a, b) => a[1].added - b[1].added);
  const knownDue = ent.filter(([k, c]) => c.s === 'k' && c.due <= now).sort((a, b) => a[1].due - b[1].due);
  const newToday = Object.values(p.cards).filter(c => c.seen && c.first && today(new Date(c.first)) === today()).length;
  return {learnDue, fresh, knownDue, newLeft: Math.max(0, p.set.newPer - newToday)};
}

/* ---------- XP, серии, дни ---------- */
function addXP(n) { const p = P(); if (!p) return; p.xp += n; const d = today(); p.days[d] = (p.days[d] || 0) + n; }
function streak(p = P()) { let s = 0; const d = new Date(); if (!p.days[today(d)]) d.setDate(d.getDate() - 1); while (p.days[today(d)]) { s++; d.setDate(d.getDate() - 1); } return s; }

/* ---------- озвучка: голос эсперанто, иначе польский (то же ударение, почти те же звуки) ---------- */
let voice = null, voiceKind = '';
function pickVoice() { if (!('speechSynthesis' in window)) return; const vs = speechSynthesis.getVoices();
  voice = vs.find(v => /^eo/i.test(v.lang)); voiceKind = voice ? 'eo' : '';
  if (!voice) { voice = vs.find(v => /^pl/i.test(v.lang)); if (voice) voiceKind = 'pl'; } }
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
const toPl = s => s.toLowerCase().replace(/ĉ/g, 'cz').replace(/ĝ/g, 'dż').replace(/ĥ/g, 'ch').replace(/ĵ/g, 'ż').replace(/ŝ/g, 'sz').replace(/ŭ/g, 'ł');
function say(t, quiet) { try { if (!voice) pickVoice(); if (!voice) { if (!quiet) toast('На этом устройстве нет голоса для озвучки'); return false; }
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(voiceKind === 'pl' ? toPl(t) : t); u.voice = voice; u.lang = voice.lang; u.rate = .85; speechSynthesis.speak(u); return true; } catch (e) { return false; } }
const canSpeak = () => { if (!voice) pickVoice(); return !!voice; };

/* ---------- тост ---------- */
let tT, tU;
function toast(msg, undo) { const t = $('#toast'); $('#tmsg').textContent = msg; $('#tbtn').style.display = undo ? '' : 'none'; tU = undo; t.style.display = 'flex'; clearTimeout(tT); tT = setTimeout(() => t.style.display = 'none', undo ? 6000 : 2600); }

/* ---------- таблица коррелятивов ---------- */
const COR_ROWS = [['ki','вопрос / относительное'],['ti','указание'],['i','неопределённость'],['ĉi','всеобщность'],['neni','отрицание']];
const COR_COLS = [['u','лицо, выбор'],['o','вещь'],['a','качество'],['es','принадлежность'],['e','место'],['am','время'],['el','способ'],['al','причина'],['om','количество']];
const COR_RU = {
  kiu:'кто, который',tiu:'тот, этот',iu:'кто-то, некто',ĉiu:'каждый, все',neniu:'никто, ни один',
  kio:'что',tio:'то, это',io:'что-то, нечто',ĉio:'всё',nenio:'ничто, ничего',
  kia:'какой',tia:'такой',ia:'какой-то, какой-нибудь',ĉia:'всякий, любой',nenia:'никакой',
  kies:'чей',ties:'того, чей (указ.)',ies:'чей-то',ĉies:'всех, каждого',nenies:'ничей',
  kie:'где',tie:'там',ie:'где-то',ĉie:'везде',nenie:'нигде',
  kiam:'когда',tiam:'тогда',iam:'когда-то, когда-нибудь',ĉiam:'всегда',neniam:'никогда',
  kiel:'как',tiel:'так',iel:'как-то, как-нибудь',ĉiel:'всячески, всеми способами',neniel:'никак',
  kial:'почему',tial:'поэтому',ial:'почему-то',ĉial:'по всем причинам',nenial:'ни по какой причине',
  kiom:'сколько',tiom:'столько',iom:'сколько-то, немного',ĉiom:'всё количество, всё',neniom:'нисколько'};

/* ---------- числа ---------- */
const NUM = ['nul','unu','du','tri','kvar','kvin','ses','sep','ok','naŭ'];
function numEo(n) {
  if (n === 0) return 'nul'; const parts = [];
  const grp = (x) => { const r = []; const h = Math.floor(x / 100), t = Math.floor(x % 100 / 10), u = x % 10;
    if (h) r.push(h > 1 ? NUM[h] + 'cent' : 'cent'); if (t) r.push(t > 1 ? NUM[t] + 'dek' : 'dek'); if (u) r.push(NUM[u]); return r; };
  if (n >= 1000000) { const m = Math.floor(n / 1e6); parts.push(...(m > 1 ? [...grp(m), 'milionoj'] : ['unu', 'miliono'])); n %= 1e6; }
  if (n >= 1000) { const t = Math.floor(n / 1000); parts.push(...(t > 1 ? [...grp(t), 'mil'] : ['mil'])); n %= 1000; }
  if (n) parts.push(...grp(n));
  return parts.join(' ');
}

/* ---------- иконки ---------- */
const ICON = {
  home:'<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  course:'<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 8h8M8 12h6"/>',
  grammar:'<path d="M4 20l5-16h2l5 16M6.5 14h7"/><path d="M17 8h4M19 6v4"/>',
  build:'<rect x="3" y="9" width="7" height="7" rx="1.5"/><rect x="14" y="9" width="7" height="7" rx="1.5"/><path d="M10 12.5h4"/>',
  dict:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  train:'<path d="M4 7h11l-3-3M20 17H9l3 3"/>',
  review:'<path d="M20 12a8 8 0 1 1-2.3-5.6L20 9"/><path d="M20 4v5h-5"/><path d="M9 12l2 2 4-4"/>',
  ex:'<path d="M9 11l3 3 8-8"/><path d="M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h11"/>',
  talk:'<path d="M4 5h11v8H8l-4 3z"/><path d="M15 9h5v8l-3-2h-6v-2"/>',
  read:'<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path d="M12 6v14"/>',
  pron:'<path d="M5 10v4h3l5 4V6L8 10z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  progress:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  set:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  sound:'<path d="M5 10v4h3l5 4V6L8 10z"/><path d="M16 9a4 4 0 0 1 0 6"/>',
  star:'<polygon points="12,2 14.6,9.2 22,9.2 16,13.8 18.3,21 12,16.6 5.7,21 8,13.8 2,9.2 9.4,9.2" fill="currentColor" stroke="none"/>'
};
const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
const sayBtn = (t, label = '') => `<button class="say" data-say="${esc(t)}" aria-label="Послушать">${ic('sound')}${label}</button>`;
