/* Tap Drill Calculator - UI. Vanilla JS, no dependencies, works offline. */
(function () {
'use strict';
var D = TapData, C = TapCalc;
var $ = function (s, r) { return (r || document).querySelector(s); };

function el(tag, attrs, kids) {
  var e = document.createElement(tag);
  if (attrs) Object.keys(attrs).forEach(function (k) {
    if (k === 'class') e.className = attrs[k];
    else if (k === 'text') e.textContent = attrs[k];
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
    else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k]);
  });
  (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
  return e;
}
function later(f) { setTimeout(f, 0); }
function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); return n; }
var fIn = function (x) { return x.toFixed(4); };
var fMm = function (x) { return x.toFixed(3); };

/* ---------- saved state ---------- */
var S = { sys: 'in', series: 'all', thread: '1/4-20 UNC', type: 'cut', mode: 'A', pct: 70, custom: '', kinds: { fraction: true, number: true, letter: true, metric: true },
          drill: '', typed: '', pipeFam: 'NPT', pipeSize: '1/4', chartFilter: 'all', chartQ: '', bsppDrill: '' };
try { var saved = JSON.parse(localStorage.getItem('tapcalc.v1') || '{}'); Object.keys(saved).forEach(function (k) { if (k in S) S[k] = saved[k]; }); } catch (e) {}
function save() { try { localStorage.setItem('tapcalc.v1', JSON.stringify(S)); } catch (e) {} }

/* ---------- tabs ---------- */
function showTab(name) {
  ['calc', 'pipe', 'chart', 'about'].forEach(function (t) { $('#tab-' + t).hidden = t !== name; });
  Array.prototype.forEach.call(document.querySelectorAll('#tabs button'), function (b) { b.classList.toggle('on', b.dataset.tab === name); });
  window.scrollTo(0, 0);
  try { history.replaceState(null, '', '#' + name); } catch (e) {}
}
document.querySelectorAll('#tabs button').forEach(function (b) { b.addEventListener('click', function () { showTab(b.dataset.tab); }); });
document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-go]'); if (a) { e.preventDefault(); showTab(a.dataset.go); } });

function seg(options, value, onpick) {
  return el('div', { class: 'seg' }, options.map(function (o) {
    return el('button', { type: 'button', class: o[0] === value ? 'on' : '', text: o[1], onclick: function () { onpick(o[0]); } });
  }));
}
function field(label, node) { return el('div', null, [el('label', { class: 'l', text: label }), node]); }

/* ---------- calculator ---------- */
function threadsFor() {
  var list = S.sys === 'in' ? D.INCH_THREADS : D.METRIC_THREADS;
  if (S.series !== 'all') list = list.filter(function (t) { return t.series === S.series; });
  return list;
}
function curThread() {
  var all = S.sys === 'in' ? D.INCH_THREADS : D.METRIC_THREADS, t;
  var list = threadsFor();
  t = list.filter(function (x) { return x.name === S.thread; })[0];
  if (!t) { t = list.filter(function (x) { return x.name === (S.sys === 'in' ? '1/4-20 UNC' : 'M6 x 1'); })[0] || list[0]; S.thread = t.name; }
  return t;
}
function dec(t, d) { return t.sys === 'in' ? d.in : d.mm; }
function fNative(t, x) { return t.sys === 'in' ? fIn(x) + ' in' : fMm(x) + ' mm'; }
function fOther(t, x) { return t.sys === 'in' ? fMm(x * 25.4) + ' mm' : fIn(x / 25.4) + ' in'; }
function pctText(p) { return p > 100 ? '100+' : p < 0 ? '<0' : p.toFixed(1); }
function bandFor(type, p) { return C.rangeInfo(type, p).level; }

