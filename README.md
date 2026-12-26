# Margazhi · Thiruppavai & Thiruvempavai

A single page for Margazhi chanting, in four parts.

**Margazhi 10** — one Margazhi, two paths: ten portrait cards comparing the
Thiruppavai sung to Vishnu with the Thiruvempavai sung to Shiva. Door 1 opens
first; each one unlocks the next, and an opened door keeps its card as the tile.

A card opens as a picture on its own, since the artwork carries its own words.
The "A Words" button in the top corner calls up the title, the Tamil and the gloss
underneath it — `title`, `tamil` and `text` in `DOORS`. That choice is kept
for the next door, along with progress, in the browser.

**Brahma's Clock** — a 24-hour dial. A kalpa is his waking day and his night
is another of equal length, so one full turn of the face is 8.64 billion years:
he wakes at 06:00, works the twelve daylight hours, and sleeps the twelve dark
ones. It is 11:28 in the morning. One second on that face is 100,000 of our
years, one hour 360 million. The dinosaurs held it from 10:50 to 11:18. Rama is
3 minutes ago, Krishna 51 milliseconds, Swami Chinmayananda 1.1. The page ends
by sending you to the Sankalpam, which carries the Julian day number and the
Kali ahargana.

Everything the dial knows is written on the dial. The Earth's own story runs
on an inner ring from 18:00 right round to the hand — no Earth yet, then Earth
with no life, single cells, animals, dinosaurs laid over them — and each band
says its own name along its own arc. The rim names the four quarters with the
hour each falls on; the middle holds the reading. A band shorter than its name
borrows a little arc either side, centred, so nothing is cut off.

The twelve dark hours run up to 06:00, so the dial reads them as the night this
day was born from. That is where the Earth's own beginning falls: it forms at
22:52, 4.54 billion years ago, which makes it older than the day of Brahma it
is living through. A band with `older: null` starts at 18:00, where his
previous day closed, 6.29 billion years ago.

`DIAL_PINS` drops a marker on the moment a thing happened. Read every hour on
the face as the past and one whole turn covers 8.64 billion years — his day
and his night together — so the Earth (12h 37m back) and the dinosaurs (25m
back) both land on the ring. The Big Bang does not: at 38h 18m it is 1.6 turns
back, older than the whole face, so it is parked outside the rim at 21:11 with
`turns: 1` and captioned as such.

Edit `DIAL_BANDS`, `DIAL_PINS` and `DIAL_MOMENTS` in `data.js`. A band's `on`
is what it calls itself on the face — keep it short, since a band only has as
much room as its own arc. Leave `on` out and the band goes unwritten, which is
what the dinosaurs do: their pin already names them.

**Sankalpam** — its own tab, the address a reciter speaks before anything
else, in Devanagari with the roman under it. It descends: the second
half of Brahma's hundred, his 51st year, his first month, his first day —
which is the Shveta Varaha kalpa — the 7th manvantara of the 14 inside it, the
28th mahayuga of the 71 inside that, Kali Yuga in its first pada, year 5,128,
the samvatsara Parabhava, and then ayana, ritu, masa, paksha, tithi, vasara,
nakshatra, yoga, karana, arriving at today.

Everything down to the yuga is counted from the same kalpa arithmetic the
clock runs on. The tithi, nakshatra, yoga and karana are computed in the
browser from the Sun's and Moon's longitudes — Meeus, chapters 25 and 47 —
read against the Lahiri ayanamsa. Checked against published panchangams: for
26 December 2026 it gives Krishna Tritiya, Pushya, Vaidhriti, which is what
they give. The lunar month is named both ways, since counting from the new
moon and from the full moon disagree through the waning fortnight.

The place is `SANKALPA_PLACE` in `data.js` — Krauncha dvipa, Ramanaka varsha,
Aindra khanda, west of Meru, which is how North America is named. Change the
last two words for another town.

Each zoom strip keeps only the markers belonging to its own scale — anything
the next strip down can hold is left to that one — so no event is listed twice
and each strip shows what that magnification is for.

Then it zooms back out. The Big Bang and the formation of the Earth both
predate this kalpa, so a second band shows the day and the two nights before
this morning and marks where each one falls.

**Quiz** — ten questions. The first five are on the ten cards; the five after
them are harder, and go past what the cards say. No clock and no score kept,
and every answer comes with the reason behind it.

Two themes, **daylight** and **night**, on the sun/moon button top right.
Daylight is the default — the parchment matches the cards — and the choice is
remembered per browser. Running text is set in Inter; the display serif is kept
for headings, where it has the size to carry.

No build step, no dependencies. Open `index.html` or serve the folder.

## Changing things

Everything editable lives in `data.js`:

| What | Where |
|---|---|
| Door titles and story text | `DOORS` |
| First day of Margazhi | `MARGAZHI_START` |
| Quiz questions, answers, notes | `QUESTIONS` |
| Timeline markers | `MARKERS` |
| Pre-kalpa events | `DEEP` |

## Images

The ten cards live in `images/` as `01.jpg` … `10.jpg`, portrait, roughly 4:5.
To swap one, overwrite the file and edit the matching entry in `DOORS`. A
missing file falls back to a numbered stand-in. See `images/README.md`.

## Where the Big Bang falls

A day of Brahma is 4.32 billion years and his night is another 4.32 billion.
This day began 1.97 billion years ago, so counting back: the night before it
ran from 1.97 to 6.29 billion years ago, the day before that to 10.61, and the
night before that to 14.93. The Big Bang at 13.8 billion years ago lands in
that last night. The Earth formed 4.54 billion years ago, in the night that
ended when this day began. Earth is 220 million years older than one whole day
of Brahma.

## The arithmetic

One kalpa is 4,320,000,000 years: an opening sandhya of 1,728,000 plus fourteen
manvantaras of 306,720,000 each with a sandhi of 1,728,000. Six of those
manvantaras are complete, we are 27 mahayugas into the seventh, and 5,128 years
into the Kali Yuga of the 28th — 1,972,949,127 years elapsed, 45.67% of his
waking day, which puts the hand at 11:28:49.

Rama belongs to the Treta Yuga of the **24th** mahayuga of this manvantara, four
back from the 28th we are in, which places him 18,149,128 years ago — three
minutes on that face. Krishna is the end of the Dvapara of the 28th, the moment
the Kali Yuga began.
