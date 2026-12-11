/* Движок упражнений: choice, fill, order, translate, match, listen, card (самооценка) */
'use strict';
const KIND = {choice:'Выберите ответ', fill:'Вставьте пропущенное', order:'Соберите предложение', translate:'Переведите', match:'Найдите пары', listen:'Послушайте и напишите', card:'Вспомните перевод'};
let EX = null;

/* list: массив упражнений; opt: {title, onAnswer(ex, q) -> optional, onDone(res), retry:true} */
function runEx(list, opt = {}) {
  list = list.filter(Boolean).map(e => ({...e}));
  if (!list.length) { opt.onDone && opt.onDone({total: 0, right: 0}); return; }
  EX = {list, i: 0, right: 0, first: list.length, done: false, opt, retried: new Set()};
  exRender();
}
function exCur() { return EX && EX.list[EX.i]; }

function exRender() {
  const m = $('#main'), e = exCur();
  if (!e) return exFinish();
  if (e.type === 'listen' && !canSpeak()) { e.type = 'translate'; e.from = 'eo'; e.q = e.eo; e.a = [e.ru]; }
  e.state = {answered: false};
  const pct = Math.round(EX.i / EX.list.length * 100);
  let body = '';
  const qa = s => `<div class="q${String(s).length > 28 ? ' s' : ''}">${esc(s)}</div>`;
  switch (e.type) {
    case 'choice': {
      e._opts = e._opts || e.opts.map((t, i) => ({t, ok: i === e.a}));
      if (!e.keep) e._opts = e._sh || (e._sh = shuffle(e._opts));
      body = `${qa(e.q)}${e.speak ? `<div class="hint">${sayBtn(e.speak, ' Послушать')}</div>` : ''}
        <div class="opts">${e._opts.map((o, i) => `<button data-opt="${i}">${esc(o.t)}</button>`).join('')}</div>`; break; }
    case 'fill': {
      let n = 0; const html = esc(e.q).replace(/__/g, () => `<input data-blank="${n++}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Пропуск ${n}">`);
      body = `<div class="fillq">${html}</div>${e.ru ? `<div class="hint">${esc(e.ru)}</div>` : ''}${xkeys()}
        <button class="pri" data-check style="margin-top:auto">Проверить</button>`; break; }
    case 'order': {
      e.words = e.words || shuffle(e.eo.replace(/([.,!?])/g, ' $1').split(/\s+/).filter(w => w && !/^[.,!?]$/.test(w)));
      e.built = [];
      body = `${qa(e.ru)}<div class="built" id="built"></div><div class="pool" id="pool">${e.words.map((w, i) => `<button data-w="${i}">${esc(w)}</button>`).join('')}</div>
        <button class="pri" data-check style="margin-top:auto">Проверить</button>`; break; }
    case 'translate': {
      const toEo = e.from === 'ru';
      body = `${qa(e.q)}${!toEo ? `<div class="hint">${sayBtn(e.q, ' Послушать')}</div>` : ''}
        <div class="hint">${toEo ? 'Напишите на эсперанто · cx → ĉ, sx → ŝ, ux → ŭ' : 'Напишите по-русски'}</div>
        <input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Ваш ответ" style="margin-top:auto">${toEo ? xkeys() : ''}
        <button class="pri" data-check>Проверить</button>`; break; }
    case 'listen':
      body = `<div class="q"><button class="pri" data-say="${esc(e.eo)}" style="min-height:64px;padding:0 26px">${ic('sound')} Слушать</button></div>
        <div class="row" style="justify-content:center"><button class="ghost sm" data-say-slow="${esc(e.eo)}">Медленнее</button></div>
        <input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Что вы услышали? (на эсперанто)" style="margin-top:auto">${xkeys()}
        <button class="pri" data-check>Проверить</button>`;
      setTimeout(() => say(e.eo, true), 250); break;
    case 'match': {
      e.left = e.left || shuffle(e.pairs.map((p, i) => ({t: p[0], i}))); e.right = e.right || shuffle(e.pairs.map((p, i) => ({t: p[1], i})));
      e.sel = null; e.gone = new Set(); e.miss = 0;
      body = `<div class="hint">Нажмите слово слева, затем его перевод справа</div><div class="mt"><div>${e.left.map(o => `<button data-l="${o.i}">${esc(o.t)}</button>`).join('')}</div>
        <div>${e.right.map(o => `<button data-r="${o.i}">${esc(o.t)}</button>`).join('')}</div></div>`; break; }
    case 'card':
      body = `${qa(e.q)}<div class="hint">${e.speak ? sayBtn(e.speak, ' Послушать') : ''}</div>
        <div id="cardans" class="hint" style="font-size:22px;color:var(--g);font-weight:500;min-height:34px"></div>
        <button class="pri" data-reveal style="margin-top:auto">Показать ответ</button>`; break;
  }
  m.innerHTML = `<div class="ex"><div class="exhead"><button class="ghost sm" data-exit aria-label="Выйти">✕</button><div class="bar"><i style="width:${pct}%"></i></div><span class="kind">${EX.i + 1}/${EX.list.length}</span></div>
    <div class="kind">${esc(e.label || KIND[e.type])}${e.retry ? ' · работа над ошибками' : ''}</div>${body}<div id="fb"></div></div>`;
  const f = m.querySelector('input'); if (f && matchMedia('(hover:hover)').matches) f.focus();
}
const xkeys = () => `<div class="keys">${'ĉĝĥĵŝŭ'.split('').map(c => `<button type="button" data-key="${c}">${c}</button>`).join('')}</div>`;

