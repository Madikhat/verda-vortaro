/* Экраны приложения */
'use strict';
const V = {};
const blocks = bs => (bs || []).map(b => b.h ? `<h3>${esc(b.h)}</h3>` : b.p ? `<p>${safeHtml(b.p)}</p>` : b.tip ? `<div class="tip">${safeHtml(b.tip)}</div>`
  : b.table ? `<div class="tw"><table>${b.table.map((r, i) => `<tr>${r.map(c => i ? `<td>${safeHtml(c)}</td>` : `<th>${safeHtml(c)}</th>`).join('')}</tr>`).join('')}</table></div>`
  : b.ex ? exPairs(b.ex) : '').join('');
/* разрешаем только <b> <i> <u> <br> из своего контента */
const safeHtml = s => esc(s).replace(/&lt;(\/?)(b|i|u|br)\s*\/?&gt;/g, '<$1$2>');
const exPairs = ps => `<div class="exs">${ps.map(([eo, ru]) => `<div><span class="eo">${esc(eo)}</span><span class="ru">${esc(ru)}</span>${sayBtn(eo)}</div>`).join('')}</div>`;
const head = (t, sub) => `<h1>${esc(t)}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}`;
const stBadge = c => !c ? '' : c.s === 'k' ? '<span class="st k">выучено</span>' : '<span class="st l">учу</span>';

/* ---------- приветствие ---------- */
V.welcome = () => `<div class="hero" style="grid-template-columns:1fr"><svg class="star" viewBox="0 0 24 24">${ICON.star}</svg>
  <div><h1>Bonvenon!</h1><p class="sub">Добро пожаловать в Verda Vortaro — курс эсперанто для русскоговорящих: уроки, грамматика, словарь и тренажёры. Всё хранится на этом устройстве, без регистрации.</p></div></div>
  <div class="card" style="margin-top:14px"><form class="form" id="newprof"><label>Как вас зовут?<input id="pname" required maxlength="30" placeholder="Имя" data-ru></label>
  <label>Ваш уровень<select id="plevel"><option value="0">Начинаю с нуля</option><option value="1">Уже немного знаю — открыть все уроки</option></select></label>
  <button class="pri">Начать учиться</button></form></div>
  ${DB.profiles.length ? `<h2>Или выберите профиль</h2><div class="row">${DB.profiles.map(p => `<button data-prof="${p.id}">${esc(p.name)}</button>`).join('')}</div>` : ''}`;

/* ---------- главная ---------- */
V.home = () => {
  const p = P(), q = queues(), d = p.days[today()] || 0, goal = p.set.goal, pct = Math.min(1, d / goal);
  const next = nextLesson(), doneN = Object.values(p.lessons).filter(x => x.done).length;
  const mine = Object.values(p.cards), lrn = mine.filter(c => c.s === 'l').length, kn = mine.filter(c => c.s === 'k').length;
  const dueN = q.learnDue.length + Math.min(q.fresh.length, q.newLeft);
  const tile = (h, i, t, s, badge = '', cls = '') => `<a class="tile ${cls}" href="#${h}"><span class="ic">${ic(i)}</span><b>${t}</b><span>${s}</span>${badge ? `<span class="badge${badge.c || ''}" style="position:absolute;top:12px;right:12px">${badge.t}</span>` : ''}</a>`;
  return `${remindBanner(p)}${!p.set.remind && !p.set.noRemindHint ? `<div class="card" style="display:flex;gap:12px;align-items:center;margin-bottom:12px"><span style="font-size:24px" aria-hidden="true">⏰</span><span style="flex:1">Настройте ежедневное напоминание — так проще не бросить.</span><a href="#settings"><button class="sm" tabindex="-1" data-gotoremind>Настроить</button></a><button class="ghost sm" data-hideremindhint aria-label="Скрыть">✕</button></div>` : ''}
  <div class="hero"><svg class="star" viewBox="0 0 24 24">${ICON.star}</svg>
    <div><h1>Saluton, ${esc(p.name)}!</h1>
    <p class="sub">${next ? `Следующий урок: <b>${esc(next.title)}</b>` : 'Все уроки пройдены — повторяйте слова и делайте упражнения.'}</p>
    <div class="row">${next ? `<a href="#lesson/${next.id}"><button class="pri">${p.lessons[next.id] ? 'Продолжить урок' : 'Начать урок'}</button></a>` : ''}${dueN ? `<a href="#learn"><button style="background:rgba(255,255,255,.18);color:#fff">Слова: ${dueN}</button></a>` : ''}</div></div>
    <div class="ring"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="4"/><circle cx="18" cy="18" r="15.5" fill="none" stroke="#f2b705" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(pct * 97.4).toFixed(1)} 97.4"/></svg><b>${d}<small>из ${goal} XP</small></b></div></div>
  <div class="stats3"><div class="stat"><b>${streak()}</b><span>дней подряд</span></div><div class="stat"><b>${doneN}/${LESSONS.length}</b><span>уроков</span></div><div class="stat"><b>${kn}</b><span>слов выучено · ${lrn} учу</span></div></div>
  <h2>Учиться</h2><div class="tiles">
   ${tile('course', 'course', 'Курс', `Уроки по порядку от нуля. Пройдено ${doneN} из ${LESSONS.length}`)}
   ${tile('grammar', 'grammar', 'Грамматика', `Справочник: ${(window.GRAMMAR || []).length} тем с тестами`)}
   ${tile('build', 'build', 'Словообразование', 'Приставки и суффиксы: одно слово → десять')}
   ${tile('dict', 'dict', 'Словарь', `${VOC.filter(w => w.src !== 'custom').length} слов: выбирайте, что учить`)}
   ${tile('learn', 'train', 'Учить слова', 'Тренажёр с интервальным повторением', dueN ? {t: dueN} : '')}
   ${tile('review', 'review', 'Повторить выученное', 'Редкие проверки, чтобы не забыть', q.knownDue.length ? {t: q.knownDue.length} : '')}
   ${tile('ex', 'ex', 'Упражнения', 'Спряжение, числа, коррелятивы, предложения')}
   ${tile('talk', 'talk', 'Диалоги', 'Разговор по ролям — вдвоём или с озвучкой')}
   ${tile('pron', 'pron', 'Произношение', 'Алфавит, звуки и ударение')}
   ${tile('read', 'read', 'Чтение', `${(window.READING || []).length} текстов A1–B1: нажмите на слово — увидите перевод`)}
   ${tile('progress', 'progress', 'Прогресс', 'Статистика, серии, достижения')}
   ${tile('settings', 'set', 'Профили и настройки', `Участники, цели, напоминания${p.set.remind ? ' (' + p.set.remind + ')' : ''}, резервная копия`)}
  </div>`;
};

