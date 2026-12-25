/* ===============================================================
   Marghazi — Tiruppavai page
   =============================================================== */

const $  = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];

/* ───────────────── daylight / night ───────────────── */
const THEME_KEY = "marghazi.theme";
var clockReady = false;            // the dial cannot repaint until its constants exist
function setTheme(t) {
  document.body.dataset.theme = t;
  localStorage.setItem(THEME_KEY, t);
  $("#themeBtn").textContent = t === "day" ? "\u{1F319}" : "\u2600\uFE0F";
  if (clockReady) drawClock();     // the dial paints from these colours
}
setTheme(localStorage.getItem(THEME_KEY) || "day");
$("#themeBtn").onclick = () =>
  setTheme(document.body.dataset.theme === "day" ? "night" : "day");

/* the dial is SVG, so it has to be handed the current palette */
function palette() {
  const cs = getComputedStyle(document.body), v = n => cs.getPropertyValue(n).trim();
  return {
    gold: v("--gold"), goldRgb: v("--gold-rgb"), soft: v("--gold-soft"),
    hi: v("--hi"), dim: v("--ink-dim"), ink: v("--ink"), sink: v("--sink-rgb"),
    day: v("--dial-day"), spent: v("--dial-spent"), night: v("--dial-night"),
    band0: v("--band0"), band1: v("--band1"), band2: v("--band2"),
    band3: v("--band3"), ok: v("--ok"), plate: v("--plate")
  };
}

/* ───────────────── tabs ───────────────── */
function showPanel(name, scroll = true) {
  const tab = $$(".tab").find(t => t.dataset.panel === name);
  if (!tab) return;
  $$(".tab").forEach(x => { x.classList.remove("is-on"); x.setAttribute("aria-selected","false"); });
  $$(".panel").forEach(p => p.classList.remove("is-on"));
  tab.classList.add("is-on"); tab.setAttribute("aria-selected","true");
  $("#" + name).classList.add("is-on");
  $$("#dock button").forEach(b => b.classList.toggle("is-on", b.dataset.go === name));
  if (scroll) window.scrollTo({ top: 0, behavior: "smooth" });
}