/* q: 2 верно, 1 почти, 0 неверно */
function exAnswer(q, correctText, why) {
  const e = exCur(); if (e.state.answered) return; e.state.answered = true;
  if (q > 0 && !e.retry) EX.right++;
  if (q === 0 && EX.opt.retry !== false && !EX.retried.has(EX.i)) { EX.retried.add(EX.i); const c = {...e, retry: true}; delete c._sh; delete c.words; delete c.left; delete c.right; EX.list.push(c); }
  const r = EX.opt.onAnswer ? EX.opt.onAnswer(e, q) : null;
  $$('#main [data-check], #main .keys').forEach(x => x.remove());
  $$('#main input').forEach(x => x.disabled = true);
  const msg = q === 2 ? ['ok', pick(['Верно!', 'Bone!', 'Bonege!', 'Ĝuste!'], 1)[0]] : q === 1 ? ['ok', 'Почти верно — проверьте написание'] : ['bad', 'Неверно'];
  $('#fb').outerHTML = `<div class="fb ${msg[0]}" id="fb"><b>${msg[1]}</b>${q < 2 && correctText ? `<div class="ans">${esc(correctText)}</div>` : ''}${why ? `<p>${esc(why)}</p>` : ''}${r === 'graduated' ? '<p>Слово выучено и перешло в «Повторить выученное».</p>' : ''}
    <div class="row" style="margin-top:10px">${q === 0 && ['translate', 'listen', 'fill', 'order'].includes(e.type) ? '<button class="ghost sm" data-mine>Я ответил верно</button>' : ''}<span class="sp"></span><button class="pri" data-next>Дальше</button></div></div>`;
  $('[data-next]').focus();
  if (e.speakAfter !== false) { const t = e.type === 'translate' && e.from === 'ru' ? (e.a || [])[0] : e.type === 'order' ? e.eo : e.type === 'choice' && e.sayAns ? e.sayAns : null; if (t) say(t, true); }
}
function exNext() { EX.i++; exRender(); }
function exFinish() {
  const res = {total: EX.first, right: EX.right}; const done = EX.opt.onDone; EX = null; done && done(res);
}
function exCheck() {
  const e = exCur();
  if (e.type === 'fill') {
    const ins = $$('#main [data-blank]'); let all = 2;
    ins.forEach((inp, i) => { const ok = judge(inp.value, [e.a[i]], 'eo'); inp.style.borderColor = ok ? 'var(--ok)' : 'var(--bad)'; all = Math.min(all, ok); });
    let k = 0; return exAnswer(all, e.q.replace(/__/g, () => e.a[k++]), e.why);
  }
  if (e.type === 'order') { const s = e.built.map(i => e.words[i]).join(' '); if (!s) return; return exAnswer(normEo(s) === normEo(e.eo) ? 2 : 0, e.eo, e.why); }
  if (e.type === 'translate') { const v = $('#ans').value; if (!v.trim()) return; const lang = e.from === 'ru' ? 'eo' : 'ru'; return exAnswer(judge(v, e.a, lang), e.a[0], e.why); }
  if (e.type === 'listen') { const v = $('#ans').value; if (!v.trim()) return; return exAnswer(judge(v, [e.eo], 'eo'), `${e.eo} — ${e.ru}`); }
}