/* ---------- курс ---------- */
function nextLesson() { const p = P(); return LESSONS.find(L => !p.lessons[L.id]?.done) || null; }
function lessonOpen(L) { const p = P(); if (p.set.unlockAll) return true; const i = LESSONS.indexOf(L); return i === 0 || !!p.lessons[LESSONS[i - 1].id]?.done || !!p.lessons[L.id]; }
V.course = () => {
  const p = P(), mods = [...new Set(LESSONS.map(L => L.mod))], nx = nextLesson();
  if (!LESSONS.length) return head('Курс') + '<div class="empty">Уроки не загрузились.</div>';
  const lvls = [...new Set(LESSONS.map(lessonLevel))];
  return head('Курс эсперанто', `${lvls.map(l => LVL[l]).join(' → ')} · ${LESSONS.length} уроков. Каждый урок: правило → слова → фразы → диалог → упражнения. Урок засчитан при 60% верных ответов, его слова попадают в ваш тренажёр.`) +
    `<div class="row" style="margin-bottom:6px">${lvls.map(l => { const ls = LESSONS.filter(L => lessonLevel(L) === l), d = ls.filter(L => p.lessons[L.id]?.done).length; return `<button class="sm${d === ls.length ? ' pri' : ''}" data-scrollto="lvl-${l}">${LVL[l]}: ${d}/${ls.length}</button>`; }).join('')}</div>` +
    mods.map((m, mi) => { const L0 = LESSONS.find(L => L.mod === m), lv = lessonLevel(L0), first = mods.findIndex(x => lessonLevel(LESSONS.find(L => L.mod === x)) === lv) === mi;
      return `${first ? `<h2 id="lvl-${lv}" style="margin-top:30px;font-size:24px;color:var(--g)">${LEVEL_NAME[lv]}</h2>` : ''}<div class="mod"><h2>${esc(m)}</h2>${LESSONS.filter(L => L.mod === m).map(L => { const s = p.lessons[L.id], i = LESSONS.indexOf(L) + 1, open = lessonOpen(L);
      return `<a class="les ${s?.done ? 'done' : ''} ${L === nx ? 'next' : ''}" href="${open ? '#lesson/' + L.id : '#course'}" ${open ? '' : 'data-locked'}><span class="n">${s?.done ? '✓' : i}</span>
        <span><b>${esc(L.title)}</b><small>${esc(L.goal || '')}</small></span><span>${s?.done ? `<span class="badge g">${s.best}%</span>` : open ? (L === nx ? '<span class="badge">дальше</span>' : '') : '<span class="badge m">закрыт</span>'}</span></a>`; }).join('')}</div>`; }).join('') +
    `<p class="sub" style="margin-top:18px">Уже знаете начальный уровень? Откройте все уроки в «Профили и настройки».</p>`;
};
let LS = {step: 0};
V.lesson = id => {
  const L = LESSONS.find(x => x.id === id); if (!L) return head('Урок не найден');
  const p = P(); if (!p.lessons[id]) { p.lessons[id] = {done: false, best: 0, opened: Date.now()}; saveDB(); }
  if (LS.id !== id) LS = {id, step: 0, seen: new Set([0])};
  const steps = ['Правило', 'Слова', 'Фразы', 'Диалог', 'Упражнения'], s = LS.step; LS.seen.add(s);
  let body = '';
  if (s === 0) body = `<div class="th">${blocks(L.theory)}</div>`;
  if (s === 1) body = `<p class="sub">${L.words.length} новых слов. Нажмите на слово, чтобы послушать. После урока они попадут в тренажёр «Учить слова».</p>
    <div class="exs">${L.words.map(([eo, ru]) => `<div><span class="eo">${esc(eo)}</span><span class="ru">${esc(ru)}</span>${sayBtn(eo)}</div>`).join('')}</div>
    <div class="row"><button class="ghost" data-lesson-addwords="${id}">Добавить слова в мой словарь сейчас</button></div>`;
  if (s === 2) body = `<p class="sub">Готовые фразы — учите их целиком.</p>${exPairs(L.phrases || [])}`;
  if (s === 3) body = dialogHtml(L.dialog, LS.role || '');
  if (s === 4) body = `<div class="card" style="text-align:center"><div class="big">${(L.ex || []).length}</div><p class="sub">упражнений. Ошибки повторятся в конце — это «работа над ошибками».</p>
    ${p.lessons[id].done ? `<p>Лучший результат: <b>${p.lessons[id].best}%</b></p>` : ''}<button class="pri" data-lesson-run="${id}">Начать упражнения</button></div>`;
  return `<p class="sub" style="margin:0">${esc(L.mod)}</p>${head(L.title, esc(L.goal || ''))}
    <div class="steps">${steps.map((t, i) => `<button data-lstep="${i}" class="${i === s ? 'on' : ''} ${LS.seen.has(i) && i !== s ? 'ok' : ''}">${i + 1}. ${t}</button>`).join('')}</div>${body}
    <div class="row" style="margin-top:18px">${s > 0 ? `<button class="ghost" data-lstep="${s - 1}">Назад</button>` : ''}<span class="sp"></span>${s < 4 ? `<button class="pri" data-lstep="${s + 1}">Дальше: ${steps[s + 1]}</button>` : ''}</div>`;
};
function lessonRun(id) {
  const L = LESSONS.find(x => x.id === id); exitTo = () => { go('lesson/' + id); };
  runEx(L.ex, {onAnswer: (e, q) => { addXP(q ? 1 : 0); }, onDone: res => {
    const p = P(), pct = res.total ? Math.round(res.right / res.total * 100) : 0, st = p.lessons[id]; const was = st.done;
    st.best = Math.max(st.best || 0, pct); if (pct >= 60) { st.done = true; st.doneAt = st.doneAt || Date.now(); L.words.forEach(([eo]) => addCard(key(eo))); }
    if (!was && st.done) addXP(20); saveDB(); exitTo = null;
    const nx = nextLesson();
    $('#main').innerHTML = `<div class="ex" style="text-align:center;justify-content:center"><div class="big">${pct}%</div><h1>${pct >= 90 ? 'Bonegaj rezultoj!' : pct >= 60 ? 'Bone farite!' : 'Ankoraŭ unu fojon!'}</h1>
      <p class="sub">${pct >= 60 ? `Урок пройден. ${L.words.length} слов добавлены в тренажёр «Учить слова».` : 'Нужно 60%, чтобы засчитать урок. Перечитайте правило и попробуйте снова.'}</p>
      <div class="row" style="justify-content:center"><button class="ghost" data-lesson-run="${id}">Ещё раз</button>${pct >= 60 && nx ? `<a href="#lesson/${nx.id}"><button class="pri">Следующий урок</button></a>` : `<a href="#course"><button class="pri">К курсу</button></a>`}</div></div>`;
  }});
}
function dialogHtml(D, role) {
  if (!D) return '<div class="empty">В этом уроке нет диалога.</div>';
  const roles = [...new Set(D.lines.map(l => l[0]))];
  return `<h3>${esc(D.title || '')}</h3><div class="row" style="margin-bottom:10px"><div class="seg">${[['', 'Читать'], ...roles.map(r => [r, 'Я — ' + r])].map(([v, t]) => `<button data-role="${v}" class="${role === v ? 'on' : ''}">${t}</button>`).join('')}</div>
    <button class="ghost sm" data-playall>${ic('sound')} Прослушать всё</button></div>
    ${role ? '<p class="sub">Ваши реплики скрыты: скажите их вслух, затем нажмите, чтобы проверить. Реплики собеседника можно послушать.</p>' : ''}
    <div class="dlg">${D.lines.map(([w, eo, ru], i) => `<div class="ln ${w === roles[1] ? 'b' : ''} ${role && w === role ? 'hid' : ''}" data-ln="${i}"><span class="who-l">${esc(w)}</span><span class="eo">${esc(eo)}</span><small>${esc(ru)}</small><span style="align-self:flex-end">${sayBtn(eo)}</span></div>`).join('')}</div>`;
}

