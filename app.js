/* Tap Drill Calculator - UI. Vanilla JS, no dependencies, works offline. */
(function () {
'use strict';
var D = TapData, C = TapCalc, H = HoleFits, PF = PressFits;
if (!C.CUT_PCTS) C.CUT_PCTS = [65, 70, 75];
if (!C.ROLL_PCTS) C.ROLL_PCTS = [60, 65, 70];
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
          drill: '', typed: '', pipeFam: 'NPT', pipeSize: '1/4', chartFilter: 'all', chartQ: '', bsppDrill: '',
          chartMode: 'taps', tapQ: '', advanced: false, cutPct: 75, rollPct: 65, holeSize: '10', holeFit: 'H7', pressDia: '.250', pressCls: 'FN2', pressPin: '', holeMode: 'metric' };
try { var saved = JSON.parse(localStorage.getItem('tapcalc.v1') || '{}'); Object.keys(saved).forEach(function (k) { if (k in S) S[k] = saved[k]; }); } catch (e) {}
/* Saved % from an older version outside today's choices -> back to the default. */
if (C.CUT_PCTS.indexOf(S.cutPct) < 0) S.cutPct = C.DEFAULT_CUT_PCT;
if (C.ROLL_PCTS.indexOf(S.rollPct) < 0) S.rollPct = C.DEFAULT_ROLL_PCT;
function save() { try { localStorage.setItem('tapcalc.v1', JSON.stringify(S)); } catch (e) {} }

/* ---------- tabs ---------- */
function showTab(name) {
  ['calc', 'pipe', 'holes', 'chart', 'about'].forEach(function (t) { $('#tab-' + t).hidden = t !== name; });
  $('#main').classList.toggle('wide', name === 'holes');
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

function recLine() {
  return el('div', { class: 'rec' }, [
    el('b', { text: 'Recommended taps & drills: ' }),
    'OSG. Ask ',
    el('a', { href: 'https://www.nextgentooling.com/', target: '_blank', rel: 'noopener noreferrer', text: 'NextGen Tooling' }),
    ', your OSG representative. ',
    el('a', { href: 'https://osgtool.com/threading/', target: '_blank', rel: 'noopener noreferrer', text: 'OSG tap catalog' }),
    '.'
  ]);
}
function explainerBlock() {
  return el('div', null, [
    el('p', { class: 'explain', text: C.EXPLAINER }),
    el('p', { class: 'hint', text: C.HINT })
  ]);
}
function answerCard(t, side) {
  var d = side.closest;
  var dia = d ? (t.sys === 'in' ? d.in : d.mm) : side.theo;
  return el('div', { class: 'ans' }, [
    el('div', { class: 'lab', text: side.label }),
    el('div', { class: 'big', text: d ? d.name : '—' }),
    el('div', { class: 'sub', text: fNative(t, dia) + '  ·  ' + fOther(t, dia) }),
    el('div', { class: 'pct-sub', text: side.pct + '% thread  ·  theoretical ' + fNative(t, side.theo) })
  ]);
}
function pairBlock(t, pcts) {
  var p = pcts ? C.pairAnswers(t, D.DRILLS, null, pcts.cut, pcts.roll) : C.pairAnswers(t, D.DRILLS);
  return el('div', null, [
    el('div', { class: 'pair' }, [answerCard(t, p.cut), answerCard(t, p.roll)]),
    recLine()
  ]);
}
/* Thread-% buttons shown right on the Calculator screen (cut and roll are set separately). */
function pctPicker(label, values, current, dflt, onpick) {
  return el('div', { class: 'pctpick' }, [
    el('label', { class: 'l', text: label + (current === dflt ? '' : '  (default ' + dflt + '%)') }),
    el('div', { class: 'seg' }, values.map(function (v) {
      return el('button', { type: 'button', class: v === current ? 'on' : '', text: v + '%', onclick: function () { onpick(v); } });
    }))
  ]);
}
function cellAnswer(t, side) {
  var d = side.closest;
  var dia = d ? (t.sys === 'in' ? d.in : d.mm) : side.theo;
  return el('td', null, [
    el('b', { text: d ? d.name : '—' }),
    el('div', { class: 'sub', text: fNative(t, dia) }),
    el('div', { class: 'pct-sub', text: side.pct + '% thread' })
  ]);
}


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
    field('System', seg([['in', 'Inch'], ['mm', 'Metric']], S.sys, function (v) { S.sys = v; S.series = 'all'; S.thread = v === 'in' ? '1/4-20 UNC' : 'M6 x 1'; save(); renderCalc(); }))
  ]));
  var series = S.sys === 'in' ? [['all', 'All'], ['UNC', 'UNC'], ['UNF', 'UNF'], ['UNEF', 'UNEF']] : [['all', 'All'], ['Coarse', 'Coarse'], ['Fine', 'Fine']];
  root.appendChild(field('Series', seg(series, S.series, function (v) { S.series = v; save(); renderCalc(); })));
  var sel = el('select', { id: 'thread', 'aria-label': 'Thread' }, threadsFor().map(function (x) { return el('option', { value: x.name, text: x.name, selected: x.name === t.name ? 'selected' : false }); }));
  sel.addEventListener('change', function () { S.thread = sel.value; save(); later(renderCalc); });
  root.appendChild(field('Thread', sel));

  root.appendChild(explainerBlock());
  var info = el('div', { class: 'card' });
  info.appendChild(el('div', { class: 'sub', text: t.name + (t.sys === 'in' ? '   D = ' + fIn(t.D) + ' in, ' + t.tpi + ' TPI' : '   D = ' + t.D + ' mm, pitch ' + t.P + ' mm') }));
  info.appendChild(pctPicker('Cut tap thread %', C.CUT_PCTS, S.cutPct, C.DEFAULT_CUT_PCT, function (v) { S.cutPct = v; save(); renderCalc(); }));
  info.appendChild(pctPicker('Roll / form tap thread %', C.ROLL_PCTS, S.rollPct, C.DEFAULT_ROLL_PCT, function (v) { S.rollPct = v; save(); renderCalc(); }));
  info.appendChild(pairBlock(t, { cut: S.cutPct, roll: S.rollPct }));
  root.appendChild(info);

  var adv = el('details', { class: 'adv' });
  if (S.advanced) adv.setAttribute('open', '');
  adv.appendChild(el('summary', { text: 'Advanced: choose a percent or check a drill' }));
  adv.addEventListener('toggle', function () { S.advanced = adv.open; save(); });
  var box = el('div');
  adv.appendChild(box);
  box.appendChild(field('Tap type', seg([['cut', 'Cut'], ['roll', 'Roll']], type, function (v) { S.type = v; S.pct = v === 'roll' ? 65 : 70; S.custom = ''; S.advanced = true; save(); renderCalc(); })));
  box.appendChild(field('What do you want?', seg([['A', 'Find drill for %'], ['B', 'Check % of a drill']], S.mode, function (v) { S.mode = v; S.advanced = true; save(); renderCalc(); })));

  var advInfo = el('div', { class: 'card' });
  box.appendChild(advInfo);
  advInfo.appendChild(el('div', { class: 'sub', text: (type === 'roll' ? 'Roll / form tap' : 'Cut tap') + '  ·  custom percent' }));

  if (S.mode === 'A') {
    var presets = el('div', { class: 'seg' }, [50, 60, 65, 70, 75].map(function (p) {
      return el('button', { type: 'button', class: (S.custom === '' && S.pct === p) ? 'on' : '', text: p + '%', onclick: function () { S.pct = p; S.custom = ''; S.advanced = true; save(); renderCalc(); } });
    }));
    box.insertBefore(field('Desired % of thread', presets), advInfo);
    var cin = el('input', { type: 'number', inputmode: 'decimal', min: '1', max: '120', step: '1', placeholder: 'custom % (e.g. 68)', value: S.custom, 'aria-label': 'Custom percent' });
    cin.addEventListener('change', function () { S.custom = cin.value; S.advanced = true; save(); later(renderCalc); });
    box.insertBefore(el('div', { style: 'margin-top:8px' }, [cin]), advInfo);

    var theo = C.drillFromPct(t, type, pct), ri = C.rangeInfo(type, pct);
    advInfo.appendChild(el('div', { class: 'sub', text: 'Theoretical drill for ' + pct + '% ' + (type === 'roll' ? '(form-tap formula)' : '(cut-tap formula)') }));
    advInfo.appendChild(el('div', { class: 'big' }, [fNative(t, theo) + ' ', el('small', { text: '(' + fOther(t, theo) + ')' })]));
    advInfo.appendChild(el('div', { class: 'msg ' + (ri.level === 'ok' ? '' : ri.level) }, [el('b', { text: ri.level === 'ok' ? 'In range' : ri.level === 'warn' ? 'Check this' : 'Warning' }), ri.text]));

    var kindChips = el('div', { class: 'chips' }, [['fraction', 'Fractions'], ['number', 'Number'], ['letter', 'Letter'], ['metric', 'Metric']].map(function (k) {
      return el('button', { type: 'button', class: 'chip' + (S.kinds[k[0]] ? ' on' : ''), text: k[1], onclick: function () { S.kinds[k[0]] = !S.kinds[k[0]]; if (!Object.keys(S.kinds).some(function (z) { return S.kinds[z]; })) S.kinds[k[0]] = true; S.advanced = true; save(); renderCalc(); } });
    }));
    box.appendChild(el('h3', { text: 'Nearest standard drills' }));
    box.appendChild(el('div', { class: 'sub', text: 'Show these drill types:' }));
    box.appendChild(kindChips);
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
    box.appendChild(el('div', { class: 'card' }, [tbl]));
    box.appendChild(el('div', { class: 'note', text: 'Bigger drill = lower %. Dot colour: green in the usual range, amber check, red outside maker guidance. Sorted large to small.' }));
  } else {
    var opts = D.DRILLS.filter(function (d) { var p = C.pctFromDrill(t, type, dec(t, d)); return p >= 35 && p <= 115 && d.in <= 1.5001; }).sort(function (a, b) { return dec(t, a) - dec(t, b); });
    var ds = el('select', { id: 'drillSel', 'aria-label': 'Drill' }, [el('option', { value: '', text: '- pick a standard drill -' })].concat(opts.map(function (d) {
      return el('option', { value: d.name, text: d.name + '   ' + (t.sys === 'in' ? fIn(d.in) + ' in' : fMm(d.mm) + ' mm'), selected: S.drill === d.name ? 'selected' : false });
    })));
    ds.addEventListener('change', function () { S.drill = ds.value; S.typed = ''; S.advanced = true; save(); later(renderCalc); });
    box.insertBefore(field('Drill (standard sizes near this thread)', ds), advInfo);
    var ti = el('input', { type: 'number', inputmode: 'decimal', step: 'any', placeholder: 'or type a diameter in ' + (t.sys === 'in' ? 'inches' : 'mm'), value: S.typed, 'aria-label': 'Typed drill diameter' });
    ti.addEventListener('change', function () { S.typed = ti.value; if (ti.value !== '') S.drill = ''; S.advanced = true; save(); later(renderCalc); });
    box.insertBefore(el('div', { style: 'margin-top:8px' }, [ti]), advInfo);
    var dia = null, label = '';
    if (S.typed !== '' && !isNaN(parseFloat(S.typed))) { dia = parseFloat(S.typed); label = 'typed ' + S.typed; }
    else if (S.drill) { var dd = D.DRILLS.filter(function (x) { return x.name === S.drill; })[0]; if (dd) { dia = dec(t, dd); label = dd.name; } }
    if (dia == null) { advInfo.appendChild(el('div', { class: 'sub', text: 'Pick a drill or type a diameter.' })); }
    else {
      var p = C.pctFromDrill(t, type, dia), ri2 = C.rangeInfo(type, p);
      advInfo.appendChild(el('div', { class: 'sub', text: 'Drill ' + label + ' = ' + fNative(t, dia) + ' (' + fOther(t, dia) + ')' }));
      advInfo.appendChild(el('div', { class: 'big' }, [pctText(p) + '% ', el('small', { text: 'of thread' })]));
      if (p > 100) advInfo.appendChild(el('div', { class: 'msg bad' }, [el('b', { text: 'Over 100%' }), 'Hole is smaller than the minor diameter the tap would form. Use a bigger drill.']));
      else if (p < 0) advInfo.appendChild(el('div', { class: 'msg bad' }, [el('b', { text: 'No thread' }), 'Drill is larger than the thread major diameter.']));
      else advInfo.appendChild(el('div', { class: 'msg ' + (ri2.level === 'ok' ? '' : ri2.level) }, [el('b', { text: ri2.level === 'ok' ? 'In range' : ri2.level === 'warn' ? 'Check this' : 'Warning' }), ri2.text]));
    }
  }
  advInfo.appendChild(el('div', { class: 'note', text: C.RANGE_NOTE[type] }));
  if (type === 'roll') advInfo.appendChild(el('div', { class: 'note', text: 'Roll-tap % uses the form-tap convention (0.0068 / 147.06), so it cannot be compared with a cut-tap %. Roll taps: confirm the hole size on the tap maker\'s chart.' }));
  root.appendChild(adv);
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
  root.appendChild(el('div', { class: 'note', text: 'NPT / NPTF / NPS are 60 deg threads; BSP is 55 deg. They do not interchange. Sizes shown only where a maker chart printed them. Roll / form taps are not used on taper pipe threads; the sizes above are cut-tap drills from the maker charts.' }));
  root.appendChild(recLine());
}


