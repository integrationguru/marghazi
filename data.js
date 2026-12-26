/* ---------------------------------------------------------------
   Marghazi — content data
   Edit this file to change text, images, quiz questions.
   --------------------------------------------------------------- */

/* First day of Tamil month Margazhi for this season.
   Change if your panchangam says the 17th. */
const MARGAZHI_START = "2026-12-16";

/* ---------------- 1. The ten doors ----------------
   A card opens as a picture on its own. The "A Words" button in the corner calls
   up `title`, `tamil` and `text` underneath it, and that choice is kept for
   the next door. */
const DOORS = [
  {
    n: 1,
    title: "One Margazhi, Two Paths",
    tamil: "திருப்பாவை · திருவெம்பாவை",
    img: "images/01.jpg",
    text: `The same month, sung two ways. Vaishnavas keep Margazhi with the
    <em>Thiruppavai</em>, Saivas with the <em>Thiruvempavai</em>. Both begin before sunrise
    and run thirty mornings.`
  },
  {
    n: 2,
    title: "Who Sang Them",
    tamil: "ஆண்டாள் · மாணிக்கவாசகர்",
    img: "images/02.jpg",
    text: `Andal of Srivilliputhur sang the Thiruppavai as a cowherd girl longing for
    Krishna. Manikkavacakar sang the Thiruvempavai in the voice of a young girl longing
    for Shiva.`
  },
  {
    n: 3,
    title: "How Many Songs",
    tamil: "முப்பது · இருபது",
    img: "images/03.jpg",
    text: `Thirty verses in the Thiruppavai, one for each morning, part of the
    <em>Divya Prabandham</em>. Twenty in the Thiruvempavai, joined by the ten of
    <em>Thiruppalliyezhuchi</em>, part of the <em>Thiruvasagam</em>.`
  },
  {
    n: 4,
    title: "How They Begin",
    tamil: "மார்கழித் திங்கள்",
    img: "images/04.jpg",
    text: `Andal opens with the month itself — <em>Maargazhith thingal</em>, it is Margazhi,
    come, let us bathe. Manikkavacakar opens with what has no month —
    <em>Aadhiyum andhamum illaa</em>, we sing of the endless Light. Are you still asleep?`
  },
  {
    n: 5,
    title: "What They Ask For",
    tamil: "சிற்றஞ் சிறுகாலே",
    img: "images/05.jpg",
    text: `Verse 29 of the Thiruppavai: <em>Sitranj sirugaale</em> — let us serve you in
    every birth. Verse 19 of the Thiruvempavai: <em>Ungaiyir pillai</em> — let our hands
    serve only you.`
  },
  {
    n: 6,
    title: "What Is Offered",
    tamil: "அக்காரவடிசல் · களி",
    img: "images/06.jpg",
    text: `Akkaravadisal — rice, milk, jaggery and ghee — goes to Krishna on the twenty-seventh
    day, Koodaravalli. Thiruvathirai Kali, rice and jaggery, goes to Shiva on Arudra Darshan.`
  },
  {
    n: 7,
    title: "The Great Festival",
    tamil: "வைகுண்ட ஏகாதசி · ஆருத்ரா",
    img: "images/07.jpg",
    text: `Vaikunta Ekadasi, 20 December 2026 — the gate of Vaikunta opens and the crowd walks
    through it. Arudra Darshan, 24 December 2026 — Nataraja's cosmic dance is celebrated.`
  },
  {
    n: 8,
    title: "Temple Traditions",
    tamil: "பகல் பத்து · ரா பத்து",
    img: "images/08.jpg",
    text: `At Srirangam, ten days of <em>Pagal Pathu</em> and ten nights of <em>Ra Pathu</em>
    fill the temple with the Alvars' hymns. At Uthirakosamangai, the sandal paste covering
    the emerald Nataraja is removed for Arudra Darshan, once a year.`
  },
  {
    n: 9,
    title: "What To Do At Home",
    tamil: "வீட்டில்",
    img: "images/09.jpg",
    text: `Wake before dawn. Recite one pasuram, or sing one song. Draw the kolam, light the
    lamp. Fast on Ekadasi, or on Thiruvathirai, if your health allows.`
  },
  {
    n: 10,
    title: "Both End With the Same Words",
    tamil: "ஏலோர் எம்பாவாய்",
    img: "images/10.jpg",
    text: `<em>El or empaavaai.</em> It closes every verse of the Thiruppavai and every
    verse of the Thiruvempavai. Andal sang to Krishna, Manikkavacakar to Shiva, centuries
    apart.`
  }
];