/* bottom dock: the tabs scroll away on a phone, this does not */
$$("#dock button").forEach(b => b.onclick = () => {
  if (b.dataset.go === "__top") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  $("#modal").hidden = true;
  history.replaceState(null, "", "#/" + b.dataset.go);
  showPanel(b.dataset.go);
});
$$(".tab").forEach(t => t.onclick = () => {
  history.replaceState(null, "", "#/" + t.dataset.panel);
  showPanel(t.dataset.panel);
});
const routeOf = () => location.hash.replace(/^#\/?/, "") || "doors";
showPanel(routeOf(), false);
window.addEventListener("hashchange", () => showPanel(routeOf(), false));

/* ═══════════════ 1. TEN DOORS ═══════════════ */

const DOOR_KEY = "marghazi.doors";
let opened = new Set(JSON.parse(localStorage.getItem(DOOR_KEY) || "[]"));
const saveDoors = () => localStorage.setItem(DOOR_KEY, JSON.stringify([...opened]));

function renderDoors() {
  const g = $("#doorgrid");
  g.innerHTML = "";
  DOORS.forEach(d => {
    const unlocked = d.n === 1 || opened.has(d.n - 1) || opened.has(d.n);
    const el = document.createElement("div");
    el.className = "door" + (opened.has(d.n) ? " opened" : "") + (unlocked ? "" : " locked");
    if (opened.has(d.n)) {
      el.innerHTML = `<span class="veil"></span>` +
                     `<span class="num">${String(d.n).padStart(2, "0")}</span>` +
                     `<span class="dt">${d.title}</span>`;
      el.style.backgroundImage = `url("${d.img}")`;
    } else {
      el.innerHTML = `<span class="num">${d.n}</span>` +
                     `<span class="dt">${unlocked ? "open" : "locked"}</span>`;
    }
    if (unlocked) el.onclick = () => openDoor(d.n);
    g.appendChild(el);
  });
  $("#doorProgress").textContent = `${opened.size} of ${DOORS.length} opened`;
}

let currentDoor = 0;
function openDoor(n) {
  const d = DOORS.find(x => x.n === n);
  if (!d) return;
  currentDoor = n;
  opened.add(n); saveDoors();

  $("#modalNum").textContent = String(n).padStart(2, "0");

  const img = $("#modalImg");
  img.alt = d.title;
  img.onerror = () => { img.onerror = null; img.src = placeholder(d); };
  img.src = d.img;

  $("#prevDoor").disabled = n <= 1;
  $("#nextDoor").disabled = n >= DOORS.length;
  $("#modal").hidden = false;
  renderDoors();
}

/* Inline SVG stand-in until real photographs are dropped into images/ */
function placeholder(d) {
  const hue = 300 + d.n * 7;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="hsl(${hue},45%,22%)"/>
        <stop offset="1" stop-color="hsl(${hue - 40},55%,9%)"/>
      </linearGradient>
    </defs>
    <rect width="640" height="400" fill="url(#g)"/>
    <circle cx="320" cy="168" r="62" fill="none" stroke="#e8b647" stroke-opacity=".5" stroke-width="1.5"/>
    <circle cx="320" cy="168" r="80" fill="none" stroke="#e8b647" stroke-opacity=".22" stroke-width="1"/>
    <text x="320" y="186" font-size="54" text-anchor="middle" fill="#e8b647"
      font-family="Georgia,serif">${d.n}</text>
    <text x="320" y="296" font-size="22" text-anchor="middle" fill="#f0d089"
      font-family="Georgia,serif">${d.title}</text>
    <text x="320" y="330" font-size="12" text-anchor="middle" fill="#b8a991"
      font-family="sans-serif" letter-spacing="2">ADD images/${String(d.n).padStart(2,"0")}.jpg</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

$("#modalClose").onclick = () => $("#modal").hidden = true;
$("#modal").onclick = e => { if (e.target.id === "modal") $("#modal").hidden = true; };
$("#prevDoor").onclick = () => openDoor(currentDoor - 1);
$("#nextDoor").onclick = () => openDoor(currentDoor + 1);
document.addEventListener("keydown", e => {
  if ($("#modal").hidden) return;
  if (e.key === "Escape") $("#modal").hidden = true;
  if (e.key === "ArrowRight" && currentDoor < DOORS.length) openDoor(currentDoor + 1);
  if (e.key === "ArrowLeft"  && currentDoor > 1)            openDoor(currentDoor - 1);
});
$("#modalHome").onclick = () => {
  $("#modal").hidden = true;
  showPanel("doors");
};

/* swipe the card sideways to move between doors */
(function swipe() {
  const box = $("#modal");
  let x0 = null, y0 = null;
  box.addEventListener("touchstart", e => {
    x0 = e.changedTouches[0].clientX; y0 = e.changedTouches[0].clientY;
  }, { passive: true });
  box.addEventListener("touchend", e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    const dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    if (dx < 0 && currentDoor < DOORS.length) openDoor(currentDoor + 1);
    if (dx > 0 && currentDoor > 1)            openDoor(currentDoor - 1);
  }, { passive: true });
})();

$("#unlockAll").onclick  = () => { DOORS.forEach(d => opened.add(d.n)); saveDoors(); renderDoors(); };
$("#resetDoors").onclick = () => { opened = new Set(); saveDoors(); renderDoors(); };
renderDoors();

/* ═══════════════ 2. BRAHMA'S CLOCK ═══════════════ */

const now = new Date();

/* Julian Day Number, Fliegel–Van Flandern */
function jdn(y, m, d) {
  const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy
         + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}
const JD_TODAY = jdn(now.getFullYear(), now.getMonth() + 1, now.getDate());

/* Years since Kali Yuga began, in sidereal years */
const AHARGANA   = JD_TODAY - KALI_EPOCH_JD;          // days since Kali epoch
const KALI_YEARS = AHARGANA / SIDEREAL;
const ELAPSED    = ELAPSED_AT_KALI + KALI_YEARS;      // years into this kalpa
const DAY_FRAC   = ELAPSED / KALPA;                   // 0 → 1 across his waking day

/* Brahma's day is a kalpa and his night is another, so a full turn of a
   24-hour face is 8.64 billion years: he wakes at 06:00, works the twelve
   daylight hours, and sleeps from 18:00 to 06:00. */
const CYCLE      = 2 * KALPA;                         // 8,640,000,000 years
const WAKE_H     = 6, SLEEP_H = 18, NOON_H = 12;
const NOW_H      = WAKE_H + DAY_FRAC * 12;            // his o'clock, right now
const BRAHMA_SEC = CYCLE / 86400;                     // 100,000 of our years
const hoursAgo   = ago => ago / KALPA * 12;
const PREV_DAY_END = ELAPSED + KALPA;   /* 18:00 \u2014 where his last day closed */
           // our years → his hours

function yearsAgoFromDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return (JD_TODAY - jdn(y, m, d)) / 365.2425;
}
/* Rama belongs to the Treta Yuga of the 24th mahayuga of this manvantara.
   We are in the Kali Yuga of the 28th, so he is four mahayugas back, not one. */