/* ---------- hole fits (ISO 286 metric hole tolerances) ---------- */
function renderHoles() {
  var root = clear($('#tab-holes'));
  root.appendChild(field('Show', seg([['metric', 'Metric fits (ISO)'], ['press', 'Inch press fits (FN)']], S.holeMode, function (v) { S.holeMode = v; save(); renderHoles(); })));
  if (S.holeMode === 'press') { renderPress(root); return; }
  var sizeIn = el('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', value: S.holeSize, 'aria-label': 'Hole size in millimetres', placeholder: 'e.g. 3.00' });
  var fitIn = el('input', { type: 'text', autocomplete: 'off', autocapitalize: 'characters', value: S.holeFit, 'aria-label': 'Fit, for example G6', placeholder: 'e.g. G6' });
  var letterBox = el('div', { class: 'chips', id: 'hfLetters' });
  var gradeBox = el('div', { class: 'chips', id: 'hfGrades' });
  var out = el('div', { id: 'hfOut' });

  root.appendChild(el('h2', { text: 'Metric hole fits (ISO 286)' }));
  root.appendChild(el('p', { class: 'explain', text: 'Type the hole size and the fit from the print, like 3.00 G6 or 8.000 H6. You get the plus/minus, and the smallest and largest hole, in millimetres and in inches.' }));
  root.appendChild(el('div', { class: 'hrow' }, [
    field('Hole size (mm)', sizeIn),
    field('Fit (letter + number)', fitIn)
  ]));
  root.appendChild(el('label', { class: 'l', text: 'Tap a letter' }));
  root.appendChild(letterBox);
  root.appendChild(el('label', { class: 'l', text: 'Tap a grade number' }));
  root.appendChild(gradeBox);
  root.appendChild(out);

  function cur() {
    var parsed = H.parseCallout(sizeIn.value);
    var size = parsed ? parsed.size : NaN;
    var fit = H.parseFit(fitIn.value);
    if (parsed && parsed.fit) { fit = parsed.fit; }
    return { size: size, fit: fit, text: parsed ? parsed.sizeText : '' };
  }
  function setFit(key) { fitIn.value = key; S.holeFit = key; save(); update(); }
  function chips() {
    var c = cur(), letter = c.fit ? c.fit.letter : '', grade = c.fit ? c.fit.grade : 0;
    clear(letterBox); clear(gradeBox);
    H.LETTERS.forEach(function (l) {
      var gs = H.gradesFor(l), ok = gs.indexOf(grade) >= 0;
      letterBox.appendChild(el('button', { type: 'button', class: 'chip' + (l === letter ? ' on' : '') + (grade && !ok ? ' na' : ''), text: l, onclick: function () {
        var g = gs.indexOf(grade) >= 0 ? grade : (gs.indexOf(7) >= 0 ? 7 : gs[0]); setFit(l + g); } }));
    });
    H.GRADES.forEach(function (g) {
      var ok = letter && H.classExists(letter + g);
      gradeBox.appendChild(el('button', { type: 'button', class: 'chip' + (g === grade ? ' on' : '') + (letter && !ok ? ' na' : ''), text: String(g), onclick: function () {
        if (!letter) { setFit('H' + g); return; }
        if (!H.classExists(letter + g)) return;
        setFit(letter + g); } }));
    });
  }
  function ths(arr) { return el('tr', null, arr.map(function (t, i) { return el('th', { class: i ? 'n' : '', text: t }); })); }
  function numCell(mm, inch, thou) {
    return el('td', { class: 'n' }, [mm, inch != null ? el('small', { text: inch }) : null, thou != null ? el('small', { text: thou }) : null]);
  }
  function update() {
    clear(out); chips();
    var c = cur(), r = H.lookup(c.size, c.fit);
    if (!r.ok) { out.appendChild(el('div', { class: 'msg warn' }, [el('b', { text: 'Check the size and fit' }), r.error])); if (c.size > 0 && c.size <= 500) matrix(c.size, null); return; }
    var sz = c.text || H.fmtSize(r.size), sizeTxt = '\u00D8' + sz;
    var card = el('div', { class: 'card' });
    card.appendChild(el('div', { class: 'hbig' }, [sizeTxt + ' ' + r.key + ' ', el('small', { text: 'hole' })]));
    card.appendChild(el('div', { class: 'must' }, [
      'Hole must measure',
      el('span', { text: H.fmtMm(r.minMm) + ' to ' + H.fmtMm(r.maxMm) + ' mm' }),
      el('span', { text: H.fmtIn(r.minIn) + ' to ' + H.fmtIn(r.maxIn) + ' in' })
    ]));
    var t = el('div', { class: 'hgrid', id: 'hfTable' }, [
      el('div', { class: 'hh' }, [el('span', { text: '' }), el('span', { class: 'n', text: 'Millimetres' }), el('span', { class: 'n', text: 'Inches' }), el('span', { class: 'n', text: 'Thousandths' })])
    ]);
    function row(label, mm, inch, thou) {
      t.appendChild(el('div', { class: 'hr' }, [el('span', { class: 'lab', text: label }), el('span', { class: 'n', text: mm }), el('span', { class: 'n', text: inch }), el('span', { class: 'n th', text: thou || '' })]));
    }
    row('Upper limit (ES)', H.signedMm(r.esUm) + ' mm', H.signedIn(r.esUm) + ' in', H.signedThou(r.esUm) + ' thou');
    row('Lower limit (EI)', H.signedMm(r.eiUm) + ' mm', H.signedIn(r.eiUm) + ' in', H.signedThou(r.eiUm) + ' thou');
    row('MAX hole', H.fmtMm(r.maxMm) + ' mm', H.fmtIn(r.maxIn) + ' in', '');
    row('MIN hole', H.fmtMm(r.minMm) + ' mm', H.fmtIn(r.minIn) + ' in', '');
    row('Tolerance band', H.fmtMm(H.mmFromUm(r.tolUm)) + ' mm', H.fmtIn(H.inFromMm(H.mmFromUm(r.tolUm))) + ' in', H.signedThou(r.tolUm).replace('+', '') + ' thou');
    card.appendChild(t);
    card.appendChild(el('div', { class: 'note', text: 'Nominal ' + sz + ' mm = ' + H.fmtIn(r.sizeIn) + ' in. Inch values are the millimetre limits divided by 25.4, rounded to 5 places.' }));
    out.appendChild(card);
    var stepMsg = 'Size step used: over ' + r.step.lo + ' up to and including ' + r.step.hi + ' mm.';
    if (r.onStepLimit) stepMsg += ' ' + sz + ' sits exactly on a step limit, and the standard puts it in the smaller step. Even a hair over ' + sz + ' moves to the next step and the numbers change.';
    out.appendChild(el('div', { class: 'msg' + (r.onStepLimit ? ' warn' : '') }, [el('b', { text: 'Which size step' }), stepMsg]));
    if (r.letter === 'JS') out.appendChild(el('div', { class: 'msg' }, [el('b', { text: 'JS is symmetric' }), 'JS means plus and minus half of the tolerance band, so the hole is nominal \u00B1 ' + H.fmtMm(H.mmFromUm(r.esUm)) + ' mm.']));
    stepsChart(r);
    matrix(r.size, r.key);
    out.appendChild(el('div', { class: 'note', text: 'Check against the print: a callout like "3.00 G6 +0.008 / +0.002" should match this screen. If a print and this chart disagree, the print wins; ask the customer.' }));
  }
  function stepsChart(r) {
    out.appendChild(el('h2', { text: r.key + ' at every size' }));
    var t = el('table', { class: 'stp', id: 'hfSteps' }, [ths(['Size step (mm)', 'Upper (mm)', 'Lower (mm)', 'Upper (in)', 'Lower (in)'])]);
    H.classRows(r.key).forEach(function (row) {
      var cur2 = r.step.fine === row.fine || (!H.DATA.fineLetters.some(function (x) { return x === r.letter; }) && r.step.lo === row.lo);
      var cell = row.cell;
      t.appendChild(el('tr', { class: cur2 ? 'best' : '' }, [
        el('td', { text: row.label + (cur2 ? '  \u25C0' : '') }),
        el('td', { class: 'n', text: cell ? H.signedMm(cell[0]) : 'none' }), el('td', { class: 'n', text: cell ? H.signedMm(cell[1]) : '' }),
        el('td', { class: 'n', text: cell ? H.signedIn(cell[0]) : '' }), el('td', { class: 'n', text: cell ? H.signedIn(cell[1]) : '' })
      ]));
    });
    out.appendChild(el('div', { class: 'card hscroll' }, [t]));
  }
  function matrix(size, key) {
    out.appendChild(el('h2', { text: 'Every fit at \u00D8' + H.fmtSize(size) + ' mm' }));
    out.appendChild(el('div', { class: 'note', text: 'Each box: upper limit on top, lower limit below; millimetres in big print, inches underneath. Tap any box to look it up above. n/a or a dash = ISO 286 lists no such fit.' }));
    var t = el('table', { class: 'mtx', id: 'hfMatrix' }, [el('tr', null, [el('th', { text: '' })].concat(H.GRADES.map(function (g) { return el('th', { text: String(g) }); })))]);
    H.allAtSize(size).forEach(function (rw) {
      var tr = el('tr', { class: key && key.indexOf(rw.letter) === 0 && H.parseFit(key).letter === rw.letter ? 'cur' : '' }, [el('td', { class: 'rowh', text: rw.letter })]);
      H.GRADES.forEach(function (g) {
        var cell = rw.cells[g], k = rw.letter + g;
        if (cell === undefined) { tr.appendChild(el('td', { class: 'na', text: '\u2013' })); return; }
        if (cell === null) { tr.appendChild(el('td', { class: 'na', text: 'n/a' })); return; }
        tr.appendChild(el('td', { class: k === key ? 'cur' : '', title: k, onclick: function () { setFit(k); window.scrollTo(0, 0); } }, [
          el('div', { class: 'mm', text: H.signedMm(cell[0]) }),
          el('div', { class: 'mm', text: H.signedMm(cell[1]) }),
          el('small', { class: 'first', text: H.signedIn(cell[0]) }),
          el('small', { text: H.signedIn(cell[1]) })
        ]));
      });
      t.appendChild(tr);
    });
    out.appendChild(el('div', { class: 'card hscroll' }, [t]));
    var steps = H.allAtSize(size);
    var fineUsed = steps.filter(function (x) { return H.DATA.fineLetters.indexOf(x.letter) >= 0; })[0];
    if (fineUsed) out.appendChild(el('div', { class: 'note', text: 'R, S, T, U use finer size steps than the other letters (the standard splits them further): here over ' + fineUsed.step.lo + ' up to ' + fineUsed.step.hi + ' mm.' }));
  }
  sizeIn.addEventListener('input', function () { S.holeSize = sizeIn.value; save(); update(); });
  fitIn.addEventListener('input', function () { S.holeFit = fitIn.value; save(); update(); });
  update();}