/* ---------------- 2. Cosmology ---------------- */
const MAHAYUGA   = 4320000;
const YUGA       = { satya: 1728000, treta: 1296000, dvapara: 864000, kali: 432000 };
const SANDHI     = 1728000;
const MANVANTARA = 71 * MAHAYUGA;          // 306,720,000
const KALPA      = 1000 * MAHAYUGA;        // 4,320,000,000 — one day of Brahma
const BRAHMA_YR  = 360 * 2 * KALPA;        // day + night, 360 of them
const BRAHMA_LIFE= 100 * BRAHMA_YR;        // 311.04 trillion years
const SIDEREAL   = 365.258756;             // Hindu sidereal year, in days
const KALI_EPOCH_JD = 588465.5;            // 18 Feb 3102 BCE, midnight

/* Years of the current kalpa already elapsed when Kali Yuga began */
const ELAPSED_AT_KALI =
  SANDHI                                   // opening sandhya
  + 6 * (MANVANTARA + SANDHI)              // six completed manvantaras
  + 27 * MAHAYUGA                          // 27 mahayugas of Vaivasvata manvantara
  + YUGA.satya + YUGA.treta + YUGA.dvapara;// 1,972,944,000

/* Markers, as years before today. Computed at runtime where dated. */
const MARKERS = [
  { key:"dino_start", label:"First dinosaurs",            ago: 230e6,  icon:"🦕" },
  { key:"dino_end",   label:"Dinosaurs wiped out",        ago: 66e6,   icon:"☄️" },
  { key:"primates",   label:"First primates",             ago: 55e6,   icon:"🐒" },
  { key:"hominin",    label:"First hominins",             ago: 7e6,    icon:"🚶" },
  { key:"homo",       label:"The first humans",           ago: 2.8e6,  icon:"🪨" },
  { key:"sapiens",    label:"Homo sapiens",               ago: 300e3,  icon:"👣" },
  { key:"rama",       label:"Lord Rama \u2014 Treta Yuga, 24th mahayuga<sup>*</sup>", ago: null, icon:"\u{1F3F9}" },
  { key:"iceage",     label:"End of the last Ice Age",    ago: 11700,  icon:"🧊" },
  { key:"krishna",    label:"Lord Krishna \u2014 Kali begins, 28th mahayuga", ago: null, icon:"\u{1FA88}" },
  { key:"chinmaya",   label:"Swami Chinmayananda born",   ago: null,   icon:"🕉️", date:"1916-05-08" },
  { key:"today",      label:"Today",                      ago: 0,      icon:"📿" }
];

/* Events older than this kalpa. Years before today. */
const DEEP = [
  { label: "The Big Bang",                 ago: 13.787e9, icon: "\u2728" },
  { label: "The Milky Way forms",          ago: 13.6e9,   icon: "\u{1F30C}" },
  { label: "The Sun and the Earth form",   ago: 4.54e9,   icon: "\u{1F30D}" },
  { label: "First life on Earth",          ago: 3.7e9,    icon: "\u{1F9A0}" },
  { label: "The air turns to oxygen",      ago: 2.4e9,    icon: "\u{1F4A8}" },
  { label: "This day of Brahma begins",    ago: null,     icon: "\u{1F305}", key: "dawn" },
  { label: "Today",                        ago: 0,        icon: "\u{1F4FF}" }
];

/* Bands painted on the inner ring of the dial. Years before today;
   `older: null` means "from 18:00, where his previous day ended".
   The run is continuous, so the dark hours before dawn carry the Earth's
   own beginning \u2014 all of it older than this day of Brahma.
   `on` is what the band calls itself on the dial \u2014 short, because a band
   only has as much room as its own arc. Leave it out and nothing is written. */
