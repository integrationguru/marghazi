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
  $("#modalTitle").textContent = d.title;
  $("#modalTamil").textContent = d.tamil || "";
  $("#modalBody").innerHTML = d.text || "";

  const img = $("#modalImg");
  img.alt = d.title;
  img.onerror = () => { img.onerror = null; img.src = placeholder(d); };
  img.src = d.img;

  showWords(wordsOn);                  // whatever the reader last chose, kept
  $(".modalbox").scrollTop = 0;        // every door opens at the top of its card
  $("#prevDoor").disabled = n <= 1;
  $("#nextDoor").disabled = n >= DOORS.length;
  $("#modal").hidden = false;
  renderDoors();
}

/* The card carries its own words, so the picture opens on its own. The
   reader can call the writing up, and the choice sticks across doors. */
const WORDS_KEY = "marghazi.words";
let wordsOn = localStorage.getItem(WORDS_KEY) === "1";
function showWords(on, reveal) {
  wordsOn = on;
  $("#modalText").hidden = !on;
  const b = $("#modalWords");
  b.setAttribute("aria-pressed", String(on));
  b.setAttribute("aria-label", on ? "Hide the words" : "Show the words");
  localStorage.setItem(WORDS_KEY, on ? "1" : "0");
  /* A portrait card is taller than the screen, so the writing opens below
     the fold. Without this the button looks like it does nothing. */
  if (on && reveal) {
    const box = $(".modalbox");
    box.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }
}
$("#modalWords").addEventListener("click", () => showWords(!wordsOn, true));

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
/* Text set along an arc. SVG runs glyphs along the path in the direction the
   path is drawn, so an arc across the bottom of the face comes out upside
   down; those are drawn backwards instead, which also flips which side of
   the line the letters stand on, hence the nudge to `rv`. */
let arcId = 0, halo = "none";
function curvedText(defs, out, rv, f0, f1, txt, fill, size, spacing) {
  const d = ((f1 - f0) % 1 + 1) % 1;
  const mid = ((f0 + d / 2) % 1 + 1) % 1;
  const flip = mid > .25 && mid < .75;          // the lower half of the face
  const r = flip ? rv + size * .36 : rv - size * .36;
  const [a, b] = flip ? [f1, f0] : [f0, f1];
  const [x0, y0] = polar(C_, C_, r, a), [x1, y1] = polar(C_, C_, r, b);
  const id = `ta${++arcId}`;
  defs.push(`<path id="${id}" fill="none" d="M ${x0} ${y0} A ${r} ${r} 0 ${
    d > .5 ? 1 : 0} ${flip ? 0 : 1} ${x1} ${y1}"/>`);
  out.push(`<text font-size="${size}" fill="${fill}" font-family="sans-serif"
     letter-spacing="${spacing}" font-weight="600" stroke="${halo}"
     stroke-width="3.4" paint-order="stroke"><textPath href="#${id}"
     startOffset="50%" text-anchor="middle">${txt}</textPath></text>`);
}

/* A label needs as much arc as its own letters; a short band gets a wider
   span than its colour, centred on it, so nothing is cut off. */
function labelSpan(txt, r, size, spacing, f0, f1) {
  const d = ((f1 - f0) % 1 + 1) % 1;
  const need = txt.length * (size * .62 + spacing) / (2 * Math.PI * r);
  const span = Math.max(d, need), mid = ((f0 + d / 2) % 1 + 1) % 1;
  return [mid - span / 2, mid + span / 2];
}