/* ---------- inch press fits (ANSI B4.1 FN1-FN5) ---------- */
function renderPress(root) {
  var f4 = function (x) { return x.toFixed(4); }, th = function (x) { return (Math.round(x * 100000) / 100).toString() + ' thou'; };
  var box = el('div', { id: 'pfBox' });
  root.appendChild(box);
  box.appendChild(el('h2', { text: 'Inch press fits (ANSI FN1 to FN5)' }));
  box.appendChild(el('p', { class: 'explain', text: 'For a pin, dowel, magnet or bushing pressed into a bore. Type the pin size and pick the class from the print (FN2 = medium drive). You get the interference and the bore to cut. If the pin is a bought part, type what it measures: the bore follows the real pin.' }));
  var dIn = el('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', value: S.pressDia, 'aria-label': 'Pin size in inches', placeholder: 'e.g. .250' });
  var pIn = el('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', value: S.pressPin, 'aria-label': 'Measured pin size in inches (optional)', placeholder: 'optional' });
  box.appendChild(el('div', { class: 'hrow' }, [field('Pin size (in)', dIn), field('Pin measures (in, optional)', pIn)]));
  var segBox = el('div'); box.appendChild(segBox);
  var out = el('div', { id: 'pfOut' }); box.appendChild(out);
  function draw() {
    clear(segBox);
    segBox.appendChild(field('Class', seg(['FN1', 'FN2', 'FN3', 'FN4', 'FN5'].map(function (c) { return [c, c]; }), S.pressCls, function (v) { S.pressCls = v; save(); draw(); })));
    clear(out);
    var r = PF.lookup(parseFloat(dIn.value), S.pressCls, parseFloat(pIn.value));
    if (!r.ok) { out.appendChild(el('div', { class: 'msg warn' }, [el('b', { text: 'Check the size' }), r.error])); return; }
    var card = el('div', { class: 'card' });
    card.appendChild(el('div', { class: 'hbig' }, [r.cls + ' ', el('small', { text: r.name })]));
    card.appendChild(el('div', { class: 'must' }, ['Bore for a ' + f4(r.pin) + ' pin', el('span', { text: f4(r.boreMin) + ' to ' + f4(r.boreMax) + ' in' }), el('span', { text: 'aim ' + f4(r.boreMid) })]));
    var t = el('div', { class: 'hgrid', id: 'pfTable' });
    function row(a, b) { t.appendChild(el('div', { class: 'hr' }, [el('span', { class: 'lab', text: a }), el('span', { class: 'n', text: b })])); }
    row('Interference', f4(r.intMin) + ' to ' + f4(r.intMax) + ' in (' + th(r.intMin).replace(' thou', '') + ' to ' + th(r.intMax) + ')');
    row('Standard hole (' + r.holeClass + ')', f4(r.holeMin) + ' to ' + f4(r.holeMax) + ' in');
    if (r.shaftClass) row('Standard pin (' + r.shaftClass + ')', f4(r.shaftMin) + ' to ' + f4(r.shaftMax) + ' in');
    row('Size range used', 'over ' + r.over + ' to ' + r.to + ' in');
    card.appendChild(t);
    out.appendChild(card);
    out.appendChild(el('div', { class: 'note', text: 'The standard makes the hole on size and the pin oversize. With a bought pin you cut the bore under the pin by the interference instead. Source: ' + PF.SOURCE + '. The print wins if it gives a size.' }));
  }
  dIn.addEventListener('input', function () { S.pressDia = dIn.value; save(); draw(); });
  pIn.addEventListener('input', function () { S.pressPin = pIn.value; save(); draw(); });
  draw();
}

