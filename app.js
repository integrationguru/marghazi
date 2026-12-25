/* ===============================================================
   Marghazi — Tiruppavai page
   =============================================================== */

/* Set this to a URL that accepts GET (returns [{name,score,ts},...])
   and POST (one {name,score,ts}) to pool everyone's scores on one
   board. Left empty, the leaderboard lives in this browser only. */
const LEADERBOARD_URL = "";

const $  = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];

/* ───────────────── tabs ───────────────── */
function showPanel(name, scroll = true) {
  const tab = $$(".tab").find(t => t.dataset.panel === name);
  if (!tab) return;
  $$(".tab").forEach(x => { x.classList.remove("is-on"); x.setAttribute("aria-selected","false"); });
  $$(".panel").forEach(p => p.classList.remove("is-on"));
  tab.classList.add("is-on"); tab.setAttribute("aria-selected","true");
  $("#" + name).classList.add("is-on");
  if (scroll) window.scrollTo({ top: 0, behavior: "smooth" });
}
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

  $("#modalNum").textContent   = `Door ${String(n).padStart(2, "0")}`;
  $("#modalTitle").textContent = d.title;
  $("#modalTamil").textContent = d.tamil;
  $("#modalBody").innerHTML    = d.text;

  const img = $("#modalImg");
  img.alt = d.title;
  img.onerror = () => { img.onerror = null; img.src = placeholder(d); };
  img.src = d.img;

  $("#prevDoor").style.visibility = n > 1 ? "visible" : "hidden";
  $("#nextDoor").style.visibility = n < DOORS.length ? "visible" : "hidden";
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
const FRACTION   = ELAPSED / KALPA;                   // 0 → 1 across Brahma's day
const BRAHMA_SEC = KALPA / 86400;                     // 50,000 of our years

function yearsAgoFromDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return (JD_TODAY - jdn(y, m, d)) / 365.2425;
}
const RAMA_AGO = ELAPSED - (ELAPSED_AT_KALI - YUGA.dvapara);  // end of Treta Yuga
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
  ["Elapsed today",  `<b>${fmtBig(Math.floor(ELAPSED))}</b> years — ${(FRACTION * 100).toFixed(4)}% of the day`]
].map(([k, v]) => `<li><span class="lk">${k}</span><span class="lv">${v}</span></li>`).join("");

/* ── the dial ── */
function polar(cx, cy, r, f) {           // f: 0–1 around the face, 0 at top
  const a = f * 2 * Math.PI - Math.PI / 2;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}
function arcPath(cx, cy, r, f0, f1) {
  const [x0, y0] = polar(cx, cy, r, f0), [x1, y1] = polar(cx, cy, r, f1);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${(f1 - f0) > .5 ? 1 : 0} 1 ${x1} ${y1}`;
}
function drawClock() {
  const C = 200, R = 158, p = [];
  p.push(`<circle cx="${C}" cy="${C}" r="${R + 16}" fill="rgba(0,0,0,.28)" stroke="rgba(232,182,71,.18)"/>`);
  p.push(`<circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="rgba(232,182,71,.3)" stroke-width="1"/>`);

  /* dinosaur era band */
  const f0 = (ELAPSED - 230e6) / KALPA, f1 = (ELAPSED - 66e6) / KALPA;
  p.push(`<path d="${arcPath(C, C, R - 9, f0, f1)}" fill="none" stroke="#5fd6a0"
          stroke-opacity=".65" stroke-width="11" stroke-linecap="round"/>`);
  const [dx, dy] = polar(C, C, R + 7, (f0 + f1) / 2);
  p.push(`<text x="${dx}" y="${dy + 7}" font-size="20" text-anchor="middle">\u{1F995}</text>`);

  /* hour marks */
  for (let h = 0; h < 24; h++) {
    const f = h / 24, big = h % 6 === 0;
    const [ax, ay] = polar(C, C, R, f), [bx, by] = polar(C, C, R - (big ? 15 : 8), f);
    p.push(`<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}"
            stroke="${big ? "#e8b647" : "rgba(232,182,71,.4)"}" stroke-width="${big ? 2 : 1}"/>`);
    if (big) {
      const [tx, ty] = polar(C, C, R - 32, f);
      p.push(`<text x="${tx}" y="${ty + 6}" font-size="16" text-anchor="middle"
              fill="#f0d089" font-family="Georgia,serif">${h}</text>`);
    }
  }
  /* elapsed sweep + hand */
  p.push(`<path d="${arcPath(C, C, R - 52, 0, FRACTION)}" fill="none"
          stroke="rgba(232,182,71,.25)" stroke-width="22"/>`);
  const [hx, hy] = polar(C, C, R - 22, FRACTION);
  p.push(`<line x1="${C}" y1="${C}" x2="${hx}" y2="${hy}" stroke="#fff6e0"
          stroke-width="3" stroke-linecap="round"/>`);
  p.push(`<circle cx="${C}" cy="${C}" r="6" fill="#e8b647"/>`);
  $("#clock").innerHTML = p.join("");
}
drawClock();