function exClick(b) {
  const e = exCur(), d = b.dataset; if (!e) return false;
  if (d.exit !== undefined) { EX = null; (exitTo || (() => go('home')))(); return true; }
  if (d.next !== undefined) { exNext(); return true; }
  if (d.mine !== undefined) { if (!e.retry) EX.right++; EX.list = EX.list.filter((x, i) => i <= EX.i || !(x.retry && x.q === e.q && x.type === e.type)); EX.opt.onAnswer && EX.opt.onAnswer(e, 2, true); exNext(); return true; }
  if (d.check !== undefined) { exCheck(); return true; }
  if (d.key) { const inp = document.activeElement?.tagName === 'INPUT' ? document.activeElement : (lastInput || $('#main input:not([disabled])')); if (inp) { inp.value += d.key; inp.focus(); } return true; }
  if (d.saySlow !== undefined) { const u = d.saySlow; try { say(u, false); speechSynthesis.cancel(); const t = new SpeechSynthesisUtterance(voiceKind === 'pl' ? toPl(u) : u); t.voice = voice; t.lang = voice.lang; t.rate = .55; speechSynthesis.speak(t); } catch (x) {} return true; }
  if (e.state.answered) return false;
  if (d.opt !== undefined) { const o = e._opts[+d.opt]; $$('#main [data-opt]').forEach((x, i) => { x.disabled = true; if (e._opts[i].ok) x.classList.add('right'); }); if (!o.ok) b.classList.add('wrong');
    return exAnswer(o.ok ? 2 : 0, e._opts.find(x => x.ok).t, e.why), true; }
  if (d.w !== undefined) { const i = +d.w; if (b.closest('#pool')) { e.built.push(i); b.remove(); $('#built').insertAdjacentHTML('beforeend', `<button data-w="${i}">${esc(e.words[i])}</button>`); }
    else { e.built = e.built.filter(x => x !== i); b.remove(); $('#pool').insertAdjacentHTML('beforeend', `<button data-w="${i}">${esc(e.words[i])}</button>`); } return true; }
  if (d.l !== undefined || d.r !== undefined) {
    const side = d.l !== undefined ? 'l' : 'r', idx = +(d.l ?? d.r);
    if (!e.sel || e.sel.side === side) { $$('#main .mt button').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); e.sel = {side, idx, b}; return true; }
    if (e.sel.idx === idx) { e.gone.add(idx); [e.sel.b, b].forEach(x => { x.classList.remove('sel'); x.classList.add('right'); setTimeout(() => x.classList.add('gone'), 250); });
      if (side === 'r') say(e.pairs[idx][0], true); else say(e.pairs[idx][0], true);
      e.sel = null; if (e.gone.size === e.pairs.length) setTimeout(() => exAnswer(e.miss ? (e.miss > 2 ? 0 : 1) : 2, e.miss > 2 ? 'Повторите эти пары ещё раз' : ''), 350); }
    else { e.miss++; b.classList.add('wrong'); const s = e.sel.b; setTimeout(() => { b.classList.remove('wrong'); s.classList.remove('sel'); }, 400); e.sel = null; }
    return true; }
  if (d.reveal !== undefined) { $('#cardans').innerHTML = esc(e.ans) + (e.note ? `<div style="font-size:15px;color:var(--mute);font-weight:400">${esc(e.note)}</div>` : '');
    if (e.speakAns) say(e.speakAns, true);
    b.outerHTML = `<div class="grades">${['Не помню', 'Трудно', 'Хорошо', 'Легко'].map((t, i) => `<button class="g${i}" data-grade="${i}">${t}<small>${e.preview ? e.preview(i) : ''}</small></button>`).join('')}</div>`; return true; }
  if (d.grade !== undefined) { const q = +d.grade; e.state.answered = true; if (q > 0) EX.right++; const r = EX.opt.onAnswer ? EX.opt.onAnswer(e, q) : null;
    if (q === 0 && !EX.retried.has(EX.i)) { EX.retried.add(EX.i); EX.list.splice(Math.min(EX.list.length, EX.i + 4), 0, {...e, retry: true}); }
    if (r === 'graduated') toast('Слово выучено!'); exNext(); return true; }
  return false;
}
let lastInput = null, exitTo = null;
document.addEventListener('focusin', ev => { if (ev.target.tagName === 'INPUT') lastInput = ev.target; });
document.addEventListener('keydown', ev => {
  if (!EX) return; const e = exCur(); if (!e) return;
  if (ev.key === 'Enter') { const nx = $('[data-next]'); if (nx) { ev.preventDefault(); if (document.activeElement !== nx) nx.click(); return; }
    if (!e.state.answered && ['fill', 'translate', 'listen', 'order'].includes(e.type)) { ev.preventDefault(); exCheck(); } }
  if (e.type === 'card' && ev.target.tagName !== 'INPUT') { if (ev.key === ' ' && $('[data-reveal]')) { ev.preventDefault(); $('[data-reveal]').click(); } else if ('1234'.includes(ev.key) && $('[data-grade]')) $(`[data-grade="${+ev.key - 1}"]`).click(); }
  if (e.type === 'choice' && !e.state.answered && '1234'.includes(ev.key) && ev.target.tagName !== 'INPUT') { const b = $(`[data-opt="${+ev.key - 1}"]`); b && b.click(); }
});
document.addEventListener('input', ev => { const t = ev.target; if (t.tagName !== 'INPUT' && t.tagName !== 'TEXTAREA') return; if (t.dataset.ru !== undefined) return;
  const p = t.selectionStart, v = t.value, n = xsys(v); if (n !== v) { t.value = n; try { t.setSelectionRange(p - (v.length - n.length), p - (v.length - n.length)); } catch (x) {} } });

