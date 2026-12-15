/* Node test for inch press fits (ANSI B4.1 FN1-FN5).  Run:  node test/pressfits.test.js
   Spot values from Machinery's Handbook 31st ed. Table 11 (p. 658), read from Randy's screenshots Dec 14 2026. */
const P = require('../pressfits.js');
let pass = 0, fail = 0; const fails = [];
const near = (a, b) => Math.abs(a - b) < 1e-7;
function check(n, ok, d) { if (ok) pass++; else { fail++; fails.push(n + (d ? ' -> ' + d : '')); } }
/* every row: interference = shaft - hole (catches typing errors) */
Object.keys(P.CLASSES).forEach(c => P.CLASSES[c].rows.forEach(r => {
  check(`${c} ${r[0]}-${r[1]} max int`, near(r[4][0] - r[3][1], r[2][1]));
  check(`${c} ${r[0]}-${r[1]} min int`, near(r[4][1] - r[3][0], r[2][0]));
}));
/* the 15-16877 magnet: .250 FN2 -> interference .0004-.0014, bore .2486-.2496 */
let m = P.lookup(0.25, 'FN2');
check('.250 FN2 row 0.24-0.40', m.over === 0.24 && m.to === 0.40);
check('.250 FN2 interference', near(m.intMin, .0004) && near(m.intMax, .0014));
check('.250 FN2 hole .2500-.2506', near(m.holeMin, .25) && near(m.holeMax, .2506));
check('.250 FN2 shaft .2510-.2514', near(m.shaftMin, .251) && near(m.shaftMax, .2514));
check('.250 FN2 bore for .2500 pin', near(m.boreMin, .2486) && near(m.boreMax, .2496) && near(m.boreMid, .2491));
m = P.lookup(0.25, 'FN2', 0.2502); check('measured pin .2502 shifts bore', near(m.boreMin, .2488) && near(m.boreMax, .2498));
/* size on a step limit goes to the smaller step */
check('0.40 is in 0.24-0.40', P.lookup(0.40, 'FN1').to === 0.40);
check('0.4001 is in 0.40-0.56', P.lookup(0.4001, 'FN1').over === 0.40);
/* spot cells from the page */
check('FN1 3.94-4.73 hole +0.9', near(P.lookup(4, 'FN1').holeMax, 4.0009));
check('FN4 1.0 int 1.0/2.3', near(P.lookup(1, 'FN4').intMin, .001) && near(P.lookup(1, 'FN4').intMax, .0023));
check('FN5 0.5 shaft +2.3/+1.6 hole H8 +1.0', near(P.lookup(.5, 'FN5').shaftMax, .5023) && near(P.lookup(.5, 'FN5').holeMax, .501));
check('FN3 below 0.95 = none', !P.lookup(0.5, 'FN3').ok && P.lookup(1, 'FN3').ok);
check('over 4.73 refused', !P.lookup(5, 'FN2').ok);
console.log(`pressfits: ${pass} passed, ${fail} failed`); fails.forEach(f => console.log('FAIL ' + f));
process.exit(fail ? 1 : 0);
