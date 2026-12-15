/* Inch press fits - ANSI/ASME B4.1 force and shrink fits FN1-FN5 (values in thousandths of an inch).
   Data typed from Machinery's Handbook, 31st Edition (Industrial Press, 2020), Table 11: ANSI/ASME Standard Force and Shrink Fits, ANSI/ASME B4.1-1967 (2009), p. 658.
   Each row: [over, to, [min interference, max interference], [hole upper, hole lower], [shaft upper, shaft lower]]. */
(function (root) {
'use strict';
var SOURCE = "Machinery's Handbook, 31st Edition (Industrial Press, 2020), Table 11: ANSI/ASME Standard Force and Shrink Fits, ANSI/ASME B4.1-1967 (2009), p. 658";
var CLASSES = {"FN1": {"hole": "H6", "shaft": "", "rows": [[0, 0.12, [0.05, 0.5], [0.25, 0], [0.5, 0.3]], [0.12, 0.24, [0.1, 0.6], [0.3, 0], [0.6, 0.4]], [0.24, 0.4, [0.1, 0.75], [0.4, 0], [0.75, 0.5]], [0.4, 0.56, [0.1, 0.8], [0.4, 0], [0.8, 0.5]], [0.56, 0.71, [0.2, 0.9], [0.4, 0], [0.9, 0.6]], [0.71, 0.95, [0.2, 1.1], [0.5, 0], [1.1, 0.7]], [0.95, 1.19, [0.3, 1.2], [0.5, 0], [1.2, 0.8]], [1.19, 1.58, [0.3, 1.3], [0.6, 0], [1.3, 0.9]], [1.58, 1.97, [0.4, 1.4], [0.6, 0], [1.4, 1.0]], [1.97, 2.56, [0.6, 1.8], [0.7, 0], [1.8, 1.3]], [2.56, 3.15, [0.7, 1.9], [0.7, 0], [1.9, 1.4]], [3.15, 3.94, [0.9, 2.4], [0.9, 0], [2.4, 1.8]], [3.94, 4.73, [1.1, 2.6], [0.9, 0], [2.6, 2.0]]]}, "FN2": {"hole": "H7", "shaft": "s6", "rows": [[0, 0.12, [0.2, 0.85], [0.4, 0], [0.85, 0.6]], [0.12, 0.24, [0.2, 1.0], [0.5, 0], [1.0, 0.7]], [0.24, 0.4, [0.4, 1.4], [0.6, 0], [1.4, 1.0]], [0.4, 0.56, [0.5, 1.6], [0.7, 0], [1.6, 1.2]], [0.56, 0.71, [0.5, 1.6], [0.7, 0], [1.6, 1.2]], [0.71, 0.95, [0.6, 1.9], [0.8, 0], [1.9, 1.4]], [0.95, 1.19, [0.6, 1.9], [0.8, 0], [1.9, 1.4]], [1.19, 1.58, [0.8, 2.4], [1.0, 0], [2.4, 1.8]], [1.58, 1.97, [0.8, 2.4], [1.0, 0], [2.4, 1.8]], [1.97, 2.56, [0.8, 2.7], [1.2, 0], [2.7, 2.0]], [2.56, 3.15, [1.0, 2.9], [1.2, 0], [2.9, 2.2]], [3.15, 3.94, [1.4, 3.7], [1.4, 0], [3.7, 2.8]], [3.94, 4.73, [1.6, 3.9], [1.4, 0], [3.9, 3.0]]]}, "FN3": {"hole": "H7", "shaft": "t6", "rows": [[0.95, 1.19, [0.8, 2.1], [0.8, 0], [2.1, 1.6]], [1.19, 1.58, [1.0, 2.6], [1.0, 0], [2.6, 2.0]], [1.58, 1.97, [1.2, 2.8], [1.0, 0], [2.8, 2.2]], [1.97, 2.56, [1.3, 3.2], [1.2, 0], [3.2, 2.5]], [2.56, 3.15, [1.8, 3.7], [1.2, 0], [3.7, 3.0]], [3.15, 3.94, [2.1, 4.4], [1.4, 0], [4.4, 3.5]], [3.94, 4.73, [2.6, 4.9], [1.4, 0], [4.9, 4.0]]]}, "FN4": {"hole": "H7", "shaft": "u6", "rows": [[0, 0.12, [0.3, 0.95], [0.4, 0], [0.95, 0.7]], [0.12, 0.24, [0.4, 1.2], [0.5, 0], [1.2, 0.9]], [0.24, 0.4, [0.6, 1.6], [0.6, 0], [1.6, 1.2]], [0.4, 0.56, [0.7, 1.8], [0.7, 0], [1.8, 1.4]], [0.56, 0.71, [0.7, 1.8], [0.7, 0], [1.8, 1.4]], [0.71, 0.95, [0.8, 2.1], [0.8, 0], [2.1, 1.6]], [0.95, 1.19, [1.0, 2.3], [0.8, 0], [2.3, 1.8]], [1.19, 1.58, [1.5, 3.1], [1.0, 0], [3.1, 2.5]], [1.58, 1.97, [1.8, 3.4], [1.0, 0], [3.4, 2.8]], [1.97, 2.56, [2.3, 4.2], [1.2, 0], [4.2, 3.5]], [2.56, 3.15, [2.8, 4.7], [1.2, 0], [4.7, 4.0]], [3.15, 3.94, [3.6, 5.9], [1.4, 0], [5.9, 5.0]], [3.94, 4.73, [4.6, 6.9], [1.4, 0], [6.9, 6.0]]]}, "FN5": {"hole": "H8", "shaft": "x7", "rows": [[0, 0.12, [0.3, 1.3], [0.6, 0], [1.3, 0.9]], [0.12, 0.24, [0.5, 1.7], [0.7, 0], [1.7, 1.2]], [0.24, 0.4, [0.5, 2.0], [0.9, 0], [2.0, 1.4]], [0.4, 0.56, [0.6, 2.3], [1.0, 0], [2.3, 1.6]], [0.56, 0.71, [0.8, 2.5], [1.0, 0], [2.5, 1.8]], [0.71, 0.95, [1.0, 3.0], [1.2, 0], [3.0, 2.2]], [0.95, 1.19, [1.3, 3.3], [1.2, 0], [3.3, 2.5]], [1.19, 1.58, [1.4, 4.0], [1.6, 0], [4.0, 3.0]], [1.58, 1.97, [2.4, 5.0], [1.6, 0], [5.0, 4.0]], [1.97, 2.56, [3.2, 6.2], [1.8, 0], [6.2, 5.0]], [2.56, 3.15, [4.2, 7.2], [1.8, 0], [7.2, 6.0]], [3.15, 3.94, [4.8, 8.4], [2.2, 0], [8.4, 7.0]], [3.94, 4.73, [5.8, 9.4], [2.2, 0], [9.4, 8.0]]]}};
var NAMES = { FN1: 'Light drive (thin sections, long fits, cast iron)', FN2: 'Medium drive (ordinary steel parts, light shrink fits)', FN3: 'Heavy drive (heavier steel parts)', FN4: 'Force fit (parts that can take high stress)', FN5: 'Shrink fit (highest stress)' };
var MAX = 4.73;
function rowFor(cls, dia) {
  var c = CLASSES[cls]; if (!c) return null;
  for (var i = 0; i < c.rows.length; i++) { var r = c.rows[i]; if (dia > r[0] && dia <= r[1] + 1e-9) return r; }
  return null;
}
/* dia = nominal pin/hole size (in). pin = measured pin, optional (in). Returns standard limits and the bore for that pin. */
function lookup(dia, cls, pin) {
  if (!(dia > 0)) return { ok: false, error: 'Type the pin size in inches (more than 0).' };
  if (!CLASSES[cls]) return { ok: false, error: 'Pick a class FN1 to FN5.' };
  if (dia > MAX) return { ok: false, error: 'This table is typed in up to 4.73 in so far.' };
  var r = rowFor(cls, dia);
  if (!r) return { ok: false, error: cls + ' has no value at ' + dia + ' in (FN3 starts over 0.95 in).' };
  var k = 0.001, c = CLASSES[cls];
  var out = { ok: true, cls: cls, name: NAMES[cls], holeClass: c.hole, shaftClass: c.shaft, dia: dia, over: r[0], to: r[1],
    intMin: r[2][0] * k, intMax: r[2][1] * k,
    holeMin: dia + r[3][1] * k, holeMax: dia + r[3][0] * k, shaftMin: dia + r[4][1] * k, shaftMax: dia + r[4][0] * k, raw: r };
  var p = pin > 0 ? pin : dia;
  out.pin = p; out.boreMin = p - out.intMax; out.boreMax = p - out.intMin; out.boreMid = (out.boreMin + out.boreMax) / 2;
  return out;
}
var api = { SOURCE: SOURCE, CLASSES: CLASSES, NAMES: NAMES, MAX: MAX, rowFor: rowFor, lookup: lookup };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PressFits = api;
})(typeof self !== 'undefined' ? self : this);
