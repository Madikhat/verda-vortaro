/* Маршрутизация и обработчики событий */
'use strict';
function go(r) { if (location.hash === '#' + r) render(); else location.hash = r; }
const TABS = [['home', 'home', 'Главная'], ['course', 'course', 'Курс'], ['dict', 'dict', 'Словарь'], ['learn', 'train', 'Учить'], ['progress', 'progress', 'Прогресс']];
function render() {
  closeModal(); EX = null; exitTo = null;
  const [r, arg] = (location.hash.slice(1) || 'home').split('/');
  if (!P()) { $('#main').innerHTML = V.welcome(); $('#who').style.display = 'none'; tabbar(''); return; }
  $('#who').style.display = ''; $('#who').textContent = P().name;
  const view = V[r] || V.home;
  if (r !== 'lesson' && LS.id) LS = {step: 0};
  $('#main').innerHTML = view(arg);
  $('#back').style.display = r === 'home' || !V[r] ? 'none' : '';
  tabbar(r);
  if (r === 'dict') dictList(); if (r === 'build') buildOut();
  window.scrollTo(0, 0);
}
function tabbar(r) { $('#tabbar').innerHTML = TABS.map(([h, i, t]) => `<a href="#${h}" class="${r === h || (h === 'course' && r === 'lesson') ? 'on' : ''}">${ic(i)}${t}</a>`).join(''); }
window.addEventListener('hashchange', render);