/* ---------- грамматика ---------- */
V.grammar = id => {
  const G = window.GRAMMAR || [];
  if (id) { const g = G.find(x => x.id === id); if (!g) return head('Тема не найдена'); const sc = P().grammar[id];
    return `<p class="sub" style="margin:0"><a href="#grammar">← Грамматика</a> · ${esc(g.lvl)}</p>${head(g.title, esc(g.sum || ''))}<div class="th">${blocks(g.body)}</div>
      ${id === 'g-correlatives' ? corTable() : ''}
      ${g.quiz?.length ? `<div class="card" style="margin-top:18px;text-align:center"><b>Проверьте себя</b><p class="sub">${g.quiz.length} заданий${sc != null ? ` · лучший результат ${sc}%` : ''}</p><button class="pri" data-gquiz="${id}">Пройти тест</button></div>` : ''}`; }
  const lv = [...new Set(G.map(g => g.lvl))];
  return head('Грамматика', 'Вся грамматика эсперанто умещается в 16 правил без исключений. Читайте тему, затем проходите короткий тест.') +
    lv.map(l => `<div class="mod"><h2>Уровень ${esc(l)}</h2>${G.filter(g => g.lvl === l).map((g, i) => { const sc = P().grammar[g.id];
      return `<a class="les ${sc >= 70 ? 'done' : ''}" href="#grammar/${g.id}"><span class="n">${sc >= 70 ? '✓' : G.indexOf(g) + 1}</span><span><b>${esc(g.title)}</b><small>${esc(g.sum || '')}</small></span><span>${sc != null ? `<span class="badge g">${sc}%</span>` : ''}</span></a>`; }).join('')}</div>`).join('');
};
function corTable() {
  return `<h3>Интерактивная таблица</h3><p class="sub">Нажмите на слово — услышите его и увидите перевод.</p><div class="tw"><table><tr><th></th>${COR_COLS.map(([c, m]) => `<th>-${c}<br><small style="font-weight:400">${m}</small></th>`).join('')}</tr>
    ${COR_ROWS.map(([r, m]) => `<tr><th>${r}-<br><small style="font-weight:400">${m}</small></th>${COR_COLS.map(([c]) => { const w = r + c; return `<td><a href="#" data-cor="${w}"><b>${w}</b></a><br><small style="color:var(--mute)">${esc(COR_RU[w])}</small></td>`; }).join('')}</tr>`).join('')}</table></div>`;
}

/* ---------- словообразование ---------- */
V.build = () => {
  const A = window.AFFIXES || [];
  const sec = (kind, t) => { const xs = A.filter(a => a.kind === kind); return xs.length ? `<h2>${t}</h2><div class="wl">${xs.map(a => `<div class="card" style="padding:14px"><div class="row"><b style="font-size:22px;color:var(--g)">${esc(a.a)}</b><span>${esc(a.mean)}</span></div>
      <div class="exs" style="margin-bottom:0">${(a.ex || []).map(([b, br, d, dr]) => `<div><span class="eo">${esc(b)} → <b>${esc(d)}</b></span><span class="ru">${esc(br)} → ${esc(dr)}</span>${sayBtn(d)}</div>`).join('')}</div></div>`).join('')}</div>` : ''; };
  return head('Словообразование', 'Главная «суперсила» эсперанто: выучив корень и несколько аффиксов, вы понимаете десятки слов. <b>san</b> (здоров) → sana, malsana, malsanulo, malsanulejo.') +
    `<div class="card"><b>Конструктор</b><p class="sub" style="margin:4px 0 10px">Соберите слово: корень + аффиксы + окончание.</p>
     <div class="row"><input id="bRoot" value="lern" style="flex:1 1 120px" aria-label="Корень"><select id="bPre" style="flex:1 1 120px"><option value="">— приставка —</option>${A.filter(a => a.kind === 'prefix').map(a => `<option>${esc(a.a)}</option>`).join('')}</select>
     <select id="bSuf" style="flex:1 1 120px"><option value="">— суффикс —</option>${A.filter(a => a.kind === 'suffix').map(a => `<option>${esc(a.a)}</option>`).join('')}</select>
     <select id="bEnd" style="flex:1 1 100px">${[['o', '-o сущ.'], ['a', '-a прил.'], ['i', '-i глагол'], ['e', '-e нареч.'], ['oj', '-oj мн. ч.']].map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></div>
     <div id="bOut" style="margin-top:12px"></div></div>
     <div class="row" style="margin-top:12px"><a href="#ex/affix"><button class="pri">Тренажёр аффиксов</button></a></div>` + sec('prefix', 'Приставки') + sec('suffix', 'Суффиксы');
};
function buildOut() {
  const A = window.AFFIXES || [], r = normEo($('#bRoot').value).replace(/\s/g, ''), pre = $('#bPre').value.replace('-', ''), suf = $('#bSuf').value.replace(/-/g, ''), end = $('#bEnd').value;
  const w = pre + r + suf + end, known = W(key(w));
  const parts = [pre && [pre, A.find(a => a.a === pre + '-')?.mean], [r, W(key(r + 'o'))?.ru || W(key(r + 'i'))?.ru || W(key(r + 'a'))?.ru || 'корень'], suf && [suf, A.find(a => a.a === '-' + suf)?.mean], [end, {o: 'существительное', a: 'прилагательное', i: 'глагол', e: 'наречие', oj: 'мн. число'}[end]]].filter(Boolean);
  $('#bOut').innerHTML = `<div class="row"><b style="font-size:28px">${esc(w)}</b>${sayBtn(w)}</div><p class="sub" style="margin:4px 0">${parts.map(([a, b]) => `<b>${esc(a)}</b> (${esc(b || '')})`).join(' + ')}</p>
    ${known ? `<p>В словаре: <b>${esc(known.ru)}</b></p>` : '<p class="sub">Такого слова нет в словаре приложения — возможно, оно редкое или не употребляется. Проверьте в ReVo.</p>'}`;
}

