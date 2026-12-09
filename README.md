# Tap Drill Calculator

A small, offline-capable phone web app (PWA) that finds a tap drill and the percent of thread for **cut** and **roll (form)** taps — inch (UNC, UNF, UNEF), metric (coarse and fine), and pipe threads (NPT, NPTF, BSPT, BSPP, plus NPS/NPSF where a maker printed a size).

Open `index.html` in a browser, or add it to your phone's home screen. After the first visit it works offline.

## What it does

- **Chart** — a tap-drill chart with two plain answers for every thread: **CUT TAP drill** (standard ~75% thread) and **ROLL / FORM TAP drill** (maker-consensus ~65% thread, a bigger hole). Look up a thread (`1/4-20`, `#10-32`, `M6`) or switch to **Drill sizes** for number, letter, fractional and metric drills from 0 to 1 in (25.4 mm).
- **Calculator** — pick a thread and see both default drills side by side. The percent slider and “check a drill” tools are under **Advanced** for when you need them.
- **Hole Fits** — metric ISO 286 hole tolerances. Type a size and a fit from a print (3.00 G6, 8.000 H6, 25 H7) and get the plus/minus, the smallest and largest hole, in millimetres and inches, plus a chart of that fit at every size and a grid of every fit at that size. Covers letters D E F G H JS J K M N P R S T U, grades 5-11 where ISO 286-2 lists them, sizes over 0 up to 500 mm. A size exactly on a step limit (3, 6, 10, 18 ...) uses the smaller step, as the standard says.
- **Pipe** — maker-printed tap-drill sizes for common pipe threads. Percent of thread is not used on tapered pipe threads.

Typical starting points: about 60–75% for cut taps (OSG often prefers 65–70% for average work) and about 55–75% for roll taps (start around 65%; over 75% is generally not recommended). The app warns when a choice is outside those ranges.

## Disclaimer

This app calculates **theoretical** values from published formulas. Drills cut a little oversize, so the real percent of thread is usually a bit lower. Maker charts differ slightly from each other and from the formulas.

**Always verify the drill size against your tap maker's chart** before you cut or form a thread. Check roll-tap holes and the finished thread with gauges.

## Formulas and sources

- Cut, inch: `drill = D − 0.01299 × % / TPI`
- Cut, metric: `drill = D − % × P / 76.98` (the handbook `D − P` rule is about 77%)
- Roll/form, inch: `drill = D − 0.0068 × % / TPI`
- Roll/form, metric: `drill = D − % × P / 147.06`

These are the formulas published by Tapmatic, Guhring, OSG, Jarvis, Besly and others. Thread lists follow ASME B1.1 and ISO 261, and were checked against OSG charts — including OSG Japan's recommended drill tables for UNEF and metric fine, and Guhring's 55/65/75% cut and form chart. Pipe-tap drills are taken from maker-printed tables (OSG, FWB, Kennametal). The in-app About tab has links and dates.

Jarvis, Guhring and Tapmatic agree on the roll-tap constant `0.0068`. Balax Thredfloer printed hole sizes use a slightly narrower spread; the app stays with the consensus formula and tells you to check the maker's chart.

## Run it

No build step and no CDN. Serve the folder over HTTP (a service worker cannot register from a `file://` page):

```bash
python3 -m http.server 8765
```

Then open http://127.0.0.1:8765

Tests (Node, no extra packages): `node test/test.js` and `node test/holefits.test.js`

The hole-fit numbers (`holefits-data.js`) are generated from ISO 286-1:2010 and cross-checked against independent published tables; see the About tab for the sources.

## License

MIT. See [LICENSE](LICENSE).