const C_ = 220;
function drawClock() {
  const C = C_, R = 150, p = [], defs = [], P = palette();
  halo = P.plate;
  /* noon at the top, midnight at the bottom, so his waking half is the lit half */
  const fh = h => (((h + 12) % 24) + 24) % 24 / 24;
  const RING = R - 12, INNER = R - 46, LABEL = R - 32, PIN = R - 64;

  /* a faint plate behind the dial, with no stroke to cut through the rim labels */
  p.push(`<circle cx="${C}" cy="${C}" r="${R + 36}" fill="rgba(${P.sink},.07)"/>`);

  /* the two halves, each painted solid so neither muddies the other */
  p.push(`<path d="${arcPath(C, C, RING, fh(SLEEP_H), fh(WAKE_H))}" fill="none"
          stroke="${P.night}" stroke-width="15"/>`);
  p.push(`<path d="${arcPath(C, C, RING, fh(WAKE_H), fh(SLEEP_H))}" fill="none"
          stroke="${P.day}" stroke-width="15"/>`);
  /* the part of his day already spent */
  p.push(`<path d="${arcPath(C, C, RING, fh(WAKE_H), fh(NOW_H))}" fill="none"
          stroke="${P.spent}" stroke-width="15"/>`);

  /* what the Earth was doing, on a ring of its own, each band saying its
     own name in the clear space just outside it */
  DIAL_BANDS.forEach(b => {
    const h0 = NOW_H - hoursAgo(b.older === null ? PREV_DAY_END : b.older);
    const h1 = NOW_H - hoursAgo(b.younger);
    p.push(`<path d="${arcPath(C, C, INNER, fh(h0), fh(h1))}" fill="none"
            stroke="${P[b.tone]}" stroke-width="10" stroke-linecap="butt"/>`);
    if (b.on) curvedText(defs, p, LABEL,
      ...labelSpan(b.on, LABEL, 10.5, 1.1, fh(h0), fh(h1)), b.on, P[b.tone], 10.5, 1.1);
  });

  /* the hand, started clear of the readout and stopped under everything
     that follows, so a pin it meets stays a clean circle */
  const [hx, hy] = polar(C, C, RING - 5, fh(NOW_H));
  p.push(`<line x1="${C}" y1="${C}" x2="${hx}" y2="${hy}" stroke="${P.hi}"
          stroke-width="3" stroke-linecap="round"/>`);
  p.push(`<circle cx="${C}" cy="${C}" r="5.5" fill="${P.gold}"/>`);

  /* where each thing happened. Anything inside one turn is pinned to the
     ring itself; anything older is parked outside, with its own caption. */
  DIAL_PINS.forEach(pin => {
    const f = fh(NOW_H - hoursAgo(pin.ago));
    if (pin.turns === 0) {
      /* the disc sits inboard of the ring so it never hides the band it
         belongs to; a tick carries the exact moment across it */
      const [tx, ty] = polar(C, C, PIN + 12, f), [ux, uy] = polar(C, C, INNER + 7, f);
      p.push(`<line x1="${tx}" y1="${ty}" x2="${ux}" y2="${uy}"
              stroke="${P.gold}" stroke-width="1.5"/>`);
      const [px, py] = polar(C, C, PIN, f);
      p.push(`<circle cx="${px}" cy="${py}" r="12" fill="${P.plate}"
              stroke="${P.gold}" stroke-width="1"/>`);
      p.push(`<text x="${px}" y="${py + 5.5}" font-size="14"
              text-anchor="middle">${pin.glyph}</text>`);
      curvedText(defs, p, PIN - 18,
        ...labelSpan(pin.label, PIN - 18, 8.5, .8, f, f), pin.label, P.dim, 8.5, .8);
    } else {
      const [px, py] = polar(C, C, R + 18, f);
      p.push(`<text x="${px}" y="${py + 5}" font-size="17"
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
    const [ax, ay] = polar(C, C, R + 4, f), [bx, by] = polar(C, C, R - 4, f);
    p.push(`<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}"
            stroke="${big ? P.gold : `rgba(${P.goldRgb},.45)`}" stroke-width="${big ? 2.5 : 1}"/>`);
  }

  /* the four quarters of his day, named on the rim with the hour they fall on */
  DIAL_MOMENTS.forEach(m => {
    const f = fh(m.h);
    const [gx, gy] = polar(C, C, R + 18, f);
    p.push(`<text x="${gx}" y="${gy + 6}" font-size="18" text-anchor="middle">${m.glyph}</text>`);
    p.push(`<text x="${gx}" y="${gy + 24}" font-size="11" text-anchor="middle"
            fill="${P.gold}" font-family="sans-serif" letter-spacing="1.5">${m.label}</text>`);
    p.push(`<text x="${gx}" y="${gy + 37}" font-size="10" text-anchor="middle"
            fill="${P.dim}" font-family="Georgia,serif">${
              String(m.h).padStart(2, "0")}:00</text>`);
  });

  /* the reading, in the middle where a clock keeps its maker's name */
  p.push(`<text x="${C}" y="${C - 38}" font-size="12" text-anchor="middle"
          stroke="${P.plate}" stroke-width="3" paint-order="stroke"
          fill="${P.gold}" font-family="Georgia,serif" letter-spacing="5">BRAHMA</text>`);
  p.push(`<text x="${C}" y="${C + 2}" font-size="27" text-anchor="middle"
          stroke="${P.plate}" stroke-width="3" paint-order="stroke"
          fill="${P.gold}" font-family="Georgia,serif">${
            String(Math.floor(NOW_H)).padStart(2, "0")}:${
            String(Math.floor(NOW_H % 1 * 60)).padStart(2, "0")}:${
            String(Math.floor(NOW_H % 1 * 3600 % 60)).padStart(2, "0")}</text>`);
  p.push(`<text x="${C}" y="${C + 21}" font-size="8.5" text-anchor="middle"
          stroke="${P.plate}" stroke-width="3" paint-order="stroke"
          fill="${P.dim}" font-family="sans-serif" letter-spacing="1.3">YEAR 51 \u00b7 DAY 1 OF 360</text>`);
  p.push(`<text x="${C}" y="${C + 35}" font-size="8" text-anchor="middle"
          stroke="${P.plate}" stroke-width="3" paint-order="stroke"
          fill="rgba(${P.goldRgb},.8)" font-family="sans-serif" letter-spacing="1">ONE SECOND = 100,000 YEARS</text>`);

  $("#clock").innerHTML = `<defs>${defs.join("")}</defs>` + p.join("");
}

drawClock();
clockReady = true;


const hm = h => `${Math.floor(h)}:${String(Math.round(h % 1 * 60)).padStart(2, "0")}`;
const minsAgo = ago => Math.round(hoursAgo(ago) * 60);

/* Plain sentences. The hours on the face mean nothing until someone says
   them out loud in minutes. */
$("#brahmaPct").innerHTML = [
  ["\u{1F30D}", `The Earth was born at <b>22:52</b> \u2014 just before eleven last night.`],
  ["\u{1F995}", `Dinosaurs turned up <b>${minsAgo(230e6)} minutes ago</b> and were gone
                  <b>${minsAgo(66e6)} minutes ago</b>.`],
  ["\u{1F463}", `The first humans, <b>${minsAgo(2.8e6) < 1
                  ? Math.round(hoursAgo(2.8e6) * 3600) + " seconds" : minsAgo(2.8e6) + " minutes"} ago</b>.`],
  ["\u{1F3F9}", `Rama, <b>${minsAgo(RAMA_AGO)} minutes ago</b>. Krishna, <b>${
                  Math.round(hoursAgo(KALI_YEARS) * 3600 * 1000)} milliseconds ago</b>.`]
].map(([g, t]) => `<span class="df"><i>${g}</i><span>${t}</span></span>`).join("");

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
  DEEP.forEach(m => { if (m.key === "dawn") m.ago = b0; });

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
    <p class="deeplede">The Big Bang was <strong>13.8 billion</strong> years ago, which falls in
      the night before the previous day of Brahma — the dial parks it outside the rim, a whole
      turn back. The Earth formed <strong>4.54 billion</strong> years ago, during the night that
      ended when this day began, and the dial pins it at <strong>22:52</strong>.</p>
    <div class="ziterms">${rows}</div>`;
})();

/* the sixty-year cycle, which the sankalpa at the foot of the page also names */
const SAMVATSARA_NOW = (() => {
  const SV = ["Prabhava","Vibhava","\u015aukla","Pramoda","Praj\u0101pati","A\u1e45girasa",
    "\u015ar\u012bmukha","Bh\u0101va","Yuva","Dh\u0101t\u1e5b","\u012a\u015bvara","Bahudh\u0101nya",
    "Pram\u0101th\u012b","Vikrama","V\u1e5b\u1e63a","Citrabh\u0101nu","Subh\u0101nu","T\u0101ra\u1e47a",
    "P\u0101rthiva","Vyaya","Sarvajit","Sarvadh\u0101r\u012b","Virodh\u012b","Vik\u1e5bti","Khara",
    "Nandana","Vijaya","Jaya","Manmatha","Durmukha","Hemalamba","Vilamba","Vik\u0101r\u012b",
    "\u015a\u0101rvar\u012b","Plava","\u015aubhak\u1e5bt","\u015aobhak\u1e5bt","Krodh\u012b","Vi\u015bv\u0101vasu",
    "Par\u0101bhava","Plava\u1e45ga","K\u012blaka","Saumya","S\u0101dh\u0101ra\u1e47a","Virodhak\u1e5bt",
    "Paridh\u0101v\u012b","Pram\u0101d\u012b","\u0100nanda","R\u0101k\u1e63asa","Nala","Pi\u1e45gala",
    "K\u0101layukta","Siddh\u0101rth\u012b","Raudr\u012b","Durmati","Dundubhi","Rudhirodg\u0101r\u012b",
    "Rakt\u0101k\u1e63\u012b","Krodhana","Ak\u1e63aya"];
  const m = now.getMonth() + 1, d = now.getDate();
  const y = (m > 4 || (m === 4 && d >= 14)) ? now.getFullYear() : now.getFullYear() - 1;
  return SV[(((y - 1987) % 60) + 60) % 60];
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
  ["Kali year", (Math.floor(KALI_YEARS) + 1).toLocaleString(), `of 432,000 \u00b7 ${SAMVATSARA_NOW}`],
  ["Margazhi", pasuram ? `Day ${margazhiDay}` : "—", pasuram ? `pasuram ${margazhiDay} · ${pasuram}` : "outside the month"],
  ["Brahma's clock", `${String(Math.floor(NOW_H)).padStart(2,"0")}:${
     String(Math.floor(NOW_H % 1 * 60)).padStart(2,"0")}`, "awake since 06:00"]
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
  $("#finalBreak").textContent = all ? "" : "Margazhi 10 has the rest.";
}

/* ── panchangam ──
   The sankalpa names where this moment sits, from Brahma's half-life down to
   today's tithi. Everything above the samvatsara comes from the same kalpa
   arithmetic the clock runs on; the tithi, nakshatra and yoga are computed
   from the Sun's and Moon's longitudes (Meeus, ch. 25 and 47) against the
   Lahiri ayanamsa, and checked against published panchangams.           */
(function sankalpa() {
  const D2R = Math.PI / 180, sin = d => Math.sin(d * D2R), nm = x => ((x % 360) + 360) % 360;

  function sunLong(T) {
    const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    const M  = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    const C  = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sin(M)
             + (0.019993 - 0.000101 * T) * sin(2 * M) + 0.000289 * sin(3 * M);
    return nm(L0 + C - 0.00569 - 0.00478 * sin(125.04 - 1934.136 * T));
  }

  /* the main periodic terms only; a few arcminutes is far inside a tithi */
  const MT = [
    [6288774,0,0,1,0],[1274027,2,0,-1,0],[658314,2,0,0,0],[213618,0,0,2,0],
    [-185116,0,1,0,0],[-114332,0,0,0,2],[58793,2,0,-2,0],[57066,2,-1,-1,0],
    [53322,2,0,1,0],[45758,2,-1,0,0],[-40923,0,1,-1,0],[-34720,1,0,0,0],
    [-30383,0,1,1,0],[15327,2,0,0,-2],[-12528,0,0,1,2],[10980,0,0,1,-2],
    [10675,4,0,-1,0],[10034,0,0,3,0],[8548,4,0,-2,0],[-7888,2,1,-1,0],
    [-6766,2,1,0,0],[-5163,1,0,-1,0],[4987,1,1,0,0],[4036,2,-1,1,0],
    [3994,2,0,2,0],[3861,4,0,0,0],[3665,2,0,-3,0],[-2689,0,1,-2,0],
    [-2602,2,0,-1,2],[2390,2,-1,-2,0],[-2348,1,0,1,0],[2236,2,-2,0,0],
    [-2120,0,1,2,0],[-2069,0,2,0,0],[2048,2,-2,-1,0],[-1773,2,0,1,-2],
    [-1595,2,0,0,2],[1215,4,-1,-1,0],[-1110,0,0,2,2],[-892,3,0,-1,0],
    [-810,2,1,1,0],[759,4,-1,-2,0],[-713,0,2,-1,0],[-700,2,2,-1,0],
    [691,2,1,-2,0],[596,2,-1,0,-2],[549,4,0,1,0],[537,0,0,4,0],[520,4,-1,0,0]
  ];
  function moonLong(T) {
    const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T + T ** 3 / 538841;
    const D  = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T + T ** 3 / 545868;
    const M  = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T;
    const Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T + T ** 3 / 69699;
    const F  =  93.272095 + 483202.0175233 * T - 0.0036539 * T * T;
    const E = 1 - 0.002516 * T - 0.0000074 * T * T;
    let s = 0;
    for (const [c, d, m, mp, f] of MT) {
      const e = Math.abs(m) === 1 ? E : Math.abs(m) === 2 ? E * E : 1;
      s += c * e * sin(d * D + m * M + mp * Mp + f * F);
    }
    return nm(Lp + s / 1e6);
  }
  const ayanamsa = T => 23.85302 + 1.3969 * T;        // Lahiri

  /* name tables: Devanagari first, then the roman the page prints under it */
  const TITHI = [["प्रथमायां","prathamāyāṁ","Prathamā","प्रथमा"],["द्वितीयायां","dvitīyāyāṁ","Dvitīyā","द्वितीया"],["तृतीयायां","tṛtīyāyāṁ","Tṛtīyā","तृतीया"],["चतुर्थ्यां","caturthyāṁ","Caturthī","चतुर्थी"],["पञ्चम्यां","pañcamyāṁ","Pañcamī","पञ्चमी"],["षष्ठ्यां","ṣaṣṭhyāṁ","Ṣaṣṭhī","षष्ठी"],["सप्तम्यां","saptamyāṁ","Saptamī","सप्तमी"],["अष्टम्यां","aṣṭamyāṁ","Aṣṭamī","अष्टमी"],["नवम्यां","navamyāṁ","Navamī","नवमी"],["दशम्यां","daśamyāṁ","Daśamī","दशमी"],["एकादश्यां","ekādaśyāṁ","Ekādaśī","एकादशी"],["द्वादश्यां","dvādaśyāṁ","Dvādaśī","द्वादशी"],["त्रयोदश्यां","trayodaśyāṁ","Trayodaśī","त्रयोदशी"],["चतुर्दश्यां","caturdaśyāṁ","Caturdaśī","चतुर्दशी"]];
  const PURNIMA  = ["पूर्णिमायां","pūrṇimāyāṁ","Pūrṇimā","पूर्णिमा"];
  const AMAVASYA = ["अमावास्यायां","amāvāsyāyāṁ","Amāvāsyā","अमावास्या"];
  const NAK = [["अश्विनी","aśvinī","Aśvinī"],["भरणी","bharaṇī","Bharaṇī"],["कृत्तिका","kṛttikā","Kṛttikā"],
    ["रोहिणी","rohiṇī","Rohiṇī"],["मृगशीर्ष","mṛgaśīrṣa","Mṛgaśīrṣa"],["आर्द्रा","ārdrā","Ārdrā"],
    ["पुनर्वसु","punarvasu","Punarvasu"],["पुष्य","puṣya","Puṣya"],["आश्लेषा","āśleṣā","Āśleṣā"],
    ["मघा","maghā","Maghā"],["पूर्वफल्गुनी","pūrvaphalgunī","Pūrva Phalgunī"],
    ["उत्तरफल्गुनी","uttaraphalgunī","Uttara Phalgunī"],["हस्त","hasta","Hasta"],
    ["चित्रा","citrā","Citrā"],["स्वाती","svātī","Svātī"],["विशाखा","viśākhā","Viśākhā"],
    ["अनुराधा","anurādhā","Anurādhā"],["ज्येष्ठा","jyeṣṭhā","Jyeṣṭhā"],["मूल","mūla","Mūla"],
    ["पूर्वाषाढा","pūrvāṣāḍhā","Pūrvāṣāḍhā"],["उत्तराषाढा","uttarāṣāḍhā","Uttarāṣāḍhā"],
    ["श्रवण","śravaṇa","Śravaṇa"],["धनिष्ठा","dhaniṣṭhā","Dhaniṣṭhā"],["शतभिषा","śatabhiṣā","Śatabhiṣā"],
    ["पूर्वभाद्रपदा","pūrvabhādrapadā","Pūrva Bhādrapadā"],
    ["उत्तरभाद्रपदा","uttarabhādrapadā","Uttara Bhādrapadā"],["रेवती","revatī","Revatī"]];
  const YOGA = [["विष्कम्भ","viṣkambha"],["प्रीति","prīti"],["आयुष्मान्","āyuṣmān"],
    ["सौभाग्य","saubhāgya"],["शोभन","śobhana"],["अतिगण्ड","atigaṇḍa"],["सुकर्मा","sukarmā"],
    ["धृति","dhṛti"],["शूल","śūla"],["गण्ड","gaṇḍa"],["वृद्धि","vṛddhi"],["ध्रुव","dhruva"],
    ["व्याघात","vyāghāta"],["हर्षण","harṣaṇa"],["वज्र","vajra"],["सिद्धि","siddhi"],
    ["व्यतीपात","vyatīpāta"],["वरीयान्","varīyān"],["परिघ","parigha"],["शिव","śiva"],
    ["सिद्ध","siddha"],["साध्य","sādhya"],["शुभ","śubha"],["शुक्ल","śukla"],["ब्रह्म","brahma"],
    ["ऐन्द्र","aindra"],["वैधृति","vaidhṛti"]];
  const KARMOV = [["बव","bava"],["बालव","bālava"],["कौलव","kaulava"],["तैतिल","taitila"],
    ["गर","gara"],["वणिज","vaṇija"],["विष्टि","viṣṭi"]];
  const KARFIX = [["किंस्तुघ्न","kiṁstughna"],["शकुनि","śakuni"],["चतुष्पाद","catuṣpāda"],["नाग","nāga"]];
  const VARA = [["भानु","bhānu","Sunday"],["इन्दु","indu","Monday"],["भौम","bhauma","Tuesday"],
    ["सौम्य","saumya","Wednesday"],["गुरु","guru","Thursday"],["भृगु","bhṛgu","Friday"],
    ["स्थिर","sthira","Saturday"]];
  const RASHI = [["मेष","meṣa","Meṣa"],["वृषभ","vṛṣabha","Vṛṣabha"],["मिथुन","mithuna","Mithuna"],
    ["कर्क","karka","Karka"],["सिंह","siṁha","Siṁha"],["कन्या","kanyā","Kanyā"],["तुला","tulā","Tulā"],
    ["वृश्चिक","vṛścika","Vṛścika"],["धनुर्","dhanur","Dhanus"],["मकर","makara","Makara"],
    ["कुम्भ","kumbha","Kumbha"],["मीन","mīna","Mīna"]];
  const LUNAR = [["चैत्र","caitra"],["वैशाख","vaiśākha"],["ज्येष्ठ","jyeṣṭha"],["आषाढ","āṣāḍha"],
    ["श्रावण","śrāvaṇa"],["भाद्रपद","bhādrapada"],["आश्विन","āśvina"],["कार्तिक","kārtika"],
    ["मार्गशीर्ष","mārgaśīrṣa"],["पौष","pauṣa"],["माघ","māgha"],["फाल्गुन","phālguna"]];
  const RITU = [["वसन्त","vasanta","Vasanta"],["ग्रीष्म","grīṣma","Grīṣma"],["वर्षा","varṣā","Varṣā"],
    ["शरद्","śarad","Śarad"],["हेमन्त","hemanta","Hemanta"],["शिशिर","śiśira","Śiśira"]];
  const SAMV = [["प्रभव","prabhava"],["विभव","vibhava"],["शुक्ल","śukla"],["प्रमोद","pramoda"],
    ["प्रजापति","prajāpati"],["अङ्गिरस","aṅgirasa"],["श्रीमुख","śrīmukha"],["भाव","bhāva"],
    ["युव","yuva"],["धातृ","dhātṛ"],["ईश्वर","īśvara"],["बहुधान्य","bahudhānya"],
    ["प्रमाथी","pramāthī"],["विक्रम","vikrama"],["वृष","vṛṣa"],["चित्रभानु","citrabhānu"],
    ["सुभानु","subhānu"],["तारण","tāraṇa"],["पार्थिव","pārthiva"],["व्यय","vyaya"],
    ["सर्वजित्","sarvajit"],["सर्वधारी","sarvadhārī"],["विरोधी","virodhī"],["विकृति","vikṛti"],
    ["खर","khara"],["नन्दन","nandana"],["विजय","vijaya"],["जय","jaya"],["मन्मथ","manmatha"],
    ["दुर्मुख","durmukha"],["हेमलम्ब","hemalamba"],["विलम्ब","vilamba"],["विकारी","vikārī"],
    ["शार्वरी","śārvarī"],["प्लव","plava"],["शुभकृत्","śubhakṛt"],["शोभकृत्","śobhakṛt"],
    ["क्रोधी","krodhī"],["विश्वावसु","viśvāvasu"],["पराभव","parābhava"],["प्लवङ्ग","plavaṅga"],
    ["कीलक","kīlaka"],["सौम्य","saumya"],["साधारण","sādhāraṇa"],["विरोधकृत्","virodhakṛt"],
    ["परिधावी","paridhāvī"],["प्रमादी","pramādī"],["आनन्द","ānanda"],["राक्षस","rākṣasa"],
    ["नल","nala"],["पिङ्गल","piṅgala"],["कालयुक्त","kālayukta"],["सिद्धार्थी","siddhārthī"],
    ["रौद्री","raudrī"],["दुर्मति","durmati"],["दुन्दुभि","dundubhi"],["रुधिरोद्गारी","rudhirodgārī"],
    ["रक्ताक्षी","raktākṣī"],["क्रोधन","krodhana"],["अक्षय","akṣaya"]];
  const ORDD = ["",["प्रथम","prathama","first"],["द्वितीय","dvitīya","second"],
    ["तृतीय","tṛtīya","third"],["चतुर्थ","caturtha","fourth"]];
  const ord = n => n + (n % 10 === 1 && n % 100 !== 11 ? "st" : n % 10 === 2 && n % 100 !== 12
                      ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th");

  /* The Moon moves all day, so read it at this instant. */
  const jd = JD_TODAY - 0.5 + (now.getHours() + now.getMinutes() / 60) / 24
                     + now.getTimezoneOffset() / 1440;
  const T  = (jd - 2451545.0) / 36525;
  const sl = sunLong(T), ml = moonLong(T), ay = ayanamsa(T);
  const sSid = nm(sl - ay), mSid = nm(ml - ay);

  const el = nm(ml - sl);
  const ti = Math.floor(el / 12);                                   // 0–29
  const pak = ti < 15 ? ["शुक्ल", "śukla", "Śukla", "waxing"]
                      : ["कृष्ण", "kṛṣṇa", "Kṛṣṇa", "waning"];
  const tit = ti === 14 ? PURNIMA : ti === 29 ? AMAVASYA : TITHI[ti % 15];

  /* sixty karaṇas to a lunar month: one fixed at the head, seven turning
     eight times, three fixed at the tail */
  const k = Math.floor(el / 6);
  const kar = k === 0 ? KARFIX[0] : k <= 56 ? KARMOV[(k - 1) % 7] : KARFIX[k - 56];

  const nk   = Math.floor(mSid / (360 / 27));
  const pada = Math.floor(mSid % (360 / 27) / (360 / 108)) + 1;
  const yog  = YOGA[Math.floor(nm(mSid + sSid) / (360 / 27))];
  const rash = Math.floor(sSid / 30);
  const wd   = now.getDay();

  /* The lunar month is named for the sign the Sun held at the new moon that
     began it. Counting from the full moon instead shifts the name on by one
     through the waning half, which is why two panchāngams can disagree. */
  const sunAtNewMoon = nm(sSid - el / 360 * 29.53059 * 0.98565);
  const amanta = (Math.floor(sunAtNewMoon / 30) + 1) % 12;
  const purnimanta = ti < 15 ? amanta : (amanta + 1) % 12;

  /* the sixty-year cycle turns at Meṣa saṅkrānti, around 14 April */
  const m1 = now.getMonth() + 1, d1 = now.getDate();
  const solarYear = (m1 > 4 || (m1 === 4 && d1 >= 14)) ? now.getFullYear() : now.getFullYear() - 1;
  const sIdx = (((solarYear - 1987) % 60) + 60) % 60;
  const samv = SAMV[sIdx];

  const ayan = (sSid >= 270 || sSid < 90)
    ? ["उत्तरायणे", "uttarāyaṇe", "Uttarāyaṇa", "the Sun's northward half", "उत्तरायण"]
    : ["दक्षिणायने", "dakṣiṇāyane", "Dakṣiṇāyana", "the Sun's southward half", "दक्षिणायन"];
  const rit   = RITU[Math.floor(sSid / 60)];
  const pada4 = Math.min(4, Math.floor(KALI_YEARS / (YUGA.kali / 4)) + 1);

  /* his year is 360 of his days; we are early in the first */
  const bDayF  = ELAPSED / (2 * KALPA);
  const bDay   = Math.floor(bDayF) + 1, bMonth = Math.floor(bDayF / 30) + 1;
  const kaliYr = Math.floor(KALI_YEARS) + 1;
  const margazhiDayNo = JD_TODAY - jdn(...MARGAZHI_START.split("-").map(Number)) + 1;

  const b = x => `<b>${x}</b>`;

  $("#skDeva").innerHTML =
    `द्वितीयपरार्धे ${b(ORDD[bMonth] ? ORDD[bMonth][0] + "मासे" : bMonth + " मासे")}
     ${b(ORDD[bDay] ? ORDD[bDay][0] + "दिवसे" : bDay + " दिवसे")}
     श्रीश्वेतवराहकल्पे वैवस्वतमन्वन्तरे अष्टाविंशतितमे कलियुगे
     ${b(ORDD[pada4][0] + "पादे")}, ${SANKALPA_PLACE.deva},
     अस्मिन् वर्तमाने व्यावहारिके ${b(samv[0])} नाम संवत्सरे, ${b(ayan[0])},
     ${b(rit[0])} ऋतौ, ${b(LUNAR[amanta][0])} मासे, ${b(pak[0])} पक्षे,
     ${b(tit[0])} शुभतिथौ, ${b(VARA[wd][0])} वासरयुक्तायाम्,
     ${b(NAK[nk][0])} नक्षत्रयुक्तायाम्, ${b(yog[0])} योग, ${b(kar[0])} करण,
     एवंगुणविशेषणविशिष्टायां शुभतिथौ…`;

  $("#skRecite").innerHTML =
    `dvitīya-parārdhe ${b(ORDD[bMonth][1] + "-māse")} ${b(ORDD[bDay][1] + "-divase")}
     śrī-śveta-varāha-kalpe vaivasvata-manvantare aṣṭāviṁśatitame kali-yuge
     ${b(ORDD[pada4][1] + "-pāde")}, ${SANKALPA_PLACE.iast},
     asmin vartamāne vyāvahārike ${b(samv[1])} nāma saṁvatsare, ${b(ayan[1])},
     ${b(rit[1])} ṛtau, ${b(LUNAR[amanta][1])} māse, ${b(pak[1])} pakṣe,
     ${b(tit[1])} śubha-tithau, ${b(VARA[wd][1])} vāsara-yuktāyām,
     ${b(NAK[nk][1])} nakṣatra-yuktāyām, ${b(yog[1])} yoga, ${b(kar[1])} karaṇa,
     evaṁ-guṇa-viśeṣaṇa-viśiṣṭāyāṁ śubha-tithau…`;

  /* Read top to bottom it is a descent: his half-life, his year, his month,
     his day, and then every division inside that day until it is this
     morning. */
  const bYear = Math.floor(BRAHMA_AGE_YEARS / BRAHMA_YR) + 1;
  const rows = [
    ["Parārdha",     "द्वितीय",        `the second half of his hundred years`],
    ["His year",     "एकपञ्चाशत्तम",   `${bYear} of 100`],
    ["His month",    ORDD[bMonth][0],  `${ORDD[bMonth][2]} of his twelve`],
    ["His day",      ORDD[bDay][0],    `${ORDD[bDay][2]} of his 360 — one kalpa, 4.32 billion of ours`],
    ["Kalpa",        "श्वेतवराह",       `Śveta Varāha, the name this day goes by`],
    ["Manvantara",   "वैवस्वत",         `Vaivasvata — the 7th of the 14 inside it`],
    ["Mahāyuga",     "अष्टाविंशतितम",  `the 28th of the 71 inside that`],
    ["Yuga",         "कलियुग",         `Kali, the fourth — ${ORDD[pada4][2]} pāda`],
    ["Kali year",    "",               `${kaliYr.toLocaleString()} of 432,000`],
    ["Saṁvatsara",   samv[0],          `${samv[1]} — number ${sIdx + 1} of the sixty`],
    ["Ayana",        ayan[4],          ayan[3]],
    ["Ṛtu",          rit[0],           `${rit[2]} — the season of two solar months`],
    ["Māsa",         LUNAR[amanta][0], `${LUNAR[amanta][1]} by the new moon, ${
                                        LUNAR[purnimanta][1]} by the full`],
    ["Solar month",  RASHI[rash][0],   `${RASHI[rash][2]} — ${sSid.toFixed(2)}° sidereal${
                                        rash === 8 ? `, Mārgazhi day ${margazhiDayNo} of 30` : ""}`],
    ["Pakṣa",        pak[0],           `the ${pak[3]} fortnight`],
    ["Tithi",        tit[3],           `${tit[2]} — the ${ord(ti + 1)} of the thirty`],
    ["Vāsara",       VARA[wd][0],      VARA[wd][2]],
    ["Nakṣatra",     NAK[nk][0],       `${NAK[nk][2]}, pāda ${pada}`],
    ["Yoga",         yog[0],           `${yog[1]} — of the twenty-seven`],
    ["Karaṇa",       kar[0],           `${kar[1]} — this half of the tithi`],
    ["And so, today", "अद्य",          `${now.toLocaleDateString(undefined, { weekday:"long",
                       year:"numeric", month:"long", day:"numeric" })} — ${
                       String(Math.floor(NOW_H)).padStart(2,"0")}:${
                       String(Math.floor(NOW_H % 1 * 60)).padStart(2,"0")} into his day`]
  ];
  $("#skGrid").innerHTML = rows.map(([lb, dv, en], i) =>
    `<div class="skrow${i === rows.length - 1 ? " arrive" : ""}"><span class="sk">${lb}</span>
       ${dv ? `<span class="dv">${dv}</span>` : ""}<span class="en">${en}</span></div>`).join("");

  $("#skNote").innerHTML =
    `Everything down to the yuga comes from counting, and holds all year. The tithi,
     nakṣatra, yoga and karaṇa come from where the Sun and Moon stand at this moment,
     read against the Lahiri ayanāṁśa of ${ay.toFixed(3)}°, so they turn over during the
     day. Your own panchāngam has the hour of each turn. The place is set in
     <code>SANKALPA_PLACE</code>.`;
})();