/* ---------- словарь ---------- */
const DF = {tab: 'all', q: '', l: '', t: '', st: '', n: 120};
V.dict = () => {
  const topics = [...new Set(VOC.map(w => w.t))];
  return head('Словарь', 'Нажмите «Учить» — слово попадёт в тренажёр. «Знаю» — сразу в выученные (будет изредка проверяться). Нажмите на слово, чтобы открыть карточку и родственные слова.') +
   `<div class="row" style="margin-bottom:10px"><div class="seg">${[['all', 'Общий словарь'], ['mine', 'Мой словарь']].map(([v, t]) => `<button data-dtab="${v}" class="${DF.tab === v ? 'on' : ''}">${t}</button>`).join('')}</div><span class="sp"></span><button class="ghost" data-addword>+ Своё слово</button></div>
   <div class="filters"><input id="dq" placeholder="Поиск: эсперанто или русский" value="${esc(DF.q)}" data-ru>
   <select id="dl"><option value="">Все уровни</option>${[1, 2, 3, 4].map(l => `<option value="${l}" ${DF.l == l ? 'selected' : ''}>${LVL[l]}</option>`).join('')}</select>
   ${DF.tab === 'all' ? `<select id="dt"><option value="">Все темы</option>${topics.map(t => `<option value="${t}" ${DF.t === t ? 'selected' : ''}>${esc(TOPICS[t] || t)}</option>`).join('')}</select>`
   : `<select id="ds"><option value="">Учу и выучено</option><option value="l" ${DF.st === 'l' ? 'selected' : ''}>Учу</option><option value="k" ${DF.st === 'k' ? 'selected' : ''}>Выучено</option></select>`}</div>
   <div id="dbulk"></div><div class="wl" id="dlist"></div>`;
};
function dictList() {
  const el = $('#dlist'); if (!el) return; const p = P(), q = normRu(DF.q), qe = strip(normEo(DF.q));
  let ws = VOC.filter(w => (!DF.l || w.l == DF.l) && (!q || normRu(w.ru).includes(q) || strip(normEo(w.eo)).includes(qe)));
  if (DF.tab === 'all') { if (DF.t) ws = ws.filter(w => w.t === DF.t); }
  else ws = ws.filter(w => { const c = p.cards[key(w.eo)]; return c && (!DF.st || c.s === DF.st); });
  const notMine = ws.filter(w => !p.cards[key(w.eo)]);
  $('#dbulk').innerHTML = DF.tab === 'all' && notMine.length && (DF.t || DF.l || q) ? `<div class="row" style="margin-bottom:10px"><span class="sub" style="margin:0">Найдено ${ws.length}, не в вашем словаре: ${notMine.length}</span><span class="sp"></span><button class="ghost sm" data-addall>Учить все ${notMine.length}</button></div>` : `<p class="sub" style="margin:0 0 8px">Слов: ${ws.length}</p>`;
  el.innerHTML = ws.length ? ws.slice(0, DF.n).map(w => { const k = key(w.eo), c = p.cards[k];
    return `<div class="w"><span class="eo" data-word="${esc(k)}">${esc(w.eo)} <span class="badge m" style="font-weight:400">${LVL[w.l] || ''}</span></span><span class="ru">${esc(w.ru)}</span>
      <span class="acts">${sayBtn(w.eo)}${c ? stBadge(c) : `<button class="sm" data-learn="${esc(k)}">Учить</button><button class="ghost sm" data-know="${esc(k)}">Знаю</button>`}</span></div>`; }).join('') +
    (ws.length > DF.n ? `<button class="ghost wide" data-more>Показать ещё (${ws.length - DF.n})</button>` : '')
    : `<div class="empty">${DF.tab === 'mine' ? 'В вашем словаре пока пусто. Пройдите урок или выберите слова в общем словаре.' : 'Ничего не найдено.'}</div>`;
}
function wordModal(k) {
  const w = W(k); if (!w) return; const c = card(k), fam = family(w);
  modal(`<div class="row"><h1 style="margin:0">${esc(w.eo)}</h1>${sayBtn(w.eo)}<span class="sp"></span>${stBadge(c)}</div>
    <p style="font-size:20px;margin:6px 0">${esc(w.ru)}</p><p class="sub">${LVL[w.l] || ''} · ${esc(TOPICS[w.t] || w.t)}${w.r ? ` · корень <b>${esc(w.r)}</b>` : ''}</p>
    ${w.ex ? exPairs([w.ex.split('|')]) : ''}
    ${c ? `<p class="sub">Сила запоминания: ${strength(c)}% · верно ${c.ok}, ошибок ${c.bad}${c.seen ? ` · следующее повторение: ${c.due <= Date.now() ? 'сейчас' : new Date(c.due).toLocaleDateString('ru')}` : ''}</p><div class="bar"><i style="width:${strength(c)}%"></i></div>` : ''}
    ${fam.length ? `<h3>Родственные слова</h3><div class="exs">${fam.map(f => `<div><span class="eo" data-word="${esc(key(f.eo))}" style="cursor:pointer">${esc(f.eo)}</span><span class="ru">${esc(f.ru)}</span>${sayBtn(f.eo)}</div>`).join('')}</div>` : ''}
    <div class="row" style="margin-top:14px">${!c ? `<button class="pri" data-learn="${esc(k)}">Учить</button><button class="ghost" data-know="${esc(k)}">Знаю — в выученные</button>`
      : c.s === 'l' ? `<button class="pri" data-know="${esc(k)}">Выучил</button><button class="ghost" data-unlearn="${esc(k)}">Убрать из моего словаря</button>`
      : `<button data-relearn="${esc(k)}">Вернуть в изучение</button><button class="ghost" data-unlearn="${esc(k)}">Убрать из моего словаря</button>`}
      ${w.src === 'custom' ? `<button class="ghost" data-delcustom="${esc(k)}">Удалить слово</button>` : ''}<span class="sp"></span><button class="ghost" data-close>Закрыть</button></div>`);
}
function modal(html) { closeModal(); document.body.insertAdjacentHTML('beforeend', `<div class="modal" id="modal"><div class="card" role="dialog" aria-modal="true">${html}</div></div>`); }
function closeModal() { $('#modal')?.remove(); }
function addWordModal() {
  modal(`<h1>Своё слово</h1><form class="form" id="addw"><label>На эсперанто<small>cx → ĉ, sx → ŝ, ux → ŭ</small><input id="aw-eo" required autocomplete="off" autocapitalize="off"></label>
    <label>Перевод<small>несколько — через запятую</small><input id="aw-ru" required data-ru></label><label>Пример<small>необязательно: «Esperanto|Русский»</small><input id="aw-ex"></label>
    <div class="row"><button class="pri">Добавить и учить</button><button type="button" class="ghost" data-close>Отмена</button><span id="aw-msg" class="sub" style="margin:0"></span></div></form>
    <h3>Или списком</h3><p class="sub">По строке: <b>vorto - перевод</b></p><textarea id="aw-bulk" placeholder="ĉevalo - лошадь&#10;ŝipo = корабль"></textarea><button class="ghost" data-bulkadd style="margin-top:8px">Добавить все</button>`);
}
function addCustom(eo, ru, ex) { const p = P(); eo = xsys(eo.trim()); ru = ru.trim(); if (!eo || !ru) return 'empty'; const k = key(eo);
  if (W(k)) { addCard(k); return 'exists'; } p.custom.push({eo, ru, ex: ex || '', l: 1, added: Date.now()}); addCustomToMap(p); addCard(k); return 'ok'; }

/* ---------- тренажёр слов ---------- */
V.learn = () => {
  const p = P(), q = queues(), mine = Object.values(p.cards).filter(c => c.s === 'l').length, nNew = Math.min(q.fresh.length, q.newLeft);
  const nextWords = VOC.filter(w => w.src !== 'custom' && !p.cards[key(w.eo)]).sort((a, b) => a.l - b.l).slice(0, 10);
  return head('Учить слова', 'Интервальное повторение: слово возвращается прямо перед тем, как вы бы его забыли. Сначала узнаёте слово, потом выбираете его, потом пишете сами.') +
   `<div class="stats3"><div class="stat"><b>${q.learnDue.length}</b><span>к повторению</span></div><div class="stat"><b>${nNew}</b><span>новых на сегодня</span></div><div class="stat"><b>${mine}</b><span>в изучении</span></div></div>
   <div class="row" style="margin:14px 0"><span>Режим:</span><div class="seg">${[['auto', 'Авто'], ['card', 'Карточки'], ['type', 'Письмо'], ['choice', 'Выбор']].map(([v, t]) => `<button data-mode="${v}" class="${p.set.mode === v ? 'on' : ''}">${t}</button>`).join('')}</div></div>
   <div class="card" style="text-align:center">${q.learnDue.length + nNew ? `<div class="big">${q.learnDue.length + nNew}</div><p class="sub">слов в сессии</p><button class="pri" data-learnrun>Начать</button>`
     : `<p><b>${mine ? 'На сейчас всё повторено!' : 'Ваш словарь пуст.'}</b></p><p class="sub">${mine ? 'Возвращайтесь позже или возьмите новые слова.' : 'Пройдите урок или возьмите слова из общего словаря.'}</p>`}
     <div class="row" style="justify-content:center;margin-top:10px">${nextWords.length ? `<button class="ghost" data-take10>Взять 10 новых слов (${nextWords.slice(0, 3).map(w => esc(w.eo)).join(', ')}…)</button>` : ''}${mine ? '<button class="ghost" data-practice>Свободная практика</button>' : ''}</div></div>
   <p class="sub" style="margin-top:14px">Подсказка: в режиме «Карточки» пробел — показать ответ, 1–4 — оценка. Слово с интервалом от 21 дня считается выученным и переходит в «Повторить выученное». Новых слов в день: ${p.set.newPer} (меняется в настройках).</p>`;
};
function srsSession(entries, practice) {
  const p = P(), mode = p.set.mode;
  const list = entries.map(([k, c]) => { const w = W(k); if (!w) return null;
    const m = mode === 'auto' ? autoMode(c) : mode === 'card' ? (Math.random() < .5 ? 'card-eo' : 'card-ru') : mode === 'type' ? (Math.random() < .5 ? 'type-ru' : 'type-eo') : (Math.random() < .5 ? 'choice-eo' : 'choice-ru');
    const e = wordEx(w, m); if (e.type === 'card') e.preview = q => { const cc = card(k); if (!cc) return ''; if (q === 0) return '1 мин'; const i = cc.ivl < 1 ? [0, 0, 1, 4][q] : cc.ivl * [0, 1.2, cc.ease, cc.ease * 1.3][q]; return i < 1 ? '10 мин' : ivlTxt(i); };
    return e; });
  exitTo = () => go('learn');
  runEx(list, {retry: false, onAnswer: (e, q, override) => { if (practice) { addXP(q ? 1 : 0); saveDB(); return; }
    const c = card(e.k); if (!c) return; if (override && e._snap) Object.assign(c, e._snap); else e._snap = JSON.parse(JSON.stringify(c));
    if (!c.first) c.first = Date.now(); const r = grade(e.k, q); saveDB(); return r; },
    onDone: res => { exitTo = null; saveDB(); sessionDone(res, 'learn'); }});
}
function sessionDone(res, back) {
  $('#main').innerHTML = `<div class="ex" style="text-align:center;justify-content:center"><div class="big">${res.total ? Math.round(res.right / res.total * 100) : 0}%</div><h1>Bone farite!</h1>
    <p class="sub">Правильно ${res.right} из ${res.total}. Ошибки вернутся к вам через минуту — так слово закрепляется.</p>
    <div class="row" style="justify-content:center"><a href="#${back}"><button class="ghost">Ещё</button></a><a href="#home"><button class="pri">На главную</button></a></div></div>`;
}