const ELAPSED_AT_24TH = SANDHI + 6 * (MANVANTARA + SANDHI) + 23 * MAHAYUGA;
const RAMA_ELAPSED    = ELAPSED_AT_24TH + YUGA.satya + YUGA.treta;   // end of that Treta
const RAMA_AGO        = ELAPSED - RAMA_ELAPSED;
MARKERS.forEach(mk => {
  if (mk.key === "rama")     mk.ago = RAMA_AGO;
  if (mk.key === "krishna")  mk.ago = KALI_YEARS;
  if (mk.date)               mk.ago = yearsAgoFromDate(mk.date);
});

/* ── the ladder ── */
const BRAHMA_AGE_YEARS = 50 * BRAHMA_YR + ELAPSED;    // 50 years done, into day 1 of year 51
$("#ladder").innerHTML = [
  ["Brahma's life",  `<b>100 years</b> of his — ${fmtBig(BRAHMA_LIFE)} of ours`],
  ["His age now",    `year <b>51</b>, day <b>1</b> — the Shveta Varaha Kalpa`],
  ["This day",       `one kalpa — <b>${fmtBig(KALPA)}</b> years`],
  ["Manvantara",     `<b>7th</b> of 14 — Vaivasvata Manu`],
  ["Mahayuga",       `<b>28th</b> of the 71 in this manvantara`],
  ["Yuga",           `<b>Kali</b>, the fourth — year <b>${Math.floor(KALI_YEARS) + 1}</b> of 432,000`],
  ["He woke at",     `<b>06:00</b> — ${fmtBig(Math.floor(ELAPSED))} years ago`],
  ["He sleeps at",   `<b>18:00</b> — in ${fmtBig(Math.ceil(KALPA - ELAPSED))} years`],
  ["Elapsed today",  `<b>${fmtBig(Math.floor(ELAPSED))}</b> years — ${(DAY_FRAC * 100).toFixed(4)}% of his waking day`]
].map(([k, v]) => `<li><span class="lk">${k}</span><span class="lv">${v}</span></li>`).join("");

/* ── the dial ── */
function polar(cx, cy, r, f) {           // f: 0–1 around the face, 0 at top
  const a = f * 2 * Math.PI - Math.PI / 2;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}