const DIAL_BANDS = [
  { label: "No Earth yet",      older: null,   younger: 4.54e9, tone: "band0", on: "NO EARTH YET" },
  { label: "Earth, no life",    older: 4.54e9, younger: 3.7e9,  tone: "band3", on: "NO LIFE" },
  { label: "Single cells only", older: 3.7e9,  younger: 539e6,  tone: "band1", on: "SINGLE CELLS" },
  { label: "Animals",           older: 539e6,  younger: 0,      tone: "band2", on: "ANIMALS" },
  { label: "Dinosaurs",         older: 230e6,  younger: 66e6,   tone: "ok"     }
];

/* Pins dropped on the dial at the moment each thing happened. Read every
   hour on the face as the past: going backwards from the hand, one whole
   turn covers 8.64 billion years \u2014 his day and his night together.
   `turns` counts the extra revolutions for anything older than that. */
const DIAL_PINS = [
  { glyph: "\u{1F30D}", label: "EARTH",     ago: 4.54e9,   turns: 0 },
  { glyph: "\u{1F995}", label: "DINOSAURS", ago: 148e6,    turns: 0 },
  { glyph: "\u{1F4A5}", label: "BIG BANG",  ago: 13.787e9, turns: 1 }
];

/* The four quarters, named on the rim. The dark half is a night of Brahma;
   read backwards from 06:00 it is the night this day was born from. */
const DIAL_MOMENTS = [
  { h: 18, glyph: "\u{1F319}",      label: "SLEEPS",
    note: "his previous day ends and the long night begins. The Sun will not form for another 1.7 billion years." },
  { h: 0,  glyph: "\u2726",         label: "MIDNIGHT",
    note: "deep in that night the Earth is already here, 400 million years old, with oceans on it and nothing alive in them." },
  { h: 6,  glyph: "\u2600\uFE0F",  label: "WAKES",
    note: "this kalpa opens \u2014 and finds an Earth that has been turning for 2.6 billion years, its air already turned to oxygen." },
  { h: 12, glyph: "\u25C9",         label: "NOON",
    note: "halfway through his waking day, about as far ahead as the first dinosaurs are behind." }
];

/* ---------------- 2b. Sankalpa ----------------
   Where the reciter stands. North America sits in Krauncha dvipa, Ramanaka
   varsha, Aindra khanda, west of Meru. Change the last two lines for another
   town; the rest of the address is computed. */
const SANKALPA_PLACE = {
  deva: "\u0915\u094d\u0930\u094c\u091e\u094d\u091a\u0926\u094d\u0935\u0940\u092a\u0947 \u0930\u092e\u0923\u0915\u0935\u0930\u094d\u0937\u0947 \u0910\u0928\u094d\u0926\u094d\u0930\u0916\u0923\u094d\u0921\u0947 \u092e\u0947\u0930\u094b\u0903 \u092a\u0936\u094d\u091a\u093f\u092e\u0926\u093f\u0917\u094d\u092d\u093e\u0917\u0947 \u0909\u0924\u094d\u0924\u0930-\u0905\u092e\u0947\u0930\u093f\u0915\u093e-\u0926\u0947\u0936\u0947 \u092e\u093f\u0936\u093f\u0917\u0928-\u092a\u094d\u0930\u093e\u0928\u094d\u0924\u0947 \u0915\u094d\u092f\u093e\u0923\u094d\u091f\u0928\u094d-\u0928\u0917\u0930\u0947",
  iast: "krau\u00f1ca-dv\u012bpe rama\u1e47aka-var\u1e63e aindra-kha\u1e47\u1e0de mero\u1e25 pa\u015bcima-dig-bh\u0101ge uttara-amerik\u0101-de\u015be mi\u015bigan-pr\u0101nte ky\u0101\u1e47\u16adan-nagare"
};

/* ---------------- 3. Quiz ---------------- */
const QUIZ_SECONDS = 20;