/* ---------- повтор выученного ---------- */
V.review = () => {
  const p = P(), q = queues(), kn = Object.entries(p.cards).filter(([k, c]) => c.s === 'k');
  return head('Повторить выученное', 'Выученные слова проверяются редко: через 2 недели, месяц, два… Если ошибётесь — слово вернётся в «Учить слова».') +
   `<div class="stats3"><div class="stat"><b>${q.knownDue.length}</b><span>пора проверить</span></div><div class="stat"><b>${kn.length}</b><span>выучено всего</span></div><div class="stat"><b>${kn.length ? Math.round(kn.reduce((a, [, c]) => a + strength(c), 0) / kn.length) : 0}%</b><span>средняя сила</span></div></div>
   <div class="card" style="text-align:center;margin-top:14px">${q.knownDue.length ? `<p class="sub">Проверка на воспроизведение: вы видите русское слово и пишете эсперанто.</p><button class="pri" data-reviewrun>Проверить ${Math.min(40, q.knownDue.length)} слов</button>`
     : kn.length ? '<p><b>Сегодня проверять нечего.</b></p><p class="sub">Можно устроить себе проверку на все выученные слова — без влияния на расписание.</p>' : '<p><b>Пока нет выученных слов.</b></p><p class="sub">Отметьте «Знаю» в словаре или учите слова в тренажёре.</p>'}
     ${kn.length ? '<div class="row" style="justify-content:center;margin-top:10px"><button class="ghost" data-reviewfree>Проверить 20 случайных выученных</button></div>' : ''}</div>`;
};
function reviewRun(free) {
  const p = P(), q = queues(); const ent = free ? pick(Object.entries(p.cards).filter(([, c]) => c.s === 'k'), 20) : q.knownDue.slice(0, 40);
  const list = ent.map(([k]) => { const w = W(k); return w && wordEx(w, Math.random() < .7 ? 'type-ru' : 'listen'); });
  exitTo = () => go('review');
  runEx(list, {retry: false, onAnswer: (e, q, override) => { if (free) { addXP(q ? 1 : 0); if (!q) { markLearning(e.k); } saveDB(); return; }
    const c = card(e.k); if (override && e._snap) Object.assign(c, e._snap); else e._snap = JSON.parse(JSON.stringify(c)); const r = grade(e.k, q); saveDB(); return r; },
    onDone: res => { exitTo = null; sessionDone(res, 'review'); }});
}

/* ---------- упражнения ---------- */
const TRAINERS = [
  ['words', 'Слова: выбор', 'Узнайте слово среди вариантов'], ['type', 'Слова: письмо', 'Пишите слово на эсперанто'], ['listen', 'На слух', 'Диктант: слушайте и пишите'],
  ['match', 'Найди пары', 'Соедините слово и перевод'], ['sent', 'Предложения', 'Сборка и перевод фраз из пройденных уроков'], ['gram', 'Грамматика', 'Смешанные задания из справочника'],
  ['conj', 'Спряжение', 'Времена глагола: -as, -is, -os, -us, -u'], ['cor', 'Коррелятивы', 'kiu, tiu, ĉiu, neniu… — таблица 45 слов'], ['num', 'Числа', 'Пишите числа словами и наоборот'],
  ['affix', 'Аффиксы', 'Значения приставок и суффиксов'], ['stress', 'Ударение', 'Найдите ударный слог']];