/* ---------- drill chart ---------- */
function drillLine(d) {
  if (!d) return '—';
  return d.name + '   ' + fIn(C.diaIn(d)) + ' in   ' + fMm(d.mm) + ' mm';
}
function renderChart() {
  var root = clear($('#tab-chart'));
  root.appendChild(field('Show', seg([['taps', 'Tap drills'], ['sizes', 'Drill sizes']], S.chartMode || 'taps', function (v) { S.chartMode = v; save(); renderChart(); })));
  if ((S.chartMode || 'taps') === 'sizes') renderSizeChart(root);
  else renderTapChart(root);
}
function renderTapChart(root) {
  root.appendChild(explainerBlock());
  root.appendChild(field('System', seg([['in', 'Inch'], ['mm', 'Metric']], S.sys, function (v) { S.sys = v; S.series = 'all'; S.thread = v === 'in' ? '1/4-20 UNC' : 'M6 x 1'; save(); renderChart(); })));
  root.appendChild(field('Series', seg(S.sys === 'in' ? [['all', 'All'], ['UNC', 'UNC'], ['UNF', 'UNF'], ['UNEF', 'UNEF']] : [['all', 'All'], ['Coarse', 'Coarse'], ['Fine', 'Fine']], S.series, function (v) { S.series = v; save(); renderChart(); })));
  var q = el('input', { type: 'search', placeholder: '1/4-20, #10-32, M6 or M6 x 1', value: S.tapQ || '', 'aria-label': 'Look up a thread' });
  root.appendChild(el('div', { style: 'margin-top:8px' }, [q]));
  var result = el('div', { id: 'tapResult' });
  var count = el('div', { class: 'count' });
  var card = el('div', { class: 'card' });
  root.appendChild(result);
  root.appendChild(count);
  root.appendChild(card);
  function draw() {
    var list = threadsFor();
    var found = C.findThreads(S.tapQ, list);
    clear(result);
    var focus = null;
    if (S.tapQ && found.length === 1) {
      focus = found[0];
      var box = el('div', { class: 'card lookup' });
      box.appendChild(el('div', { class: 'sub', text: focus.name + (focus.sys === 'in' ? '   D = ' + fIn(focus.D) + ' in, ' + focus.tpi + ' TPI' : '   D = ' + focus.D + ' mm, pitch ' + focus.P + ' mm') }));
      box.appendChild(pairBlock(focus));
      result.appendChild(box);
    } else if (S.tapQ && found.length > 1) {
      result.appendChild(el('div', { class: 'note', text: found.length + ' matching threads. Showing those first.' }));
    } else if (S.tapQ && !found.length) {
      result.appendChild(el('div', { class: 'note', text: 'No thread matched. Try 1/4-20, #10-32 or M6 x 1.' }));
    }
    var rows = list.slice();
    if (found.length) {
      var names = {};
      found.forEach(function (x) { names[x.name] = true; });
      rows.sort(function (a, b) { return (names[b.name] ? 1 : 0) - (names[a.name] ? 1 : 0); });
      if (found.length === 1) {
        var idx = 0;
        rows.forEach(function (x, i) { if (x === found[0]) idx = i; });
        var from = Math.max(0, idx - 8), to = Math.min(rows.length, idx + 9);
        count.textContent = 'Around this thread, ' + (from + 1) + '–' + to + ' of ' + rows.length;
        rows = rows.slice(from, to);
        focus = found[0];
      } else {
        count.textContent = found.length + ' matches of ' + list.length + ' threads';
        rows = found;
      }
    } else {
      count.textContent = rows.length + ' threads  ·  cut tap at 75% thread, roll / form tap at 65% thread';
    }
    var tbl = el('table', { class: 'taptd' }, [el('tr', null, [el('th', { text: 'Thread' }), el('th', { text: C.LABEL_CUT }), el('th', { text: C.LABEL_ROLL })])]);
    rows.forEach(function (th) {
      var p = C.pairAnswers(th, D.DRILLS);
      var tr = el('tr', { class: (focus && th.name === focus.name) || (found.length > 1 && found.indexOf(th) >= 0 && S.tapQ) ? 'best' : '' });
      tr.appendChild(el('td', null, [el('b', { text: th.name }), el('div', { class: 'sub', text: th.series })]));
      tr.appendChild(cellAnswer(th, p.cut));
      tr.appendChild(cellAnswer(th, p.roll));
      tbl.appendChild(tr);
    });
    clear(card).appendChild(tbl);
    card.appendChild(recLine());
  }
  q.addEventListener('input', function () { S.tapQ = q.value; save(); draw(); });
  draw();
}
function renderSizeChart(root) {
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
  root.appendChild(el('h2', { text: 'Hole Fits (ISO 286 metric hole tolerances)' }));
  root.appendChild(el('div', { class: 'card srcs' }, [
    el('div', { class: 'sub', text: 'Limits come from ISO 286-1:2010 (standard tolerance grades IT5-IT11, hole fundamental deviations, delta values), for sizes up to 500 mm. Which letter + grade combinations exist follows ISO 286-2:2010. Sizes on a step limit belong to the smaller step. Inches = mm / 25.4. Every number was cross-checked against independent published tables (listed below); where a web table had a misprint, the standard\'s value is used.' })
  ].concat(H.SOURCES.map(function (s) { return el('div', { class: 'src' }, [el('b', { text: s.name }), el('div', null, [el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', text: s.url })])]); }))));
  root.appendChild(el('h2', { text: 'Recommended taps & drills' }));
  root.appendChild(el('div', { class: 'card' }, [
    'Recommended taps and drills: OSG. Ask ',
    el('a', { href: 'https://www.nextgentooling.com/', target: '_blank', rel: 'noopener noreferrer', text: 'NextGen Tooling' }),
    ', your OSG representative. See the ',
    el('a', { href: 'https://osgtool.com/threading/', target: '_blank', rel: 'noopener noreferrer', text: 'OSG tap catalog' }),
    ' for product details. This app is not an official OSG publication; the formulas and charts above are cited from several makers.'
  ]));
  root.appendChild(el('h2', { text: 'Please note' }));
  root.appendChild(el('div', { class: 'card' }, [
    'This app calculates theoretical values. Drills cut a little oversize, so the real thread % is usually a bit lower. Maker charts differ slightly from each other and from the formulas. ',
    el('b', { text: 'Always verify against your tap maker\'s chart.' }),
    ' Roll-tap holes especially: check the hole size and the tapped thread with gauges.'
  ]));
  root.appendChild(el('div', { class: 'note', text: 'Works offline once opened. Install: Share > Add to Home Screen (iPhone) or menu > Install app (Android). Version 1.6.' }));
}

renderCalc(); renderPipe(); renderHoles(); renderChart(); renderAbout();
var h = (location.hash || '').replace('#', ''); if (['calc', 'pipe', 'holes', 'chart', 'about'].indexOf(h) >= 0) showTab(h); else showTab('chart');

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
}
})();