function renderCalc() {
  var root = clear($('#tab-calc')), t = curThread(), type = S.type;
  var pct = S.custom !== '' && !isNaN(parseFloat(S.custom)) ? parseFloat(S.custom) : S.pct;

  root.appendChild(el('div', { class: 'row' }, [
    field('System', seg([['in', 'Inch'], ['mm', 'Metric']], S.sys, function (v) { S.sys = v; S.series = 'all'; S.thread = v === 'in' ? '1/4-20 UNC' : 'M6 x 1'; save(); renderCalc(); })),
    field('Tap type', seg([['cut', 'Cut'], ['roll', 'Roll']], type, function (v) { S.type = v; S.pct = v === 'roll' ? 65 : 70; S.custom = ''; save(); renderCalc(); }))
  ]));
  var series = S.sys === 'in' ? [['all', 'All'], ['UNC', 'UNC'], ['UNF', 'UNF'], ['UNEF', 'UNEF']] : [['all', 'All'], ['Coarse', 'Coarse'], ['Fine', 'Fine']];
  root.appendChild(field('Series', seg(series, S.series, function (v) { S.series = v; save(); renderCalc(); })));
  var sel = el('select', { id: 'thread', 'aria-label': 'Thread' }, threadsFor().map(function (x) { return el('option', { value: x.name, text: x.name, selected: x.name === t.name ? 'selected' : false }); }));
  sel.addEventListener('change', function () { S.thread = sel.value; save(); later(renderCalc); });
  root.appendChild(field('Thread', sel));
  root.appendChild(field('What do you want?', seg([['A', 'Find drill for %'], ['B', 'Check % of a drill']], S.mode, function (v) { S.mode = v; save(); renderCalc(); })));

  var info = el('div', { class: 'card' });
  root.appendChild(info);
  info.appendChild(el('div', { class: 'sub', text: t.name + (t.sys === 'in' ? '   D = ' + fIn(t.D) + ' in, ' + t.tpi + ' TPI' : '   D = ' + t.D + ' mm, pitch ' + t.P + ' mm') + '   |   ' + (type === 'roll' ? 'roll tap' : 'cut tap') }));

  if (S.mode === 'A') {
    var presets = el('div', { class: 'seg' }, [50, 60, 65, 70, 75].map(function (p) {
      return el('button', { type: 'button', class: (S.custom === '' && S.pct === p) ? 'on' : '', text: p + '%', onclick: function () { S.pct = p; S.custom = ''; save(); renderCalc(); } });
    }));
    root.insertBefore(field('Desired % of thread', presets), info);
    var cin = el('input', { type: 'number', inputmode: 'decimal', min: '1', max: '120', step: '1', placeholder: 'custom % (e.g. 68)', value: S.custom, 'aria-label': 'Custom percent' });
    cin.addEventListener('change', function () { S.custom = cin.value; save(); later(renderCalc); });
    root.insertBefore(el('div', { style: 'margin-top:8px' }, [cin]), info);

    var theo = C.drillFromPct(t, type, pct), ri = C.rangeInfo(type, pct);
    info.appendChild(el('div', { class: 'sub', text: 'Theoretical drill for ' + pct + '% ' + (type === 'roll' ? '(form-tap formula)' : '(cut-tap formula)') }));
    info.appendChild(el('div', { class: 'big' }, [fNative(t, theo) + ' ', el('small', { text: '(' + fOther(t, theo) + ')' })]));
    info.appendChild(el('div', { class: 'msg ' + (ri.level === 'ok' ? '' : ri.level) }, [el('b', { text: ri.level === 'ok' ? 'In range' : ri.level === 'warn' ? 'Check this' : 'Warning' }), ri.text]));

    var kindChips = el('div', { class: 'chips' }, [['fraction', 'Fractions'], ['number', 'Number'], ['letter', 'Letter'], ['metric', 'Metric']].map(function (k) {
      return el('button', { type: 'button', class: 'chip' + (S.kinds[k[0]] ? ' on' : ''), text: k[1], onclick: function () { S.kinds[k[0]] = !S.kinds[k[0]]; if (!Object.keys(S.kinds).some(function (z) { return S.kinds[z]; })) S.kinds[k[0]] = true; save(); renderCalc(); } });
    }));
    root.appendChild(el('h3', { text: 'Nearest standard drills' }));
    root.appendChild(el('div', { class: 'sub', text: 'Show these drill types:' }));
    root.appendChild(kindChips);
    var nn = C.nearest(D.DRILLS, theo, t.sys === 'in' ? 'in' : 'mm', 9, S.kinds);
    var tbl = el('table', null, [el('tr', null, [el('th', { text: 'Drill' }), el('th', { class: 'n', text: t.sys === 'in' ? 'Dia (in)' : 'Dia (mm)' }), el('th', { class: 'n', text: 'Actual %' })])]);
    nn.list.slice().sort(function (a, b) { return dec(t, b) - dec(t, a); }).forEach(function (d) {
      var p = C.pctFromDrill(t, type, dec(t, d)), isBest = d === nn.closest;
      tbl.appendChild(el('tr', { class: isBest ? 'best' : '' }, [
        el('td', null, [el('span', { class: 'dot ' + bandFor(type, p).replace('ok', '') }), d.name, isBest ? el('span', { class: 'tag', text: 'CLOSEST' }) : null, el('span', { class: 'kind', text: d.kind })]),
        el('td', { class: 'n' }, [t.sys === 'in' ? fIn(d.in) : fMm(d.mm), el('div', { class: 'sub', style: 'font-size:13px', text: t.sys === 'in' ? fMm(d.mm) + ' mm' : fIn(d.in) + ' in' })]),
        el('td', { class: 'n', text: pctText(p) + '%' })
      ]));
    });
    root.appendChild(el('div', { class: 'card' }, [tbl]));
    root.appendChild(el('div', { class: 'note', text: 'Bigger drill = lower %. Dot colour: green in the usual range, amber check, red outside maker guidance. Sorted large to small.' }));
  } else {
    var opts = D.DRILLS.filter(function (d) { var p = C.pctFromDrill(t, type, dec(t, d)); return p >= 35 && p <= 115 && d.in <= 1.5001; }).sort(function (a, b) { return dec(t, a) - dec(t, b); });
    var ds = el('select', { id: 'drillSel', 'aria-label': 'Drill' }, [el('option', { value: '', text: '- pick a standard drill -' })].concat(opts.map(function (d) {
      return el('option', { value: d.name, text: d.name + '   ' + (t.sys === 'in' ? fIn(d.in) + ' in' : fMm(d.mm) + ' mm'), selected: S.drill === d.name ? 'selected' : false });
    })));
    ds.addEventListener('change', function () { S.drill = ds.value; S.typed = ''; save(); later(renderCalc); });
    root.insertBefore(field('Drill (standard sizes near this thread)', ds), info);
    var ti = el('input', { type: 'number', inputmode: 'decimal', step: 'any', placeholder: 'or type a diameter in ' + (t.sys === 'in' ? 'inches' : 'mm'), value: S.typed, 'aria-label': 'Typed drill diameter' });
    ti.addEventListener('change', function () { S.typed = ti.value; if (ti.value !== '') S.drill = ''; save(); later(renderCalc); });
    root.insertBefore(el('div', { style: 'margin-top:8px' }, [ti]), info);
    var dia = null, label = '';
    if (S.typed !== '' && !isNaN(parseFloat(S.typed))) { dia = parseFloat(S.typed); label = 'typed ' + S.typed; }
    else if (S.drill) { var dd = D.DRILLS.filter(function (x) { return x.name === S.drill; })[0]; if (dd) { dia = dec(t, dd); label = dd.name; } }
    if (dia == null) { info.appendChild(el('div', { class: 'sub', text: 'Pick a drill or type a diameter.' })); }
    else {
      var p = C.pctFromDrill(t, type, dia), ri2 = C.rangeInfo(type, p);
      info.appendChild(el('div', { class: 'sub', text: 'Drill ' + label + ' = ' + fNative(t, dia) + ' (' + fOther(t, dia) + ')' }));
      info.appendChild(el('div', { class: 'big' }, [pctText(p) + '% ', el('small', { text: 'of thread' })]));
      if (p > 100) info.appendChild(el('div', { class: 'msg bad' }, [el('b', { text: 'Over 100%' }), 'Hole is smaller than the minor diameter the tap would form. Use a bigger drill.']));
      else if (p < 0) info.appendChild(el('div', { class: 'msg bad' }, [el('b', { text: 'No thread' }), 'Drill is larger than the thread major diameter.']));
      else info.appendChild(el('div', { class: 'msg ' + (ri2.level === 'ok' ? '' : ri2.level) }, [el('b', { text: ri2.level === 'ok' ? 'In range' : ri2.level === 'warn' ? 'Check this' : 'Warning' }), ri2.text]));
    }
  }
  info.appendChild(el('div', { class: 'note', text: C.RANGE_NOTE[type] }));
  if (type === 'roll') info.appendChild(el('div', { class: 'note', text: 'Roll-tap % uses the form-tap convention (0.0068 / 147.06), so it cannot be compared with a cut-tap %. Roll taps: confirm the hole size on the tap maker\'s chart.' }));
}