V.ex = id => {
  if (!id) return head('Упражнения', 'Тренажёры по 12 заданий. Слова берутся из вашего словаря (или из A1, если он пока мал).') +
    `<div class="tiles">${TRAINERS.map(([k, t, s]) => `<a class="tile" href="#ex/${k}"><span class="ic">${ic('ex')}</span><b>${t}</b><span>${s}</span></a>`).join('')}</div>`;
  setTimeout(() => trainerRun(id), 0); return '';
};
function myPool(n = 12) { const p = P(); let ws = Object.keys(p.cards).map(W).filter(Boolean); if (ws.length < 8) ws = ws.concat(VOC.filter(w => w.l === 1 && !p.cards[key(w.eo)])); return pick(ws, n); }
function trainerRun(id) {
  const p = P(); let list = [];
  const doneL = LESSONS.filter(L => p.lessons[L.id]?.done), srcL = doneL.length ? doneL : LESSONS.slice(0, 2);
  if (id === 'words') list = myPool().map(w => wordEx(w, Math.random() < .5 ? 'choice-eo' : 'choice-ru'));
  if (id === 'type') list = myPool().map(w => wordEx(w, 'type-ru'));
  if (id === 'listen') list = myPool().map(w => wordEx(w, 'listen'));
  if (id === 'match') list = [0, 1, 2, 3].map(() => ({type: 'match', pairs: myPool(5).map(w => [w.eo, w.ru])}));
  if (id === 'sent') list = pick(srcL.flatMap(L => L.ex.filter(e => ['order', 'translate', 'fill', 'listen'].includes(e.type))), 12);
  if (id === 'gram') list = pick((window.GRAMMAR || []).flatMap(g => g.quiz || []), 12);
  if (id === 'conj') { const vs = pick(VOC.filter(w => w.t === 'verbs' && /i$/.test(w.eo) && !w.eo.includes(' ')), 12);
    const T = [['as', 'Nun mi __.', 'сейчас'], ['is', 'Hieraŭ mi __.', 'вчера'], ['os', 'Morgaŭ mi __.', 'завтра'], ['us', 'Se mi povus, mi __.', 'если бы мог'], ['u', 'Bonvolu __!', 'просьба']];
    list = vs.map(w => { const r = w.eo.slice(0, -1), t = pick(T, 1)[0];
      return Math.random() < .7 ? {type: 'fill', label: 'Поставьте глагол в нужную форму', q: t[1], a: [r + t[0]], ru: `${w.eo} — ${w.ru} (${t[2]})`, why: `-${t[0]}: ${({as: 'настоящее время', is: 'прошедшее время', os: 'будущее время', us: 'условное наклонение («бы»)', u: 'повелительное наклонение'})[t[0]]}`}
        : {type: 'choice', label: 'Какая это форма?', q: r + t[0], opts: ['настоящее (-as)', 'прошедшее (-is)', 'будущее (-os)', 'условное «бы» (-us)', 'повелительное (-u)'].filter((x, i) => i === T.indexOf(t) || Math.random() < .75).slice(0, 4), a: 0, keep: false}; })
      .map(e => { if (e.type === 'choice') { const right = ['настоящее (-as)', 'прошедшее (-is)', 'будущее (-os)', 'условное «бы» (-us)', 'повелительное (-u)'][['as', 'is', 'os', 'us', 'u'].findIndex(s => e.q.endsWith(s) && !(s === 'u' && /(as|is|os|us)$/.test(e.q)))]; e.opts = [right, ...pick(['настоящее (-as)', 'прошедшее (-is)', 'будущее (-os)', 'условное «бы» (-us)', 'повелительное (-u)'].filter(x => x !== right), 3)]; e.a = 0; } return e; }); }
  if (id === 'cor') { const all = COR_ROWS.flatMap(([r]) => COR_COLS.map(([c]) => r + c));
    list = pick(all, 12).map(w => { const r = COR_ROWS.find(([x]) => w.startsWith(x) && COR_COLS.some(([c]) => x + c === w))[0], col = w.slice(r.length);
      const near = shuffle([...COR_COLS.map(([c]) => r + c), ...COR_ROWS.map(([x]) => x + col)].filter(x => x !== w)).slice(0, 3);
      return Math.random() < .6 ? {type: 'choice', label: 'Как сказать?', q: COR_RU[w], opts: [w, ...near], a: 0, sayAns: w, why: `${r}- (${COR_ROWS.find(x => x[0] === r)[1]}) + -${col} (${COR_COLS.find(x => x[0] === col)[1]})`}
        : {type: 'choice', label: 'Что значит?', q: w, speak: w, opts: [COR_RU[w], ...near.map(x => COR_RU[x])], a: 0}; }); }
  if (id === 'num') list = Array.from({length: 12}, (_, i) => { const n = [Math.floor(Math.random() * 11), Math.floor(Math.random() * 100), Math.floor(Math.random() * 1000), 1900 + Math.floor(Math.random() * 130)][i % 4];
    return i % 3 === 2 ? {type: 'listen', eo: numEo(n), ru: String(n)} : i % 3 === 1 ? {type: 'choice', label: 'Какое это число?', q: numEo(n), speak: numEo(n), opts: [String(n), ...[n + 10, Math.max(0, n - 1), n + 100].map(String)], a: 0}
      : {type: 'translate', from: 'ru', label: 'Напишите число словами', q: String(n), a: [numEo(n)]}; });
  if (id === 'affix') { const A = (window.AFFIXES || []).filter(a => a.ex?.length);
    list = pick(A.flatMap(a => a.ex.map(x => ({a, x}))), 12).map(({a, x}) => Math.random() < .5
      ? {type: 'choice', label: 'Что значит это слово?', q: x[2], speak: x[2], opts: [x[3], ...pick(A.flatMap(b => b.ex).filter(y => y[3] !== x[3]), 3).map(y => y[3])], a: 0, why: `${x[0]} (${x[1]}) + ${a.a} = ${a.mean}`}
      : {type: 'choice', label: `Какой аффикс в слове «${x[2]}» (${x[3]})?`, q: x[2], opts: [a.a + ' — ' + a.mean, ...pick(A.filter(b => b !== a), 3).map(b => b.a + ' — ' + b.mean)], a: 0}); }
  if (id === 'stress') list = pick(VOC.filter(w => !w.eo.includes(' ') && (w.eo.match(/[aeiou]/gi) || []).length >= 2), 12).map(w => {
    const vs = [...w.eo.matchAll(/[aeiou]/gi)].map(m => m.index), target = vs[vs.length - 2];
    const mk = i => w.eo.slice(0, i) + w.eo[i].toUpperCase() + w.eo.slice(i + 1);
    return {type: 'choice', label: 'Где ударение? (ударная гласная — заглавная)', q: w.eo, speak: w.eo, opts: [mk(target), ...vs.filter(i => i !== target).slice(0, 3).map(mk)], a: 0, why: 'Ударение всегда на предпоследнем слоге (считаем гласные).'}; });
  exitTo = () => go('ex');
  if (!list.length) { $('#main').innerHTML = '<div class="empty">Для этого тренажёра пока нет заданий. Пройдите первый урок.</div>'; return; }
  runEx(list, {onAnswer: (e, q) => { addXP(q ? 1 : 0); saveDB(); }, onDone: res => { exitTo = null; saveDB(); sessionDone(res, 'ex/' + id); }});
}

/* ---------- диалоги ---------- */
V.talk = id => {
  const ds = LESSONS.filter(L => L.dialog), SD = window.DIALOGS || [];
  if (id) { const S = SD.find(x => x.id === id);
    if (S) { if (TK.id !== id) TK = {id, role: 'Vi'}; return `<p class="sub" style="margin:0"><a href="#talk">← Диалоги</a> · ${esc(S.lvl)}</p>${head(S.title, esc(S.sit || ''))}${dialogHtml(S, TK.role)}
      ${S.phrases?.length ? `<h3>Ключевые фразы</h3>${exPairs(S.phrases)}<div class="row"><button class="ghost" data-phrases="${esc(id)}">Добавить фразы в мой словарь</button></div>` : ''}`; }
    const L = LESSONS.find(x => x.id === id); if (!L) return head('Диалог не найден'); if (TK.id !== id) TK = {id, role: ''};
    return `<p class="sub" style="margin:0"><a href="#talk">← Диалоги</a></p>${head(L.dialog.title || L.title, `Из урока «${esc(L.title)}»`)}${dialogHtml(L.dialog, TK.role || '')}`; }
  const row = (h, t, s) => `<a class="les" href="#talk/${h}"><span class="n">${ic('talk')}</span><span><b>${esc(t)}</b><small>${s}</small></span><span></span></a>`;
  const lv = [...new Set(SD.map(d => d.lvl))];
  return head('Диалоги', 'Ролевая игра: вы — «Vi». Реплики собеседника озвучиваются, ваши скрыты — скажите их вслух и нажмите, чтобы проверить. Вдвоём с братом каждый берёт свою роль.') +
    lv.map(l => `<h2>Ситуации ${esc(l)}</h2><div class="wl">${SD.filter(d => d.lvl === l).map(d => row(d.id, d.title, `${esc(d.sit || '')} · ${d.lines.length} реплик`)).join('')}</div>`).join('') +
    `<h2>Диалоги из уроков</h2><div class="wl">${ds.map(L => row(L.id, L.dialog.title || L.title, `${L.dialog.lines.length} реплик · ${esc(L.mod)}`)).join('')}</div>`;
};
let TK = {role: ''};