function arcPath(cx, cy, r, f0, f1) {
  const [x0, y0] = polar(cx, cy, r, f0), [x1, y1] = polar(cx, cy, r, f1);
  const d = ((f1 - f0) % 1 + 1) % 1;              // sweep, even when it wraps
  return `M ${x0} ${y0} A ${r} ${r} 0 ${d > .5 ? 1 : 0} 1 ${x1} ${y1}`;
}
function drawClock() {
  const C = 200, R = 150, p = [], P = palette();
  /* noon at the top, midnight at the bottom, so his waking half is the lit half */
  const fh = h => (((h + 12) % 24) + 24) % 24 / 24;
  const RING = R - 11, INNER = R - 34;

  /* a faint plate behind the dial, with no stroke to cut through the rim labels */
  p.push(`<circle cx="${C}" cy="${C}" r="${R + 30}" fill="rgba(${P.sink},.07)"/>`);

  /* the two halves, each painted solid so neither muddies the other */
  p.push(`<path d="${arcPath(C, C, RING, fh(SLEEP_H), fh(WAKE_H))}" fill="none"
          stroke="${P.night}" stroke-width="17"/>`);
  p.push(`<path d="${arcPath(C, C, RING, fh(WAKE_H), fh(SLEEP_H))}" fill="none"
          stroke="${P.day}" stroke-width="17"/>`);
  /* the part of his day already spent */
  p.push(`<path d="${arcPath(C, C, RING, fh(WAKE_H), fh(NOW_H))}" fill="none"
          stroke="${P.spent}" stroke-width="17"/>`);

  /* what the Earth was doing, on a ring of its own */
  DIAL_BANDS.forEach(b => {
    const h0 = NOW_H - hoursAgo(b.older === null ? PREV_DAY_END : b.older);
    const h1 = NOW_H - hoursAgo(b.younger);
    p.push(`<path d="${arcPath(C, C, INNER, fh(h0), fh(h1))}" fill="none"
            stroke="${P[b.tone]}" stroke-width="9" stroke-linecap="butt"/>`);
  });

  /* hand */
  const [hx, hy] = polar(C, C, RING - 4, fh(NOW_H));
  p.push(`<line x1="${C}" y1="${C}" x2="${hx}" y2="${hy}" stroke="${P.hi}"
          stroke-width="3" stroke-linecap="round"/>`);
  p.push(`<circle cx="${C}" cy="${C}" r="6" fill="${P.gold}"/>`);

  /* where each thing happened. Anything inside one turn is pinned to the
     ring itself; anything older is parked outside, with its own caption. */
  DIAL_PINS.forEach(pin => {
    const f = fh(NOW_H - hoursAgo(pin.ago));
    if (pin.turns === 0) {
      /* the disc sits inboard of the ring so it never hides the band it
         belongs to; a tick carries the exact moment across it */
      const [tx, ty] = polar(C, C, INNER - 10, f), [ux, uy] = polar(C, C, INNER + 10, f);
      p.push(`<line x1="${tx}" y1="${ty}" x2="${ux}" y2="${uy}"
              stroke="${P.gold}" stroke-width="1.5"/>`);
      const [px, py] = polar(C, C, INNER - 21, f);
      p.push(`<circle cx="${px}" cy="${py}" r="11" fill="${P.plate}"
              stroke="${P.gold}" stroke-width="1"/>`);
      p.push(`<text x="${px}" y="${py + 5}" font-size="13"
              text-anchor="middle">${pin.glyph}</text>`);
    } else {
      const [px, py] = polar(C, C, R + 16, f);
      p.push(`<text x="${px}" y="${py + 5}" font-size="16"
              text-anchor="middle">${pin.glyph}</text>`);
      p.push(`<text x="${px}" y="${py + 20}" font-size="9" text-anchor="middle"
              fill="${P.dim}" font-family="sans-serif" letter-spacing="1.2">${pin.label}</text>`);
      p.push(`<text x="${px}" y="${py + 31}" font-size="8" text-anchor="middle"
              fill="rgba(${P.goldRgb},.7)" font-family="sans-serif" letter-spacing="1">${
                pin.turns} TURN${pin.turns > 1 ? "S" : ""} BACK</text>`);
    }
  });

  /* hour marks */
  for (let h = 0; h < 24; h++) {
    const f = fh(h), big = h % 6 === 0;
    const [ax, ay] = polar(C, C, R + 3, f), [bx, by] = polar(C, C, R - 3, f);
    p.push(`<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}"
            stroke="${big ? P.gold : `rgba(${P.goldRgb},.45)`}" stroke-width="${big ? 2.5 : 1}"/>`);
  }

  /* the four quarters of his day, named on the rim */
  DIAL_MOMENTS.forEach(m => {
    const f = fh(m.h);
    const [gx, gy] = polar(C, C, R + 15, f);
    const [lx, ly] = polar(C, C, R + 15, f);
    p.push(`<text x="${gx}" y="${gy + 6}" font-size="17" text-anchor="middle">${m.glyph}</text>`);
    p.push(`<text x="${lx}" y="${ly + 24}" font-size="9.5" text-anchor="middle"
            fill="${P.dim}" font-family="sans-serif" letter-spacing="1.3">${m.label}</text>`);
    const [nx, ny] = polar(C, C, R - 50, f);
    p.push(`<text x="${nx}" y="${ny + 5}" font-size="14" text-anchor="middle"
            fill="${P.gold}" font-family="Georgia,serif">${m.h}</text>`);
  });

  /* whose clock this is */
  p.push(`<text x="${C}" y="${C - 26}" font-size="15" text-anchor="middle"
          fill="${P.gold}" font-family="Georgia,serif" letter-spacing="4">BRAHMA</text>`);
  p.push(`<text x="${C}" y="${C + 34}" font-size="10" text-anchor="middle"
          fill="${P.dim}" font-family="sans-serif" letter-spacing="1.2">YEAR 51 \u00b7 DAY 1 OF 360</text>`);

  $("#clock").innerHTML = p.join("");
}

