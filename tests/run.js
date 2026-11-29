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
console.log(`${n - fails}/${n} test keçdi; dərs sayı: ${Object.keys(Z.LESSONS).length}`);
process.exit(fails ? 1 : 0);