/* ---------- чтение ---------- */
V.read = id => {
  const R = window.READING || [], p = P(); p.reading = p.reading || {};
  if (!id) { const lv = [...new Set(R.map(r => r.lvl))];
    return head('Чтение', 'Короткие тексты по уровням. Нажмите на любое слово — увидите перевод и сможете отправить его в тренажёр. После текста — вопросы на понимание.') +
      (R.length ? lv.map(l => `<h2>Уровень ${esc(l)}</h2><div class="wl">${R.filter(r => r.lvl === l).map((r, i) => { const s = p.reading[r.id];
        return `<a class="les ${s?.done ? 'done' : ''}" href="#read/${r.id}"><span class="n">${s?.done ? '✓' : ic('read')}</span><span><b>${esc(r.title)}</b><small>${esc(r.ru || '')} · ${r.text.split(/\s+/).length} слов</small></span><span>${s?.best != null ? `<span class="badge g">${s.best}%</span>` : ''}</span></a>`; }).join('')}</div>`).join('') : '<div class="empty">Тексты не загрузились.</div>'); }
  const r = R.find(x => x.id === id); if (!r) return head('Текст не найден');
  const words = s => esc(s).replace(/[A-Za-zĈĜĤĴŜŬĉĝĥĵŝŭ]+/g, w => `<span class="tw" data-tw="${w}">${w}</span>`);
  return `<p class="sub" style="margin:0"><a href="#read">← Чтение</a> · ${esc(r.lvl)}</p>${head(r.title, esc(r.ru || ''))}
    <div class="row" style="margin-bottom:12px"><button class="ghost sm" data-readaloud>${ic('sound')} Прослушать</button><button class="ghost sm" data-showgloss>Словарик текста</button></div>
    <div id="gloss" style="display:none">${exPairs(r.gloss || [])}<div class="row"><button class="ghost sm" data-glossadd="${esc(id)}">Учить все слова словарика</button></div></div>
    <div class="card reading" style="font-size:19px;line-height:1.75">${r.text.split(/\n\n+/).map(par => `<p style="margin:0 0 14px">${words(par)}</p>`).join('')}</div>
    <div id="twpop"></div>
    ${r.q?.length ? `<div class="card" style="margin-top:14px;text-align:center"><b>Поняли текст?</b><p class="sub">${r.q.length} вопросов</p><button class="pri" data-readquiz="${esc(id)}">Ответить на вопросы</button></div>` : ''}`;
};
function twPopup(tok) {
  const r = (window.READING || []).find(x => location.hash === '#read/' + x.id), f = lookup(tok, r?.gloss), c = f && card(f.k), inVoc = f && W(f.k);
  $('#twpop').innerHTML = `<div class="card" style="margin-top:12px;box-shadow:0 8px 30px rgba(0,0,0,.25)">
    <div class="row"><b style="font-size:20px">${esc(tok)}</b>${sayBtn(tok)}${f && normEo(f.eo) !== normEo(tok) ? `<span class="sub" style="margin:0">→ ${esc(f.eo)}</span>` : ''}<span class="sp"></span><button class="ghost sm" data-twclose>✕</button></div>
    ${f ? `<p style="margin:6px 0">${esc(f.ru)}</p>${inVoc ? (c ? stBadge(c) : `<button class="sm" data-learn="${esc(f.k)}">Учить</button>`) : ''}` : '<p class="sub" style="margin:6px 0">Нет в словаре приложения. Попробуйте разобрать слово на корень и аффиксы.</p>'}</div>`;
}

/* ---------- произношение ---------- */
const ABC = [['A a', 'а', 'akvo'], ['B b', 'б', 'bona'], ['C c', 'ц', 'celo'], ['Ĉ ĉ', 'ч', 'ĉokolado'], ['D d', 'д', 'domo'], ['E e', 'э', 'esti'], ['F f', 'ф', 'fiŝo'], ['G g', 'г (всегда твёрдое)', 'granda'], ['Ĝ ĝ', 'дж', 'ĝardeno'],
  ['H h', 'лёгкий выдох, как англ. h', 'horo'], ['Ĥ ĥ', 'х (редкая буква)', 'ĥoro'], ['I i', 'и', 'infano'], ['J j', 'й', 'jes'], ['Ĵ ĵ', 'ж', 'ĵurnalo'], ['K k', 'к', 'kato'], ['L l', 'л (мягче русского)', 'libro'], ['M m', 'м', 'mano'],
  ['N n', 'н', 'nokto'], ['O o', 'о (без «аканья»)', 'okulo'], ['P p', 'п', 'pano'], ['R r', 'р', 'rozo'], ['S s', 'с', 'suno'], ['Ŝ ŝ', 'ш', 'ŝipo'], ['T t', 'т', 'tablo'], ['U u', 'у', 'urbo'], ['Ŭ ŭ', 'краткое у (после гласной)', 'aŭto'], ['V v', 'в', 'vorto'], ['Z z', 'з', 'zorgi']];
V.pron = () => head('Произношение', 'Эсперанто читается так, как пишется: одна буква — один звук, всегда. Нажмите на букву, чтобы услышать пример.') +
  `<div class="abc">${ABC.map(([l, s, e]) => `<button data-say="${esc(e)}"><b>${l}</b><span>${esc(s)}</span><span>${esc(e)}</span></button>`).join('')}</div>
  <h2>Ударение</h2><div class="th"><p>Ударение <b>всегда на предпоследнем слоге</b>. Считайте гласные: a, e, i, o, u.</p>
  ${exPairs([['la-BO-ro', 'работа'], ['fa-mi-LI-o', 'семья (i — отдельный слог!)'], ['Es-pe-RAN-to', 'эсперанто'], ['ho-DI-aŭ', 'сегодня (aŭ — один слог)']])}
  <div class="tip">Не «акайте»: <b>bona</b> читается «бона», а не «бана». Безударные гласные звучат чётко.</div>
  <h3>Сочетания</h3><p><b>aj</b> — ай, <b>oj</b> — ой, <b>uj</b> — уй, <b>ej</b> — эй, <b>aŭ</b> — ау (в один слог), <b>eŭ</b> — эу.</p></div>
  <div class="row" style="margin-top:14px"><a href="#ex/stress"><button class="pri">Тренажёр ударения</button></a><a href="#ex/listen"><button class="ghost">Диктант на слух</button></a></div>
  <p class="sub" style="margin-top:14px">${voiceKind === 'eo' ? 'Озвучка: голос эсперанто.' : voiceKind === 'pl' ? 'Озвучка: голоса эсперанто на устройстве нет, используется польский — у него то же ударение и почти те же звуки.' : 'На этом устройстве голоса для озвучки нет. На Android установите «Синтезатор речи Google» с польским языком.'}</p>`;

/* ---------- прогресс ---------- */
V.progress = () => {
  const p = P(), cs = Object.values(p.cards), lrn = cs.filter(c => c.s === 'l').length, kn = cs.filter(c => c.s === 'k').length, ok = cs.reduce((a, c) => a + c.ok, 0), bad = cs.reduce((a, c) => a + c.bad, 0);
  const days = Array.from({length: 7}, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return {d, v: p.days[today(d)] || 0}; }), mx = Math.max(10, ...days.map(x => x.v));
  const hard = Object.entries(p.cards).filter(([, c]) => c.lapses || c.bad > 1).sort((a, b) => (b[1].lapses + b[1].bad) - (a[1].lapses + a[1].bad)).slice(0, 10);
  const lessonsDone = Object.values(p.lessons).filter(x => x.done).length;
  const ACH = [['Первый шаг', 'Пройти первый урок', lessonsDone >= 1], ['Модуль позади', 'Пройти 3 урока', lessonsDone >= 3], ['Весь A1', 'Пройти все уроки A1', lessonsDone >= LESSONS.length && LESSONS.length > 0],
    ['50 слов', 'Выучить 50 слов', kn >= 50], ['300 слов', 'Выучить 300 слов', kn >= 300], ['1000 слов', 'Выучить 1000 слов', kn >= 1000],
    ['Неделя', '7 дней подряд', streak() >= 7], ['Месяц', '30 дней подряд', streak() >= 30], ['Грамматик', '5 тестов по грамматике на 70%+', Object.values(p.grammar).filter(x => x >= 70).length >= 5]];
  return head('Прогресс', `Всего опыта: <b>${p.xp} XP</b> · серия: <b>${streak()}</b> дн.`) +
   `<div class="stats3"><div class="stat"><b>${lessonsDone}</b><span>уроков пройдено</span></div><div class="stat"><b>${kn}</b><span>слов выучено</span></div><div class="stat"><b>${lrn}</b><span>слов в изучении</span></div></div>
   <h2>Последние 7 дней</h2><div class="card"><div class="week">${days.map(x => `<div><span>${x.v}</span><i style="height:${Math.max(3, x.v / mx * 80)}%"></i><span>${x.d.toLocaleDateString('ru', {weekday: 'short'})}</span></div>`).join('')}</div></div>
   <h2>Качество ответов</h2><div class="card"><div class="row"><span>Верных ответов в тренажёре</span><span class="sp"></span><b>${ok + bad ? Math.round(ok / (ok + bad) * 100) + '%' : '—'}</b></div><div class="bar" style="margin-top:8px"><i style="width:${ok + bad ? ok / (ok + bad) * 100 : 0}%"></i></div></div>
   <h2>Трудные слова</h2>${hard.length ? `<div class="wl">${hard.map(([k, c]) => { const w = W(k); return w ? `<div class="w"><span class="eo" data-word="${esc(k)}">${esc(w.eo)}</span><span class="ru">${esc(w.ru)}</span><span class="acts"><span class="sub" style="margin:0">ошибок: ${c.bad}</span></span></div>` : ''; }).join('')}</div>` : '<div class="empty">Пока трудных слов нет.</div>'}
   <h2>Достижения</h2><div class="ach">${ACH.map(([t, s, on]) => `<div class="${on ? '' : 'off'}"><b>${on ? '★ ' : ''}${t}</b>${s}</div>`).join('')}</div>
   ${DB.profiles.length > 1 ? `<h2>Участники на этом устройстве</h2><div class="wl">${DB.profiles.map(x => `<div class="w"><b>${esc(x.name)}</b><span class="ru">${x.xp} XP · ${Object.values(x.cards).filter(c => c.s === 'k').length} слов выучено · ${Object.values(x.lessons).filter(l => l.done).length} уроков</span><span></span></div>`).join('')}</div>` : ''}`;
};