const QUESTIONS = [
  {
    q: "The Thiruppavai is sung to Vishnu. Which Margazhi work is sung to Shiva?",
    a: ["Thiruvempavai", "Thevaram", "Thirukkural", "Thiruvilaiyadal"],
    correct: 0,
    note: "Thiruvempavai — twenty songs by Manikkavacakar, part of the Thiruvasagam."
  },
  {
    q: "How many verses are in the Thiruppavai?",
    a: ["12", "20", "30", "108"],
    correct: 2,
    note: "Thirty, one for each morning of Margazhi. The Thiruvempavai has twenty, joined by the ten of Thiruppalliyezhuchi."
  },
  {
    q: "Both the Thiruppavai and the Thiruvempavai end every verse with the same words. Which?",
    a: ["Elor empaavaai", "Hari om tat sat", "Thiruchitrambalam", "Namo narayana"],
    correct: 0,
    note: "ஏலோர் எம்பாவாய் — el or empaavaai. Two poets, two deities, the same last line."
  },
  {
    q: "What is offered to Krishna on Koodaravalli, the 27th day?",
    a: ["Akkaravadisal", "Thiruvathirai Kali", "Sakkarai Pongal", "Ellu urundai"],
    correct: 0,
    note: "Akkaravadisal — rice, milk, jaggery and ghee. Thiruvathirai Kali, rice and jaggery, belongs to Arudra Darshan."
  },
  {
    q: "Which town is Andal's birthplace, and the temple she sang from?",
    a: ["Srirangam", "Srivilliputhur", "Uthirakosamangai", "Chidambaram"],
    correct: 1,
    note: "Srivilliputhur. Its gopuram is the emblem on the Tamil Nadu state seal."
  },

  /* the five that follow are harder */
  {
    q: "In the Bhagavad Gita, Krishna names one month as himself. Which?",
    a: ["Vaishakha", "Margashirsha", "Kartika", "Shravana"],
    correct: 1,
    note: "Margashirsha \u2014 Margazhi. \u201cOf months I am Margashirsha\u201d, Gita 10.35, in the chapter where he names what he is the best of."
  },
  {
    q: "Andal left a second and longer work besides the Thiruppavai. Which?",
    a: ["Nachiyar Thirumozhi", "Periya Thirumozhi", "Thiruvasagam", "Thiruviruttam"],
    correct: 0,
    note: "Nachiyar Thirumozhi, 143 verses. Periya Thirumozhi is Thirumangai Azhvar's, Thiruviruttam is Nammazhvar's, and the Thiruvasagam is Manikkavacakar's."
  },
  {
    q: "Which Thiruppavai verse calls on the Lord who grew tall and measured the worlds?",
    a: ["Margazhi thingal, the 1st", "Ongi ulagalandha, the 3rd", "Koodaarai vellum, the 27th", "Vanga kadal kadaintha, the 30th"],
    correct: 1,
    note: "Ongi ulagalandha \u2014 the third. It calls on Trivikrama, the dwarf who took three strides across the worlds."
  },
  {
    q: "Manikkavacakar is held to have sung the Thiruvempavai at which temple town?",
    a: ["Thiruvannamalai", "Thiruperunturai", "Chidambaram", "Madurai"],
    correct: 0,
    note: "Thiruvannamalai, which still keeps the Thiruvempavai festival through Margazhi. Thiruperunturai is where he was first taken as a disciple, and Chidambaram where he settled."
  },
  {
    q: "The last Thiruppavai verse signs itself. Whose daughter does Andal call herself?",
    a: ["Nathamuni", "Nammazhvar", "Periyazhvar", "Thirumangai Azhvar"],
    correct: 2,
    note: "Periyazhvar \u2014 Pattarpiran, who found her under the tulasi at Srivilliputhur and raised her. The thirtieth verse names him, and names her Kothai."
  }
];

/* First words of each pasuram, 1–30 */
const PASURAMS = [
  "Margazhi thingal","Vaiyathu vazhveergaal","Ongi ulagalandha","Azhi mazhai kanna",
  "Mayanai mannu","Pullum silambina kaan","Keesu keesu","Keezh vanam vellendru",
  "Thoomani maadathu","Notru swargam","Katru karavai","Kanaithilam katrerumai",
  "Pullin vaai keendaanai","Ungal puzhakkadai","Elle ilam kiliye","Naayaganaai ninra",
  "Ambarame thanneere","Undhu madha kalitran","Kuthu vilakkeriya","Muppathu moovar",
  "Etra kalangal","Angan maa gnaalathu","Maari malai muzhanjil","Andru ivvulagam",
  "Oruthi maganaai pirandhu","Maale manivanna","Koodaarai vellum","Karavaigal pin chendru",
  "Siruthaal siru kaale","Vanga kadal kadaintha"
];
