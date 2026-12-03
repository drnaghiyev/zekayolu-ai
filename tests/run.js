/* Məktəbim AI — avtomatik testlər: node tests/run.js */
const path = require('path');
for (const f of ['core', 'gen-math', 'gen-sci', 'gen-lang', 'curriculum']) require(path.join(__dirname, '../www/js', f + '.js'));
const Z = globalThis.ZY; let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.error('✗ ' + m); } };

// 1) Cavab yoxlaması
[['5/6', '10/12'], ['0,5', '0.5'], ['x = 5', '5'], ['−3', '-3'], [' Kitablar ', 'kitablar'], ['C₄H₁₀', 'C4H10'], ['.', '.'], ['70°', '70']].forEach(([g, a]) => ok(Z.check(g, a), `check(${g}, ${a})`));
[['5/7', '5/6'], ['', '0'], ['6', '5']].forEach(([g, a]) => ok(!Z.check(g, a), `!check(${g}, ${a})`));

// 2) Azərbaycan dili morfologiyası
const A = Z.az;
[['ev', 'plural', 'evlər'], ['alma', 'yon', 'almaya'], ['göl', 'yiy', 'gölün'], ['qonşu', 'tes', 'qonşunu'], ['oxu', 'pres', 'oxuyur'], ['işlə', 'fut', 'işləyəcək'], ['gör', 'past', 'gördü'], ['başla', 'pres', 'başlayır']]
  .forEach(([w, f, r]) => ok(A[f](w) === r, `${f}(${w}) = ${A[f](w)}, gözlənilən ${r}`));
ok(A.num(47) === 'qırx yeddi', 'az.num(47)');

// 3) Hər dərs üçün 60 tapşırıq hər iki dildə
for (const lang of ['az', 'ru']) {
  Z.lang = lang;
  for (const id of Object.keys(Z.LESSONS)) {
    ok(!!Z.theory(id), `izah yoxdur: ${id}`);
    for (let s = 1; s <= 60; s++) {
      const t = Z.makeTask(id, s), A2 = Array.isArray(t.a) ? t.a : [t.a];
      const bad = !t.q || A2.some(x => x == null || /NaN|undefined|Infinity/.test(String(x))) || /undefined|NaN/.test(t.q + t.h + (t.s || []).join(' '));
      ok(!bad, `${lang} ${id} seed ${s}: ${JSON.stringify(t)}`);
      ok(!/(^|[^\d.,])1x\b|[+−-] 0(?![,.\d])/.test(t.q + ' ' + (t.s || []).join(' ')), `${id} yöndəmsiz yazılış (1x, + 0): ${t.q} | ${(t.s || []).join(' | ')}`);
      if (t.o) ok(t.o.some(o => Z.check(o, t.a)) && new Set(t.o).size === t.o.length, `${id} variantlar: ${JSON.stringify(t)}`);
      ok(JSON.stringify(Z.makeTask(id, s)) === JSON.stringify(t), `${id} eyni seed eyni tapşırıq vermir`);
    }
  }
}
// 4) Mühərrik: təqvim, keçilmiş mövzular, plan, summativlər, boşluqlar, profillər
const store = {}; globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
store.zy2 = JSON.stringify({ v: 2, name: 'Köhnə', gr: 7, xp: 50 });
Z.lang = 'az';
require(path.join(__dirname, '../www/js/engine.js'));
const E = Z.E; Z.S = E.load();
ok(Z.S.name === 'Köhnə' && Z.S.xp === 50, 'köhnə zy2 profili köçürülmədi');
let today = '2026-12-04'; Z.today = () => today;
ok(E.schoolWeek('2026-09-15') === 1 && E.schoolWeek('2026-09-14') === 0, 'dərs ilinin başlanğıcı');
ok(E.schoolWeek('2026-11-18') === E.schoolWeek('2026-11-13'), 'payız tətili həftəsi sayılmamalıdır');
ok(E.schoolWeek('2026-12-04') === 11 && E.semester('2026-12-04') === 1, 'həftə: ' + E.schoolWeek('2026-12-04'));
ok(E.semester('2027-03-01') === 2 && E.schoolWeek('2027-07-01') === E.WEEKS + 1, '2-ci yarımil / yay');
ok(E.breakName('2026-11-17') !== '' && E.breakName('2026-12-04') === '', 'tətil adı');
const m7 = Z.gradeLessons(7, 'm');
ok(E.isCovered(m7[0]) && !E.isCovered(m7[m7.length - 1]), 'dekabrda ilk dərs keçilmiş, son dərs keçilməmiş olmalıdır');
ok(Z.gradeLessons(6, 'm').every(E.isCovered) && !Z.gradeLessons(8, 'm').some(E.isCovered), 'əvvəlki sinif keçilmiş, sonrakı keçilməmiş');
E.setCovered('m', 7, m7[1]); ok(E.coveredIdx('m', 7) === 1 && E.isCovered(m7[1]) && !E.isCovered(m7[2]), 'əl ilə seçim');
Z.S.plan = null; const plan = E.plan();
ok(plan.items.length === 8 && plan.items.every(x => E.isCovered(x.id)), 'plan yalnız keçilmiş mövzulardan olmalıdır: ' + plan.items.map(x => x.id).join(','));
E.setCovered('m', 7, null);
ok(E.bsqSubjects(3).length === 0 && E.bsqSubjects(9).length === E.subjects(9).length && E.bsqSubjects(7).join() === 'a,m,e', 'BSQ qaydası');
ok(E.bsqSet('m', 7).length === 15 && E.ksqSet('a', 7, 0).length === 10, 'BSQ/KSQ dəstləri');
const dg = E.diagSet(7); ok(dg.length === 15 && dg.every(t => Z.LESSONS[t.id].gr < 7), 'diaqnostik test əvvəlki siniflərdən');
const lin2 = Object.values(Z.LESSONS).find(l => l.gen === 'lin2'); const rs = E.roots(lin2.id);
ok(rs.length >= 1 && rs.every(id => Z.LESSONS[id].s === 'm'), 'boşluq kökləri: ' + rs);
ok(Object.keys(E.PRE).every(k => Z.GEN[k] && E.PRE[k].every(x => Z.GEN[x])), 'öncül xəritədə mövcud olmayan generator');
ok(/həftəlik hesabat/.test(E.report()), 'hesabat');
E.addProfile(); ok(E.profiles().length === 2 && Z.S.gr === 0, 'yeni profil');
Z.S.name = 'Yeni'; Z.S.gr = 3; E.save(); const first = E.profiles()[0].id; E.switchProfile(first); ok(Z.S.name === 'Köhnə', 'profilə keçid');
E.reset(); ok(E.profiles().length === 1 && Z.S.name === 'Yeni', 'profil silmə');

console.log(`${n - fails}/${n} test keçdi; dərs sayı: ${Object.keys(Z.LESSONS).length}`);
process.exit(fails ? 1 : 0);
