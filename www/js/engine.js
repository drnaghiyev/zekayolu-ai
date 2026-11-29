/* ZəkaYolu AI — mühərrik: vəziyyət, irəliləyiş, mənimsəmə, gündəlik plan, təkrar */
(function (g) {
  'use strict';
  const ZY = g.ZY;
  const KEY = 'zy2', OLD = 'zy1', IV = [1, 3, 7, 14, 30];
  const E = ZY.E = {};

  const blank = () => ({ v: 2, name: '', gr: 0, lang: 'az', theme: '', min: 30, pin: '', xp: 0, streak: { d: '', n: 0 }, days: {}, L: {}, M: {}, nb: {}, plan: null, rm: { on: 0, t: '17:00' }, wb: [], lw: {}, gl: 1, gc: 0, mb: 0, ind: 0, fx: 0, ex: [] });
  E.load = function () {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
    if (!s) {
      s = blank();
      try { // köhnə versiyadan (zy1) profil məlumatını köçür
        const o = JSON.parse(localStorage.getItem(OLD));
        if (o) ['name', 'gr', 'lang', 'pin', 'theme', 'xp', 'wb', 'lw', 'gl', 'gc'].forEach(k => { if (o[k] != null) s[k] = o[k]; });
        if (o && [15, 30, 45, 60].includes(o.min)) s.min = o.min;
      } catch (e) { }
    }
    return Object.assign(blank(), s);
  };
  E.save = () => { try { localStorage.setItem(KEY, JSON.stringify(ZY.S)); } catch (e) { } };
  E.reset = () => { try { localStorage.removeItem(KEY); localStorage.removeItem(OLD); } catch (e) { } ZY.S = blank(); };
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
    // köhnə günləri təmizlə (90 gündən köhnə)
    const lim = ZY.addDays(d, -90); Object.keys(S.days).forEach(k => { if (k < lim) delete S.days[k]; });
  };
  E.level = () => Math.floor(Math.sqrt(ZY.S.xp / 25)) + 1;
  E.levelPct = () => { const l = E.level(), a = 25 * (l - 1) ** 2, b = 25 * l ** 2; return Math.round((ZY.S.xp - a) / (b - a) * 100); };

  /* ---------- Mənimsəmə ---------- */
  E.record = (id, ok) => { const m = ZY.S.M[id] || (ZY.S.M[id] = { n: 0, ok: 0 }); m.n++; if (ok) m.ok++; };
  E.mastery = id => { const m = ZY.S.M[id]; return m && m.n >= 3 ? Math.round(m.ok / m.n * 100) : null; };
  E.subjMastery = (s, gr) => { let n = 0, ok = 0; ZY.gradeLessons(gr, s).forEach(id => { const m = ZY.S.M[id]; if (m) { n += m.n; ok += m.ok; } }); return n >= 3 ? Math.round(ok / n * 100) : null; };
  E.lessonState = id => (ZY.S.L[id] || { st: 0 });
  E.subjects = gr => Object.keys(ZY.SUBJ).filter(s => ZY.BOOK[s][gr]);
  E.nextLesson = (s, gr) => ZY.gradeLessons(gr, s).find(id => E.lessonState(id).st < 2) || null;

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

  /* ---------- Gündəlik plan ---------- */
  const CNT = { 15: 5, 30: 8, 45: 12, 60: 16 };
  E.plan = function () {
    const S = ZY.S, d = ZY.today();
    if (S.plan && S.plan.d === d && S.plan.gr === S.gr && S.plan.min === S.min) return S.plan;
    const n = CNT[S.min] || 8, items = [], used = new Set();
    const push = (id, k) => { if (items.length < n) { items.push({ id, seed: ZY.newSeed(), k, done: 0 }); used.add(id); } };
    // 1) təkrar vaxtı çatan səhvlər (planın yarısına qədər)
    E.nbDue().slice(0, Math.ceil(n / 2)).forEach(k => { const e = S.nb[k]; items.push({ id: e.id, seed: e.seed, k: 'rev', done: 0 }); used.add(e.id); });
    // 2) hər fənn üzrə növbəti dərs
    const subs = E.subjects(S.gr);
    let round = 0;
    while (items.length < n && round < 3) {
      subs.forEach(s => { const id = E.nextLesson(s, S.gr); if (id) push(id, 'new'); });
      round++;
      // 3) zəif mövzular
      Object.keys(S.M).filter(id => ZY.LESSONS[id] && ZY.LESSONS[id].gr <= S.gr && (E.mastery(id) ?? 100) < 60).forEach(id => push(id, 'weak'));
      // 4) sinfin keçilmiş dərslərindən təkrar
      const done = ZY.gradeLessons(S.gr).filter(id => E.lessonState(id).st === 2);
      const pool = done.length ? done : ZY.gradeLessons(S.gr).slice(0, 6);
      for (let i = 0; i < 4 && items.length < n; i++) push(pool[Math.floor(Math.random() * pool.length)], 'mix');
    }
    S.plan = { d, gr: S.gr, min: S.min, items };
    E.save();
    return S.plan;
  };
  E.planLeft = () => E.plan().items.filter(x => !x.done).length;

  /* ---------- Qiymət (5 ballıq şkala) ---------- */
  E.mark = pct => (pct >= 90 ? 5 : pct >= 75 ? 4 : pct >= 60 ? 3 : 2);

  /* ---------- İmtahan sualları ---------- */
  E.examSet = (gr, n) => {
    const grades = [gr, gr - 1, gr - 2].filter(x => x >= 1), pool = [];
    grades.forEach((x, i) => ZY.gradeLessons(x).forEach(id => { for (let k = 0; k < 3 - i; k++) pool.push(id); }));
    const out = [], R = ZY.rng(ZY.newSeed());
    const bySubj = {}; pool.forEach(id => (bySubj[ZY.LESSONS[id].s] = bySubj[ZY.LESSONS[id].s] || []).push(id));
    const subs = Object.keys(bySubj);
    for (let i = 0; i < n; i++) { const s = subs[i % subs.length], id = R.pick(bySubj[s]); out.push(ZY.makeTask(id, ZY.newSeed())); }
    return R.shuf(out);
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
      ['🧩', ZY.L('Məntiq ustası', 'Мастер логики'), S.gc >= 9],
      ['🔤', ZY.L('Söz kolleksiyaçısı', 'Коллекционер слов'), Object.values(S.lw || {}).filter(b => b >= 3).length >= 10]
    ];
  };
})(typeof window !== 'undefined' ? window : globalThis);