/* ---------- pipe ---------- */
function drillRow(it) {
  var inch, mm, name = '';
  if (it.drill != null) { inch = D.drillIn(it.drill); mm = inch * 25.4; name = /^\d+$/.test(it.drill) ? '#' + it.drill : it.drill; if (/^[A-Z]$/.test(it.drill)) name = it.drill + ' drill'; else if (/\//.test(it.drill)) name = it.drill + '"'; }
  else { mm = it.mm; inch = mm / 25.4; name = fMm(mm) + ' mm'; }
  return el('div', { class: 'crow' }, [el('div', null, [el('div', { class: 'sub', text: it.label })]), el('div', { class: 'v' }, [el('b', { text: it.drill != null ? name : fMm(mm) + ' mm' }), el('div', { class: 'sub', text: it.drill != null ? fIn(inch) + ' in / ' + fMm(mm) + ' mm' : fIn(inch) + ' in' })])]);
}
function renderPipe() {
  var root = clear($('#tab-pipe')), fam = D.PIPE[S.pipeFam];
  root.appendChild(field('Pipe thread', seg(Object.keys(D.PIPE).map(function (k) { return [k, D.PIPE[k].label]; }), S.pipeFam, function (v) { S.pipeFam = v; save(); renderPipe(); })));
  root.appendChild(el('div', { class: 'note', text: fam.long }));
  var size = fam.sizes.filter(function (s) { return s.size === S.pipeSize; })[0] || fam.sizes[Math.min(2, fam.sizes.length - 1)];
  S.pipeSize = size.size;
  var sel = el('select', { 'aria-label': 'Pipe size' }, fam.sizes.map(function (s) { return el('option', { value: s.size, text: s.size + '" - ' + s.tpi + ' TPI', selected: s.size === size.size ? 'selected' : false }); }));
  sel.addEventListener('change', function () { S.pipeSize = sel.value; save(); later(renderPipe); });
  root.appendChild(field('Nominal pipe size', sel));
  var card = el('div', { class: 'card' });
  card.appendChild(el('div', { class: 'big' }, [S.pipeFam + ' ' + size.size + '"-' + size.tpi + ' ', el('small', { text: size.major ? 'major dia ' + size.major + ' mm' : '' })]));
  size.groups.forEach(function (g) {
    card.appendChild(el('h3', { text: g.title }));
    g.items.forEach(function (it) { card.appendChild(drillRow(it)); });
    var sr = D.SOURCES[g.src];
    card.appendChild(el('div', { class: 'note', text: 'Source: ' + sr.name + ' (read ' + sr.date + ')' }));
  });
  if (size.note) card.appendChild(el('div', { class: 'msg warn' }, [el('b', { text: 'Charts differ' }), size.note]));
  root.appendChild(card);
  if (fam.taper) root.appendChild(el('div', { class: 'msg' }, [el('b', { text: 'No % of thread on taper threads' }), 'Percent of thread is not meaningful on a taper pipe thread, so none is calculated. Drills are maker-printed. A taper-reamed hole lowers tap torque; without a reamer use the larger "without reamer" drill. Gauge the thread with the proper pipe gauge.']));
  if (S.pipeFam === 'BSPP') {
    var bi = el('input', { type: 'number', inputmode: 'decimal', step: 'any', placeholder: 'drill diameter (mm)', value: S.bsppDrill });
    bi.addEventListener('change', function () { S.bsppDrill = bi.value; save(); later(renderPipe); });
    var box = el('div', { class: 'card' }, [el('h3', { text: 'BSPP (G) % of thread - estimate' }), bi]);
    var v = parseFloat(S.bsppDrill);
    if (!isNaN(v)) box.appendChild(el('div', { class: 'big' }, [C.bsppPct(size.major, size.tpi, v).toFixed(0) + '% ', el('small', { text: 'geometric estimate' })]));
    box.appendChild(el('div', { class: 'note', text: '% = (major - drill) / (1.2807 x pitch), 55 deg Whitworth form. OSG\'s minimum drill (100%) matches this to 0.08 mm for every size; OSG\'s printed percent labels at the maximum drill are not reproduced (this gives about 74-79%). Estimate only - not a maker-printed formula. Use the OSG range above.' }));
    root.appendChild(box);
  }
  root.appendChild(el('div', { class: 'note', text: 'NPT / NPTF / NPS are 60 deg threads; BSP is 55 deg. They do not interchange. Sizes shown only where a maker chart printed them.' }));
}

/* ---------- drill chart ---------- */
function drillLine(d) {
  if (!d) return '—';
  return d.name + '   ' + fIn(C.diaIn(d)) + ' in   ' + fMm(d.mm) + ' mm';
}
function renderChart() {
  var root = clear($('#tab-chart'));
  root.appendChild(el('div', { class: 'sub', text: 'Inch and metric drills in one size-ordered chart, 0 to 1 in (25.4 mm). Type a size to see the exact or nearest drill and the next size up and down.' }));
  root.appendChild(field('Show', seg([['all', 'All'], ['inch', 'Inch'], ['metric', 'Metric']], S.chartFilter, function (v) { S.chartFilter = v; save(); renderChart(); })));
  var q = el('input', { type: 'search', placeholder: '#7, Q, 7/32, .109, 5.5 or 5.5mm', value: S.chartQ, 'aria-label': 'Look up a drill size' });
  root.appendChild(el('div', { style: 'margin-top:8px' }, [q]));
  var result = el('div', { id: 'chartResult' });
  var count = el('div', { class: 'count' }), card = el('div', { class: 'card' });
  root.appendChild(result); root.appendChild(count); root.appendChild(card);
  var base = D.DRILLS.filter(function (d) { return d.in <= 1.0000001 && d.mm <= 25.4000001; });
  function draw() {
    var f = S.chartFilter, found = C.lookupChart(S.chartQ, base);
    var rows = base.filter(function (d) {
      if (f === 'inch' && d.kind === 'metric') return false;
      if (f === 'metric' && d.kind !== 'metric') return false;
      return true;
    });
    clear(result);
    var hit = null;
    if (found) {
      hit = found.closest;
      var p = found.parsed;
      var box = el('div', { class: 'card lookup' });
      box.appendChild(el('div', { class: 'sub', text: p.unit === 'mm' ? 'Read as millimetres (a bare number over 1 is mm)' : 'Read as inches' }));
      box.appendChild(el('div', { class: 'big' }, [
        (p.unit === 'mm' ? fMm(p.mm) + ' mm' : fIn(p.inch) + ' in') + ' ',
        el('small', { text: p.unit === 'mm' ? '= ' + fIn(p.inch) + ' in' : '= ' + fMm(p.mm) + ' mm' })
      ]));
      box.appendChild(el('div', { class: 'crow' }, [el('div', { class: 'sub', text: found.exact ? 'Exact drill' : 'Nearest drill' }), el('div', { class: 'v' }, [el('b', { text: hit ? hit.name : '—' }), el('div', { class: 'sub', text: hit ? fIn(C.diaIn(hit)) + ' in / ' + fMm(hit.mm) + ' mm' : '' })])]));
      box.appendChild(el('div', { class: 'crow' }, [el('div', { class: 'sub', text: 'Inch down' }), el('div', { class: 'v' }, [el('b', { text: found.inchDown ? found.inchDown.name : '—' }), el('div', { class: 'sub', text: found.inchDown ? fIn(C.diaIn(found.inchDown)) + ' in / ' + fMm(found.inchDown.mm) + ' mm' : '' })])]));
      box.appendChild(el('div', { class: 'crow' }, [el('div', { class: 'sub', text: 'Inch up' }), el('div', { class: 'v' }, [el('b', { text: found.inchUp ? found.inchUp.name : '—' }), el('div', { class: 'sub', text: found.inchUp ? fIn(C.diaIn(found.inchUp)) + ' in / ' + fMm(found.inchUp.mm) + ' mm' : '' })])]));
      box.appendChild(el('div', { class: 'crow' }, [el('div', { class: 'sub', text: 'Metric down' }), el('div', { class: 'v' }, [el('b', { text: found.mmDown ? found.mmDown.name : '—' }), el('div', { class: 'sub', text: found.mmDown ? fIn(C.diaIn(found.mmDown)) + ' in / ' + fMm(found.mmDown.mm) + ' mm' : '' })])]));
      box.appendChild(el('div', { class: 'crow' }, [el('div', { class: 'sub', text: 'Metric up' }), el('div', { class: 'v' }, [el('b', { text: found.mmUp ? found.mmUp.name : '—' }), el('div', { class: 'sub', text: found.mmUp ? fIn(C.diaIn(found.mmUp)) + ' in / ' + fMm(found.mmUp.mm) + ' mm' : '' })])]));
      result.appendChild(box);
      var idx = rows.indexOf(hit);
      if (idx < 0 && hit) {
        var hi = C.diaIn(hit);
        idx = 0;
        rows.forEach(function (d, i) { if (Math.abs(C.diaIn(d) - hi) < Math.abs(C.diaIn(rows[idx]) - hi)) idx = i; });
        hit = rows[idx] || hit;
      }
      if (idx >= 0) {
        var from = Math.max(0, idx - 8), to = Math.min(rows.length, idx + 9);
        count.textContent = 'Around this size, ' + (from + 1) + '–' + to + ' of ' + rows.length + ' (inch and metric together, by size)';
        rows = rows.slice(from, to);
      } else {
        count.textContent = rows.length + ' drills, inch and metric together, by size';
      }
    } else {
      count.textContent = rows.length + ' drills, inch and metric together, by size';
    }
    var tbl = el('table', null, [el('tr', null, [el('th', { text: 'Drill' }), el('th', { class: 'n', text: 'Inch' }), el('th', { class: 'n', text: 'mm' })])]);
    rows.forEach(function (d) {
      var isHit = hit && d === hit;
      tbl.appendChild(el('tr', { class: isHit ? 'best' : '' }, [
        el('td', null, [d.name, isHit ? el('span', { class: 'tag', text: found && found.exact === d ? 'EXACT' : 'NEAREST' }) : null, el('span', { class: 'kind', text: d.kind })]),
        el('td', { class: 'n', text: fIn(d.in) }),
        el('td', { class: 'n', text: fMm(d.mm) })
      ]));
    });
    clear(card).appendChild(tbl);
  }
  q.addEventListener('input', function () { S.chartQ = q.value; save(); draw(); });
  draw();
}

/* ---------- about ---------- */
function renderAbout() {
  var root = clear($('#tab-about'));
  root.appendChild(el('h2', { text: 'Formulas used' }));
  var f = [
    ['Cut tap, inch', '% = TPI x (D - drill) / 0.01299     drill = D - 0.01299 x % / TPI', 'tapmatic, guhring, osg'],
    ['Cut tap, metric', '% = 76.98 x (D - drill) / P     drill = D - % x P / 76.98', 'tapmatic, guhring'],
    ['Roll / form tap, inch', 'drill = D - 0.0068 x % / TPI     % = TPI x (D - drill) / 0.0068', 'guhring, guhchart, tapmatic, jarvis, besly'],
    ['Roll / form tap, metric', 'drill = D - % x P / 147.06     % = 147.06 x (D - drill) / P', 'guhring, guhchart, jarvis'],
    ['Recommended % (cut)', 'OSG: 65-70 average, 60-70 deep hole, 75-85 thin sheet; hard/tough 60-70 and 55-65. Warn above 85.', 'osg'],
    ['Recommended % (roll)', 'Start 65; 65-75 typical; over 75 not recommended. Warn above 75.', 'jarvis, besly, balax'],
    ['Pipe tap drills', 'Maker-printed only (no % on taper threads).', 'osgjp, fwb, kennametal'],
    ['Drill diameters', 'Number #80-#1, letter A-Z: ASME B94.11M values, checked against two charts. Fractions exact. Metric 0.35-25 mm.', 'wiki, ee'],
    ['Thread data', 'UNC/UNF TPI checked against OSG Vol 3. UNEF sizes follow ASME B1.1; OSG Japan recommended drills match the 75% cut formula (selected sizes). Metric fine pitches follow ISO 261 (common shop sizes); OSG recommended drills are D − P (~77%). Guhring prints 55/65/75% cut and form drills for metric fine as well.', 'asme, osgjp, guhchart']
  ];
  f.forEach(function (r) {
    root.appendChild(el('div', { class: 'card' }, [el('b', { text: r[0] }), el('div', { class: 'sub', style: 'margin-top:4px', text: r[1] }),
      el('div', { class: 'src' }, r[2].split(', ').map(function (id) { var s = D.SOURCES[id]; return el('div', null, [el('b', { text: s.name }), ' - ' + s.date + ' - ' + s.url]); }))]));
  });
  root.appendChild(el('h2', { text: 'Please note' }));
  root.appendChild(el('div', { class: 'card' }, [
    'This app calculates theoretical values. Drills cut a little oversize, so the real thread % is usually a bit lower. Maker charts differ slightly from each other and from the formulas. ',
    el('b', { text: 'Always verify against your tap maker\'s chart.' }),
    ' Roll-tap holes especially: check the hole size and the tapped thread with gauges.'
  ]));
  root.appendChild(el('div', { class: 'note', text: 'Works offline once opened. Install: Share > Add to Home Screen (iPhone) or menu > Install app (Android). Version 1.3.' }));
}

renderCalc(); renderPipe(); renderChart(); renderAbout();
var h = (location.hash || '').replace('#', ''); if (['calc', 'pipe', 'chart', 'about'].indexOf(h) >= 0) showTab(h); else showTab('chart');

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
}
})();