/* ── what the dial shows, written out ── */
function drawDialLegend() {
  const hm = h => { const x = ((h % 24) + 24) % 24;
    return `${String(Math.floor(x)).padStart(2,"0")}:${String(Math.round(x % 1 * 60)).padStart(2,"0")}`; };
  const ahead = h => fmtBig(Math.round((h - NOW_H) / 12 * KALPA));

  const bands = DIAL_BANDS.map(b => {
    const h0 = NOW_H - hoursAgo(b.older === null ? PREV_DAY_END : b.older);
    const h1 = NOW_H - hoursAgo(b.younger);
    const span = b.older === null
      ? `${fmtBig(PREV_DAY_END)} to ${fmtBig(b.younger)} years ago`
      : b.younger === 0
        ? `${fmtBig(b.older)} years ago, up to now`
        : `${fmtBig(b.older)} to ${fmtBig(b.younger)} years ago`;
    return `<div class="dlrow">
        <span class="sw" style="background:var(--${b.tone})"></span>
        <span class="nm">${b.label}</span>
        <span class="tx">${span}</span>
        <span class="tm">${hm(h0)}\u2013${hm(h1)}</span>
      </div>`;
  }).join("");

  const moments = DIAL_MOMENTS.map(m => {
    /* 18:00 \u2192 00:00 \u2192 06:00 is read as the night before this dawn,
       so those hours count backwards from it. Noon alone still lies ahead. */
    const back = m.h <= WAKE_H ? WAKE_H - m.h : WAKE_H + 24 - m.h;
    const when = m.h === NOON_H
      ? `in ${ahead(m.h)} years`
      : `${fmtBig(Math.round(ELAPSED + back / 12 * KALPA))} years ago`;
    return `<div class="dlrow">
        <span class="gl">${m.glyph}</span>
        <span class="nm">${m.label}</span>
        <span class="tx">${m.note}</span>
        <span class="tm">${hm(m.h)} \u00b7 ${when}</span>
      </div>`;
  }).join("");

  const pins = DIAL_PINS.map(pin => {
    const h = NOW_H - hoursAgo(pin.ago), back = hoursAgo(pin.ago);
    const hb = `${Math.floor(back) ? Math.floor(back) + "h " : ""}${
                 Math.round(back % 1 * 60)}m`;
    const when = pin.turns === 0
      ? `${hm(h)} \u00b7 ${fmtBig(pin.ago)} years ago`
      : `${hm(h)}, ${hb} back`;
    const note = pin.turns === 0
      ? `${hb} back round the face from the hand.`
      : `older than the whole face. One turn is ${fmtBig(CYCLE)} years, and the
         universe has run ${(pin.ago / CYCLE).toFixed(2)} of them.`;
    const name = pin.label.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
    return `<div class="dlrow">
        <span class="gl">${pin.glyph}</span>
        <span class="nm">${name}</span>
        <span class="tx">${note}</span>
        <span class="tm">${when}</span>
      </div>`;
  }).join("");

  $("#diallegend").innerHTML = bands + pins + moments;
}