/* ---------- напоминания ----------
   Push-уведомления без сервера невозможны, поэтому напоминание ставится в календарь телефона
   (файлы reminders/HHMM.ics или ссылка Google Календаря), а в приложении — баннер «Пора заниматься». */
const TIMES = Array.from({length: 36}, (_, i) => `${String(6 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);
function gcalLink(t) { const d = new Date(), ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`, [h, m] = t.split(':').map(Number);
  const end = new Date(2000, 0, 1, h, m + 20), e = `${String(end.getHours()).padStart(2, '0')}${String(end.getMinutes()).padStart(2, '0')}`;
  return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({action: 'TEMPLATE', text: 'Эсперанто: 20 минут в Verda Vortaro', details: 'Повторите слова, пройдите урок и скажите пару фраз вслух. ' + location.origin + location.pathname,
    dates: `${ymd}T${t.replace(':', '')}00/${ymd}T${e}00`, recur: 'RRULE:FREQ=DAILY'}).toString(); }
function remindHtml(p) {
  const t = p.set.remind || '19:00';
  return `<p class="sub">Телефон будет каждый день напоминать о занятии. Выберите время и добавьте напоминание в календарь — один раз, дальше оно повторяется само.</p>
   <div class="form"><label>Время занятия<select id="s-remind">${TIMES.map(x => `<option ${x === t ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
   <div class="row"><a href="reminders/${t.replace(':', '')}.ics" target="_blank" rel="noopener" data-remindset><button class="pri" tabindex="-1">Добавить в календарь iPhone</button></a>
   <a href="${esc(gcalLink(t))}" target="_blank" rel="noopener" data-remindset><button class="ghost" tabindex="-1">Google Календарь (Android)</button></a></div>
   <label style="flex-direction:row;align-items:center;gap:10px"><input type="checkbox" id="s-banner" style="width:22px;height:22px" ${p.set.banner !== false ? 'checked' : ''}> Показывать в приложении «Пора заниматься», если цель дня не выполнена</label></div>
   <div class="th"><p><b>iPhone:</b> нажмите кнопку → откроется событие «Эсперанто: 20 минут» → «Добавить в календарь». Если в установленном приложении ничего не происходит, откройте сайт в Safari и нажмите кнопку там.</p>
   <p><b>Android:</b> кнопка «Google Календарь» → «Сохранить». Уведомление придёт в выбранное время каждый день.</p>
   <p class="sub">Чтобы изменить время, удалите старое событие в календаре и добавьте новое.</p></div>`;
}
function remindBanner(p) {
  if (!p.set.remind || p.set.banner === false) return '';
  const [h, m] = p.set.remind.split(':').map(Number), now = new Date(), d = p.days[today()] || 0;
  if (now.getHours() * 60 + now.getMinutes() < h * 60 + m || d >= p.set.goal) return '';
  return `<div class="card" style="display:flex;gap:12px;align-items:center;margin-bottom:12px;border:2px solid var(--acc)"><span style="font-size:26px" aria-hidden="true">⏰</span>
    <span style="flex:1"><b>Пора заниматься!</b><br><span class="sub" style="margin:0">Сегодня ${d} из ${p.set.goal} XP${streak() ? ` · не прервите серию: ${streak()} дн.` : ''}</span></span><a href="#learn"><button class="pri sm" tabindex="-1">Начать</button></a></div>`;
}

/* ---------- настройки ---------- */
V.settings = () => {
  const p = P();
  return head('Профили и настройки') +
   `<h2>Профили на этом устройстве</h2><p class="sub">У каждого свой прогресс и свой словарь. На своём телефоне каждый просто устанавливает приложение — данные не смешиваются.</p>
   <div class="wl">${DB.profiles.map(x => `<div class="w"><b>${esc(x.name)}${x.id === p.id ? ' <span class="badge g">сейчас</span>' : ''}</b><span class="ru">${x.xp} XP</span><span class="acts">${x.id !== p.id ? `<button class="sm" data-prof="${x.id}">Войти</button>` : ''}<button class="ghost sm" data-delprof="${x.id}">Удалить</button></span></div>`).join('')}</div>
   <div class="row" style="margin-top:8px"><button class="ghost" data-newprof>+ Добавить участника</button></div>
   <h2>Учёба</h2><div class="form"><label>Имя<input id="s-name" value="${esc(p.name)}" data-ru maxlength="30"></label>
   <label>Новых слов в день<select id="s-new">${[5, 10, 15, 20, 30].map(n => `<option ${p.set.newPer == n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
   <label>Цель на день (XP)<select id="s-goal">${[20, 50, 100, 150].map(n => `<option ${p.set.goal == n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
   <label style="flex-direction:row;align-items:center;gap:10px"><input type="checkbox" id="s-unlock" style="width:22px;height:22px" ${p.set.unlockAll ? 'checked' : ''}> Открыть все уроки сразу</label></div>
   <h2 id="remind">Напоминания о занятиях</h2>${remindHtml(p)}
   <h2>Резервная копия</h2><p class="sub">Данные хранятся только в этом браузере. Сохраните копию в файл, чтобы перенести прогресс на другое устройство или не потерять его.</p>
   <div class="row"><button class="pri" data-export>Скачать копию</button><label class="ghost" style="display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border:1px solid var(--line);border-radius:12px;cursor:pointer">Загрузить из файла<input type="file" id="s-import" accept=".json,application/json" style="display:none"></label></div>
   <h2>Установка на телефон</h2><div class="th"><p><b>Android (Chrome):</b> меню ⋮ → «Установить приложение» или «Добавить на главный экран».</p><p><b>iPhone (Safari):</b> кнопка «Поделиться» → «На экран Домой».</p><p>После установки приложение работает без интернета.</p></div>
   <h2>О приложении</h2><p class="sub">Verda Vortaro — бесплатный курс эсперанто. Слова, уроки и грамматика составлены по Fundamento de Esperanto и официальному списку корней Baza Radikaro Oficiala. Нашли ошибку — сообщите автору.</p>`;
};
