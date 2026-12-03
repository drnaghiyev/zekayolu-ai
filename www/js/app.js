/* Məktəbim AI — interfeys */
(function (g) {
  'use strict';
  const ZY = g.ZY, E = ZY.E, t = ZY.t, L = (a, b) => ZY.L(a, b), esc = ZY.esc;
  const $ = id => document.getElementById(id);
  let S = ZY.S = E.load();
  ZY.lang = S.lang || 'az';
  const V = { tab: 'home', bookS: null, bookG: 0, q: '', unl: false, pe: 0, er: '', rs: 0, msg: '' };
  let LS = null, RS = null, EX = null, timer = null;
  const PORTAL = 'https://e-derslik.edu.az';
  const CAP = () => (g.Capacitor && g.Capacitor.Plugins) || {};

  /* ---------- Ümumi köməkçilər ---------- */
  const btn = (txt, act, cls) => `<button class="btn ${cls || ''}" onclick="${act}">${txt}</button>`;
  const chip = (txt, cls) => `<span class="chip ${cls || ''}">${txt}</span>`;
  const bar = (pct, cls) => `<div class="bar ${cls || ''}"><i style="width:${Math.max(0, Math.min(100, pct || 0))}%"></i></div>`;
  const subjChip = s => `<span class="chip sb-${s}">${ZY.SUBJ[s].ic} ${ZY.subjName(s)}</span>`;
  const openUrl = u => { const B = CAP().Browser; if (B) B.open({ url: u }); else g.open(u, '_blank', 'noopener'); };
  const link = (u, txt) => `<a class="btn g" href="${u}" target="_blank" rel="noopener" onclick="if(window.Capacitor){event.preventDefault();ZY.A.url('${u}')}">${txt}</a>`;
  function speak(w) {
    const T = CAP().TextToSpeech;
    if (T) { T.speak({ text: w, lang: 'en-US', rate: 0.85 }).catch(() => { }); return; }
    try { const u = new SpeechSynthesisUtterance(w); u.lang = 'en-US'; u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { }
  }
  const canSpeak = () => !!CAP().TextToSpeech || ('speechSynthesis' in g);

  /* ---------- Tapşırıq kartı (məşq və test üçün ümumi) ---------- */
  function newTS(task, mode) { return { task, mode, w: 0, hint: false, sol: false, solved: false, fb: null, given: '', counted: false }; }
  function taskHTML(ts, ctx) {
    const T = ts.task, learn = ts.mode === 'learn', fin = ts.solved || (ts.mode === 'test' && ts.fb);
    let h = `<div class="task"><p class="q">${T.q}</p>`;
    if (T.say && canSpeak()) h += `<p><button class="btn g sm" onclick="ZY.A.say('${esc(T.say).replace(/'/g, '&#39;')}')">🔊 ${t('listen')}</button></p>`;
    if (T.o) h += `<div class="opts">${T.o.map((o, i) => `<button class="opt ${fin && ZY.check(o, T.a) ? 'ok' : ''} ${fin && ts.given === o && !ZY.check(o, T.a) ? 'bad' : ''}" ${fin ? 'disabled' : ''} onclick="ZY.A.pick('${ctx}',${i})">${esc(o)}</button>`).join('')}</div>`;
    else if (!fin) h += `<div class="ans"><input id="ans" class="in" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="${t('yourAns')}" value="${esc(ts.given)}" onkeydown="if(event.key==='Enter')ZY.A.check('${ctx}')">${btn(t('check'), `ZY.A.check('${ctx}')`)}</div><div class="keys">${['−', '/', ',', '²', '°'].map(k => `<button class="key" onclick="ZY.A.key('${k}')">${k}</button>`).join('')}</div>`;
    if (ts.fb) h += `<div class="fb ${ts.fb.ok ? 'ok' : 'no'}" role="status">${ts.fb.m}</div>`;
    if (learn && ts.hint && !ts.solved) h += `<div class="fb hint"><b>${t('hint')}.</b> ${T.h}</div>`;
    if (learn && ts.sol || fin) h += `<div class="sol"><b>${t('solution')}</b><ol>${(T.s || []).map(x => `<li>${x}</li>`).join('')}</ol><p>${t('answer')}: <b>${esc(ZY.showAns(T.a))}</b></p></div>`;
    if (learn && !ts.solved) h += `<div class="row">${ts.hint ? '' : btn(t('hint'), `ZY.A.hint('${ctx}')`, 'g sm')}${ts.sol ? '' : btn(t('showSol'), `ZY.A.sol('${ctx}')`, 'g sm')}${btn(t('easier'), `ZY.A.other('${ctx}')`, 'g sm')}</div>`;
    if (learn && ts.w >= 2 && !ts.solved) { const rs = E.roots(T.id); if (rs.length) h += `<div class="fb gap"><b>🧩 ${t('rootT')}</b><p class="sm">${t('rootNote')}</p><div class="row">${rs.map(id => btn(`${ZY.lessonTitle(id)} · ${ZY.gradeName(ZY.LESSONS[id].gr)}`, `ZY.A.prac('${id}')`, 'g sm')).join('')}</div></div>`; }
    if (ts.w >= 4 && !ts.solved) h += `<p class="mut">${t('breakT')}</p>`;
    return h + '</div>';
  }
  /* Cavabın yoxlanması: true – tapşırıq bitdi */
  function evaluate(ts, v) {
    const T = ts.task; if (!String(v).trim()) return false;
    ts.given = String(v);
    const ok = ZY.check(v, T.a);
    if (ts.mode === 'test') { ts.fb = ok ? { ok: 1, m: t('correct') } : { ok: 0, m: `${t('wrong')} ${t('correctIs')}: <b>${esc(ZY.showAns(T.a))}</b>` }; ts.solved = ok; ts.res = ok; return true; }
    if (!ts.counted) { E.record(T.id, ok && !ts.hint && !ts.sol); ts.counted = true; }
    if (ok) {
      ts.solved = true;
      const xp = ts.w === 0 && !ts.hint && !ts.sol ? 10 : ts.sol ? 2 : 5;
      if (ts.w === 0 && !ts.hint && !ts.sol) S.ind++;
      ts.xp = xp; E.gain(xp);
      ts.fb = { ok: 1, m: `${t('correct')} +${xp} XP` };
      return true;
    }
    ts.w++;
    if (ts.w === 1) { E.nbAdd(T.id, T.seed, v); ts.hint = true; ts.fb = { ok: 0, m: `${t('wrong')} ${t('tryAgain')}` }; }
    else { ts.fb = { ok: 0, m: `${t('wrong')} ${ts.w >= 2 && !ts.sol ? t('showSol') + '?' : ''}` }; if (ts.w >= 3) ts.sol = true; if (ts.w === 2) E.roots(T.id).forEach(E.addGap); }
    return false;
  }

  /* ---------- Giriş / qeydiyyat ---------- */
  function onboard() {
    const lg = `<div class="row">${btn('Azərbaycan', "ZY.A.lang('az')", S.lang === 'ru' ? 'g' : '')}${btn('Русский', "ZY.A.lang('ru')", S.lang === 'ru' ? '' : 'g')}</div>`;
    if (S.gr && S.pin && !V.unl) return `<section class="card hero ob">${lg}<h1>${t('hello')}, ${esc(S.name)}!</h1><p>${ZY.gradeName(S.gr)}</p><label>${t('enterPin')}<input id="pn" class="in" type="password" inputmode="numeric" maxlength="4" autocomplete="off" onkeydown="if(event.key==='Enter')ZY.A.unlock()"></label>${V.pe ? `<p><b>${t('pinWrong')}</b></p>` : ''}<p>${btn(t('login'), 'ZY.A.unlock()')}</p>${profRow()}</section>`;
    return `<section class="card hero ob">${lg}<div class="logo">Məktəbim<b>AI</b></div><h1>${t('welcome')}</h1><p>${t('welcomeNote')}</p>
      <label>${t('name')}<input id="rn" class="in" value="${esc(S.name)}" autocomplete="off"></label>
      <label>${t('grade')}<select id="rg" class="in"><option value="">—</option>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(n => `<option value="${n}" ${S.gr === n ? 'selected' : ''}>${ZY.gradeName(n)}</option>`).join('')}</select></label>
      <label>${t('pinOpt')}<input id="rp" class="in" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label>
      ${V.er ? `<p><b>${V.er}</b></p>` : ''}<p>${btn(t('start'), 'ZY.A.reg()')}</p><p class="mut sm">${t('localOnly')}</p>${profRow()}</section>`;
  }
  /* başqa profillərə keçid düymələri */
  function profRow() { const ps = E.profiles().filter(p => !p.cur && p.gr); return ps.length ? `<p class="sm">${t('otherProf')}</p><div class="row">${ps.map(p => btn(`👤 ${esc(p.name)}`, `ZY.A.profSwitch('${p.id}')`, 'g sm')).join('')}</div>` : ''; }
  const calText = () => { const b = E.breakName(), w = E.schoolWeek(); return b ? b : w === 0 ? t('beforeYear') : w > E.WEEKS ? t('yearOver') : `${E.semester() === 1 ? t('sem1') : t('sem2')} · ${t('weekW')} ${w}`; };
  const weeksText = id => { const [a, b] = ZY.lessonWeeks(id); return `${ZY.lessonSem(id) === 1 ? t('sem1') : t('sem2')} · ${t('weekW')} ${a === b ? a : a + '–' + b}`; };

  /* ---------- Ana səhifə ---------- */
  function home() {
    const p = E.plan(), done = p.items.filter(x => x.done).length, hr = +new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Baku', hour: '2-digit', hour12: false });
    const greet = hr < 12 ? t('gm') : hr < 18 ? t('ga') : t('ge'), due = E.nbDue().length, subs = E.subjects(S.gr);
    const kind = k => ({ rev: t('review'), new: t('newT'), weak: t('weak'), mix: t('review'), gap: t('gapT') }[k]);
    let h = `<section class="card hero"><div class="hrow"><div><h1>${greet}, ${esc(S.name || t('friend'))}!</h1>
      <div class="chips">${chip(ZY.gradeName(S.gr))}${chip(`${t('level')} ${E.level()}`)}${chip(`${S.xp} XP`)}${S.streak.n ? chip(`🔥 ${S.streak.n} ${t('streak')}`) : ''}${chip('📅 ' + calText())}</div></div>
      <div class="ring" style="--p:${Math.round(done / p.items.length * 100)}"><b>${done}/${p.items.length}</b><small>${t('todayPlan')}</small></div></div>
      <ul class="plan">${p.items.map(x => `<li class="${x.done ? 'dn' : ''}" data-s="${ZY.LESSONS[x.id].s}"><span>${x.done ? '✓' : '○'}</span><b>${ZY.subjName(ZY.LESSONS[x.id].s)}</b> · ${ZY.lessonTitle(x.id)} <em>${kind(x.k)}</em></li>`).join('')}</ul>
      ${done === p.items.length ? `<p class="big">${t('planDone')}</p>` : btn(RS && RS.kind === 'plan' ? t('cont') : t('start'), "ZY.A.runPlan()")}</section>`;
    if (due) h += `<section class="card warn"><h2>${t('review')}</h2><p>${due} ${t('reviewDue')}.</p>${btn(t('openNb'), "ZY.A.tab('nb')", 'g')}</section>`;
    if (!S.diag && S.gr > 1) h += `<section class="card warn"><h2>🧭 ${t('diagT')}</h2><p>${t('diagNote')}</p>${btn(t('diagStart'), 'ZY.A.diag()')}</section>`;
    if (S.gaps.length) h += `<section class="card"><h2>🧩 ${t('gapsT')}</h2><p class="mut sm">${t('gapsNote')}</p><ul class="plain">${S.gaps.slice(0, 6).map(id => `<li>${subjChip(ZY.LESSONS[id].s)} ${ZY.lessonTitle(id)} · ${ZY.gradeName(ZY.LESSONS[id].gr)} ${btn(t('practice'), `ZY.A.prac('${id}')`, 'g sm')}</li>`).join('')}</ul></section>`;
    { const w = E.schoolWeek(), bs = E.bsqSubjects(S.gr); if (bs.length && ((w >= E.SEM1 - 2 && w <= E.SEM1) || w >= E.WEEKS - 3) && w <= E.WEEKS) h += `<section class="card warn"><h2>📝 ${t('bsqSoon')}</h2><p>${t('bsqNote')}</p><div class="row">${bs.map(s => btn(`${ZY.SUBJ[s].ic} ${ZY.subjName(s)}`, `ZY.A.bsq('${s}')`, 'g sm')).join('')}</div></section>`; }
    h += `<section class="card"><h2>${t('curLesson')}</h2><p class="mut sm">${t('curNote')}</p><div class="cur">${subs.map(s => { const id = E.nextLesson(s, S.gr), ah = id ? null : E.aheadLesson(s, S.gr); return id ? `<button class="curb" onclick="ZY.A.lesson('${id}')">${subjChip(s)}<b>${ZY.lessonTitle(id)}</b><small>${t('unit')}: ${L(...ZY.BOOK[s][S.gr][ZY.LESSONS[id].u].title)}</small></button>` : ah ? `<button class="curb ahead" onclick="ZY.A.lesson('${ah}')">${subjChip(s)}<b>${ZY.lessonTitle(ah)}</b><small>⏩ ${t('aheadT')}</small></button>` : `<div class="curb done">${subjChip(s)}<b>✓ ${t('done')}</b></div>`; }).join('')}</div></section>`;
    h += `<section class="card"><h2>${t('knowledge')}</h2>${subs.map(s => { const m = E.subjMastery(s, S.gr), ls = ZY.gradeLessons(S.gr, s), d = ls.filter(id => E.lessonState(id).st === 2).length; return `<div class="km"><div class="kmh">${subjChip(s)}<span>${d}/${ls.length} ${t('lessons')}${m === null ? ` · <i class="mut">${t('assessing')}</i>` : ` · <b>${m}%</b>`}</span></div>${bar(d / ls.length * 100)}</div>`; }).join('')}</section>`;
    h += achHTML();
    return h;
  }
  function achHTML() { return `<section class="card"><h2>${t('ach')}</h2><div class="ach">${E.achievements().map(a => `<span class="chip ${a[2] ? 'on' : 'off'}">${a[2] ? a[0] : '🔒'} ${a[1]}</span>`).join('')}</div></section>`; }

  /* ---------- Dərslik (mündəricat) ---------- */
  function book() {
    const gr = V.bookG || S.gr, subs = E.subjects(gr); if (!subs.includes(V.bookS)) V.bookS = subs[0];
    const s = V.bookS, q = V.q.trim().toLocaleLowerCase('az');
    let h = `<section class="card"><div class="hrow"><h1>${t('book')}</h1><select class="in sel" onchange="ZY.A.bookG(this.value)">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(n => `<option value="${n}" ${gr === n ? 'selected' : ''}>${ZY.gradeName(n)}</option>`).join('')}</select></div>
      <div class="tabs">${subs.map(x => `<button class="tab ${x === s ? 'on' : ''}" onclick="ZY.A.bookS('${x}')">${ZY.SUBJ[x].ic} ${ZY.subjName(x)}</button>`).join('')}</div>
      <input class="in" type="search" placeholder="🔍 ${t('search')}" value="${esc(V.q)}" oninput="ZY.A.search(this.value)"></section>`;
    let any = false; const own = gr === S.gr, all = ZY.gradeLessons(gr, s);
    if (own) h += `<section class="card"><h2>📍 ${t('whereT')}</h2><p class="mut sm">${t('whereNote')}</p><select class="in" onchange="ZY.A.setCov('${s}',this.value)"><option value="">${t('whereAuto')} (${calText()})</option>${all.map((id, i) => `<option value="${id}" ${S.cov[s + gr] === id ? 'selected' : ''}>${i + 1}. ${esc(ZY.lessonTitle(id))}</option>`).join('')}</select></section>`;
    (ZY.BOOK[s][gr] || []).forEach((u, ui) => {
      const ls = u.lessons.filter(id => !q || ZY.lessonTitle(id).toLocaleLowerCase('az').includes(q));
      if (!ls.length) return; any = true;
      h += `<section class="card unit"><div class="hrow"><h2><span class="un">${ui + 1}</span>${L(...u.title)}</h2>${gr >= 2 ? btn('📝 ' + t('ksqBtn'), `ZY.A.ksq('${s}',${gr},${ui})`, 'g sm') : ''}</div><ol class="les">${ls.map(id => { const st = E.lessonState(id), m = E.mastery(id), cv = own ? E.isCovered(id) : gr < S.gr; return `<li class="st${st.st} ${cv ? '' : 'nc'}"><div><b>${ZY.lessonTitle(id)}</b><small>${weeksText(id)} · ${cv ? '✔ ' + t('covT') : '⏩ ' + t('notCovT')}</small><small>${st.st === 2 ? `✓ ${t('mark')}: ${st.mark} · ${st.best}%` : st.st === 1 ? t('started') : t('notStarted')}${m !== null ? ` · ${t('accuracy')} ${m}%` : ''}</small></div><div class="row">${btn(st.st === 2 ? t('repeat') : t('startLesson'), `ZY.A.lesson('${id}')`, 'sm')}${btn(t('practice'), `ZY.A.prac('${id}')`, 'g sm')}</div></li>`; }).join('')}</ol></section>`;
    });
    if (!any) h += `<section class="card"><p class="mut">${t('noRes')}</p></section>`;
    h += `<section class="card"><h2>${t('official')}</h2><p class="mut">${t('officialNote')}</p>${link(PORTAL, t('openPortal'))}</section>`;
    return h;
  }

  /* ---------- Dərs (sinifdəki kimi mərhələlər) ---------- */
  const STAGES = ['stIntro', 'stTheory', 'stExample', 'stPractice', 'stTest', 'stEnd'];
  function startLesson(id) {
    const st = S.L[id] || (S.L[id] = { st: 0, best: 0, mark: 0, att: 0 }); if (st.st === 0) st.st = 1; st.att++; E.save();
    LS = { id, st: 0, warm: ZY.makeTask(id, ZY.newSeed()), ex: ZY.makeTask(id, ZY.newSeed()), exStep: 1, pr: [0, 1, 2, 3].map(() => ZY.newSeed()), pi: 0, ts: null, te: [0, 1, 2, 3, 4].map(() => ZY.newSeed()), ti: 0, res: [] };
  }
  function lessonV() {
    if (!LS) { V.tab = 'book'; return book(); }
    const l = ZY.LESSONS[LS.id], u = ZY.BOOK[l.s][l.gr][l.u];
    let h = `<section class="card"><div class="crumb">${subjChip(l.s)}${chip(ZY.gradeName(l.gr))}${chip(L(...u.title))}</div><h1>${ZY.lessonTitle(LS.id)}</h1>
      <ol class="steps">${STAGES.map((k, i) => `<li class="${i < LS.st ? 'dn' : i === LS.st ? 'on' : ''}">${t(k)}</li>`).join('')}</ol></section><section class="card">`;
    if (LS.st === 0) h += `<h2>${t('introQ')}</h2><p class="lead">${ZY.lessonTitle(LS.id)}</p><div class="fb hint"><b>${t('warm')}</b><p class="q">${LS.warm.q}</p><p class="mut">${t('warmNote')}</p></div>${btn(t('next') + ' →', 'ZY.A.lnext()')}`;
    else if (LS.st === 1) h += `<h2>${t('ruleT')}</h2><p class="lead">${ZY.theory(LS.id)}</p><p class="mut sm">${t('officialNote')}</p><div class="row">${btn(t('next') + ' →', 'ZY.A.lnext()')}${link(PORTAL, '📗 ' + t('official'))}</div>`;
    else if (LS.st === 2) { const T = LS.ex, n = (T.s || []).length; h += `<h2>${t('stExample')}</h2><p class="q">${T.q}</p><div class="sol"><ol>${(T.s || []).slice(0, LS.exStep).map(x => `<li>${x}</li>`).join('')}</ol>${LS.exStep >= n ? `<p>${t('answer')}: <b>${esc(ZY.showAns(T.a))}</b></p>` : ''}</div>${LS.exStep < n ? btn(t('nextStep'), 'ZY.A.exStep()', 'g') : btn(t('next') + ' →', 'ZY.A.lnext()')}`; }
    else if (LS.st === 3) { if (!LS.ts) LS.ts = newTS(ZY.makeTask(LS.id, LS.pr[LS.pi]), 'learn'); h += `<h2>${t('stPractice')} · ${t('taskN')} ${LS.pi + 1} / ${LS.pr.length}</h2>${taskHTML(LS.ts, 'L')}${LS.ts.solved ? btn(t('next') + ' →', 'ZY.A.lpnext()') : ''}`; }
    else if (LS.st === 4) { if (!LS.ts) LS.ts = newTS(ZY.makeTask(LS.id, LS.te[LS.ti]), 'test'); h += `<h2>${t('stTest')} · ${LS.ti + 1} / ${LS.te.length}</h2><p class="mut sm">${t('testNote')}</p>${taskHTML(LS.ts, 'L')}${LS.ts.fb ? btn(t('next') + ' →', 'ZY.A.ltnext()') : ''}`; }
    else {
      const pct = Math.round(LS.res.filter(Boolean).length / LS.res.length * 100), mk = E.mark(pct), pass = pct >= 60;
      h += `<div class="result"><div class="mk m${mk}">${mk}</div><div><h2>${pass ? t('passed') : t('notPassed')}</h2><p>${t('score')}: <b>${pct}%</b> (${LS.res.filter(Boolean).length} / ${LS.res.length})</p></div></div>
        <div class="row">${pass ? (() => { const nx = E.nextLesson(l.s, l.gr); return nx ? btn(t('nextLesson') + ' →', `ZY.A.lesson('${nx}')`) : ''; })() : ''}${btn(t('repeatLesson'), `ZY.A.lesson('${LS.id}')`, pass ? 'g' : '')}${btn(t('practice'), `ZY.A.prac('${LS.id}')`, 'g')}${btn(t('toBook'), "ZY.A.tab('book')", 'g')}</div>`;
    }
    return h + '</section>';
  }
  function finishLesson() {
    const pct = Math.round(LS.res.filter(Boolean).length / LS.res.length * 100), st = S.L[LS.id], mk = E.mark(pct);
    if (pct >= 60) st.st = 2; st.best = Math.max(st.best || 0, pct); st.mark = Math.max(st.mark || 0, pct >= 60 ? mk : 0) || mk;
    E.gain(pct >= 60 ? 20 + mk * 2 : 5); S.plan = S.plan && S.plan.d === ZY.today() ? S.plan : null; E.save();
  }

  /* ---------- Məşq / plan / təkrar (tapşırıq axını) ---------- */
  function runV() {
    if (!RS) return home();
    if (RS.end) return `<section class="card"><h1>${RS.title}</h1><p class="big">${RS.kind === 'plan' ? t('planDone') : t('done')}</p><p>${t('solved')}: ${RS.n}</p>${btn(t('home'), "ZY.A.tab('home')")}</section>`;
    const T = RS.ts.task, l = ZY.LESSONS[T.id];
    return `<section class="card"><div class="hrow"><h1>${RS.title}</h1>${RS.kind === 'plan' ? chip(`${RS.i + 1} / ${RS.q.length}`) : chip(`${t('solved')}: ${RS.n}`)}</div>
      <div class="crumb">${subjChip(l.s)}${chip(ZY.lessonTitle(T.id))}${RS.q && RS.q[RS.i] && RS.q[RS.i].k === 'rev' ? chip(t('review'), 'warnc') : ''}</div>
      ${taskHTML(RS.ts, 'R')}<div class="row">${RS.ts.solved || RS.ts.sol ? btn(t('next') + ' →', 'ZY.A.rnext()') : btn(t('skip'), 'ZY.A.rskip()', 'g sm')}</div></section>`;
  }
  function runPick() {
    if (RS.kind === 'prac') { RS.ts = newTS(ZY.makeTask(RS.id, ZY.newSeed()), 'learn'); return; }
    while (RS.i < RS.q.length && RS.q[RS.i].done) RS.i++;
    if (RS.i >= RS.q.length) { RS.end = true; return; }
    const it = RS.q[RS.i]; RS.ts = newTS(ZY.makeTask(it.id, it.seed), 'learn');
  }

  /* ---------- İmtahan ---------- */
  function examV() {
    if (!EX) {
      const gr = V.exG || S.gr;
      return `<section class="card hero"><h1>${t('examTitle')}</h1><p>${t('examNote')}</p>${gr === 9 || gr === 11 ? `<p class="sm">${t('examFinal')}</p>` : ''}
        <label>${t('examGrade')}<select class="in" onchange="ZY.A.exG(this.value)">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(n => `<option value="${n}" ${gr === n ? 'selected' : ''}>${ZY.gradeName(n)}</option>`).join('')}</select></label>
        <div class="row">${[10, 20, 30].map(n => btn(`${n} ${L('sual', 'вопр.')} · ${Math.round(n * 1.5)} ${t('min')}`, `ZY.A.exStart(${n})`, n === 20 ? '' : 'g')).join('')}</div></section>
        ${(() => { const bs = E.bsqSubjects(S.gr); return `<section class="card"><h2>📝 ${t('bsqT')}</h2><p class="mut sm">${bs.length ? t('bsqRule') : t('bsqNone')}</p>${bs.length ? `<div class="row">${bs.map(s => btn(`${ZY.SUBJ[s].ic} ${ZY.subjName(s)}`, `ZY.A.bsq('${s}')`, 'g sm')).join('')}</div>` : ''}<h2>📗 ${t('ksqT')}</h2><p class="mut sm">${t('ksqNote')}</p>${btn(t('book'), "ZY.A.tab('book')", 'g sm')}</section>`; })()}
        ${S.gr > 1 ? `<section class="card"><h2>🧭 ${t('diagT')}</h2><p class="mut sm">${t('diagNote')}</p>${btn(t('diagStart'), 'ZY.A.diag()', 'g sm')}${S.diag ? ` <span class="mut sm">${t('lastT')}: ${S.diag}</span>` : ''}</section>` : ''}
        ${(S.ex || []).length ? `<section class="card"><h2>${L('Əvvəlki imtahanlar', 'Прошлые экзамены')}</h2><ul class="plain">${S.ex.slice(-8).reverse().map(x => `<li>${x.d} · ${esc(x.t || t('exam'))} · ${ZY.gradeName(x.gr)} · <b>${x.p}%</b> · ${t('mark')} ${E.mark(x.p)}</li>`).join('')}</ul></section>` : ''}`;
    }
    if (EX.done) {
      const ok = EX.q.filter(x => x.ok).length, pct = Math.round(ok / EX.q.length * 100), by = {};
      EX.q.forEach(x => { const s = ZY.LESSONS[x.task.id].s; by[s] = by[s] || [0, 0]; by[s][1]++; if (x.ok) by[s][0]++; });
      const gapsFound = EX.kind === 'diag' ? [...new Set(EX.q.filter(x => !x.ok).map(x => x.task.id))] : [];
      return `<section class="card"><h1>${t('examRes')}: ${esc(EX.title)}</h1><div class="result"><div class="mk m${E.mark(pct)}">${E.mark(pct)}</div><div><p class="big">${pct}%</p><p>${ok} / ${EX.q.length}</p></div></div>
        <h2>${t('bySubj')}</h2>${Object.keys(by).map(s => `<div class="km"><div class="kmh">${subjChip(s)}<span>${by[s][0]} / ${by[s][1]}</span></div>${bar(by[s][0] / by[s][1] * 100)}</div>`).join('')}
        ${EX.kind === 'diag' ? `<h2>🧩 ${t('gapsT')}</h2>${gapsFound.length ? `<p class="mut sm">${t('diagGaps')}</p><ul class="plain">${gapsFound.map(id => `<li>${subjChip(ZY.LESSONS[id].s)} ${ZY.lessonTitle(id)} · ${ZY.gradeName(ZY.LESSONS[id].gr)} ${btn(t('practice'), `ZY.A.prac('${id}')`, 'g sm')}</li>`).join('')}</ul>` : `<p>${t('noGaps')}</p>`}` : ''}
        <div class="row">${btn(t('newExam'), 'ZY.A.exNew()')}</div></section>
        <section class="card"><h2>${t('reviewAns')}</h2><ol class="rev">${EX.q.map(x => `<li class="${x.ok ? 'ok' : 'no'}"><p>${x.task.q}</p><p class="sm">${t('yourAns')}: <b>${esc(x.ans || '—')}</b> · ${t('correctIs')}: <b>${esc(ZY.showAns(x.task.a))}</b></p></li>`).join('')}</ol></section>`;
    }
    const x = EX.q[EX.i], T = x.task;
    return `<section class="card"><div class="hrow"><h1>${esc(EX.title)} · ${EX.i + 1} / ${EX.q.length}</h1><span class="chip timer" id="timer">${fmtT(EX.end - Date.now())}</span></div>
      <div class="dots">${EX.q.map((y, i) => `<button class="d ${y.ans ? 'a' : ''} ${i === EX.i ? 'on' : ''}" onclick="ZY.A.exGo(${i})" aria-label="${i + 1}">${i + 1}</button>`).join('')}</div>
      <div class="crumb">${subjChip(ZY.LESSONS[T.id].s)}</div><div class="task"><p class="q">${T.q}</p>
      ${T.o ? `<div class="opts">${T.o.map((o, i) => `<button class="opt ${x.ans === o ? 'sel' : ''}" onclick="ZY.A.exPick(${i})">${esc(o)}</button>`).join('')}</div>` : `<div class="ans"><input id="ans" class="in" autocomplete="off" value="${esc(x.ans)}" oninput="ZY.A.exType(this.value)" onkeydown="if(event.key==='Enter')ZY.A.exGo(${EX.i + 1})"></div><div class="keys">${['−', '/', ',', '²', '°'].map(k => `<button class="key" onclick="ZY.A.key('${k}');ZY.A.exType(document.getElementById('ans').value)">${k}</button>`).join('')}</div>`}</div>
      <div class="row">${EX.i > 0 ? btn('← ' + t('back'), `ZY.A.exGo(${EX.i - 1})`, 'g') : ''}${EX.i < EX.q.length - 1 ? btn(t('next') + ' →', `ZY.A.exGo(${EX.i + 1})`) : ''}${btn(t('finish'), 'ZY.A.exFin()', EX.i === EX.q.length - 1 ? '' : 'g')}</div></section>`;
  }
  const fmtT = ms => { const s = Math.max(0, Math.round(ms / 1000)); return `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  function exFinish() {
    if (!EX || EX.done) return;
    EX.q.forEach(x => { x.ok = ZY.check(x.ans || '', x.task.a); E.record(x.task.id, x.ok); if (!x.ok) E.nbAdd(x.task.id, x.task.seed, x.ans); });
    EX.done = true; clearInterval(timer);
    const pct = Math.round(EX.q.filter(x => x.ok).length / EX.q.length * 100);
    (S.ex = S.ex || []).push({ d: ZY.today(), gr: EX.gr, p: pct, n: EX.q.length, t: EX.title }); if (S.ex.length > 30) S.ex.shift();
    if (EX.kind === 'diag') { S.diag = ZY.today(); EX.q.filter(x => !x.ok).forEach(x => E.addGap(x.task.id)); S.plan = null; }
    E.gain(Math.round(pct / 5)); E.save();
  }

  /* ---------- Səhvlər dəftəri ---------- */
  function nbV() {
    const ks = Object.keys(S.nb).filter(k => ZY.LESSONS[S.nb[k].id]).sort((a, b) => (S.nb[a].due > S.nb[b].due ? 1 : -1)), due = E.nbDue();
    let h = `<section class="card"><h1>${t('nbTitle')}</h1><p class="mut">${t('nbNote')}</p>${due.length ? btn(`${t('repeat')} (${due.length})`, 'ZY.A.runRev()') : ''}</section>`;
    if (!ks.length) return h + `<section class="card"><p>${t('nbEmpty')}</p></section>`;
    return h + ks.slice(0, 60).map(k => { const e = S.nb[k], T = ZY.makeTask(e.id, e.seed), d = e.due <= ZY.today(); return `<section class="card nb ${d ? 'due' : ''}"><div class="crumb">${subjChip(ZY.LESSONS[e.id].s)}${chip(ZY.lessonTitle(e.id))}${chip(`${t('stage')} ${e.stage + 1}/5`)}</div><p class="q">${T.q}</p><p class="sm">${t('yourAns')}: <b>${esc(e.last)}</b> · ${t('correctIs')}: <b>${esc(ZY.showAns(T.a))}</b> · ${t('errCount')}: ${e.n}</p><p class="mut sm">${d ? t('due') : `${t('nextRev')}: ${e.due}`}</p></section>`; }).join('');
  }

  /* ---------- Daha çox ---------- */
  function moreV() {
    const it = [['wb', '🖍️', 'board'], ['gm', '🧩', 'games'], ['words', '🔤', 'words'], ['pr', '👪', 'parent'], ['set', '⚙️', 'settings']];
    return `<section class="card"><h1>${t('more')}</h1><div class="grid2">${it.map(x => `<button class="tile" onclick="ZY.A.tab('${x[0]}')"><b>${x[1]}</b>${t(x[2])}</button>`).join('')}</div></section>`;
  }

  /* ---------- Valideyn ---------- */
  function parentV() {
    const d = ZY.today(), days = [6, 5, 4, 3, 2, 1, 0].map(i => ZY.addDays(d, -i)), mx = Math.max(5, ...days.map(x => S.days[x] || 0));
    const ld = Object.keys(S.L).filter(id => S.L[id].st === 2 && ZY.LESSONS[id]), marks = ld.map(id => S.L[id].mark).filter(Boolean), avg = marks.length ? (marks.reduce((a, b) => a + b, 0) / marks.length).toFixed(1).replace('.', ',') : '—';
    const tot = Object.values(S.M).reduce((a, m) => [a[0] + m.ok, a[1] + m.n], [0, 0]), acc = tot[1] ? Math.round(tot[0] / tot[1] * 100) + '%' : '—';
    const weak = Object.keys(S.M).filter(id => ZY.LESSONS[id] && (E.mastery(id) ?? 100) < 60);
    const wd = L(['B.e', 'Ç.a', 'Ç', 'C.a', 'C', 'Ş', 'B'], ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']);
    return `<section class="card"><h1>${t('prTitle')}</h1><p class="mut sm">${t('prNote')}</p>
      <div class="stats"><div><b>${S.xp}</b><small>${t('totalXp')}</small></div><div><b>${ld.length}</b><small>${t('lessonsDone')}</small></div><div><b>${avg}</b><small>${t('avgMark')}</small></div><div><b>${acc}</b><small>${t('accuracy')}</small></div><div><b>${S.streak.n}</b><small>${t('streakT')}</small></div><div><b>${Object.keys(S.nb).length}</b><small>${t('mistakes')}</small></div></div></section>
      <section class="card"><h2>${t('week')}</h2><div class="week">${days.map(x => { const n = S.days[x] || 0, wi = (new Date(x + 'T12:00:00Z').getUTCDay() + 6) % 7; return `<div><span class="wv">${n}</span><i style="height:${Math.round(n / mx * 100)}%"></i><small>${wd[wi]}</small></div>`; }).join('')}</div><p class="mut sm">${t('tasksDone')}</p></section>
      <section class="card"><h2>${t('subjects')}</h2>${E.subjects(S.gr).map(s => { const m = E.subjMastery(s, S.gr); return `<div class="km"><div class="kmh">${subjChip(s)}<span>${m === null ? `<i class="mut">${t('assessing')}</i>` : m + '%'}</span></div>${bar(m || 0)}</div>`; }).join('')}
      <h2>📍 ${t('whereT')}</h2><ul class="plain">${E.subjects(S.gr).map(s => { const i = E.coveredIdx(s, S.gr), ls = ZY.gradeLessons(S.gr, s); return `<li>${subjChip(s)} ${i >= 0 ? `${i + 1}/${ls.length} · ${ZY.lessonTitle(ls[i])}` : t('notYet')} <span class="mut sm">(${E.isManual(s, S.gr) ? t('manualT') : t('whereAuto')})</span></li>`; }).join('')}</ul>
      ${S.gaps.length ? `<h2>🧩 ${t('gapsT')}</h2><ul class="plain">${S.gaps.slice(0, 8).map(id => `<li>${subjChip(ZY.LESSONS[id].s)} ${ZY.lessonTitle(id)} · ${ZY.gradeName(ZY.LESSONS[id].gr)}</li>`).join('')}</ul>` : ''}
      <h2>${t('weakList')}</h2>${weak.length ? `<ul class="plain">${weak.slice(0, 12).map(id => `<li>${subjChip(ZY.LESSONS[id].s)} ${ZY.lessonTitle(id)} — ${E.mastery(id)}% ${btn(t('practice'), `ZY.A.prac('${id}')`, 'g sm')}</li>`).join('')}</ul>` : `<p class="mut">${t('noWeak')}</p>`}</section>
      <section class="card"><h2>📤 ${t('reportT')}</h2><p class="mut sm">${t('reportNote')}</p><textarea id="rp" class="in" rows="9" readonly>${esc(E.report())}</textarea><div class="row">${btn(t('copy'), 'ZY.A.repCopy()', 'g sm')}${btn('WhatsApp', 'ZY.A.repWa()', 'g sm')}</div><p id="rpm" class="mut sm"></p></section>`;
  }

  /* ---------- Ayarlar ---------- */
  function settingsV() {
    const native = !!CAP().LocalNotifications, sel = (k, arr, lab) => `<select class="in" onchange="ZY.A.set('${k}',this.value)">${arr.map(x => `<option value="${x[0]}" ${String(S[k]) === String(x[0]) ? 'selected' : ''}>${x[1]}</option>`).join('')}</select>`;
    return `<section class="card"><h1>${t('settings')}</h1>
      <h2>👥 ${t('profT')}</h2><div class="row">${E.profiles().map(p => p.cur ? chip(`👤 ${esc(p.name)} · ${p.gr ? ZY.gradeName(p.gr) : '—'}`, 'on') : btn(`👤 ${esc(p.name)}`, `ZY.A.profSwitch('${p.id}')`, 'g sm')).join('')}${btn('＋ ' + t('profAdd'), 'ZY.A.profAdd()', 'g sm')}</div><p class="mut sm">${t('profNote')}</p>
      <label>${t('name')}<input class="in" value="${esc(S.name)}" onchange="ZY.A.set('name',this.value)"></label>
      <label>${t('grade')}${sel('gr', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(n => [n, ZY.gradeName(n)]))}</label>
      <label>${t('language')} / Язык${sel('lang', [['az', 'Azərbaycan'], ['ru', 'Русский']])}</label>
      <label>${t('daily')}${sel('min', [15, 30, 45, 60].map(n => [n, `${n} ${t('min')}`]))}</label>
      <label>${t('theme')}${sel('theme', [['', t('auto')], ['light', t('light')], ['dark', t('dark')]])}</label>
      <label>${t('pin')}<div class="row"><input id="sp" class="in pin" type="password" inputmode="numeric" maxlength="4" placeholder="${S.pin ? '••••' : '—'}">${btn(t('save'), 'ZY.A.setPin()', 'g sm')}${S.pin ? btn(t('pinDel'), 'ZY.A.delPin()', 'g sm') + btn(t('lock'), 'ZY.A.lock()', 'g sm') : ''}</div></label>${V.msg ? `<p class="mut">${V.msg}</p>` : ''}</section>
      <section class="card"><h2>${t('remind')}</h2><label class="ck"><input type="checkbox" ${S.rm.on ? 'checked' : ''} onchange="ZY.A.rm('on',this.checked?1:0)"> ${t('remindOn')}</label>
      <label>${t('remindAt')}<input class="in pin" type="time" value="${S.rm.t}" onchange="ZY.A.rm('t',this.value)"></label>${btn(t('test'), 'ZY.A.rmTest()', 'g sm')}<p class="mut sm">${native ? t('remindNative') : t('remindWeb')}</p></section>
      <section class="card"><h2>${t('backup')}</h2><p class="mut sm">${t('backupNote')}</p><textarea id="bk" class="in" rows="3">${E.exportText()}</textarea><div class="row">${btn(t('copy'), 'ZY.A.copyBk()', 'g sm')}${btn(t('restore'), 'ZY.A.restore()', 'g sm')}</div><p id="bkm" class="mut sm"></p></section>
      <section class="card"><h2>${t('share')}</h2><p class="mut sm">${t('shareNote')}</p><input class="in" readonly value="${ZY.dlink()}" onfocus="this.select()"><div class="row">${btn(t('copy'), 'ZY.A.copyLink()', 'g sm')}</div><p id="shm" class="mut sm"></p></section>
      <section class="card"><h2>${t('about')}</h2><p class="mut">${t('aboutText')}</p><p class="mut sm">${t('version')}: ${ZY.ver()}</p>${btn(V.rs ? t('sure') : t('reset'), 'ZY.A.reset()', 'g sm danger')}</section>
      <section class="card"><h2>📅 ${t('calT')}</h2><p class="mut sm">${t('calNote')}</p><p>${calText()}</p></section>`;
  }

  /* ---------- Lövhə ---------- */
  const WB = { col: '#5b5ce6', a: 2, b: 3, r: 11, n: 0, s: 0, dr: null };
  function wsteps() { const { a, b, r } = WB, f = ZY.m.fmt; if (!a) return [L('a sıfırdan fərqli olmalıdır', 'a не должно быть нулём')]; const d = r - b, x = d / a, sg = b < 0 ? '−' : '+'; return [`${f(a)}x ${sg} ${Math.abs(b)} = ${f(r)}`, `${f(a)}x = ${f(r)} ${b < 0 ? '+' : '−'} ${Math.abs(b)} = ${f(d)}`, `x = ${f(d)} : ${f(a)} = ${f(x)}`, `${L('Yoxlama', 'Проверка')}: ${f(a)} · ${f(x)} ${sg} ${Math.abs(b)} = ${f(a * x + b)}`]; }
  function wbV() {
    const st = wsteps(), n = Math.min(WB.n, st.length - 1), inp = k => `<input class="in num" type="number" value="${WB[k]}" onchange="ZY.A.wbSet('${k}',this.value)">`;
    return `<section class="card"><h1>${t('wbTitle')}</h1><p class="mut">${t('wbNote')}</p><p class="eq">${inp('a')} x + ${inp('b')} = ${inp('r')}</p>${btn(t('steps'), 'ZY.A.wbGo()')}
      ${WB.s ? st.slice(0, n + 1).map(x => `<div class="fb hint">${x}</div>`).join('') + (n < st.length - 1 ? btn(t('nextStep'), 'ZY.A.wbNext()', 'g') : '') : ''}</section>
      <section class="card"><h2>${t('draw')}</h2><div class="row">${['#5b5ce6', '#f0556a', '#0fb58d', '#ffb84d', '#141838'].map(c => `<button class="dot ${WB.col === c ? 'on' : ''}" style="background:${c}" aria-label="color" onclick="ZY.A.wbCol('${c}')"></button>`).join('')}</div>
      <canvas id="cv" width="800" height="460"></canvas><div class="row">${btn(t('undo'), 'ZY.A.wbUndo()', 'g sm')}${btn(t('clear'), 'ZY.A.wbClear()', 'g sm')}</div></section>`;
  }
  function wbInit() {
    const cv = $('cv'); if (!cv) return; const x = cv.getContext('2d'); x.lineWidth = 4; x.lineCap = x.lineJoin = 'round';
    const dr = () => { x.clearRect(0, 0, 800, 460); (S.wb || []).forEach(s => { x.strokeStyle = s.c; x.beginPath(); s.p.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); if (s.p.length === 1) x.lineTo(s.p[0][0] + 0.1, s.p[0][1]); x.stroke(); }); };
    let cur = null; const pt = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * 800 / r.width), Math.round((e.clientY - r.top) * 460 / r.height)]; };
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); cur = { c: WB.col, p: [pt(e)] }; (S.wb = S.wb || []).push(cur); if (S.wb.length > 300) S.wb.shift(); dr(); };
    cv.onpointermove = e => { if (cur) { cur.p.push(pt(e)); dr(); } };
    cv.onpointerup = cv.onpointercancel = () => { if (cur) { cur = null; E.save(); } };
    WB.dr = dr; dr();
  }

  /* ---------- Oyunlar ---------- */
  const GM = { q: null, f: '', ok: 0, m: null, mt: null };
  function gseq() { const l = S.gl || 1, R = ZY.rng(ZY.newSeed()), geo = l >= 3 && R.chance(0.4), s = R.i(1, 6), d = geo ? R.i(2, 3) : R.i(1, 3 + l * 2), tt = []; let v = s; for (let i = 0; i < 6; i++) { tt.push(v); v = geo ? v * d : v + (l >= 4 && i % 2 ? d + 1 : d); } GM.q = { t: tt.slice(0, 5), a: tt[5] }; GM.f = ''; }
  function gmem() { const e = ['🍎', '🚀', '🎈', '🐱', '⭐', '🌙'], c = ZY.rng(ZY.newSeed()).shuf(e.concat(e)); GM.m = { c, o: [], f: [], mv: 0 }; }
  function mentalNew() { const R = ZY.rng(ZY.newSeed()), lv = Math.min(3, Math.ceil((S.gr || 1) / 4)), op = R.pick(lv === 1 ? ['+', '−'] : ['+', '−', '·']), a = R.i(2, lv === 1 ? 20 : 50), b = R.i(2, op === '·' ? 12 : lv === 1 ? 20 : 50); const [x, y] = op === '−' && b > a ? [b, a] : [a, b]; GM.mt.q = { s: `${x} ${op} ${y}`, a: op === '+' ? x + y : op === '−' ? x - y : x * y }; }
  function gamesV() {
    if (!GM.q) gseq(); if (!GM.m) gmem(); const m = GM.m, up = i => m.o.includes(i) || m.f.includes(i), mt = GM.mt;
    return `<section class="card"><h1>${t('games')}</h1><h2>${t('seq')} · ${t('level')} ${S.gl || 1}</h2><p class="seq">${GM.q.t.join(', ')}, ?</p>${GM.f ? `<div class="fb ${GM.ok ? 'ok' : 'no'}">${GM.f}</div>` : ''}<div class="ans"><input id="gs" class="in num" type="number" onkeydown="if(event.key==='Enter')ZY.A.gs()">${btn(t('check'), 'ZY.A.gs()')}</div></section>
      <section class="card"><h2>${t('mental')}</h2><p class="mut sm">${t('mentalNote')} ${t('best')}: <b>${S.mb || 0}</b></p>${mt && mt.on ? `<div class="hrow"><p class="seq">${mt.q.s} = ?</p><span class="chip timer" id="mtime">${Math.max(0, Math.ceil((mt.end - Date.now()) / 1000))}</span></div><div class="ans"><input id="mi" class="in num" type="number" inputmode="numeric" onkeydown="if(event.key==='Enter')ZY.A.mAns()">${btn('✓', 'ZY.A.mAns()')}</div><p>${t('solved')}: <b>${mt.n}</b></p>` : `${mt ? `<p class="big">${t('solved')}: ${mt.n}</p>` : ''}${btn(t('start'), 'ZY.A.mStart()')}`}</section>
      <section class="card"><h2>${t('memory')}</h2><p class="mut sm">${t('moves')}: ${m.mv}</p><div class="mem">${m.c.map((e, i) => `<button class="mc ${up(i) ? 'up' : ''}" onclick="ZY.A.flip(${i})">${up(i) ? e : '?'}</button>`).join('')}</div>${m.f.length === m.c.length ? `<p><b>${t('allFound')}</b></p>` : ''}${btn(t('restart'), 'ZY.A.memNew()', 'g sm')}</section>`;
  }

  /* ---------- Söz kartları ---------- */
  const W = { i: -1, s: 0, list: null };
  function wordsList() { if (!W.list) { const tps = Object.keys(ZY.VOC), lv = Math.min(tps.length, 4 + (S.gr || 1)); W.list = [].concat(...tps.slice(0, lv).map(k => ZY.VOC[k])); } return W.list; }
  function wpick() { const ws = wordsList(), bx = S.lw || {}; let min = 9, c = []; ws.forEach((w, i) => { const b = bx[w[0]] || 0; if (b < min) { min = b; c = [i]; } else if (b === min) c.push(i); }); if (c.length > 1) c = c.filter(i => i !== W.i); W.i = c[Math.floor(Math.random() * c.length)]; W.s = 0; }
  function wordsV() {
    if (W.i < 0) wpick(); const ws = wordsList(), w = ws[W.i], bx = S.lw || {}, n = ws.filter(x => (bx[x[0]] || 0) >= 3).length;
    return `<section class="card"><h1>${t('wordsTitle')}</h1><p class="mut sm">${t('learned')}: ${n} / ${ws.length}. ${t('wordsNote')}</p>${bar(n / ws.length * 100)}
      <div class="flash"><div class="fw">${w[0]}</div>${W.s ? `<div class="ft">${esc(L(w[1], w[2]))}</div>` : ''}${canSpeak() ? `<button class="btn g sm" onclick="ZY.A.say('${w[0]}')">🔊 ${t('listen')}</button>` : ''}</div>
      <div class="row">${W.s ? btn(t('knew'), 'ZY.A.wk(1)') + btn(t('didnt'), 'ZY.A.wk(0)', 'g') : btn(t('showTr'), 'ZY.A.wshow()')}</div></section>`;
  }

  /* ---------- Naviqasiya və render ---------- */
  const NAV = [['home', '🏠'], ['book', '📚'], ['exam', '📝'], ['nb', '📓'], ['more', '☰']];
  const NAVD = [['home', '🏠'], ['book', '📚'], ['exam', '📝'], ['nb', '📓'], ['wb', '🖍️'], ['gm', '🧩'], ['words', '🔤'], ['pr', '👪'], ['set', '⚙️']];
  const LBL = { home: 'home', book: 'book', exam: 'exam', nb: 'mistakes', more: 'more', wb: 'board', gm: 'games', words: 'words', pr: 'parent', set: 'settings' };
  const SUBTAB = { lesson: 'book', run: 'home', wb: 'more', gm: 'more', words: 'more', pr: 'more', set: 'more' };
  let lastTab = '';
  function render() {
    ZY.lang = S.lang || 'az';
    const r = document.documentElement; S.theme ? r.setAttribute('data-theme', S.theme) : r.removeAttribute('data-theme'); r.lang = ZY.lang;
    if (!S.gr || (S.pin && !V.unl)) { $('nav').innerHTML = ''; $('main').innerHTML = onboard(); return; }
    const act = SUBTAB[V.tab] || V.tab, wide = g.matchMedia && g.matchMedia('(min-width: 900px)').matches;
    $('nav').innerHTML = `<div class="brand">Məktəbim<b>AI</b></div>` + (wide ? NAVD : NAV).map(x => `<button class="${(wide ? V.tab === x[0] || (x[0] === 'book' && V.tab === 'lesson') || (x[0] === 'home' && V.tab === 'run') : act === x[0]) ? 'on' : ''}" onclick="ZY.A.tab('${x[0]}')" aria-label="${t(LBL[x[0]])}"><b>${x[1]}</b><span>${t(LBL[x[0]])}</span></button>`).join('');
    const views = { home, book, lesson: lessonV, run: runV, exam: examV, nb: nbV, more: moreV, pr: parentV, set: settingsV, wb: wbV, gm: gamesV, words: wordsV };
    $('main').innerHTML = (views[V.tab] || home)();
    if (V.tab !== lastTab) { g.scrollTo(0, 0); lastTab = V.tab; }
    if (V.tab === 'wb') wbInit();
  }
  const focusAns = () => { const a = $('ans'); if (a && g.matchMedia('(pointer:fine)').matches) a.focus(); };
  const tsOf = c => (c === 'L' ? LS && LS.ts : RS && RS.ts);

  /* ---------- Hərəkətlər ---------- */
  const A = ZY.A = {
    tab(x) { if (V.tab === 'exam' && EX && !EX.done && x !== 'exam') { /* imtahan davam edir, saxla */ } V.tab = x; V.msg = ''; render(); },
    url: u => openUrl(u),
    /* APK-nı tətbiqdaxili pəncərədə yox, telefonun öz brauzerində aç: yükləmə orada etibarlı işləyir */
    apk(u) { if (g.Capacitor) { g.location.href = u; } else openUrl(u); },
    say: w => speak(w),
    lang(v) { S.lang = v; ZY.lang = v; E.save(); render(); },
    reg() { const n = ($('rn').value || '').trim(), gr = +$('rg').value, p = ($('rp').value || '').trim(); if (!n || !gr || (p && !/^\d{4}$/.test(p))) { V.er = t('regErr'); S.name = n; return render(); } S.name = n; S.gr = gr; S.pin = p ? E.hashPin(p) : ''; V.unl = true; V.er = ''; S.plan = null; E.save(); ZY.N.sync(); render(); },
    unlock() { const v = ($('pn') || {}).value || ''; if (E.hashPin(v) === S.pin) { V.unl = true; V.pe = 0; } else V.pe = 1; render(); },
    set(k, v) { if (k === 'gr' || k === 'min') v = +v; S[k] = v; if (k === 'gr') { S.plan = null; V.bookG = 0; W.list = null; } if (k === 'min') S.plan = null; if (k === 'lang') ZY.lang = v; E.save(); render(); },
    setPin() { const p = ($('sp') || {}).value || ''; if (/^\d{4}$/.test(p)) { S.pin = E.hashPin(p); V.unl = true; V.msg = t('pinSaved'); E.save(); } else V.msg = t('pinBad'); render(); },
    delPin() { S.pin = ''; V.msg = ''; E.save(); render(); },
    lock() { if (S.pin) { V.unl = false; render(); } },
    reset() { if (V.rs) { E.reset(); S = ZY.S; V.rs = 0; V.tab = 'home'; LS = RS = EX = null; } else V.rs = 1; render(); },
    bookG(v) { V.bookG = +v; render(); }, bookS(s) { V.bookS = s; render(); },
    search(v) { V.q = v; const pos = ($('main').querySelector('input[type=search]') || {}).selectionStart; render(); const i = $('main').querySelector('input[type=search]'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (e) { } } },
    lesson(id) { startLesson(id); V.tab = 'lesson'; lastTab = ''; render(); },
    lnext() { LS.st++; LS.ts = null; render(); focusAns(); },
    exStep() { LS.exStep++; render(); },
    lpnext() { LS.pi++; LS.ts = null; if (LS.pi >= LS.pr.length) LS.st = 4; E.save(); render(); focusAns(); },
    ltnext() { LS.res.push(!!LS.ts.res); if (!LS.ts.res) E.nbAdd(LS.ts.task.id, LS.ts.task.seed, LS.ts.given); E.record(LS.ts.task.id, !!LS.ts.res); LS.ti++; LS.ts = null; if (LS.ti >= LS.te.length) { LS.st = 5; finishLesson(); } E.save(); render(); focusAns(); },
    pick(c, i) { const ts = tsOf(c); if (!ts || ts.solved || (ts.mode === 'test' && ts.fb)) return; const done = evaluate(ts, ts.task.o[i]); A.after(c, ts, done); },
    check(c) { const ts = tsOf(c); if (!ts) return; const v = ($('ans') || {}).value || ''; const done = evaluate(ts, v); A.after(c, ts, done); },
    after(c, ts, done) { if (c === 'R' && ts.solved) { const it = RS.q && RS.q[RS.i]; if (it) { if (it.k === 'rev') { if (ts.w === 0 && !ts.hint && !ts.sol) E.nbPass(it.id, it.seed); } it.done = 1; } RS.n++; } E.save(); render(); if (!done) focusAns(); },
    hint(c) { const ts = tsOf(c); ts.hint = true; render(); },
    sol(c) { const ts = tsOf(c); ts.sol = true; if (!ts.counted) { E.record(ts.task.id, false); ts.counted = true; E.nbAdd(ts.task.id, ts.task.seed, '—'); } E.save(); render(); },
    other(c) { const ts = tsOf(c); const nt = newTS(ZY.makeTask(ts.task.id, ZY.newSeed()), 'learn'); if (c === 'L') LS.ts = nt; else RS.ts = nt; render(); focusAns(); },
    key(k) { const a = $('ans'); if (!a) return; const s = a.selectionStart ?? a.value.length; a.value = a.value.slice(0, s) + k + a.value.slice(a.selectionEnd ?? s); a.focus(); try { a.setSelectionRange(s + k.length, s + k.length); } catch (e) { } },
    runPlan() { if (!RS || RS.kind !== 'plan') RS = { kind: 'plan', title: t('todayPlan'), q: E.plan().items, i: 0, n: 0 }; runPick(); V.tab = 'run'; render(); focusAns(); },
    runRev() { const q = E.nbDue().map(k => ({ id: S.nb[k].id, seed: S.nb[k].seed, k: 'rev', done: 0 })); RS = { kind: 'rev', title: t('review'), q, i: 0, n: 0 }; runPick(); V.tab = 'run'; render(); },
    prac(id) { RS = { kind: 'prac', title: `${t('practice')}: ${ZY.lessonTitle(id)}`, id, n: 0 }; runPick(); V.tab = 'run'; lastTab = ''; render(); focusAns(); },
    rnext() { if (RS.kind !== 'prac') { const it = RS.q[RS.i]; if (it) it.done = 1; RS.i++; } runPick(); E.save(); render(); focusAns(); },
    rskip() { if (RS.kind === 'prac') { runPick(); return render(); } const it = RS.q.splice(RS.i, 1)[0]; RS.q.push(it); runPick(); E.save(); render(); },
    exG(v) { V.exG = +v; render(); },
    exStart(n) { const gr = V.exG || S.gr; A.exRun('exam', t('exam'), gr, E.examSet(gr, n)); },
    exRun(kind, title, gr, tasks) { if (!tasks.length) return; EX = { kind, title, gr, q: tasks.map(task => ({ task, ans: '', ok: null })), i: 0, end: Date.now() + tasks.length * 90000, done: false }; clearInterval(timer); timer = setInterval(() => { if (!EX || EX.done) return clearInterval(timer); const el = $('timer'); if (el) el.textContent = fmtT(EX.end - Date.now()); if (Date.now() >= EX.end) { exFinish(); render(); } }, 1000); V.tab = 'exam'; lastTab = ''; render(); focusAns(); },
    ksq(s, gr, u) { A.exRun('ksq', `${t('ksqT')}: ${L(...ZY.BOOK[s][gr][u].title)}`, gr, E.ksqSet(s, gr, u)); },
    bsq(s) { A.exRun('bsq', `${t('bsqT')}: ${ZY.subjName(s)}`, S.gr, E.bsqSet(s, S.gr)); },
    diag() { A.exRun('diag', t('diagT'), S.gr, E.diagSet(S.gr)); },
    setCov(s, v) { E.setCovered(s, S.gr, v || null); E.save(); render(); },
    profSwitch(id) { E.switchProfile(id); S = ZY.S; V.unl = !S.pin; V.tab = 'home'; LS = RS = EX = null; W.list = null; render(); },
    profAdd() { E.addProfile(); S = ZY.S; V.unl = true; V.tab = 'home'; LS = RS = EX = null; W.list = null; render(); },
    repCopy() { copy(E.report(), 'rpm'); },
    repWa() { openUrl('https://wa.me/?text=' + encodeURIComponent(E.report())); },
    otaApply() { E.save(); if (ZY.otaId && UPD()) UPD().set({ id: ZY.otaId }).catch(() => { }); },
    exGo(i) { if (i >= 0 && i < EX.q.length) { EX.i = i; render(); focusAns(); } },
    exPick(i) { EX.q[EX.i].ans = EX.q[EX.i].task.o[i]; if (EX.i < EX.q.length - 1) EX.i++; render(); },
    exType(v) { EX.q[EX.i].ans = v; },
    exFin() { exFinish(); render(); },
    exNew() { EX = null; render(); },
    rm(k, v) { S.rm[k] = v; E.save(); ZY.N.sync(); render(); },
    rmTest() { ZY.N.test(); },
    copyBk() { copy(E.exportText(), 'bkm'); },
    restore() { const ok = E.importText(($('bk') || {}).value || ''); S = ZY.S; V.unl = true; render(); const m = $('bkm'); if (m) m.textContent = ok ? t('restored') : t('badBackup'); },
    copyLink() { copy(ZY.dlink(), 'shm'); },
    wbSet(k, v) { WB[k] = +v || 0; WB.n = 0; }, wbGo() { WB.n = 0; WB.s = 1; render(); }, wbNext() { WB.n++; render(); }, wbCol(c) { WB.col = c; render(); },
    wbUndo() { (S.wb || []).pop(); E.save(); WB.dr && WB.dr(); }, wbClear() { S.wb = []; E.save(); WB.dr && WB.dr(); },
    gs() { const v = ($('gs') || {}).value; if (v === '' || v == null) return; if (+v === GM.q.a) { S.gc++; E.gain(3); if (S.gc % 3 === 0) S.gl = Math.min((S.gl || 1) + 1, 6); gseq(); GM.f = t('correct') + ' +3 XP'; GM.ok = 1; } else { GM.ok = 0; GM.f = `${t('wrong')} ${t('seqHint')}`; if ((S.gl || 1) > 1) S.gl--; } E.save(); render(); const i = $('gs'); if (i) i.focus(); },
    flip(i) { const m = GM.m; if (m.o.length >= 2 || m.o.includes(i) || m.f.includes(i)) return; m.o.push(i); if (m.o.length === 2) { m.mv++; const [a, b] = m.o; if (m.c[a] === m.c[b]) { m.f.push(a, b); m.o = []; if (m.f.length === m.c.length) { E.gain(10); E.save(); } } else setTimeout(() => { m.o = []; if (V.tab === 'gm') render(); }, 900); } render(); },
    memNew() { gmem(); render(); },
    mStart() { GM.mt = { on: 1, n: 0, end: Date.now() + 60000 }; mentalNew(); render(); $('mi') && $('mi').focus(); const iv = setInterval(() => { const mt = GM.mt; if (!mt || !mt.on) return clearInterval(iv); const el = $('mtime'); if (el) el.textContent = Math.max(0, Math.ceil((mt.end - Date.now()) / 1000)); if (Date.now() >= mt.end) { mt.on = 0; clearInterval(iv); if (mt.n > (S.mb || 0)) S.mb = mt.n; E.gain(mt.n); E.save(); if (V.tab === 'gm') render(); } }, 250); },
    mAns() { const mt = GM.mt, v = ($('mi') || {}).value; if (!mt || !mt.on || v === '') return; if (+v === mt.q.a) mt.n++; mentalNew(); render(); $('mi') && $('mi').focus(); },
    wshow() { W.s = 1; render(); },
    wk(k) { const w = wordsList()[W.i][0], b = S.lw = S.lw || {}; b[w] = k ? Math.min((b[w] || 0) + 1, 3) : 0; if (k) E.gain(1); E.save(); wpick(); render(); }
  };
  async function copy(txt, msgId) { let ok = false; try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) { try { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (e2) { } } const m = $(msgId); if (m) m.textContent = ok ? t('copied') : txt; }

  /* ---------- Xatırlatma ---------- */
  ZY.N = {
    async sync() {
      const LN = CAP().LocalNotifications; if (!LN) return;
      try {
        await LN.cancel({ notifications: [{ id: 1001 }] }).catch(() => { });
        if (!S.rm.on) return;
        const p = await LN.requestPermissions(); if (p.display !== 'granted') return;
        const [h, m] = String(S.rm.t).split(':').map(Number);
        await LN.schedule({ notifications: [{ id: 1001, title: t('remindTitle'), body: t('remindBody'), schedule: { on: { hour: h || 17, minute: m || 0 }, allowWhileIdle: true } }] });
      } catch (e) { }
    },
    async test() {
      const LN = CAP().LocalNotifications;
      if (LN) { try { await LN.requestPermissions(); await LN.schedule({ notifications: [{ id: 1002, title: t('remindTitle'), body: t('remindBody'), schedule: { at: new Date(Date.now() + 3000) } }] }); } catch (e) { } return; }
      banner(`<b>${t('remindTitle')}</b><span>${t('remindBody')}</span>${btn(t('start'), "ZY.A.runPlan();ZY.hideBanner()")}${btn(t('later'), 'ZY.hideBanner()', 'g')}`);
      try { if ('Notification' in g && Notification.permission === 'default') Notification.requestPermission(); if ('Notification' in g && Notification.permission === 'granted') new Notification('Məktəbim AI', { body: t('remindBody') }); } catch (e) { }
    }
  };
  function banner(html) { const b = $('rb'); b.innerHTML = html; b.hidden = false; }
  ZY.hideBanner = () => { $('rb').hidden = true; };
  setInterval(() => { // tətbiq açıq olanda (veb) xatırlatma
    if (CAP().LocalNotifications || !S.rm.on || !S.gr) return;
    const now = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Baku', hour: '2-digit', minute: '2-digit', hour12: false });
    if (now === S.rm.t && S.rm.last !== ZY.today() && E.planLeft()) { S.rm.last = ZY.today(); E.save(); ZY.N.test(); }
  }, 20000);

  /* ---------- Yenilik yoxlaması (açıq releases repozitoriyası) ---------- */
  ZY.ver = () => (String(g.APP_VERSION || '').startsWith('__') ? 'dev' : g.APP_VERSION);
  ZY.relRepo = () => (String(g.RELEASE_REPO || '').startsWith('__') ? 'drnaghiyev/zekayolu-releases' : g.RELEASE_REPO);
  ZY.isPlay = () => g.DIST === 'play';
  ZY.dlink = () => (ZY.isPlay() ? 'https://play.google.com/store/apps/details?id=az.mektebim.app' : `https://github.com/${ZY.relRepo()}/releases/latest`);
  const vnum = v => String(v).replace(/^v/, '').split('.').map(x => parseInt(x, 10) || 0);
  const newer = (a, b) => { const x = vnum(a), y = vnum(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
  let lastChk = 0, otaBusy = false;
  const UPD = () => CAP().CapacitorUpdater, APPI = () => CAP().App;
  /* Tətbiqin Android hissəsinin versiyası (APK-nın versionName-i) */
  async function nativeVer() { try { const a = APPI(); if (a) return (await a.getInfo()).version; } catch (e) { } return ''; }
  /* Avtomatik yeniləmə:
     1) Yalnız veb hissə dəyişibsə (dərslər, tapşırıqlar, ekranlar) — www.zip arxa planda endirilir və
        tətbiq arxa plana keçəndə və ya növbəti açılışda öz-özünə tətbiq olunur. Heç nə basmaq lazım deyil.
     2) Android hissəsi dəyişibsə (release qeydində "native: X" APK versiyasından yenidir) — APK təklif olunur. */
  async function chkUpd() {
    // Google Play versiyasında yeniləməni Play özü edir (Play qaydası: tətbiq özünü başqa yolla yeniləyə bilməz)
    if (ZY.isPlay() || ZY.ver() === 'dev' || otaBusy || Date.now() - lastChk < 18e5) return; lastChk = Date.now();
    try {
      const r = await fetch(`https://api.github.com/repos/${ZY.relRepo()}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } }); if (!r.ok) return;
      const j = await r.json(); if (!newer(j.tag_name, ZY.ver())) return;
      const body = String(j.body || ''), note = body.split('\n')[0].slice(0, 140);
      const apk = (j.assets || []).find(x => /\.apk$/i.test(x.name)), zip = (j.assets || []).find(x => x.name === 'www.zip');
      const needNative = (body.match(/native:\s*v?([\d.]+)/) || [])[1] || j.tag_name, nv = await nativeVer();
      if (UPD() && zip && nv && !newer(needNative, nv)) {
        otaBusy = true;
        const b = await UPD().download({ url: zip.browser_download_url, version: j.tag_name.replace(/^v/, '') });
        await UPD().next({ id: b.id });
        ZY.otaId = b.id;
        banner(`<b>✅ ${t('otaReady')} ${esc(j.tag_name)}</b><span>${esc(note)}</span>${btn(t('otaNow'), 'ZY.A.otaApply()')}${btn(t('later'), 'ZY.hideBanner()', 'g')}`);
        return;
      }
      ZY.updUrl = apk ? apk.browser_download_url : j.html_url;
      banner(`<b>${t('newVer')}: ${esc(j.tag_name)}</b><span>${esc(note)}</span><span class="sm">${t('apkHow')}</span>${btn(t('update'), 'ZY.A.apk(ZY.updUrl)')}${btn(t('later'), 'ZY.hideBanner()', 'g')}`);
    } catch (e) { otaBusy = false; }
  }
  /* Endirilmiş yeniləməni tətbiq arxa plana keçəndə səssizcə tətbiq et */
  try { if (APPI()) APPI().addListener('appStateChange', st => { if (!st.isActive && ZY.otaId && UPD()) UPD().set({ id: ZY.otaId }).catch(() => { }); }); } catch (e) { }
  try { if (UPD()) UPD().notifyAppReady(); } catch (e) { }
  setTimeout(chkUpd, 3000); setInterval(chkUpd, 6 * 36e5); document.addEventListener('visibilitychange', () => { if (!document.hidden) chkUpd(); });
  g.addEventListener('resize', (() => { let w = g.innerWidth >= 900; return () => { const n = g.innerWidth >= 900; if (n !== w) { w = n; render(); } }; })());

  ZY._cur = () => { const ts = (V.tab === 'lesson' ? LS && LS.ts : RS && RS.ts); return ts ? { a: ts.task.a, o: ts.task.o } : null; };
  render();
  ZY.N.sync();
})(window);