drawClock();
drawDialLegend();
clockReady = true;

const hh = Math.floor(NOW_H),
      mi = Math.floor(NOW_H % 1 * 60),
      ss = NOW_H % 1 * 3600 % 60;
$("#brahmaTime").textContent =
  `${String(hh).padStart(2,"0")}:${String(mi).padStart(2,"0")}:${ss.toFixed(2).padStart(5,"0")}`;

const hm = h => `${Math.floor(h)}:${String(Math.round(h % 1 * 60)).padStart(2, "0")}`;
const dinoFrom = NOW_H - hoursAgo(230e6), dinoTo = NOW_H - hoursAgo(66e6);
$("#brahmaPct").innerHTML =
  `He woke at <b>06:00</b> and sleeps at <b>18:00</b>. ${fmtBig(Math.floor(ELAPSED))} years
   gone, ${fmtBig(Math.ceil(KALPA - ELAPSED))} still to come.
   <br>The dark hours run up to six, so they hold the night this day was born from.
   <span style="color:var(--band3)">\u{1F30D} The Earth</span> forms at <b>22:52</b>, during it.
   <br><span style="color:var(--ok)">\u{1F995} The dinosaurs</span> held the dial from
   <b>${hm(dinoFrom)}</b> to <b>${hm(dinoTo)}</b>, ${Math.round(hoursAgo(230e6 - 66e6) * 60)} minutes of his morning.`;

/* ── zoom strips ── */
/* Each strip keeps the markers that belong to its own scale: anything the
   next strip down can hold is left to that one, so nothing is listed twice. */
const ZOOMS = [
  { name: "The last hour",   span: CYCLE / 24,    label: "360 million years", floor: CYCLE / 1440  },
  { name: "The last minute", span: CYCLE / 1440,  label: "6 million years",   floor: CYCLE / 86400 },
  { name: "The last second", span: CYCLE / 86400, label: "100,000 years",     floor: 0 }
];
$("#zooms").innerHTML = ZOOMS.map(z => {
  const inside = MARKERS
    .filter(m => m.ago <= z.span && (z.floor === 0 || m.ago > z.floor))
    .sort((a, b) => b.ago - a.ago);
  let era = "";
  if (66e6 <= z.span) {                       // dinosaur era, clipped to this window
    const l = Math.max(0, (1 - 230e6 / z.span) * 100);
    era = `<i class="era" style="left:${l.toFixed(3)}%;right:${(66e6 / z.span * 100).toFixed(3)}%"></i>`;
  }
  let ticks = inside.map(m => {
    const pos = (1 - m.ago / z.span) * 100;
    return `<i class="tick${m.ago === 0 ? " now" : ""}" style="left:${pos.toFixed(4)}%"></i>`;
  }).join("");
  if (!inside.some(m => m.ago === 0)) ticks += `<i class="tick now" style="left:100%"></i>`;
  const rows = inside.map(m => `
    <div class="zit${m.ago === 0 ? " istoday" : ""}">
      <span class="ic">${m.icon}</span>
      <span class="lb">${m.label}</span>
      <span class="vl">${m.ago === 0 ? "now"
        : `<em>${fmtAgo(m.ago)}</em> <b>${fmtBrahmaAgo(m.ago)}</b>`}</span>
    </div>`).join("");
  return `<div class="zoom">
      <div class="zoomhead"><span>${z.name}</span><span>${z.label}</span></div>
      <div class="strip">${era}${ticks}</div>
      <div class="ziterms">${rows}</div>
    </div>`;
}).join("");

