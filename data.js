/* Tap Drill Calculator - data tables. Plain script; also loads in node (module.exports).
   Every table here is tied to a published source in SOURCES (see footer / About tab). */
(function (root) {
'use strict';

/* Number (#80-#1) and letter (A-Z) wire-gauge drills, decimal inch.
   Cross-checked in test/test.js against two published charts:
   Wikipedia "Drill bit sizes" (ASME B94.11M basis) and Engineers Edge (ANSI/ASME B94.11M-1993). */
var NUMBER_DRILLS = {80:0.0135,79:0.0145,78:0.016,77:0.018,76:0.02,75:0.021,74:0.0225,73:0.024,72:0.025,71:0.026,70:0.028,69:0.0292,68:0.031,67:0.032,66:0.033,65:0.035,64:0.036,63:0.037,62:0.038,61:0.039,60:0.04,59:0.041,58:0.042,57:0.043,56:0.0465,55:0.052,54:0.055,53:0.0595,52:0.0635,51:0.067,50:0.07,49:0.073,48:0.076,47:0.0785,46:0.081,45:0.082,44:0.086,43:0.089,42:0.0935,41:0.096,40:0.098,39:0.0995,38:0.1015,37:0.104,36:0.1065,35:0.11,34:0.111,33:0.113,32:0.116,31:0.12,30:0.1285,29:0.136,28:0.1405,27:0.144,26:0.147,25:0.1495,24:0.152,23:0.154,22:0.157,21:0.159,20:0.161,19:0.166,18:0.1695,17:0.173,16:0.177,15:0.18,14:0.182,13:0.185,12:0.189,11:0.191,10:0.1935,9:0.196,8:0.199,7:0.201,6:0.204,5:0.2055,4:0.209,3:0.213,2:0.221,1:0.228};
var LETTER_DRILLS = {A:0.234,B:0.238,C:0.242,D:0.246,E:0.25,F:0.257,G:0.261,H:0.266,I:0.272,J:0.277,K:0.281,L:0.29,M:0.295,N:0.302,O:0.316,P:0.323,Q:0.332,R:0.339,S:0.348,T:0.358,U:0.368,V:0.377,W:0.386,X:0.397,Y:0.404,Z:0.413};


var SOURCES = {
  tapmatic: { id: 'tapmatic', name: 'Tapmatic - Tapping Formulas', url: 'https://www.tapmatic.com/tapping-formulas.php', date: '2026-12-02',
    what: 'Cut: drill = D - .01299 x %/TPI; % = TPI x (D - drill)/.01299. Metric: drill = D - %xP/76.98; % = 76.98/P x (D - drill). Form: drill = D - .0068 x %/TPI.' },
  guhring: { id: 'guhring', name: 'Guhring - Common Formulas for Tapping (PDF)', url: 'https://guhring.com/media/support/Common-Formulas-For-Tapping.pdf', date: '2026-12-02',
    what: 'Cut UNC/UNF: .01299 x %/TPI; metric: % x P/76.98. Form taps: .0068 x %/TPI; metric: % x P/147.06. Actual % varies with drill runout.' },
  jarvis: { id: 'jarvis', name: 'Jarvis Cutting Tools - Forming (roll) tap drill sizes (Jarflo)', url: 'https://www.jarviscuttingtools.com/forming-tap-drill-sizes', date: '2026-12-02',
    what: 'Hole = D - 0.0068 x %/TPI (inch); D - %xP/147.06 (metric). Start at 65%; tapping over 75% not recommended. Printed 75/70/65% hole charts (inch and metric).' },
  besly: { id: 'besly', name: 'Cutting Tool Engineering, "Threads Will Roll" (D. Gajdosik, Besly Products), Aug 1 1995', url: 'https://ctemag.com/articles/threads-will-roll/', date: '2026-12-02',
    what: 'Roll-form hole = tap OD - 0.0068 x %/TPI; 65-75% thread adequate; not recommended above 75%. Example 1/4-20 at 65% = 0.2280.' },
  balax: { id: 'balax', name: 'Balax Thredfloer hole size chart (PDF)', url: 'https://www.suncoasttools.com/crm/pdf/BalaxFormDRSIZEENG.pdf', date: '2026-12-02',
    what: 'Hole sizes at 75/65/55% thread; drills picked for ~65%; "a properly sized hole should result in 65-75%"; check actual hole size.' },
  osg: { id: 'osg', name: 'OSG USA Tapping Guide Vol 3 (2024) - Tap Drill Sizes and Pitch Diameter Limits', url: 'https://res.cloudinary.com/osg-usa-inc/image/upload/v1717093846/Literature/03%20-%20Charts%20and%20Guides/OSG%5F-%5FChart%5F-%5FTap%5FDrill%5FSize%5Fand%5FPitch%5FDiameter%5FLimit%5F-%5FVol%5F3%5F-%5F2024%5F-%5FIA.pdf', date: '2026-12-02',
    what: 'Cut-tap drill diameters at 80/75/70/65/60% (formula .01299). Suggested % table: deep hole 60-70 (55-65 hard/tough), average commercial 65-70 (60-70 hard/tough), thin sheet 75-85. "55% to 65% is sufficient for most requirements."' },
  osgjp: { id: 'osgjp', name: 'OSG (Japan) Technical Data - Recommended drill hole size (PDF)', url: 'https://www.osg.co.jp/media_dl/technical/file/drill_hole_size.pdf', date: '2026-12-05',
    what: 'Unified (including UNEF) recommended / min / max drill hole diameters for JIS class 2B; metric coarse and fine recommended drills (old JIS class 2, typically D − P, about 77% thread); also NPT/NPTF and BSP pipe-tap tables.' },
  fwb: { id: 'fwb', name: 'FWB Tapping Thread Dimensions 2020 (PDF), pp. 8-9', url: 'https://www.fwb.co.uk/files/ww/FWB%20Tapping%20Thread%20Dimensions%202020.pdf', date: '2026-12-02',
    what: 'NPT, BSP Rc (taper) with / without reamer; BSP Rp / G tapping drill mm.' },
  kennametal: { id: 'kennametal', name: 'Kennametal 2018 catalog p. M116 - pipe thread drill sizes (as transcribed on lab2u.ru)', url: 'http://lab2u.ru/katalog-kennametal-2018-rezhushchii-instrument-dlia-obrabotki-otverstii-v-metallakh-i-splavakh-sverla-kontcevye-i-nasadnye-frezy-s-srp-bystrorezhushchie-metchiki-i-raskatniki-tverdosplavnyi-frezernyi-instrument-chistovye-rastochnye-sistemy-ssha-lab2u/tablitca-razmerov-sverl-dlia-otverstii-pod-trubnuiu-rezbu-npt-nptf-npsm-npsc-npsf-predvaritelnoe-otverstie-obrabotano-bez-razvertki-i-s-razvertkoi-katalog-kennametal-2018-instrumenty-vrashchaiushchiesia-str-m116-0772-lab2u.html', date: '2026-12-02',
    what: 'NPT drills without / with reamer (used only as a cross-check in tests).' },
  wiki: { id: 'wiki', name: 'Wikipedia "Drill bit sizes" - number & letter gauge table (ASME B94.11M basis)', url: 'https://en.wikipedia.org/wiki/Drill_bit_sizes', date: '2026-12-02', what: 'Number #80-#1 and letter A-Z decimals.' },
  ee: { id: 'ee', name: 'Engineers Edge - Drill size chart per ANSI/ASME B94.11M-1993', url: 'https://www.engineersedge.com/drill_sizes.htm', date: '2026-12-02', what: 'Number, letter, fractional and ISO metric drill decimals (second, independent check).' },
  asme: { id: 'asme', name: 'ASME B1.1 (Unified) and ISO 261 (metric) thread series, checked against maker charts', url: 'https://www.osg.co.jp/media_dl/technical/file/drill_hole_size.pdf', date: '2026-12-05',
    what: 'UNC/UNF TPI checked against OSG Vol 3. UNEF sizes and TPI follow ASME B1.1; OSG Japan prints recommended drills for 1/4-32, 5/16-32, 3/8-32, 5/8-24, 3/4-20 and 7/8-20 UNEF, matching the 75% cut formula within rounding. Metric fine pitches follow ISO 261 (common shop sizes); OSG Japan recommended drills equal D − P.' },
  guhchart: { id: 'guhchart', name: 'Guhring - TAP DRILL SIZES chart (cut and form, 55/65/75%)', url: 'https://guhring.com/media/catalogs/lgbkp3ieki4.pdf', date: '2026-12-05',
    what: 'Printed cut and form drills at 55/65/75% for UNC/UNF and metric coarse and fine. Same formulas as Tapmatic: cut 0.01299 (metric /76.98), form 0.0068 (metric /147.06).' }
};

/* ---------- Inch threads ---------- */
function inchMajor(size) {
  if (/^#/.test(size)) return Math.round((0.060 + 0.013 * parseInt(size.slice(1), 10)) * 1e4) / 1e4;
  return parseFrac(size);
}
function parseFrac(s) { /* "1-1/8", "5/16", "1" -> number */
  s = String(s).trim();
  var m = s.match(/^(\d+)-(\d+)\/(\d+)$/);
  if (m) return +m[1] + m[2] / m[3];
  m = s.match(/^(\d+)\/(\d+)$/);
  if (m) return m[1] / m[2];
  return parseFloat(s);
}
var UNC = '#1-64 #2-56 #3-48 #4-40 #5-40 #6-32 #8-32 #10-24 #12-24 1/4-20 5/16-18 3/8-16 7/16-14 1/2-13 9/16-12 5/8-11 3/4-10 7/8-9 1-8 1-1/8-7 1-1/4-7 1-3/8-6 1-1/2-6';
var UNF = '#0-80 #1-72 #2-64 #3-56 #4-48 #5-44 #6-40 #8-36 #10-32 #12-28 1/4-28 5/16-24 3/8-24 7/16-20 1/2-20 9/16-18 5/8-18 3/4-16 7/8-14 1-12 1-1/8-12 1-1/4-12 1-3/8-12 1-1/2-12';
var UNEF = '#12-32 1/4-32 5/16-32 3/8-32 7/16-28 1/2-28 9/16-24 5/8-24 11/16-24 3/4-20 13/16-20 7/8-20 15/16-20 1-20 1-1/16-18 1-1/8-18 1-3/16-18 1-1/4-18 1-5/16-18 1-3/8-18 1-7/16-18 1-1/2-18';
function inchList(str, series) {
  return str.split(' ').map(function (t) {
    var i = t.lastIndexOf('-'), size = t.slice(0, i), tpi = +t.slice(i + 1);
    return { sys: 'in', series: series, size: size, name: size + '-' + tpi + ' ' + series, D: inchMajor(size), tpi: tpi, P: 1 / tpi };
  });
}
var INCH_THREADS = inchList(UNC, 'UNC').concat(inchList(UNF, 'UNF'), inchList(UNEF, 'UNEF'));
INCH_THREADS.sort(function (a, b) { return a.D - b.D || a.tpi - b.tpi; });

/* ---------- Metric threads (mm) ---------- */
var M_COARSE = [[1.6,.35],[1.8,.35],[2,.4],[2.2,.45],[2.5,.45],[3,.5],[3.5,.6],[4,.7],[5,.8],[6,1],[7,1],[8,1.25],[10,1.5],[12,1.75],[14,2],[16,2],[18,2.5],[20,2.5],[22,2.5],[24,3],[27,3],[30,3.5]];
var M_FINE = [[1.6,.2],[2,.25],[2.5,.35],[3,.35],[3.5,.35],[4,.5],[5,.5],[6,.75],[7,.75],[8,1],[8,.75],[10,1.25],[10,1],[10,.75],[12,1.5],[12,1.25],[12,1],[14,1.5],[14,1.25],[14,1],[16,1.5],[16,1],[18,2],[18,1.5],[18,1],[20,2],[20,1.5],[20,1],[22,2],[22,1.5],[22,1],[24,2],[24,1.5],[24,1],[27,2],[27,1.5],[27,1],[30,3],[30,2],[30,1.5],[30,1]];
function mname(d, p) { return 'M' + d + ' x ' + p; }
var METRIC_THREADS = M_COARSE.map(function (a) { return { sys: 'mm', series: 'Coarse', size: 'M' + a[0], name: mname(a[0], a[1]), D: a[0], P: a[1], tpi: 25.4 / a[1] }; })
  .concat(M_FINE.map(function (a) { return { sys: 'mm', series: 'Fine', size: 'M' + a[0], name: mname(a[0], a[1]), D: a[0], P: a[1], tpi: 25.4 / a[1] }; }));
METRIC_THREADS.sort(function (a, b) { return a.D - b.D || b.P - a.P; });

/* ---------- Drill tables ---------- */
function gcd(a, b) { return b ? gcd(b, a % b) : a; }
function fracName(n64) {
  var whole = Math.floor(n64 / 64), r = n64 % 64;
  if (r === 0) return String(whole);
  var g = gcd(r, 64), f = (r / g) + '/' + (64 / g);
  return whole ? whole + '-' + f : f;
}
function mmSeries() {
  var out = [], i, v;
  for (i = 35; i <= 300; i += 5) out.push(i / 100);                 /* .35 - 3.00 by .05 */
  for (i = 31; i <= 100; i++) out.push(i / 10);                       /* 3.1 - 10.0 by .1 */
  [3.25,3.75,4.25,4.75,5.25,5.75,6.25,6.75,7.25,7.75,8.25,8.75,9.25,9.75].forEach(function (x) { out.push(x); }); /* quarter sizes as printed */
  for (v = 10.5; v <= 25.0001; v += 0.5) out.push(Math.round(v * 10) / 10);   /* 10.5 - 25 by .5 */
  var seen = {};
  out = out.filter(function (x) { x = Math.round(x * 1000) / 1000; if (seen[x]) return false; seen[x] = 1; return true; });
  out.sort(function (a, b) { return a - b; });
  return out;
}
var MM_SERIES = mmSeries();
var MM_EXTRA = []; for (var xv = 25.5; xv <= 32; xv += 0.5) MM_EXTRA.push(xv);   /* calculator only (M27/M30 tapping) */


function buildDrills() {
  var list = [], k;
  Object.keys(NUMBER_DRILLS).forEach(function (n) { list.push({ kind: 'number', name: '#' + n, in: NUMBER_DRILLS[n], mm: NUMBER_DRILLS[n] * 25.4 }); });
  Object.keys(LETTER_DRILLS).forEach(function (l) { list.push({ kind: 'letter', name: l, in: LETTER_DRILLS[l], mm: LETTER_DRILLS[l] * 25.4 }); });
  for (k = 1; k <= 96; k++) list.push({ kind: 'fraction', name: fracName(k) + '"', in: k / 64, mm: k / 64 * 25.4 });
  MM_SERIES.concat(MM_EXTRA).forEach(function (m) { list.push({ kind: 'metric', name: mmName(m), in: m / 25.4, mm: m }); });
  list.sort(function (a, b) { return a.in - b.in || (a.kind < b.kind ? -1 : 1); });
  return list;
}
function mmName(m) { var t = String(Math.round(m * 100) / 100); if (t.indexOf('.') < 0) t += '.0'; return t + ' mm'; }
var DRILLS = buildDrills();

/* ---------- Pipe threads: maker-printed drill sizes (no % for taper) ---------- */
function P(size, tpi, o) { o.size = size; o.tpi = tpi; return o; }
function osgInch(a) { return a; }
var OSG_NPT_SIZES = [['1/16',27],['1/8',27],['1/4',18],['3/8',18],['1/2',14],['3/4',14],['1',11.5],['1-1/4',11.5],['1-1/2',11.5],['2',11.5],['2-1/2',8]];
var OSG_NPT_REAM = ['A','21/64','27/64','9/16','11/16','57/64','1-1/8','1-15/32','1-45/64','2-11/64','2-37/64'];
var OSG_NPT_NOREAM = ['C','Q','7/16','9/16','45/64','29/32','1-9/64','1-31/64','1-23/32','2-3/16','2-39/64'];
var OSG_NPSC = ['1/4','11/32','7/16','37/64','23/32','59/64','1-5/32','1-1/2','1-3/4','2-7/32','2-21/32'];
var OSG_NPSF = ['D','R','7/16','37/64','45/64','59/64','1-5/32',null,null,null,null];
var FWB_NPT = [[6,6.3],[8.4,8.7],[10.7,11.1],[14.25,14.5],[17.5,18],[22.75,23.25],[28.5,29],[37.5,38],[43.5,44],[55,56],[66,67]];

var PIPE_NPT = OSG_NPT_SIZES.map(function (s, i) {
  return { size: s[0], tpi: s[1],
    groups: [
      { src: 'osgjp', title: 'OSG (ASME B1.20.1 appendix)', items: [ { label: 'With taper reamer', drill: OSG_NPT_REAM[i] }, { label: 'Without reamer', drill: OSG_NPT_NOREAM[i] } ] },
      { src: 'fwb', title: 'FWB', items: [ { label: 'With reamer', mm: FWB_NPT[i][0] }, { label: 'Without reamer', mm: FWB_NPT[i][1] } ] }
    ] };
});
var PIPE_NPTF = OSG_NPT_SIZES.map(function (s, i) {
  return { size: s[0], tpi: s[1],
    groups: [ { src: 'osgjp', title: 'OSG (ASME B1.20.3 appendix)', items: [ { label: 'With taper reamer', drill: OSG_NPT_REAM[i] }, { label: 'Without reamer', drill: OSG_NPT_NOREAM[i] } ] } ],
    note: s[0] === '1/8' ? 'CHARTS DISAGREE for 1/8-27: OSG prints Q (.332) without reamer for NPT and NPTF, and R (.339) for straight NPSF. Travers / NBS H28 (via breakingchips.com) / theoreticalmachinist print R (.339) for NPTF. Check your tap maker\'s chart.' : '' };
});
var PIPE_NPS = OSG_NPT_SIZES.map(function (s, i) {
  return { size: s[0], tpi: s[1],
    groups: [
      { src: 'osgjp', title: 'OSG NPSC (straight, mates NPT)', items: [ { label: 'Drill (no reamer)', drill: OSG_NPSC[i] } ] }
    ].concat(OSG_NPSF[i] ? [ { src: 'osgjp', title: 'OSG NPSF (Dryseal straight, mates NPTF)', items: [ { label: 'Drill (no reamer)', drill: OSG_NPSF[i] } ] } ] : []) };
});

var BSP_SIZES = [['1/16',28,7.723],['1/8',28,9.728],['1/4',19,13.157],['3/8',19,16.662],['1/2',14,20.955],['3/4',14,26.441],['1',11,33.249],['1-1/4',11,41.91],['1-1/2',11,47.803],['2',11,59.614],['2-1/2',11,75.184],['3',11,87.884]];
var OSG_RC = [6.2,8.2,10.9,14.4,18,23,29,38,44,55,71,83];
var OSG_RP = [6.5,8.5,11.4,14.9,18.5,24,30,39,45,56,72,85];
var FWB_RC = [null,[8,8.4],[10.8,11.2],[14.25,14.75],[17.75,18.25],[23,23.57],[29,30],[37.5,38.5],[43.5,44.5],[55,56],[70,71],null];
var PIPE_BSPT = BSP_SIZES.map(function (s, i) {
  var g = [ { src: 'osgjp', title: 'OSG (JIS B 0203 Rc, internal taper)', items: [ { label: 'Rc drill', mm: OSG_RC[i] } ] },
            { src: 'osgjp', title: 'OSG (JIS Rp, parallel internal that mates R)', items: [ { label: 'Rp drill', mm: OSG_RP[i] } ] } ];
  var note = '';
  if (FWB_RC[i]) { g.push({ src: 'fwb', title: 'FWB (BSP Tr Rc)', items: [ { label: 'With reamer', mm: FWB_RC[i][0] }, { label: 'Without reamer', mm: FWB_RC[i][1] } ] }); }
  if (s[0] === '3/4') note = 'FWB prints 23.57 mm for 3/4 Rc without reamer; that looks like a typo for 23.75 mm (it is out of sequence with the other sizes). NOT CONFIRMED - verify on the tap maker\'s chart.';
  return { size: s[0], tpi: s[1], major: s[2], groups: g, note: note };
});
var OSG_G = { '1/16': [7.723,6.561,6.843], '1/8': [9.728,8.566,8.848], '1/4': [13.157,11.445,11.89], '3/8': [16.662,14.95,15.395], '1/2': [20.955,18.631,19.172], '5/8': [22.911,20.587,21.128], '3/4': [26.441,24.117,24.658], '7/8': [30.201,27.877,28.418], '1': [33.249,30.291,30.931], '1-1/8': [37.897,34.939,35.579], '1-1/4': [41.91,38.952,39.592], '1-3/8': [44.323,41.365,42.005], '1-1/2': [47.803,44.845,45.485], '1-3/4': [53.746,50.788,51.428], '2': [59.614,56.656,57.296], '2-1/2': [75.184,72.226,72.866], '3': [87.884,84.926,85.566], '3-1/2': [100.33,97.3,98], '4': [113.03,110.072,110.712] };
var G_TPI = { '1/16': 28, '1/8': 28, '1/4': 19, '3/8': 19, '1/2': 14, '5/8': 14, '3/4': 14, '7/8': 14, '1': 11, '1-1/8': 11, '1-1/4': 11, '1-3/8': 11, '1-1/2': 11, '1-3/4': 11, '2': 11, '2-1/2': 11, '3': 11, '3-1/2': 11, '4': 11 };
var FWB_G = { '1/8': [8.8,8.6], '1/4': [11.8,11.5], '3/8': [15.25,15], '1/2': [19,18.75], '5/8': [21,null], '3/4': [24.5,24.25], '7/8': [28.25,null], '1': [30.75,30.4], '1-1/4': [39.5,39], '1-1/2': [45,45], '1-3/4': [51,null], '2': [57,56.75] };
var PIPE_BSPP = Object.keys(OSG_G).map(function (k) {
  var o = OSG_G[k], g = [ { src: 'osgjp', title: 'OSG (G / PF, ISO 228-1)', items: [ { label: 'Drill range min', mm: o[1] }, { label: 'Drill range max', mm: o[2] } ] } ];
  if (FWB_G[k]) { var it = [ { label: 'G drill', mm: FWB_G[k][0] } ]; if (FWB_G[k][1]) it.push({ label: 'Rp drill', mm: FWB_G[k][1] }); g.push({ src: 'fwb', title: 'FWB (BSP parallel)', items: it }); }
  return { size: k, tpi: G_TPI[k], major: o[0], gmin: o[1], gmax: o[2], groups: g };
});

/* decimal inch of a pipe-chart drill designation: letter (A-Z), number (#n) or fraction ("1-9/64") */
function drillIn(des) {
  if (LETTER_DRILLS[des] !== undefined) return LETTER_DRILLS[des];
  if (/^#?\d+$/.test(des) && NUMBER_DRILLS[String(des).replace('#', '')] !== undefined && /^#/.test(des)) return NUMBER_DRILLS[des.slice(1)];
  return parseFrac(des);
}
var PIPE = {
  NPT:  { label: 'NPT', long: 'NPT - American taper pipe (60 deg, ASME B1.20.1)', taper: true, sizes: PIPE_NPT },
  NPTF: { label: 'NPTF', long: 'NPTF - Dryseal American taper pipe (ASME B1.20.3)', taper: true, sizes: PIPE_NPTF },
  NPS:  { label: 'NPS', long: 'NPSC / NPSF - American straight pipe, internal (taps are NPT / NPTF-style)', taper: false, sizes: PIPE_NPS },
  BSPT: { label: 'BSPT', long: 'BSPT - British taper pipe, R / Rc / Rp (55 deg, ISO 7-1)', taper: true, sizes: PIPE_BSPT },
  BSPP: { label: 'BSPP', long: 'BSPP - British parallel pipe, G (55 deg, ISO 228-1)', taper: false, sizes: PIPE_BSPP }
};

var api = { NUMBER_DRILLS: NUMBER_DRILLS, LETTER_DRILLS: LETTER_DRILLS, SOURCES: SOURCES, INCH_THREADS: INCH_THREADS, METRIC_THREADS: METRIC_THREADS,
  DRILLS: DRILLS, MM_SERIES: MM_SERIES, PIPE: PIPE, parseFrac: parseFrac, drillIn: drillIn, fracName: fracName, inchMajor: inchMajor };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TapData = api;
})(typeof self !== 'undefined' ? self : this);
