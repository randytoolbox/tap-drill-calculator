/* Node test for the Hole Fits tab (ISO 286 hole tolerances).   Run:  node test/holefits.test.js
   Spot values are limit deviations in micrometres (ES / EI) printed in published ISO 286 tables (source named on each group). */
const H = require('../holefits.js');
let pass = 0, fail = 0; const fails = [];
function check(name, ok, detail) { if (ok) pass++; else { fail++; fails.push(name + (detail ? '  -> ' + detail : '')); } }
function lim(size, fit) { const r = H.lookup(size, fit); return r.ok ? [r.esUm, r.eiUm] : null; }
function eq(size, fit, es, ei, src) { const g = lim(size, fit); check(`${src}: ${size} ${fit} = ${es}/${ei}`, !!g && g[0] === es && g[1] === ei, JSON.stringify(g)); }

/* Randy's print */
eq(3, 'G6', 8, 2, 'print');          // 3.00 G6 +0.008/+0.002 (3 mm is in the "up to 3" step)
eq(8, 'H6', 9, 0, 'print');          // 8.000 H6 +0.009/0
{
  const r = H.lookup(3, 'G6');
  check('3.00 G6 step is up to 3', r.step.lo === 0 && r.step.hi === 3 && r.onStepLimit === true);
  check('3.00 G6 min/max mm', Math.abs(r.minMm - 3.002) < 1e-9 && Math.abs(r.maxMm - 3.008) < 1e-9);
  check('3.00 G6 min/max in', H.fmtIn(r.minIn) === '0.11819' && H.fmtIn(r.maxIn) === '0.11843', H.fmtIn(r.minIn) + ' ' + H.fmtIn(r.maxIn));
  check('3.00 G6 deviations in', H.signedIn(8) === '+0.00031' && H.signedIn(2) === '+0.00008');
  const r2 = H.lookup(3.0001, 'G6');
  check('3.0001 G6 moves to step over 3 to 6 (+12/+4)', r2.step.lo === 3 && r2.esUm === 12 && r2.eiUm === 4);
  const h = H.lookup(8, 'H6');
  check('8.000 H6 min/max in', H.fmtIn(h.minIn) === '0.31496' && H.fmtIn(h.maxIn) === '0.31531', H.fmtIn(h.minIn) + ' ' + H.fmtIn(h.maxIn));
  check('callout parse', JSON.stringify(H.parseCallout('\u00D88.000 H6')) === JSON.stringify({ size: 8, sizeText: '8.000', fit: { letter: 'H', grade: 6, key: 'H6' } }));
  check('callout parse lower case + comma', H.parseCallout('3,00 g6').fit.key === 'G6' && H.parseCallout('3,00 g6').size === 3);
}
/* ISO 286-2 sample (iteh) Table 3, D and E */
eq(3, 'D9', 45, 20, 'ISO 286-2 Table 3'); eq(3, 'E8', 28, 14, 'ISO 286-2 Table 3'); eq(5, 'D10', 78, 30, 'ISO 286-2 Table 3'); eq(5, 'E5', 25, 20, 'ISO 286-2 Table 3');
/* machiningcharts.com / engineeringabc.com / roymech tables */
[[3, 'H7', 10, 0], [25, 'H7', 21, 0], [50, 'H7', 25, 0], [500, 'H7', 63, 0], [3, 'H11', 60, 0], [10, 'H9', 36, 0],
 [3, 'F8', 20, 6], [3, 'G7', 12, 2], [6, 'G6', 12, 4], [12, 'G6', 17, 6], [3, 'E8', 28, 14], [6, 'F8', 28, 10],
 [3, 'JS7', 5, -5], [10, 'JS7', 7.5, -7.5], [500, 'JS7', 31.5, -31.5],
 [3, 'K7', 0, -10], [6, 'K6', 2, -6], [10, 'K6', 2, -7], [500, 'K7', 18, -45],
 [3, 'M7', -2, -12], [6, 'M7', 0, -12], [315, 'M6', -9, -41], [3, 'N7', -4, -14], [6, 'N7', -4, -16], [500, 'N7', -17, -80],
 [3, 'P7', -6, -16], [6, 'P7', -8, -20], [500, 'P7', -45, -108],
 [3, 'R7', -10, -20], [500, 'R7', -109, -172], [500, 'S7', -229, -292], [30, 'T7', -33, -54], [500, 'T7', -337, -400], [3, 'U7', -18, -28], [500, 'U7', -517, -580],
 [355, 'E7', 182, 125], [50, 'F6', 41, 25], [6, 'J6', 5, -3], [30, 'H8', 33, 0]
].forEach(([s, f, es, ei]) => eq(s, f, es, ei, 'published tables'));
/* undefined cells stay undefined (never invented) */
check('G11 does not exist', H.lookup(10, 'G11').ok === false);
check('K9 only defined up to 3 mm', H.lookup(3, 'K9').ok === true && H.lookup(10, 'K9').ok === false);
check('T7 not defined at 10 mm', H.lookup(10, 'T7').ok === false);
check('N9 not defined at 1 mm (<=1 mm)', H.lookup(1, 'N9').ok === false && H.lookup(2, 'N9').ok === true);
check('over 500 mm refused', H.lookup(501, 'H7').ok === false);
check('size 0 refused', H.lookup(0, 'H7').ok === false);
check('bad fit refused', H.lookup(10, 'XX').ok === false && H.lookup(10, '7H').ok === false);
/* structural checks on the data: ES > EI, width == IT */
{
  let n = 0, bad = 0;
  Object.keys(H.DATA.classes).forEach(k => H.DATA.classes[k].forEach(c => { if (c) { n++; if (!(c[0] > c[1])) bad++; } }));
  check('every defined cell has ES > EI', bad === 0, `${bad} of ${n}`);
  const it = H.DATA.it;
  let w = 0;
  Object.keys(H.DATA.classes).forEach(k => { const g = H.parseFit(k).grade; H.DATA.classes[k].forEach((c, i) => { if (c && Math.abs((c[0] - c[1]) - it['IT' + g][H.DATA.fineToMain[i]]) > 1e-9) w++; }); });
  check('every cell width equals the IT value', w === 0, `${w} off`);
}
console.log(`Hole Fits tests: ${pass} passed, ${fail} failed`);
if (fail) { fails.forEach(f => console.log('FAIL', f)); process.exit(1); }