/* ── stepping back: this day, and the day and nights before it ── */
(function deepTime() {
  const b0 = ELAPSED, b1 = ELAPSED + KALPA, b2 = ELAPSED + 2 * KALPA, b3 = ELAPSED + 3 * KALPA;
  const pos = ago => (1 - ago / b3) * 100;          // 0% = oldest edge, 100% = now
  DEEP.forEach(m => { if (m.key === "dawn") m.ago = b0; });

  const segs = [
    { cls: "night", label: "night of Brahma", from: b3, to: b2 },
    { cls: "day",   label: "a day of Brahma", from: b2, to: b1 },
    { cls: "night", label: "night of Brahma", from: b1, to: b0 },
    { cls: "now",   label: "today, so far",   from: b0, to: 0  }
  ].map(sg => `<div class="dn ${sg.cls}" style="flex:0 0 ${(pos(sg.to) - pos(sg.from)).toFixed(3)}%">${sg.label}</div>`).join("");

  const ticks = DEEP.map(m => `<i style="left:${pos(m.ago).toFixed(3)}%"></i>`).join("");

  const rows = DEEP.map(m => {
    const where = m.ago === 0 ? "now"
                : m.key === "dawn" ? "where today starts"
                : m.ago < b0  ? "inside today"
                : m.ago < b1  ? "the night before this day"
                : m.ago < b2  ? "the previous day of Brahma"
                :               "the night before that";
    return `<div class="zit${m.ago === 0 ? " istoday" : ""}">
        <span class="ic">${m.icon}</span>
        <span class="lb">${m.label}</span>
        <span class="vl">${m.ago === 0 ? "now" : fmtBig(m.ago) + " yrs ago \u00b7 " + where}</span>
      </div>`;
  }).join("");

  $("#deep").innerHTML = `
    <h3 class="deephead">Older than this morning</h3>
    <p class="deeplede">The Big Bang was <strong>13.8 billion</strong> years ago. That falls in
      the night before the previous day of Brahma. The Earth formed <strong>4.54 billion</strong>
      years ago, during the night that ended when this day began. Neither is on the dial above.</p>
    <p class="deeplede">A day of Brahma runs <strong>4.32 billion</strong> years. Earth is 220
      million years older than that, so its history does not fit inside one.</p>
    <div class="daynight">${segs}</div>
    <div class="dnticks">${ticks}</div>
    <div class="dnlegend">
      <span><i class="d"></i>day — creation</span>
      <span><i class="n"></i>night — dissolution</span>
      <span>each one ${fmtBig(KALPA)} years</span>
    </div>
    <div class="ziterms">${rows}</div>`;
})();

/* ── readouts ── */
const margazhiDay = (() => {
  const [y, m, d] = MARGAZHI_START.split("-").map(Number);
  return JD_TODAY - jdn(y, m, d) + 1;
})();
const pasuram = margazhiDay >= 1 && margazhiDay <= 30 ? PASURAMS[margazhiDay - 1] : null;

$("#readouts").innerHTML = [
  ["Today", now.toLocaleDateString(undefined, { weekday:"long", year:"numeric", month:"long", day:"numeric" }), ""],
  ["Julian day number", JD_TODAY.toLocaleString(), "days since 1 Jan 4713 BCE"],
  ["Kali ahargana", Math.floor(AHARGANA).toLocaleString(), "days since 18 Feb 3102 BCE"],
  ["Kali year", (Math.floor(KALI_YEARS) + 1).toLocaleString(), "of 432,000"],
  ["Margazhi", pasuram ? `Day ${margazhiDay}` : "—", pasuram ? `pasuram ${margazhiDay} · ${pasuram}` : "outside the month"],
  ["Brahma's clock", `${String(hh).padStart(2,"0")}:${String(mi).padStart(2,"0")}`, "awake since 06:00"]
].map(([k, v, s]) => `<div class="ro"><div class="k">${k}</div><div class="v">${v}${s ? `<small>${s}</small>` : ""}</div></div>`).join("");

