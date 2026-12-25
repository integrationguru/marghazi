# Margazhi · Thiruppavai & Thiruvempavai

A single page for Margazhi chanting, in three parts.

**Ten Doors** — one Margazhi, two paths: ten portrait cards comparing the
Thiruppavai sung to Vishnu with the Thiruvempavai sung to Shiva. Door 1 opens
first; each one unlocks the next, and an opened door keeps its card as the tile.
Progress is remembered in the browser.

**Brahma's Clock** — where today sits inside a day of Brahma, as a 24-hour dial,
then zoomed three times. The dinosaurs get 55 minutes of his morning. Rama is
17 seconds ago, Krishna 103 milliseconds, Swami Chinmayananda 2.2. Today's
Julian day number and Kali ahargana are on the same page.

**Quiz** — five questions on the ten cards, twenty seconds each, with a
leaderboard. Everything a player needs is behind the doors.

No build step, no dependencies. Open `index.html` or serve the folder.

## Changing things

Everything editable lives in `data.js`:

| What | Where |
|---|---|
| Door titles and story text | `DOORS` |
| First day of Margazhi | `MARGAZHI_START` |
| Quiz questions, answers, notes | `QUESTIONS` |
| Seconds per question | `QUIZ_SECONDS` |
| Timeline markers | `MARKERS` |

## Images

The ten cards live in `images/` as `01.jpg` … `10.jpg`, portrait, roughly 4:5.
To swap one, overwrite the file and edit the matching entry in `DOORS`. A
missing file falls back to a numbered stand-in. See `images/README.md`.

## Shared leaderboard

Scores are kept per browser. To pool everyone onto one board, set
`LEADERBOARD_URL` at the top of `app.js` to an endpoint that answers `GET` with
`[{name, score, ts}, …]` and accepts `POST` of a single entry. A Google Apps
Script web app backed by a sheet does the job without a server.

## The arithmetic

One kalpa is 4,320,000,000 years: an opening sandhya of 1,728,000 plus fourteen
manvantaras of 306,720,000 each with a sandhi of 1,728,000. Six of those
manvantaras are complete, we are 27 mahayugas into the seventh, and 5,128 years
into the Kali Yuga of the 28th — 1,972,949,127 years, or 10:57:39 of a 24-hour
day. One second of that day is 50,000 of our years.
