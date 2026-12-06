/* Tap Drill Calculator - formulas. Written fresh from the maker / handbook formulas (see SOURCES in data.js).
   CUT   inch : % = TPI x (D - drill) / 0.01299            drill = D - 0.01299 x % / TPI
   CUT   metric: % = 76.98 x (D - drill) / P               drill = D - % x P / 76.98
   FORM  inch : % = TPI x (D - drill) / 0.0068             drill = D - 0.0068 x % / TPI
   FORM  metric: % = 147.06 x (D - drill) / P              drill = D - % x P / 147.06
   (The form-tap % is the form-tap convention; it is NOT comparable with a cut-tap %.) */
(function (root) {
'use strict';
var K = { CUT_IN: 0.01299, CUT_MM: 76.98, FORM_IN: 0.0068, FORM_MM: 147.06 };

/* t: thread {sys:'in'|'mm', D, tpi, P}; type: 'cut'|'roll'. All lengths in the thread's own unit. */
function pctFromDrill(t, type, drill) {
  if (t.sys === 'in') return type === 'roll' ? t.tpi * (t.D - drill) / K.FORM_IN : t.tpi * (t.D - drill) / K.CUT_IN;
  return type === 'roll' ? K.FORM_MM * (t.D - drill) / t.P : K.CUT_MM * (t.D - drill) / t.P;
}
function drillFromPct(t, type, pct) {
  if (t.sys === 'in') return t.D - (type === 'roll' ? K.FORM_IN : K.CUT_IN) * pct / t.tpi;
  return t.D - pct * t.P / (type === 'roll' ? K.FORM_MM : K.CUT_MM);
}

/* Recommended-range notes (maker guidance; see SOURCES). level: ok | warn | bad */
function rangeInfo(type, pct) {
  if (type === 'roll') {
    if (pct > 75) return { level: 'bad', text: 'Roll tap above 75%: makers say not recommended (not enough room for the metal to flow; high torque, tap breakage).' };
    if (pct < 55) return { level: 'warn', text: 'Below 55%: under the lowest roll-tap value printed on Balax\'s chart. Thread may be too shallow.' };
    if (pct < 65) return { level: 'ok', text: 'Low end of roll range. 65% is the usual starting point (Jarvis, Balax); 60% is acceptable per handbook guidance.' };
    return { level: 'ok', text: 'Within the usual roll-tap range (65-75%).' };
  }
  if (pct > 85) return { level: 'bad', text: 'Cut tap above 85%: over the highest value OSG suggests (thin sheet only). Expect high torque and tap breakage.' };
  if (pct > 77) return { level: 'warn', text: 'Above 77% (up to 85%): OSG suggests this only for thin sheet / stampings. More torque; little extra strength.' };
  if (pct >= 55) return { level: 'ok', text: pct > 70 ? 'Common handbook value (about 75%; the D - P rule gives 77%). OSG prefers 65-70% for average work.' : 'Within OSG\'s suggested cut-tap range (55-70%).' };
  return { level: 'warn', text: 'Below 55%: under OSG\'s 55-65% "sufficient for most requirements" figure. Thread may be too shallow; check class of fit.' };
}
var RANGE_NOTE = {
  cut: 'Cut tap (OSG): free-cutting material 65-70% average work, 60-70% deep hole, 75-85% thin sheet. Hard/tough (stainless, cast steel): 60-70% average, 55-65% deep hole. 55-65% is "sufficient for most requirements."',
  roll: 'Roll / form tap (Jarvis, Besly, Balax): start at 65%; 65-75% typical; over 75% not recommended.'
};

/* Percent for BSPP (G) straight pipe, geometric estimate:
   100% = full Whitworth height h = 0.640327 P each side, so drill100 = d - 1.280654 P.
   Anchor check: reproduces OSG's printed minimum drill (100%) for every G size in the test. NOT a maker-printed formula. */
function bsppPct(major_mm, tpi, drill_mm) { var P = 25.4 / tpi; return (major_mm - drill_mm) / (1.280654 * P) * 100; }

function nearest(drills, target, unit, n, kinds) {
  var arr = drills.filter(function (d) { return (!kinds || kinds[d.kind]); });
  arr.forEach(function (d) { d._dist = Math.abs(d[unit] - target); });
  arr.sort(function (a, b) { return a._dist - b._dist || a[unit] - b[unit]; });
  var pick = arr.slice(0, n);
  pick.sort(function (a, b) { return a[unit] - b[unit]; });
  return { list: pick, closest: arr.length ? arr[0] : null };
}
function diaIn(d) { return d.inch != null ? d.inch : d.in; }
function chartList(drills) {
  return drills.filter(function (d) { return diaIn(d) <= 1.0000001 && d.mm <= 25.4000001; });
}
/* Lookup: '.109' / '0.109' = inch; bare number > 1 = mm, <= 1 = inch; '5.5mm', '7/32', '#7', 'Q'. */
function parseDrillQuery(q, drills) {
  var raw = String(q || '').trim();
  if (!raw) return null;
  var s = raw.toLowerCase().replace(/['"]/g, '').replace(/inches?\b/g, 'in').replace(/\s+/g, '');
  function hit(name) {
    var n = name.toLowerCase();
    var i;
    for (i = 0; i < drills.length; i++) {
      var dn = drills[i].name.toLowerCase().replace(/"/g, '');
      if (dn === n || dn === n + ' mm' || drills[i].name.toLowerCase() === n) return drills[i];
    }
    return null;
  }
  function pack(inch, mm, unit, label, exact) {
    return { inch: inch, mm: mm, unit: unit, label: label, exact: exact || null };
  }
  var m, d, inch, mm, n;
  if (/^[a-z]$/.test(s)) {
    d = hit(s.toUpperCase());
    if (d) return pack(diaIn(d), d.mm, 'in', d.name, d);
  }
  m = s.match(/^#(\d+)$/) || s.match(/^no\.?(\d+)$/);
  if (m) {
    d = hit('#' + m[1]);
    if (d) return pack(diaIn(d), d.mm, 'in', d.name, d);
  }
  m = s.match(/^(\d+)-(\d+)\/(\d+)$/);
  if (m) {
    inch = Number(m[1]) + Number(m[2]) / Number(m[3]);
    d = hit(m[1] + '-' + m[2] + '/' + m[3]) || hit(m[0]);
    return pack(inch, inch * 25.4, 'in', (d && d.name) || (m[0] + '"'), d);
  }
  m = s.match(/^(\d+)\/(\d+)$/);
  if (m) {
    inch = Number(m[1]) / Number(m[2]);
    d = hit(m[1] + '/' + m[2]);
    return pack(inch, inch * 25.4, 'in', (d && d.name) || (m[0] + '"'), d);
  }
  m = s.match(/^(\d*\.?\d+)mm$/);
  if (m) {
    mm = parseFloat(m[1]);
    if (isFinite(mm)) {
      d = hit(String(mm) + ' mm') || hit(mm.toFixed(1) + ' mm') || hit(mm.toFixed(2) + ' mm');
      return pack(mm / 25.4, mm, 'mm', (d && d.name) || (String(mm) + ' mm'), d);
    }
  }
  m = s.match(/^(\d*\.?\d+)in$/);
  if (m) {
    inch = parseFloat(m[1]);
    if (isFinite(inch)) return pack(inch, inch * 25.4, 'in', inch.toFixed(4) + ' in', null);
  }
  if (/^\d*\.\d+$|^\.\d+$|^\d+$/.test(s)) {
    n = parseFloat(s);
    if (!isFinite(n)) return null;
    if (s.charAt(0) === '.' || n <= 1) return pack(n, n * 25.4, 'in', n.toFixed(4) + ' in', null);
    d = hit(String(n) + ' mm') || hit(n.toFixed(1) + ' mm') || hit(n.toFixed(2) + ' mm');
    return pack(n / 25.4, n, 'mm', (d && d.name) || (String(n) + ' mm'), d);
  }
  return null;
}
function sideNeighbors(drills, targetInch, metric) {
  var list = drills.filter(function (d) { return metric ? d.kind === 'metric' : d.kind !== 'metric'; })
    .sort(function (a, b) { return diaIn(a) - diaIn(b); });
  var down = null, up = null, i;
  for (i = 0; i < list.length; i++) {
    if (diaIn(list[i]) < targetInch - 1e-9) down = list[i];
    else if (diaIn(list[i]) > targetInch + 1e-9) { up = list[i]; break; }
  }
  return { down: down, up: up };
}
function lookupChart(q, drills) {
  var list = chartList(drills);
  var parsed = parseDrillQuery(q, list);
  if (!parsed) return null;
  var T = parsed.inch, exact = parsed.exact, closest = null, best = 1e9, i, dist;
  for (i = 0; i < list.length; i++) {
    dist = Math.abs(diaIn(list[i]) - T);
    if (dist < best - 1e-12) { best = dist; closest = list[i]; }
  }
  if (!exact) {
    for (i = 0; i < list.length; i++) {
      if (Math.abs(diaIn(list[i]) - T) <= 0.00005 || Math.abs(list[i].mm - parsed.mm) <= 0.0005) {
        if (parsed.unit === 'mm' && list[i].kind === 'metric') { exact = list[i]; break; }
        if (parsed.unit === 'in' && list[i].kind !== 'metric' && !exact) exact = list[i];
      }
    }
  }
  var inchN = sideNeighbors(list, T, false);
  var mmN = sideNeighbors(list, T, true);
  return { parsed: parsed, exact: exact || null, closest: exact || closest, inchDown: inchN.down, inchUp: inchN.up, mmDown: mmN.down, mmUp: mmN.up };
}
var api = { K: K, pctFromDrill: pctFromDrill, drillFromPct: drillFromPct, rangeInfo: rangeInfo, RANGE_NOTE: RANGE_NOTE, bsppPct: bsppPct, nearest: nearest, parseDrillQuery: parseDrillQuery, lookupChart: lookupChart, diaIn: diaIn };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TapCalc = api;
})(typeof self !== 'undefined' ? self : this);