$("#todayLine").textContent = pasuram
  ? `Margazhi day ${margazhiDay} · pasuram ${margazhiDay} · ${pasuram}`
  : now.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });

/* ── number formatting ── */
function fmtBig(n) {
  if (n >= 1e12) return (n / 1e12).toFixed(2).replace(/\.?0+$/, "") + " trillion";
  if (n >= 1e9)  return (n / 1e9 ).toFixed(2).replace(/\.?0+$/, "") + " billion";
  if (n >= 1e6)  return (n / 1e6 ).toFixed(2).replace(/\.?0+$/, "") + " million";
  return Math.round(n).toLocaleString();
}
function fmtAgo(y) {
  if (y >= 1e6) return (y / 1e6).toFixed(y >= 10e6 ? 0 : 1) + " Myr ago";
  if (y >= 1e4) return Math.round(y).toLocaleString() + " yrs ago";
  return Math.round(y).toLocaleString() + " yrs ago";
}
/* the same gap, counted in Brahma's seconds back from now */
function fmtBrahmaAgo(y) {
  const s = y / BRAHMA_SEC;
  if (s >= 3600) return `${Math.floor(s / 3600)}h ${Math.round(s % 3600 / 60)}m ago`;
  if (s >= 60)   return `${Math.floor(s / 60)}m ${Math.round(s % 60)}s ago`;
  if (s >= 1)    return `${s.toFixed(1)}s ago`;
  return `${(s * 1000).toFixed(s * 1000 < 10 ? 1 : 0)}ms ago`;
}

/* ═══════════════ 3. QUIZ ═══════════════ */

let qi = 0, right = 0, answered = false;

$("#startQuiz").onclick = () => {
  qi = 0; right = 0;
  $("#quizStart").hidden = true; $("#quizDone").hidden = true; $("#quizPlay").hidden = false;
  showQuestion();
};
$("#againQuiz").onclick = () => {
  $("#quizDone").hidden = true; $("#quizStart").hidden = false;
};

function showQuestion() {
  answered = false;
  const q = QUESTIONS[qi];
  $("#qCount").textContent = `${qi + 1} / ${QUESTIONS.length}`;
  $("#qText").textContent  = q.q;
  $("#qNote").hidden = true;
  $("#nextQ").hidden = true;

  const box = $("#answers"); box.innerHTML = "";
  q.a.forEach((txt, i) => {
    const b = document.createElement("button");
    b.className = "ans"; b.textContent = txt;
    b.onclick = () => answer(i);
    box.appendChild(b);
  });
}

function answer(i) {
  if (answered) return;
  answered = true;
  const q = QUESTIONS[qi];
  $$(".ans").forEach((b, k) => {
    b.disabled = true;
    if (k === q.correct)  b.classList.add("right");
    else if (k === i)     b.classList.add("wrong");
  });
  if (i === q.correct) right++;
  $("#qNote").textContent = q.note;
  $("#qNote").hidden = false;
  $("#nextQ").textContent = qi < QUESTIONS.length - 1 ? "Next" : "See how you did";
  $("#nextQ").hidden = false;
}

$("#nextQ").onclick = () => {
  qi++;
  if (qi < QUESTIONS.length) showQuestion();
  else finish();
};

function finish() {
  const all = right === QUESTIONS.length;
  $("#quizPlay").hidden = true; $("#quizDone").hidden = false;
  $("#doneTitle").textContent  = all ? "All five \u{1FA94}" : "Done";
  $("#finalScore").textContent = `${right} / ${QUESTIONS.length}`;
  $("#finalBreak").textContent = all ? "" : "The ten doors have the rest.";
}
