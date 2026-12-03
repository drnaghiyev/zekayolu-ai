/* Məktəbim AI — mühərrik: profillər, irəliləyiş, məktəb təqvimi, mənimsəmə, plan, təkrar, summativlər */
(function (g) {
  'use strict';
  const ZY = g.ZY;
  const REG = 'zyP', OLD2 = 'zy2', OLD1 = 'zy1', IV = [1, 3, 7, 14, 30];
  const E = ZY.E = {};
  const LS = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }, del: k => { try { localStorage.removeItem(k); } catch (e) { } } };

  const blank = () => ({ v: 2, name: '', gr: 0, lang: 'az', theme: '', min: 30, pin: '', xp: 0, streak: { d: '', n: 0 }, days: {}, L: {}, M: {}, nb: {}, plan: null, rm: { on: 0, t: '17:00' }, wb: [], lw: {}, gl: 1, gc: 0, mb: 0, ind: 0, fx: 0, ex: [], cov: {}, gaps: [], diag: '' });

  /* ---------- Profillər: bir telefonda bir neçə şagird ---------- */
  let reg = null;
  function loadReg() {
    reg = LS.get(REG);
    if (!reg || !Array.isArray(reg.list) || !reg.list.length) {
      // köhnə tək profili (zy2 / zy1) birinci profilə köçür
      let s = LS.get(OLD2);
      if (!s) { s = blank(); const o = LS.get(OLD1); if (o) { ['name', 'gr', 'lang', 'pin', 'theme', 'xp', 'wb', 'lw', 'gl', 'gc'].forEach(k => { if (o[k] != null) s[k] = o[k]; }); if ([15, 30, 45, 60].includes(o.min)) s.min = o.min; } }
      reg = { cur: 'p1', list: [{ id: 'p1' }] };
      LS.set('zy2:p1', s); LS.set(REG, reg);
    }
    if (!reg.list.some(p => p.id === reg.cur)) reg.cur = reg.list[0].id;
  }
  E.load = function () { loadReg(); return Object.assign(blank(), LS.get('zy2:' + reg.cur) || {}); };
  E.save = () => LS.set('zy2:' + reg.cur, ZY.S);
  E.profiles = () => reg.list.map(p => { const s = LS.get('zy2:' + p.id) || {}; return { id: p.id, name: s.name || '—', gr: s.gr || 0, xp: s.xp || 0, cur: p.id === reg.cur }; });
  E.switchProfile = id => { E.save(); reg.cur = id; LS.set(REG, reg); ZY.S = E.load(); };
  E.addProfile = () => { E.save(); const id = 'p' + Date.now().toString(36); reg.list.push({ id }); reg.cur = id; LS.set(REG, reg); const s = blank(); s.lang = ZY.S.lang; s.theme = ZY.S.theme; LS.set('zy2:' + id, s); ZY.S = E.load(); };
  E.reset = () => { // yalnız cari profili silir
    LS.del('zy2:' + reg.cur);
    if (reg.list.length > 1) { reg.list = reg.list.filter(p => p.id !== reg.cur); reg.cur = reg.list[0].id; LS.set(REG, reg); ZY.S = E.load(); }
    else { LS.del(OLD2); LS.del(OLD1); ZY.S = blank(); E.save(); }
  };
  E.exportText = () => { const j = JSON.stringify(ZY.S); try { return 'ZY2:' + btoa(unescape(encodeURIComponent(j))); } catch (e) { return j; } };
  E.importText = txt => {
    try {
      let t = String(txt).trim();
      if (t.startsWith('ZY2:')) t = decodeURIComponent(escape(atob(t.slice(4))));
      const o = JSON.parse(t);
      if (!o || typeof o !== 'object' || o.v !== 2) return false;
      ZY.S = Object.assign(blank(), o); E.save(); return true;
    } catch (e) { return false; }
  };
  E.hashPin = p => { let h = 5381; for (const c of 'zy' + p) h = (h * 33) ^ c.charCodeAt(0); return String(h >>> 0); };

  /* ---------- XP, ardıcıllıq, gündəlik statistika ---------- */
  E.gain = xp => {
    const S = ZY.S, d = ZY.today();
    S.xp += xp;
    S.days[d] = (S.days[d] || 0) + 1;
    if (S.streak.d !== d) { S.streak.n = S.streak.d === ZY.addDays(d, -1) ? S.streak.n + 1 : 1; S.streak.d = d; }
    const lim = ZY.addDays(d, -90); Object.keys(S.days).forEach(k => { if (k < lim) delete S.days[k]; });
  };
  E.level = () => Math.floor(Math.sqrt(ZY.S.xp / 25)) + 1;

  /* ---------- Məktəb təqvimi (təxmini) ----------
     Dərs ili 15 sentyabrda başlayır, ~34 tədris həftəsi, 1-ci yarımil 1–16-cı həftələr.
     Payız tətili (16–20 noyabr) həftə sayına daxil edilmir. */
  const WEEKS = 34, SEM1 = 16;
  E.WEEKS = WEEKS; E.SEM1 = SEM1;
  E.yearStart = (d = ZY.today()) => { const y = +d.slice(0, 4), m = +d.slice(5, 7); return `${m >= 9 ? y : y - 1}-09-15`; };
  const days = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
  E.breakName = (d = ZY.today()) => {
    const md = d.slice(5);
    if (md >= '11-16' && md <= '11-20') return ZY.L('Payız tətili', 'Осенние каникулы');
    if (md >= '06-16' && md <= '09-14') return ZY.L('Yay tətili', 'Летние каникулы');
    return '';
  };
  E.schoolWeek = (d = ZY.today()) => {
    const st = E.yearStart(d), n = days(st, d);
    if (n < 0) return 0;
    const y = st.slice(0, 4), autumn = `${y}-11-16`;
    let w = Math.floor(n / 7) + 1;
    if (d > `${y}-11-20`) w -= 1; else if (d >= autumn) w = Math.floor((days(st, autumn) - 1) / 7) + 1;
    return Math.max(0, Math.min(WEEKS + 1, w));
  };
  E.semester = (d = ZY.today()) => (E.schoolWeek(d) <= SEM1 ? 1 : 2);

  /* ---------- Sinifdə keçilən mövzular ---------- */
  const ckey = (s, gr) => s + gr;
  E.autoIdx = (s, gr) => { const w = E.schoolWeek(); return ZY.gradeLessons(gr, s).filter(id => ZY.lessonWeeks(id)[0] <= w).length - 1; };
  E.coveredIdx = (s, gr) => { const k = ZY.S.cov[ckey(s, gr)]; if (k && ZY.LESSONS[k]) return ZY.gradeLessons(gr, s).indexOf(k); return E.autoIdx(s, gr); };
  E.isManual = (s, gr) => !!ZY.S.cov[ckey(s, gr)];
  E.setCovered = (s, gr, id) => { if (id) ZY.S.cov[ckey(s, gr)] = id; else delete ZY.S.cov[ckey(s, gr)]; ZY.S.plan = null; };
  E.isCovered = id => {
    const l = ZY.LESSONS[id], gr = ZY.S.gr; if (!l) return false;
    if (l.gr < gr) return true;
    if (l.gr > gr) return false;
    return ZY.gradeLessons(gr, l.s).indexOf(id) <= E.coveredIdx(l.s, gr) || E.lessonState(id).st === 2;
  };

  /* ---------- Mənimsəmə ---------- */
  E.record = (id, ok) => { const m = ZY.S.M[id] || (ZY.S.M[id] = { n: 0, ok: 0 }); m.n++; if (ok) m.ok++; if (ok && m.n >= 3 && m.ok / m.n >= 0.7) ZY.S.gaps = ZY.S.gaps.filter(x => x !== id); };
  E.mastery = id => { const m = ZY.S.M[id]; return m && m.n >= 3 ? Math.round(m.ok / m.n * 100) : null; };
  E.subjMastery = (s, gr) => { let n = 0, ok = 0; ZY.gradeLessons(gr, s).forEach(id => { const m = ZY.S.M[id]; if (m) { n += m.n; ok += m.ok; } }); return n >= 3 ? Math.round(ok / n * 100) : null; };
  E.lessonState = id => (ZY.S.L[id] || { st: 0 });
  E.subjects = gr => Object.keys(ZY.SUBJ).filter(s => ZY.BOOK[s][gr]);
  /* sinifdə keçilmiş, amma tətbiqdə hələ öyrənilməmiş ilk dərs; yoxdursa null */
  E.nextLesson = (s, gr) => ZY.gradeLessons(gr, s).find(id => E.isCovered(id) && E.lessonState(id).st < 2) || null;
  /* sinifdə hələ keçilməmiş ilk dərs (qabaqcadan öyrənmək üçün) */
  E.aheadLesson = (s, gr) => ZY.gradeLessons(gr, s).find(id => !E.isCovered(id) && E.lessonState(id).st < 2) || null;

  /* ---------- Boşluqlar: öncül mövzular ---------- */
  const PRE = {
    sub: ['add'], addsub: ['add', 'sub'], missing: ['addsub'], word: ['addsub'], div: ['mul'], divrem: ['div'], order: ['mul', 'addsub'], col: ['addsub'], colmul: ['mul', 'col'],
    fsame: ['fofn'], fsimp: ['gcdlcm', 'div'], fdiff: ['fsame', 'gcdlcm', 'fsimp'], fmul: ['fsimp', 'mul'], fofn: ['div', 'mul'], dec: ['col'], pct: ['dec', 'fofn'],
    prop: ['mul', 'div'], ratio: ['div', 'mul'], neg: ['addsub'], lin: ['neg', 'order'], lin2: ['lin'], gcdlcm: ['divis', 'mul'], pow: ['mul'], powrule: ['pow'],
    sqrt: ['pow'], mean: ['col', 'div'], median: ['mean'], perim: ['add', 'mul'], area: ['mul', 'perim'], volume: ['area'], circle: ['dec', 'area'], angles: ['addsub'],
    pyth: ['sqrt', 'pow'], coord: ['pyth', 'neg'], linfunc: ['neg', 'lin'], sys: ['lin'], ineq: ['lin'], quad: ['sqrt', 'formula', 'neg'], formula: ['pow', 'neg'],
    ap: ['neg', 'lin'], gp: ['pow'], log: ['pow', 'powrule'], logrule: ['log'], trig: ['angles'], trigid: ['trig', 'sqrt'], deriv: ['pow', 'powrule'], integ: ['deriv'],
    prob: ['fsimp'], comb: ['mul'], speedw: ['mul', 'div'], money: ['mul', 'sub'],
    speed: ['div', 'mul'], kmh: ['dec', 'speed'], density: ['div'], weight: ['mul'], pressure: ['div', 'weight'], hydro: ['pressure'], archi: ['hydro', 'density'],
    work: ['weight'], epot: ['weight', 'work'], ekin: ['pow', 'epot'], heat: ['mul'], ohm: ['div', 'mul'], elpow: ['ohm'], circuit: ['ohm', 'fdiff'], newton: ['weight'],
    impulse: ['newton'], accel: ['speed'], wave: ['speed'], energyEl: ['elpow'], coulomb: ['div'], lens: ['dec'],
    mr: ['mul', 'atom'], mole: ['mr', 'dec'], gasvol: ['mole'], wfrac: ['mr', 'pct'], solution: ['pct'], stoich: ['balance', 'mole'], balance: ['valence'], ptable: ['atom'], valence: ['classify'],
    azCase: ['azPlural', 'azVowel'], azCaseId: ['azCase'], azRoot: ['azPlural', 'azCase'], azSuffix: ['azRoot'], azVerb: ['azSyl'], azPosId: ['azPos'], azMember: ['azPos'], azPlural: ['azSyl'],
    enPS: ['enBe'], enPC: ['enBe'], enPast: ['enPS'], enV3: ['enPast'], enPassive: ['enV3', 'enBe'], enReported: ['enPast'], enCond: ['enPS', 'enPast'], enWish: ['enPast'], enComp: ['enVoc'], enHave: ['enBe']
  };
  E.PRE = PRE;
  /* id dərsində çətinlik varsa, onun kökü ola biləcək əvvəlki dərslər (ən çox 2) */
  E.roots = id => {
    const l = ZY.LESSONS[id]; if (!l) return [];
    const all = Object.values(ZY.LESSONS).filter(x => x.s === l.s && x.id !== id && (x.gr < l.gr || (x.gr === l.gr && ZY.gradeLessons(x.gr, x.s).indexOf(x.id) < ZY.gradeLessons(l.gr, l.s).indexOf(id))));
    const out = [];
    (PRE[l.gen] || []).forEach(gen => {
      const c = all.filter(x => x.gen === gen).sort((a, b) => b.gr - a.gr)[0];
      if (c && !out.includes(c.id) && (E.mastery(c.id) ?? 0) < 75) out.push(c.id);
    });
    return out.slice(0, 2);
  };
  E.addGap = id => { if (ZY.LESSONS[id] && !ZY.S.gaps.includes(id)) ZY.S.gaps.push(id); if (ZY.S.gaps.length > 20) ZY.S.gaps.shift(); };

  /* ---------- Səhvlər dəftəri (aralıqlı təkrar) ---------- */
  E.nbAdd = (id, seed, given) => {
    const k = id + ':' + seed, e = ZY.S.nb[k] || (ZY.S.nb[k] = { id, seed, n: 0, last: '', stage: 0, due: '' });
    e.n++; e.last = String(given || '').slice(0, 60); e.stage = 0; e.due = ZY.addDays(ZY.today(), 1);
  };
  E.nbPass = (id, seed) => {
    const k = id + ':' + seed, e = ZY.S.nb[k]; if (!e) return;
    e.stage++; ZY.S.fx++;
    if (e.stage >= IV.length) delete ZY.S.nb[k]; else e.due = ZY.addDays(ZY.today(), IV[e.stage]);
  };
  E.nbDue = () => Object.keys(ZY.S.nb).filter(k => ZY.S.nb[k].due <= ZY.today() && ZY.LESSONS[ZY.S.nb[k].id]);
  E.IV = IV;

  /* ---------- Gündəlik plan: yalnız sinifdə keçilmiş mövzulardan ---------- */
  const CNT = { 15: 5, 30: 8, 45: 12, 60: 16 };
  E.plan = function () {
    const S = ZY.S, d = ZY.today();
    if (S.plan && S.plan.d === d && S.plan.gr === S.gr && S.plan.min === S.min) return S.plan;
    const n = CNT[S.min] || 8, items = [];
    const push = (id, k) => { if (id && ZY.LESSONS[id] && items.length < n) items.push({ id, seed: ZY.newSeed(), k, done: 0 }); };
    // 1) təkrar vaxtı çatan səhvlər (planın yarısına qədər)
    E.nbDue().slice(0, Math.ceil(n / 2)).forEach(k => { const e = S.nb[k]; items.push({ id: e.id, seed: e.seed, k: 'rev', done: 0 }); });
    // 2) aşkarlanmış boşluqlar (əvvəlki siniflərdən)
    S.gaps.slice(0, 2).forEach(id => push(id, 'gap'));
    const subs = E.subjects(S.gr);
    const cov = ZY.gradeLessons(S.gr).filter(E.isCovered);
    const pool = cov.length ? cov : (S.gr > 1 ? ZY.gradeLessons(S.gr - 1) : ZY.gradeLessons(S.gr).slice(0, 3));
    let round = 0;
    while (items.length < n && round < 3) {
      // 3) hər fənn üzrə sinifdə keçilmiş, hələ öyrənilməmiş dərs
      subs.forEach(s => push(E.nextLesson(s, S.gr), 'new'));
      // 4) zəif mövzular (yalnız keçilmişlər)
      Object.keys(S.M).filter(id => ZY.LESSONS[id] && E.isCovered(id) && (E.mastery(id) ?? 100) < 60).forEach(id => push(id, 'weak'));
      // 5) keçilmiş mövzulardan qarışıq təkrar
      for (let i = 0; i < 4 && items.length < n; i++) push(pool[Math.floor(Math.random() * pool.length)], 'mix');
      round++;
    }
    S.plan = { d, gr: S.gr, min: S.min, items };
    E.save();
    return S.plan;
  };
  E.planLeft = () => E.plan().items.filter(x => !x.done).length;

  /* ---------- Qiymət (5 ballıq şkala) ---------- */
  E.mark = pct => (pct >= 90 ? 5 : pct >= 75 ? 4 : pct >= 60 ? 3 : 2);

  /* ---------- Test dəstləri ---------- */
  const build = (ids, n) => {
    const R = ZY.rng(ZY.newSeed()), by = {};
    ids.forEach(id => (by[ZY.LESSONS[id].s] = by[ZY.LESSONS[id].s] || []).push(id));
    const subs = Object.keys(by), out = [];
    if (!subs.length) return out;
    for (let i = 0; i < n; i++) { const s = subs[i % subs.length]; out.push(ZY.makeTask(R.pick(by[s]), ZY.newSeed())); }
    return R.shuf(out);
  };
  /* Ümumi imtahan: cari sinfin keçilmiş mövzuları + əvvəlki 2 sinif */
  E.examSet = (gr, n) => {
    const own = gr === ZY.S.gr ? ZY.gradeLessons(gr).filter(E.isCovered) : ZY.gradeLessons(gr), pool = [];
    own.forEach(id => { pool.push(id, id, id); });
    [gr - 1, gr - 2].filter(x => x >= 1).forEach((x, i) => ZY.gradeLessons(x).forEach(id => { for (let k = 0; k < 2 - i; k++) pool.push(id); }));
    return build(pool, n);
  };
  /* Kiçik summativ (KSQ): bir bölmə üzrə */
  E.ksqSet = (s, gr, u, n = 10) => build(ZY.BOOK[s][gr][u].lessons, n);
  /* Böyük summativ (BSQ): qaydaya görə IV, IX, XI siniflərdə bütün fənlərdən,
     V–VIII və X siniflərdə yalnız buraxılış imtahanı fənlərindən; I–III siniflərdə keçirilmir */
  E.bsqSubjects = gr => (gr < 4 ? [] : [4, 9, 11].includes(gr) ? E.subjects(gr) : ['a', 'm', 'e'].filter(s => ZY.BOOK[s][gr]));
  E.bsqSet = (s, gr, n = 15) => {
    const sem = E.semester(), ls = ZY.gradeLessons(gr, s);
    let pool = ls.filter(id => ZY.lessonSem(id) === sem && E.isCovered(id));
    if (!pool.length) pool = ls.filter(id => ZY.lessonSem(id) === sem);
    if (!pool.length) pool = ls;
    return build(pool, n);
  };
  /* Başlanğıc (diaqnostik) test: əvvəlki sinfin mövzularından, hər dərsdən bir sual */
  E.diagSet = gr => {
    const R = ZY.rng(ZY.newSeed());
    const ids = R.shuf(ZY.gradeLessons(gr - 1)).concat(gr > 2 ? R.shuf(ZY.gradeLessons(gr - 2)).slice(0, 4) : []);
    const by = {}; ids.forEach(id => (by[ZY.LESSONS[id].s] = by[ZY.LESSONS[id].s] || []).push(id));
    const out = [], subs = Object.keys(by);
    for (let i = 0; out.length < 15 && i < 60; i++) { const q = by[subs[i % subs.length]]; if (q && q.length) out.push(ZY.makeTask(q.shift(), ZY.newSeed())); }
    return out;
  };

  /* ---------- Həftəlik hesabat (valideyn üçün mətn) ---------- */
  E.report = () => {
    const S = ZY.S, d = ZY.today(), wk = [0, 1, 2, 3, 4, 5, 6].map(i => ZY.addDays(d, -i)), L = ZY.L;
    const solved = wk.reduce((a, x) => a + (S.days[x] || 0), 0), active = wk.filter(x => S.days[x]).length;
    const subs = E.subjects(S.gr).map(s => { const m = E.subjMastery(s, S.gr); return `• ${ZY.subjName(s)}: ${m === null ? L('qiymətləndirilir', 'оценивается') : m + '%'}`; });
    const weak = Object.keys(S.M).filter(id => ZY.LESSONS[id] && (E.mastery(id) ?? 100) < 60).slice(0, 5).map(id => `• ${ZY.subjName(ZY.LESSONS[id].s)} — ${ZY.lessonTitle(id)} (${E.mastery(id)}%)`);
    const gaps = S.gaps.slice(0, 4).map(id => `• ${ZY.lessonTitle(id)} (${ZY.gradeName(ZY.LESSONS[id].gr)})`);
    const lines = [
      L(`📚 Məktəbim AI — həftəlik hesabat`, `📚 Məktəbim AI — недельный отчёт`),
      `${S.name}, ${ZY.gradeName(S.gr)} · ${wk[6]} — ${d}`,
      '',
      L(`✅ Həll edilmiş tapşırıq: ${solved}`, `✅ Решено заданий: ${solved}`),
      L(`📅 Aktiv gün: ${active} / 7`, `📅 Активных дней: ${active} / 7`),
      L(`🔥 Ardıcıllıq: ${S.streak.n} gün`, `🔥 Серия: ${S.streak.n} дн.`),
      '',
      L('Fənlər üzrə mənimsəmə:', 'Усвоение по предметам:'), ...subs
    ];
    if (weak.length) lines.push('', L('Diqqət tələb edən mövzular:', 'Темы, требующие внимания:'), ...weak);
    if (gaps.length) lines.push('', L('Əvvəlki siniflərdən boşluqlar:', 'Пробелы за прошлые классы:'), ...gaps);
    return lines.join('\n');
  };

  /* ---------- Nailiyyətlər ---------- */
  E.achievements = () => {
    const S = ZY.S, ld = Object.values(S.L).filter(x => x.st === 2).length, five = Object.values(S.L).filter(x => x.mark === 5).length;
    return [
      ['🌱', ZY.L('İlk addım', 'Первый шаг'), S.xp > 0],
      ['📘', ZY.L('İlk dərs', 'Первый урок'), ld >= 1],
      ['📚', ZY.L('10 dərs', '10 уроков'), ld >= 10],
      ['🏅', ZY.L('Əlaçı (5 dərs «5»)', 'Отличник (5 уроков на «5»)'), five >= 5],
      ['🔥', ZY.L('7 gün ardıcıl', '7 дней подряд'), S.streak.n >= 7],
      ['🔁', ZY.L('Səhvdən öyrənən', 'Учусь на ошибках'), S.fx >= 3],
      ['💡', ZY.L('Müstəqil həllçi', 'Решаю сам'), S.ind >= 20],
      ['🎓', ZY.L('İmtahan iştirakçısı', 'Участник экзамена'), (S.ex || []).length >= 1],
      ['🧭', ZY.L('Başlanğıc testi', 'Входной тест'), !!S.diag],
      ['🧩', ZY.L('Məntiq ustası', 'Мастер логики'), S.gc >= 9],
      ['🔤', ZY.L('Söz kolleksiyaçısı', 'Коллекционер слов'), Object.values(S.lw || {}).filter(b => b >= 3).length >= 10]
    ];
  };
})(typeof window !== 'undefined' ? window : globalThis);