document.addEventListener('click', ev => {
  const b = ev.target.closest('button,[data-say],[data-word],[data-cor],[data-ln],[data-tw],a[data-locked]'); if (!b) { if (ev.target.id === 'modal') closeModal(); return; }
  const d = b.dataset;
  const rs = ev.target.closest('[data-remindset]'); if (rs && P()) { if (!P().set.remind) { P().set.remind = $('#s-remind')?.value || '19:00'; saveDB(); } return; }
  if (d.gotoremind !== undefined) { ev.preventDefault(); go('settings'); setTimeout(() => $('#remind')?.scrollIntoView({behavior: 'smooth'}), 60); return; }
  if (d.hideremindhint !== undefined) { P().set.noRemindHint = true; saveDB(); render(); return; }
  if (d.say !== undefined) { ev.preventDefault(); ev.stopPropagation(); say(d.say); return; }
  if (EX && exClick(b)) return;
  if (d.locked !== undefined) { ev.preventDefault(); toast('Сначала пройдите предыдущий урок (или откройте все уроки в настройках)'); return; }
  if (d.cor) { ev.preventDefault(); say(d.cor); toast(`${d.cor} — ${COR_RU[d.cor]}`); return; }
  if (d.word) { wordModal(d.word); return; }
  if (d.ln !== undefined && b.classList.contains('hid')) { b.classList.remove('hid'); return; }
  if (d.close !== undefined) return closeModal();
  if (b.id === 'back') { history.length > 1 ? history.back() : go('home'); return; }
  if (b.id === 'who') return go('settings');
  if (d.prof) { DB.cur = d.prof; saveDB(); addCustomToMap(P()); go('home'); render(); return; }
  if (d.newprof !== undefined) { DB.cur = null; saveDB(); render(); return; }
  if (d.delprof) { const x = DB.profiles.find(p => p.id === d.delprof);
    modal(`<h1>Удалить профиль «${esc(x.name)}»?</h1><p class="sub">Весь прогресс и словарь этого участника будут удалены с устройства. Это нельзя отменить — сначала можно скачать резервную копию.</p><div class="row"><button class="pri" style="background:var(--bad)" data-delprof-ok="${x.id}">Удалить</button><button class="ghost" data-close>Отмена</button></div>`); return; }
  if (d.delprofOk) { DB.profiles = DB.profiles.filter(p => p.id !== d.delprofOk); if (DB.cur === d.delprofOk) DB.cur = DB.profiles[0]?.id || null; saveDB(); addCustomToMap(P()); render(); toast('Профиль удалён'); return; }
  /* урок */
  if (d.lstep !== undefined) { LS.step = +d.lstep; LS.role = ''; render(); return; }
  if (d.lessonRun) return lessonRun(d.lessonRun);
  if (d.lessonAddwords) { const L = LESSONS.find(x => x.id === d.lessonAddwords); L.words.forEach(([eo]) => addCard(key(eo))); saveDB(); toast(`Слова урока добавлены в тренажёр (${L.words.length})`); return; }
  if (d.role !== undefined) { if (location.hash.startsWith('#talk')) TK.role = d.role; else LS.role = d.role; render(); if (LS.id && !location.hash.startsWith('#talk')) { LS.step = 3; render(); } return; }
  if (d.playall !== undefined) return speakSeq($$('.ln .eo').map(x => x.textContent));
  if (d.scrollto) { document.getElementById(d.scrollto)?.scrollIntoView({behavior: 'smooth'}); return; }
  /* чтение */
  if (d.tw) { $$('.tw.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); twPopup(d.tw); return; }
  if (d.twclose !== undefined) { $('#twpop').innerHTML = ''; $$('.tw.on').forEach(x => x.classList.remove('on')); return; }
  if (d.readaloud !== undefined) return speakSeq($$('.reading p').map(x => x.textContent));
  if (d.showgloss !== undefined) { const g = $('#gloss'); g.style.display = g.style.display === 'none' ? '' : 'none'; return; }
  if (d.glossadd) { const r = READING.find(x => x.id === d.glossadd); let n = 0; r.gloss.forEach(([eo, ru]) => { const k = key(eo); if (!card(k)) { if (W(k)) addCard(k); else addCustom(eo, ru); n++; } }); saveDB(); toast(`Добавлено в тренажёр: ${n}`); return; }
  if (d.readquiz) { const r = READING.find(x => x.id === d.readquiz); exitTo = () => go('read/' + r.id);
    runEx(r.q, {onAnswer: (e, q) => addXP(q ? 1 : 0), onDone: res => { const pct = res.total ? Math.round(res.right / res.total * 100) : 0, p = P(); p.reading = p.reading || {}; const s = p.reading[r.id] || {};
      if (!s.done) addXP(5); p.reading[r.id] = {done: true, best: Math.max(s.best || 0, pct)}; saveDB(); exitTo = null;
      $('#main').innerHTML = `<div class="ex" style="text-align:center;justify-content:center"><div class="big">${pct}%</div><h1>${pct >= 70 ? 'Bonege!' : 'Перечитайте текст'}</h1><p class="sub">Правильно ${res.right} из ${res.total}.</p><div class="row" style="justify-content:center"><a href="#read/${r.id}"><button class="ghost">К тексту</button></a><a href="#read"><button class="pri">Все тексты</button></a></div></div>`; }}); return; }
  if (d.phrases) { const S = DIALOGS.find(x => x.id === d.phrases); let n = 0; S.phrases.forEach(([eo, ru]) => { const r = addCustom(eo.replace(/…/g, '').trim(), ru); if (r === 'ok' || r === 'exists') n++; }); saveDB(); toast(`Фраз в тренажёре: ${n}`); return; }
  /* грамматика */
  if (d.gquiz) { const g = GRAMMAR.find(x => x.id === d.gquiz); exitTo = () => go('grammar/' + g.id);
    runEx(g.quiz, {onAnswer: (e, q) => addXP(q ? 1 : 0), onDone: res => { const pct = res.total ? Math.round(res.right / res.total * 100) : 0; const p = P(); p.grammar[g.id] = Math.max(p.grammar[g.id] || 0, pct); if (pct >= 70) addXP(5); saveDB(); exitTo = null;
      $('#main').innerHTML = `<div class="ex" style="text-align:center;justify-content:center"><div class="big">${pct}%</div><h1>${pct >= 70 ? 'Bone!' : 'Перечитайте тему'}</h1><p class="sub">Правильно ${res.right} из ${res.total}.</p><div class="row" style="justify-content:center"><a href="#grammar/${g.id}"><button class="ghost">К теме</button></a><a href="#grammar"><button class="pri">Все темы</button></a></div></div>`; }}); return; }
  /* словарь */
  if (d.dtab) { DF.tab = d.dtab; DF.n = 120; render(); return; }
  if (d.more !== undefined) { DF.n += 200; dictList(); return; }
  if (d.learn) { addCard(d.learn); saveDB(); toast(`«${W(d.learn).eo}» — в тренажёре`, () => { removeCard(d.learn); saveDB(); refresh(); }); refresh(d.learn); return; }
  if (d.know) { const had = card(d.learn || d.know) ? {...card(d.know)} : null; markKnown(d.know); saveDB(); toast(`«${W(d.know).eo}» — выучено`, () => { if (had) P().cards[d.know] = had; else removeCard(d.know); saveDB(); refresh(); }); refresh(d.know); return; }
  if (d.relearn) { markLearning(d.relearn); saveDB(); toast('Слово вернулось в изучение'); refresh(d.relearn); return; }
  if (d.unlearn) { const had = {...card(d.unlearn)}; removeCard(d.unlearn); saveDB(); toast('Убрано из вашего словаря', () => { P().cards[d.unlearn] = had; saveDB(); refresh(); }); refresh(d.unlearn); return; }
  if (d.delcustom) { const p = P(); p.custom = p.custom.filter(w => key(w.eo) !== d.delcustom); removeCard(d.delcustom); addCustomToMap(p); saveDB(); closeModal(); refresh(); toast('Слово удалено'); return; }
  if (d.addall !== undefined) { const p = P(), q = normRu(DF.q), qe = strip(normEo(DF.q)); const ws = VOC.filter(w => (!DF.l || w.l == DF.l) && (!DF.t || w.t === DF.t) && (!q || normRu(w.ru).includes(q) || strip(normEo(w.eo)).includes(qe)) && !p.cards[key(w.eo)]);
    ws.forEach(w => addCard(key(w.eo))); saveDB(); toast(`Добавлено в тренажёр: ${ws.length}`, () => { ws.forEach(w => removeCard(key(w.eo))); saveDB(); dictList(); }); dictList(); return; }
  if (d.addword !== undefined) return addWordModal();
  if (d.bulkadd !== undefined) { let n = 0; $('#aw-bulk').value.split('\n').forEach(l => { const m = l.split(/\s+[-–—=]\s+|\t|\s*=\s*/); if (m.length >= 2 && addCustom(m[0], m.slice(1).join(', ')) === 'ok') n++; }); saveDB(); closeModal(); toast(`Добавлено слов: ${n}`); refresh(); return; }
  /* тренажёры */
  if (d.mode) { P().set.mode = d.mode; saveDB(); render(); return; }
  if (d.learnrun !== undefined) { const q = queues(); srsSession([...q.learnDue.slice(0, 60), ...q.fresh.slice(0, q.newLeft)]); return; }
  if (d.take10 !== undefined) { const p = P(); const ws = VOC.filter(w => w.src !== 'custom' && !p.cards[key(w.eo)]).sort((a, b) => a.l - b.l).slice(0, 10); ws.forEach(w => addCard(key(w.eo))); saveDB(); toast(`Добавлено 10 слов: ${ws.map(w => w.eo).join(', ')}`); render(); return; }
  if (d.practice !== undefined) { const p = P(); srsSession(Object.entries(p.cards).filter(([, c]) => c.s === 'l').sort((a, b) => strength(a[1]) - strength(b[1])).slice(0, 15), true); return; }
  if (d.reviewrun !== undefined) return reviewRun(false);
  if (d.reviewfree !== undefined) return reviewRun(true);
  /* настройки */
  if (d.export !== undefined) { const blob = new Blob([JSON.stringify({app: 'verda-vortaro', v: 2, at: Date.now(), profiles: DB.profiles}, null, 1)], {type: 'application/json'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `verda-vortaro-${today()}.json`; document.body.appendChild(a); a.click(); a.remove(); toast('Файл копии сохранён'); return; }
});
function speakSeq(lines) { if (!canSpeak()) return toast('На этом устройстве нет голоса для озвучки'); speechSynthesis.cancel(); let i = 0;
  const nextL = () => { if (i >= lines.length) return; const u = new SpeechSynthesisUtterance(voiceKind === 'pl' ? toPl(lines[i]) : lines[i]); u.voice = voice; u.lang = voice.lang; u.rate = .85; u.onend = () => { i++; setTimeout(nextL, 450); }; speechSynthesis.speak(u); }; nextL(); }
function refresh(k) { if (location.hash.startsWith('#dict')) dictList(); else if (!$('#modal')) render(); if ($('#modal') && k) wordModal(k); }

document.addEventListener('submit', ev => {
  ev.preventDefault();
  if (ev.target.id === 'newprof') { const name = $('#pname').value.trim(); if (!name) return; const p = newProfile(name); p.set.unlockAll = $('#plevel').value === '1'; DB.profiles.push(p); DB.cur = p.id; saveDB(); addCustomToMap(p); go('home'); render(); return; }
  if (ev.target.id === 'addw') { const r = addCustom($('#aw-eo').value, $('#aw-ru').value, $('#aw-ex').value); if (r === 'empty') { $('#aw-msg').textContent = 'Заполните оба поля'; return; } saveDB();
    toast(r === 'exists' ? 'Слово уже есть в общем словаре — добавлено в тренажёр' : 'Слово добавлено в тренажёр'); $('#aw-eo').value = ''; $('#aw-ru').value = ''; $('#aw-ex').value = ''; $('#aw-eo').focus(); if (location.hash.startsWith('#dict')) dictList(); }
});
document.addEventListener('input', ev => { const t = ev.target;
  if (t.id === 'dq') { DF.q = t.value; DF.n = 120; dictList(); }
  if (t.id === 'bRoot') buildOut();
  if (t.id === 's-name') { P().name = t.value.trim() || 'Без имени'; saveDB(); $('#who').textContent = P().name; } });
document.addEventListener('change', ev => { const t = ev.target, p = P();
  if (t.id === 'dl') { DF.l = t.value; DF.n = 120; dictList(); } if (t.id === 'dt') { DF.t = t.value; DF.n = 120; dictList(); } if (t.id === 'ds') { DF.st = t.value; dictList(); }
  if (['bPre', 'bSuf', 'bEnd'].includes(t.id)) buildOut();
  if (t.id === 's-new') { p.set.newPer = +t.value; saveDB(); } if (t.id === 's-goal') { p.set.goal = +t.value; saveDB(); } if (t.id === 's-unlock') { p.set.unlockAll = t.checked; saveDB(); }
  if (t.id === 's-remind') { p.set.remind = t.value; saveDB(); render(); $('#remind')?.scrollIntoView(); toast(`Время занятий: ${t.value}. Теперь добавьте напоминание в календарь.`); }
  if (t.id === 's-banner') { p.set.banner = t.checked; saveDB(); }
  if (t.id === 's-import' && t.files[0]) { const fr = new FileReader(); fr.onload = () => { try { const d = JSON.parse(fr.result); if (!Array.isArray(d.profiles)) throw 0;
      let n = 0; d.profiles.forEach(np => { const i = DB.profiles.findIndex(x => x.id === np.id); if (i >= 0) DB.profiles[i] = np; else DB.profiles.push(np); n++; });
      if (!P()) DB.cur = DB.profiles[0].id; saveDB(); addCustomToMap(P()); toast(`Восстановлено профилей: ${n}`); render(); } catch (x) { toast('Это не файл копии Verda Vortaro'); } }; fr.readAsText(t.files[0]); }
});
document.addEventListener('keydown', ev => { if (ev.key === 'Escape') closeModal(); });
$('#tbtn').onclick = () => { tU && tU(); $('#toast').style.display = 'none'; };

/* запуск */
loadDB(); buildVocab(); if (P()) addCustomToMap(P());
if (DB.cur && !P()) DB.cur = DB.profiles[0]?.id || null;
render();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
