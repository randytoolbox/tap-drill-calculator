/* Hole Fits - ISO 286 hole tolerance lookup (metric callouts such as "3.00 G6" or "O8.000 H6").
   Data: holefits-data.js (ISO 286-1:2010 tables, up to 500 mm; built by data/build_data.py and cross-checked, see About tab).
   Everything is stored in micrometres (um); this file converts to mm and inches. */
(function (root) {
'use strict';
var DATA = (typeof module !== 'undefined' && module.exports) ? require('./holefits-data.js') : root.HoleFitsData;

var LETTERS = ['D', 'E', 'F', 'G', 'H', 'JS', 'J', 'K', 'M', 'N', 'P', 'R', 'S', 'T', 'U'];
var GRADES = [5, 6, 7, 8, 9, 10, 11];
var FINE = DATA.fineSteps, MAIN = DATA.mainSteps, F2M = DATA.fineToMain;
function isFineLetter(l) { return DATA.fineLetters.indexOf(l) >= 0; }

var SOURCES = [
  { name: 'ISO 286-1:2010, Tables 1-3 (IT values, hole fundamental deviations, delta values) - the numbers behind every result', url: 'https://asremavad.com/wp-content/uploads/2018/12/ISO-286-1-2010-ISO-code-system-for-tolerances.pdf' },
  { name: 'ISO 286-2:2010 sample pages (which letter + grade classes exist for holes up to 500 mm; Table 3 D and E values)', url: 'https://cdn.standards.iteh.ai/samples/54915/7d6147c29fed4e31af36b60561e88752/ISO-286-2-2010.pdf' },
  { name: 'Checked against: Engineering ABC ISO 286-2 hole table (3-400 mm)', url: 'https://engineeringabc.com/en/knowledge/iso-tolerances' },
  { name: 'Checked against: Machining Charts ISO 286 chart (0-500 mm)', url: 'https://machiningcharts.com/iso-286/' },
  { name: 'Checked against: RoyMech ISO 286-2 hole limits (3-400 mm)', url: 'https://www.roymech.co.uk/Useful_Tables/ISO_Tolerances/ISO_286_2H.html' },
  { name: 'Checked against: MechSheet ISO 286-1 fundamental deviations', url: 'https://mechsheet.com/tolerance/fundamental-deviations/' },
  { name: 'Checked against: isofits Python package (PyPI)', url: 'https://github.com/parkergreene/isofits' }
];

/* ---------- parsing ---------- */
function parseFit(s) {
  var m = String(s || '').replace(/\s+/g, '').match(/^([A-Za-z]{1,2})(\d{1,2})$/);
  if (!m) return null;
  var letter = m[1].toUpperCase(), grade = parseInt(m[2], 10);
  return { letter: letter, grade: grade, key: letter + grade };
}
/* "3.00 G6", "O8.000 H6", "8 H6", with or without the diameter symbol */
function parseCallout(s) {
  var t = String(s || '').replace(/[\u00D8\u00F8\u2300]/g, ' ').replace(/,/g, '.').trim();
  var m = t.match(/^(?:dia\.?\s*)?([0-9]*\.?[0-9]+)\s*(?:mm)?\s*([A-Za-z]{1,2}\s*\d{1,2})?$/i);
  if (!m) return null;
  return { size: parseFloat(m[1]), sizeText: m[1], fit: m[2] ? parseFit(m[2]) : null };
}

/* ---------- size steps ---------- */
/* A size on a step limit belongs to the smaller step: steps are "over A, up to and including B". */
function fineIndex(size) {
  for (var i = 0; i < FINE.length; i++) if (size > FINE[i][0] && size <= FINE[i][1]) return i;
  return -1;
}
function stepLabel(lo, hi) { return lo === 0 ? 'up to ' + hi : 'over ' + lo + ' to ' + hi; }
function stepFor(size, letter) {
  var fi = fineIndex(size); if (fi < 0) return null;
  var lo, hi;
  if (isFineLetter(letter)) { lo = FINE[fi][0]; hi = FINE[fi][1]; }
  else { var m = MAIN[F2M[fi]]; lo = m[0]; hi = m[1]; }
  return { fine: fi, lo: lo, hi: hi, label: stepLabel(lo, hi), longLabel: (lo === 0 ? 'over 0 up to and including ' : 'over ' + lo + ' up to and including ') + hi + ' mm' };
}
/* ISO 286-1 Table 3 footnote b: N for grades above IT8 is not used for sizes up to and including 1 mm */
function cellFor(key, fine, size) {
  var f = parseFit(key);
  if (size != null && size <= 1 && f.letter === 'N' && f.grade > 8) return null;
  return DATA.classes[key][fine] || null;
}
function classExists(key) { return !!DATA.classes[key]; }

/* ---------- unit helpers ---------- */
function mmFromUm(u) { return u / 1000; }
function inFromMm(mm) { return mm / 25.4; }
function fmtMm(x) { var s = x.toFixed(4); return /0$/.test(s) ? x.toFixed(3) : s; }       /* 3 decimals, 4 only for half-micron values */
function fmtIn(x, d) { return x.toFixed(d == null ? 5 : d); }
function sgn(str, x) { return (x > 0 ? '+' : x < 0 ? '-' : '') + str; }
function signedMm(um) { return sgn(fmtMm(Math.abs(mmFromUm(um))), um); }
function signedIn(um, d) { var v = Math.abs(inFromMm(mmFromUm(um))); return sgn(fmtIn(v, d), um); }
function signedThou(um) { var v = Math.abs(um / 25.4); return sgn((Math.round(v * 100) / 100).toString().replace(/^(\d+)$/, '$1.0'), um); }   /* thousandths of an inch */

/* ---------- lookup ---------- */
function lookup(size, fitText) {
  var fit = typeof fitText === 'string' ? parseFit(fitText) : fitText;
  if (!(size > 0)) return { ok: false, error: 'Type a hole size in mm (more than 0).' };
  if (!fit) return { ok: false, error: 'Type a fit like G6, H7 or JS7 (a letter, then the grade number).' };
  if (size > 500) return { ok: false, error: 'These ISO 286 tables stop at 500 mm. Check the standard for bigger sizes.' };
  var st = stepFor(size, fit.letter);
  if (LETTERS.indexOf(fit.letter) < 0) return { ok: false, error: fit.letter + ' is not in this chart. Letters here: ' + LETTERS.join(' ') + '.', step: st };
  if (!classExists(fit.key)) return { ok: false, error: 'ISO 286-2 does not list ' + fit.key + ' for holes (grades listed for ' + fit.letter + ': ' + gradesFor(fit.letter).join(', ') + ').', step: st };
  var cell = cellFor(fit.key, st.fine, size);
  if (!cell) return { ok: false, error: 'ISO 286 gives no value for ' + fit.key + ' at ' + fmtSize(size) + ' mm (' + st.label + ' mm step).', step: st };
  var es = cell[0], ei = cell[1];
  var maxMm = size + mmFromUm(es), minMm = size + mmFromUm(ei);
  return {
    ok: true, key: fit.key, letter: fit.letter, grade: fit.grade, size: size, step: st,
    esUm: es, eiUm: ei, tolUm: es - ei,
    maxMm: maxMm, minMm: minMm, maxIn: inFromMm(maxMm), minIn: inFromMm(minMm), sizeIn: inFromMm(size),
    onStepLimit: FINE.some(function (s) { return s[1] === size; }) && size < 500
  };
}
function fmtSize(x) { return String(parseFloat(x.toFixed(4))); }
function gradesFor(letter) { return GRADES.filter(function (g) { return classExists(letter + g); }); }

/* chart rows for one class across all size steps (main steps for D..P, fine steps for R..U) */
function classRows(key) {
  var cls = DATA.classes[key]; if (!cls) return [];
  var pf = parseFit(key), letter = pf.letter, rows = [], i;
  if (isFineLetter(letter)) {
    for (i = 0; i < FINE.length; i++) rows.push({ lo: FINE[i][0], hi: FINE[i][1], label: stepLabel(FINE[i][0], FINE[i][1]), cell: cls[i], fine: i });
  } else {
    for (var m = 0; m < MAIN.length; m++) {
      var last = F2M.lastIndexOf(m);
      rows.push({ lo: MAIN[m][0], hi: MAIN[m][1], label: stepLabel(MAIN[m][0], MAIN[m][1]), cell: cls[last], fine: last });
    }
  }
  if (pf.letter === 'N' && pf.grade > 8) { rows[0].lo = 1; rows[0].label = stepLabel(1, 3); }
  return rows;
}
/* every letter+grade at one size: [{letter, cells:{grade: [es, ei] | null | undefined}}] */
function allAtSize(size) {
  var out = [];
  LETTERS.forEach(function (l) {
    var st = stepFor(size, l); if (!st) return;
    var cells = {};
    GRADES.forEach(function (g) { var k = l + g; cells[g] = classExists(k) ? cellFor(k, st.fine, size) : undefined; });
    out.push({ letter: l, step: st, cells: cells });
  });
  return out;
}

var api = { LETTERS: LETTERS, GRADES: GRADES, SOURCES: SOURCES, DATA: DATA, parseFit: parseFit, parseCallout: parseCallout, stepFor: stepFor, lookup: lookup,
  classRows: classRows, allAtSize: allAtSize, gradesFor: gradesFor, classExists: classExists, fmtMm: fmtMm, fmtIn: fmtIn, signedMm: signedMm, signedIn: signedIn, signedThou: signedThou,
  fmtSize: fmtSize, inFromMm: inFromMm, mmFromUm: mmFromUm };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HoleFits = api;
})(typeof self !== 'undefined' ? self : this);