/* ---------- генераторы упражнений из словаря ---------- */
function wordEx(w, mode, pool) {
  const others = pick((pool || VOC).filter(x => x !== w && x.ru !== w.ru && x.eo !== w.eo), 3);
  const base = {k: key(w.eo), word: w};
  if (mode === 'choice-eo') return {...base, type: 'choice', label: 'Что значит это слово?', q: w.eo, speak: w.eo, opts: [w.ru, ...others.map(o => o.ru)], a: 0};
  if (mode === 'choice-ru') return {...base, type: 'choice', label: 'Как это на эсперанто?', q: w.ru, opts: [w.eo, ...others.map(o => o.eo)], a: 0, sayAns: w.eo};
  if (mode === 'type-ru') return {...base, type: 'translate', from: 'ru', label: 'Напишите на эсперанто', q: w.ru, a: [w.eo]};
  if (mode === 'type-eo') return {...base, type: 'translate', from: 'eo', label: 'Напишите перевод', q: w.eo, a: [w.ru]};
  if (mode === 'listen') return {...base, type: 'listen', eo: w.eo, ru: w.ru};
  if (mode === 'card-eo') return {...base, type: 'card', q: w.eo, speak: w.eo, ans: w.ru, note: w.ex ? w.ex.replace('|', ' — ') : ''};
  return {...base, type: 'card', q: w.ru, ans: w.eo, speakAns: w.eo, note: w.ex ? w.ex.replace('|', ' — ') : ''};
}
/* авто-режим: от узнавания к воспроизведению (лучшая практика активного припоминания) */
function autoMode(c) { const r = c ? c.reps : 0; if (r === 0) return 'choice-eo'; if (r === 1) return 'choice-ru'; if (r === 2) return Math.random() < .5 ? 'type-eo' : 'listen'; return 'type-ru'; }