const totalSec = FRACTION * 86400;
const hh = Math.floor(totalSec / 3600),
      mi = Math.floor(totalSec % 3600 / 60),
      ss = totalSec % 60;
$("#brahmaTime").textContent = `${String(hh).padStart(2,"0")}:${String(mi).padStart(2,"0")}:${ss.toFixed(2).padStart(5,"0")}`;
const dinoFrom = (ELAPSED - 230e6) / KALPA * 24, dinoTo = (ELAPSED - 66e6) / KALPA * 24;
const hm = h => `${Math.floor(h)}:${String(Math.round(h % 1 * 60)).padStart(2, "0")}`;
$("#brahmaPct").innerHTML =
  `${fmtBig(Math.floor(ELAPSED))} years gone, ${fmtBig(Math.ceil(KALPA - ELAPSED))} to go before his night.
   <br><span style="color:#5fd6a0">\u{1F995} The dinosaurs</span> had the dial from
   <b>${hm(dinoFrom)}</b> to <b>${hm(dinoTo)}</b> — 55 minutes of his morning.`;

/* ── zoom strips ── */
const ZOOMS = [
  { name: "The last hour",   span: KALPA / 24,    label: "180 million years" },
  { name: "The last minute", span: KALPA / 1440,  label: "3 million years" },
  { name: "The last second", span: KALPA / 86400, label: "50,000 years" }
];
$("#zooms").innerHTML = ZOOMS.map(z => {
  const inside = MARKERS.filter(m => m.ago <= z.span).sort((a, b) => b.ago - a.ago);
  let era = "";
  if (230e6 > z.span && 66e6 <= z.span) {                       // era runs off the left edge
    era = `<i class="era" style="left:0;right:${(66e6 / z.span * 100).toFixed(3)}%"></i>`;
  }
  const ticks = inside.map(m => {
    const pos = (1 - m.ago / z.span) * 100;
    return `<i class="tick${m.ago === 0 ? " now" : ""}" style="left:${pos.toFixed(4)}%"></i>`;
  }).join("");
  const rows = inside.map(m => `
    <div class="zit${m.ago === 0 ? " istoday" : ""}">
      <span class="ic">${m.icon}</span>
      <span class="lb">${m.label}</span>
      <span class="vl">${m.ago === 0 ? "now" : fmtAgo(m.ago) + " · " + fmtBrahmaAgo(m.ago)}</span>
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
  ["Day of Brahma", `${hh}h ${mi}m`, "of 24 — mid-morning"]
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
function fmtBrahmaAgo(y) {
  const s = y / BRAHMA_SEC;
  if (s >= 3600) return `${Math.floor(s / 3600)}h ${Math.round(s % 3600 / 60)}m of his day`;
  if (s >= 60)   return `${Math.floor(s / 60)}m ${Math.round(s % 60)}s of his day`;
  if (s >= 1)    return `${s.toFixed(1)}s of his day`;
  return `${(s * 1000).toFixed(s * 1000 < 10 ? 1 : 0)}ms of his day`;
}

/* ═══════════════ 3. QUIZ ═══════════════ */

const LB_KEY = "marghazi.leaderboard";
let qi = 0, score = 0, right = 0, player = "", timer = null, tLeft = 0, answered = false;

$("#startQuiz").onclick = () => {
  player = ($("#playerName").value || "").trim().slice(0, 24) || "Anonymous";
  qi = 0; score = 0; right = 0;
  $("#quizStart").hidden = true; $("#quizDone").hidden = true; $("#quizPlay").hidden = false;
  showQuestion();
};
$("#againQuiz").onclick = () => {
  $("#quizDone").hidden = true; $("#quizStart").hidden = false;
  $("#playerName").value = player;
};

function showQuestion() {
  answered = false;
  const q = QUESTIONS[qi];
  $("#qCount").textContent = `${qi + 1} / ${QUESTIONS.length}`;
  $("#qScore").textContent = score;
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

  tLeft = QUIZ_SECONDS;
  $("#timerFill").style.width = "100%";
  clearInterval(timer);
  timer = setInterval(() => {
    tLeft -= 0.1;
    $("#timerFill").style.width = Math.max(0, tLeft / QUIZ_SECONDS * 100) + "%";
    if (tLeft <= 0) answer(-1);
  }, 100);
}

function answer(i) {
  if (answered) return;
  answered = true;
  clearInterval(timer);
  const q = QUESTIONS[qi];
  const btns = $$(".ans");
  btns.forEach((b, k) => {
    b.disabled = true;
    if (k === q.correct) b.classList.add("right");
    else if (k === i)    b.classList.add("wrong");
  });
  if (i === q.correct) {
    right++;
    const bonus = Math.round(100 * Math.max(0, tLeft) / QUIZ_SECONDS);
    score += 100 + bonus;
  }
  $("#qScore").textContent = score;
  $("#qNote").textContent = q.note;
  $("#qNote").hidden = false;
  $("#nextQ").textContent = qi < QUESTIONS.length - 1 ? "Next" : "See score";
  $("#nextQ").hidden = false;
}

$("#nextQ").onclick = () => {
  qi++;
  if (qi < QUESTIONS.length) showQuestion();
  else finish();
};

function finish() {
  $("#quizPlay").hidden = true; $("#quizDone").hidden = false;
  $("#doneTitle").textContent  = right === QUESTIONS.length ? "All five 🪔" : `${right} of ${QUESTIONS.length} right`;
  $("#finalScore").textContent = score;
  $("#finalBreak").textContent = `out of a possible ${QUESTIONS.length * 200}`;
  submitScore({ name: player, score, ts: Date.now() });
}

async function submitScore(entry) {
  const local = JSON.parse(localStorage.getItem(LB_KEY) || "[]");
  local.push(entry);
  localStorage.setItem(LB_KEY, JSON.stringify(local));
  if (LEADERBOARD_URL) {
    try {
      await fetch(LEADERBOARD_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry)
      });
    } catch (e) { /* offline — the local copy still counts */ }
  }
  renderBoard(entry);
}

async function renderBoard(mine) {
  let rows = JSON.parse(localStorage.getItem(LB_KEY) || "[]");
  if (LEADERBOARD_URL) {
    try {
      const r = await fetch(LEADERBOARD_URL, { cache: "no-store" });
      const remote = await r.json();
      if (Array.isArray(remote)) rows = remote;
    } catch (e) { /* fall back to local */ }
  }
  rows.sort((a, b) => b.score - a.score || a.ts - b.ts);
  const ol = $("#leaderboard");
  if (!rows.length) { ol.innerHTML = `<li class="empty">No scores yet. Be first.</li>`; return; }
  ol.innerHTML = rows.slice(0, 10).map(r => `
    <li class="${mine && r.ts === mine.ts ? "me" : ""}">
      <span class="nm">${esc(r.name)}</span>
      <span class="dt">${new Date(r.ts).toLocaleDateString(undefined,{month:"short",day:"numeric"})}</span>
      <span class="sc">${r.score}</span>
    </li>`).join("");
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));

$("#clearLb").onclick = () => {
  if (!confirm("Clear the leaderboard on this device?")) return;
  localStorage.removeItem(LB_KEY);
  renderBoard();
};
$("#playerName").addEventListener("keydown", e => { if (e.key === "Enter") $("#startQuiz").click(); });
renderBoard();
