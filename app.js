// ============ THE ALMANAC — Christian's Seasonal Health Codex ============
// Storage namespaced so it doesn't conflict with other apps
const STORAGE_KEY = 'almanac_v2';

const state = {
  theme: 'autumn',
  autoSeason: true,
  manualTheme: null,
  todayMode: 'standard',
  date: dateKey(new Date()),
  schedule: {},   // { dateKey: [ {id, time, task, hint, done} ] }
  habits: {},     // { dateKey: {water:0, movement:0, meals:0, mind:0} }
  reflections: {}, // { dateKey: {body:[], mind:[], note:''} }
  laddersStarted: null,
  events: [],     // [ {id, type, date, time, desc, drinking} ]
  gfSchedule: {}, // { dateKey: 'working' | 'off' }
  installHintDismissed: false,
};

// ============ SEASON ENGINE ============
const SEASONS = [
  { id: 'spring',       label: 'Spring',       glyph: '✿', particle: 'petal' },
  { id: 'summer',       label: 'Summer',       glyph: '☀', particle: 'sun'   },
  { id: 'autumn',       label: 'Autumn',       glyph: '🍂', particle: 'leaf'  },
  { id: 'winter',       label: 'Winter',       glyph: '❄', particle: 'snow'  },
  { id: 'halloween',    label: 'Halloween',    glyph: '☾', particle: 'bat'   },
  { id: 'christmas',    label: 'Christmas',    glyph: '❅', particle: 'snow'  },
  { id: 'valentines',   label: "Valentine's",  glyph: '♥', particle: 'heart' },
  { id: 'independence', label: 'Independence', glyph: '★', particle: 'star'  },
  { id: 'thanksgiving', label: 'Thanksgiving', glyph: '🦃', particle: 'leaf' },
];

function detectSeason(date) {
  const m = date.getMonth() + 1, d = date.getDate();
  // Holiday windows (override regular seasons)
  if (m === 10 && d >= 20) return 'halloween';
  if (m === 11 && d <= 1)  return 'halloween';
  if (m === 12 && d >= 1 && d <= 26) return 'christmas';
  if (m === 2 && d >= 10 && d <= 16) return 'valentines';
  if (m === 7 && d >= 1 && d <= 7)  return 'independence';
  if (m === 11 && d >= 18 && d <= 30) return 'thanksgiving';
  // Regular seasons (Northern Hemisphere)
  if ((m === 3 && d >= 20) || m === 4 || m === 5 || (m === 6 && d < 21)) return 'spring';
  if ((m === 6 && d >= 21) || m === 7 || m === 8 || (m === 9 && d < 22)) return 'summer';
  if ((m === 9 && d >= 22) || m === 10 || (m === 11 && d <= 19) || (m === 12 && d <= 20)) return 'autumn';
  return 'winter';
}

const SEASONAL_GUIDANCE = {
  spring: {
    title: 'The Spring Codex',
    glyph: '✿',
    subtitle: 'Renewal, light, lengthening days',
    text: `<p>Spring is the easiest season to start. Daylight increases, mornings get warmer, your body wants to move. Use the momentum.</p>
      <h3>Spring Specials</h3>
      <p>Walks become longer without effort. Open windows for fresh air during work. Switch one indoor coffee for a porch coffee. Allergies hit hard for some — keep tissues nearby and don't blame low energy on laziness if pollen is high.</p>
      <h3>Eat Cheap, Eat Seasonal</h3>
      <p>Asparagus, strawberries, peas, radishes, spinach — all in season and cheap at the grocery store. Free farmers' markets often start up in April.</p>`
  },
  summer: {
    title: 'The Summer Codex',
    glyph: '☀',
    subtitle: 'Long days, heat, outdoor abundance',
    text: `<p>Summer rewards early mornings. Heat after 11am makes movement miserable — shift the walk to 7am or after sunset. Hydration jumps from "important" to "non-negotiable."</p>
      <h3>Summer Specials</h3>
      <p>Aim for an extra 16oz of water per day. Cold showers actually feel good. Sleep gets harder when bedrooms get hot — fan + cracked window + lighter sheets. If you're going out drinking on a hot day, your hangover will be twice as bad — pre-hydrate or pay for it.</p>
      <h3>Free Summer Movement</h3>
      <p>Swimming if there's a pool nearby. Walking trails. Bodyweight workouts in shade. Don't pay for a gym in the season you should be outside.</p>`
  },
  autumn: {
    title: 'The Autumn Codex',
    glyph: '🍂',
    subtitle: 'Cooling, slowing, the harvest months',
    text: `<p>Autumn is the best season for habit-building. Cool weather makes walks pleasant, the year-end pull motivates change, and the holidays haven't yet wrecked the schedule. <strong>Use this window.</strong></p>
      <h3>Autumn Specials</h3>
      <p>Cooler mornings = better sleep. Soup season = cheap, filling, easy meals. Squash, apples, sweet potatoes, and root vegetables are in season and cost almost nothing per serving.</p>
      <h3>The Halloween Trap</h3>
      <p>Halloween candy is engineered to be eaten in handfuls. Buy it the day of, not a week before. Or buy a kind you don't actually like.</p>`
  },
  winter: {
    title: 'The Winter Codex',
    glyph: '❄',
    subtitle: 'Cold, dark, conservation',
    text: `<p>Winter is hard. Less daylight, less motivation, more comfort food. The strategy isn't to fight winter — it's to <strong>lower the bar</strong> and keep the streak alive until spring.</p>
      <h3>Winter Specials</h3>
      <p>10-minute indoor walks count. A bowl of oatmeal at breakfast is a win. Going to bed at a reasonable hour matters more than the workout. Vitamin D from sunlight drops — get 10 minutes of midday outdoor light when possible.</p>
      <h3>The Holiday Stretch</h3>
      <p>Thanksgiving through New Year is six weeks of food, drinking, family stress. Don't try to lose weight in this window. Aim to <strong>maintain</strong> — that itself is a win most people fail at.</p>`
  },
  halloween: {
    title: 'The Halloween Codex',
    glyph: '☾',
    subtitle: 'The thinning veil — late October',
    text: `<p>Halloween week is fun, dark, atmospheric. It's also the gateway to the holiday food gauntlet. Hold the line here and you'll cruise into Thanksgiving.</p>
      <h3>The Costume Walks</h3>
      <p>If kids in the neighborhood, walking with them on Halloween night is movement that doesn't feel like exercise. If a party — eat dinner first, then drink. Empty-stomach drinking on Halloween becomes a story you don't want.</p>
      <h3>Candy Math</h3>
      <p>Fun-size candy is ~70 calories each. Five pieces = a meal's worth of calories. Pick three favorites for the night, give the rest away or freeze them.</p>`
  },
  christmas: {
    title: 'The Christmas Codex',
    glyph: '❅',
    subtitle: 'Lights, family, deep winter',
    text: `<p>Christmas is the maximum-difficulty zone for health habits. Family meals, parties, travel, dark afternoons. <strong>Switch to maintenance mode for two weeks.</strong> Don't try to gain ground — just don't lose it.</p>
      <h3>Christmas Survival</h3>
      <p>One walk per day, even 10 minutes. One real meal of vegetables for every two big meals. Water before every cocktail. Sleep on a normal schedule when you can. Christmas Day itself — eat what you want, no guilt; the streak counts as long as you drink water and walk.</p>
      <h3>The Gift to Yourself</h3>
      <p>Don't make a New Year's resolution. You're already in the system. January 1 is just another day on the streak.</p>`
  },
  valentines: {
    title: "The Valentine's Codex",
    glyph: '♥',
    subtitle: 'Mid-February — small warmth in deep cold',
    text: `<p>Valentine's is one big meal and (often) drinks. Plan around it, don't pretend it isn't happening.</p>
      <h3>The Date Night Move</h3>
      <p>Walk before dinner. Drink water between wine. The next morning is a Recovery Mode day if needed. The relationship matters more than the macros.</p>
      <h3>Cheap & Romantic</h3>
      <p>Cooking dinner together at home costs a fraction of a restaurant and is more memorable. Bonus: portion control is built-in.</p>`
  },
  independence: {
    title: 'The Independence Codex',
    glyph: '★',
    subtitle: 'Early July — peak summer, peak BBQ',
    text: `<p>Cookouts, beer, fireworks, late nights. Treat the long weekend like a vacation: enjoy it, then return to baseline immediately.</p>
      <h3>The 4th of July Plan</h3>
      <p>Eat a real breakfast. Drink water before the first beer. Walk between activities. Sleep when the fireworks end — staying up till 2am drunk wrecks the next two days.</p>
      <h3>The Day After</h3>
      <p>Recovery Mode. Water, eggs, walk, nap. The streak holds.</p>`
  },
  thanksgiving: {
    title: 'The Thanksgiving Codex',
    glyph: '🦃',
    subtitle: 'Late November — the gateway feast',
    text: `<p>One enormous meal. The mistake isn't the meal — it's the <em>five days around it</em> spent eating leftovers, drinking, watching football, and skipping movement.</p>
      <h3>Thanksgiving Day</h3>
      <p>Walk in the morning. Eat the meal. Don't go for thirds. Walk after the meal too — this single habit changes everything about how you feel that night.</p>
      <h3>The Long Weekend</h3>
      <p>Friday through Sunday — keep the daily walk. One real (non-leftover) meal per day. The leftovers will be gone by Monday whether you eat them all or not.</p>`
  },
};

// ============ DAY MODES ============
const DAY_MODES = {
  standard: {
    label: 'Standard',
    desc: 'A normal day. Default schedule with all four pillars.',
    schedule: [
      { time: '07:30', task: 'Wake + glass of water',         hint: 'Before phone, before coffee. One glass.' },
      { time: '08:00', task: 'Breakfast (protein + carb)',    hint: 'Eggs + toast. Oatmeal + nuts. Anything with both.' },
      { time: '09:00', task: '10-min walk OR 15 pushups',     hint: 'Two-minute door: just put on shoes.' },
      { time: '12:30', task: 'Real lunch',                    hint: 'Plate it. No couch grazing.' },
      { time: '15:00', task: '5-min stretch break',           hint: 'Stand up, neck rolls, shoulder rolls, touch toes.' },
      { time: '18:30', task: 'Dinner',                        hint: 'Vegetable on the plate. Always one vegetable.' },
      { time: '20:00', task: '15-min walk OR mobility',       hint: 'Best mood-fix in the toolkit.' },
      { time: '22:00', task: 'Screens dim, wind-down',        hint: 'Phone on charger across the room.' },
      { time: '23:00', task: 'Lights out',                    hint: '7-9 hours. Sleep is the workout.' },
    ]
  },
  habbo: {
    label: 'Habbo Day',
    desc: 'Long screen day with USDF duties. Schedule is built around movement breaks between shifts.',
    schedule: [
      { time: '08:00', task: 'Wake + water + breakfast',       hint: 'Real food before the screen.' },
      { time: '09:30', task: '10-min walk before logging on',  hint: 'Counts as the daily walk if nothing else.' },
      { time: '11:00', task: 'Stretch break (5 min)',          hint: 'Set a timer. Stand up. Neck, back, hips.' },
      { time: '13:00', task: 'Lunch — away from desk',         hint: 'Eat at a table. 15 min minimum.' },
      { time: '14:30', task: 'Water refill + stretch',         hint: 'Refill bottle, walk to kitchen, do 10 squats.' },
      { time: '16:30', task: 'Stand and walk 5 min',           hint: 'Around the house. Phone counts your steps even at home.' },
      { time: '18:30', task: 'Dinner — screens off',           hint: 'Even 20 minutes off the screen helps.' },
      { time: '20:00', task: 'Evening walk (10-15 min)',       hint: 'After the dinner sit-down. Best mood lift of the day.' },
      { time: '22:30', task: 'Screen-off ritual begins',       hint: 'Habbo will be there tomorrow.' },
      { time: '23:30', task: 'Lights out',                     hint: 'Late screen days = earlier lights-out cutoff.' },
    ]
  },
  girlfriend_works: {
    label: 'GF Works',
    desc: "Solo day at home. The trap: too much freedom = nothing gets done. Anchor the day with three fixed points.",
    schedule: [
      { time: '07:30', task: 'Wake when she does — water',     hint: 'Match her schedule when you can. Drift wrecks days.' },
      { time: '08:30', task: 'Breakfast + 10-min walk outside', hint: 'Outside before noon = the day starts right.' },
      { time: '10:00', task: 'One productive task',            hint: 'Anything off your list. Just one. Then play.' },
      { time: '12:30', task: 'Real lunch',                     hint: 'Don\'t let "I\'ll grab something" become 4pm chips.' },
      { time: '14:00', task: 'Bodyweight workout (15 min)',    hint: 'Pushups, squats, plank. Free, indoors, fast.' },
      { time: '17:00', task: 'Tidy something for 10 min',      hint: 'Surprise her with something done.' },
      { time: '18:00', task: 'Plan dinner / start cooking',    hint: 'Cooking together when she\'s home > takeout.' },
      { time: '20:00', task: 'Evening walk together (if possible)', hint: 'Or solo. Movement after dinner is gold.' },
      { time: '22:30', task: 'Wind-down',                      hint: 'Phone away. Talk. Read. Show. Whatever.' },
      { time: '23:30', task: 'Lights out',                     hint: 'Sleep on her schedule when you can.' },
    ]
  },
  recovery: {
    label: 'Recovery',
    desc: 'The morning after drinking. Lowered expectations, no shame. The streak holds if you do these.',
    schedule: [
      { time: '08:00', task: 'Wake whenever — chug water',     hint: '24oz. Slowly. Then more an hour later.' },
      { time: '09:00', task: 'Eat something — eggs, toast, fruit', hint: 'Real food, not chips. Greasy is okay.' },
      { time: '10:30', task: 'Electrolytes — Gatorade or salt+water', hint: 'Cheap version: pinch of salt + lemon in water.' },
      { time: '13:00', task: 'Real meal',                      hint: 'Soup, sandwich, leftovers. Anything cooked.' },
      { time: '15:00', task: '10-min walk — outside if possible', hint: 'This is the magic move. Sun + air = reset.' },
      { time: '17:00', task: 'Nap if needed (max 45 min)',     hint: 'After 5pm = bad. Earlier = fine.' },
      { time: '19:00', task: 'Light dinner — vegetables',      hint: 'Soup, salad, stir-fry. Easy on the gut.' },
      { time: '21:00', task: 'Phone away, dim lights',         hint: 'Recovery sleep is the cure.' },
      { time: '22:00', task: 'Lights out — earlier than normal', hint: 'Bank the sleep.' },
    ]
  },
  rest: {
    label: 'Rest Day',
    desc: 'Intentional rest. Not lazy — chosen. Movement is gentle, food is real, mind unwinds.',
    schedule: [
      { time: '08:30', task: 'Slow wake + water',              hint: 'No alarm if possible.' },
      { time: '09:30', task: 'Slow breakfast',                 hint: 'Read while eating. No phone first thing.' },
      { time: '11:00', task: 'Gentle walk (15-20 min)',        hint: 'No pace. Look at things. Listen to music.' },
      { time: '13:00', task: 'Lunch',                          hint: 'Cook something simple. Eat at the table.' },
      { time: '14:30', task: 'Free time — actually free',      hint: 'Game, show, book, hobby. Not "productive" rest.' },
      { time: '18:00', task: 'Dinner',                         hint: 'Vegetable on the plate. Even today.' },
      { time: '19:30', task: 'Evening stroll (10 min)',        hint: 'Optional but worth it.' },
      { time: '21:30', task: 'Wind-down',                      hint: 'Wind-down counts as a habit too.' },
      { time: '22:30', task: 'Lights out',                     hint: 'Rest days reward early sleep most of all.' },
    ]
  },
  travel: {
    label: 'Travel',
    desc: 'On the road or out of routine. Aim for two pillars, not four. Surviving = winning.',
    schedule: [
      { time: '—',     task: 'Water — bottle in your bag',     hint: 'Refill at every stop.' },
      { time: '—',     task: 'One real meal (not just snacks)', hint: 'Breakfast or dinner — pick the realistic one.' },
      { time: '—',     task: '10-min walk — anywhere',         hint: 'Airports count. Hotel hallways count.' },
      { time: '—',     task: 'Sleep when you can',             hint: 'Travel naps are valid. Don\'t fight them.' },
      { time: '—',     task: '2-min stretch (back + hips)',    hint: 'Long sits wreck you. Stretch every few hours.' },
    ]
  },
};

// ============ HABITS ============
const HABITS = [
  { id: 'water',    icon: '💧', name: 'Water',    target: 6, unit: 'glasses', helpfulHint: '~16oz each. About 3 reusable bottles.' },
  { id: 'movement', icon: '🚶', name: 'Movement', target: 1, unit: 'session', helpfulHint: '10+ min walk OR 15-min bodyweight set.' },
  { id: 'meals',    icon: '🍽', name: 'Real Meals', target: 2, unit: 'meals', helpfulHint: 'Cooked at home, eaten at a table, includes vegetable.' },
  { id: 'mind',     icon: '🧠', name: 'Mind Care', target: 1, unit: 'block',  helpfulHint: '10 min — reading, music, breathing, or just no-screen.' },
];

// ============ HABIT LADDER ============
const LADDER = [
  { weeks: '1-2', title: 'Rung 1 — The Anchor', tasks: ['Drink 1 glass of water at wake', 'Walk 5 minutes once per day', 'Eat one real meal per day at a table', 'In bed by midnight'] },
  { weeks: '3-4', title: 'Rung 2 — The Doubling', tasks: ['3 glasses of water spread through day', 'Walk 10 min once per day', 'Two real meals per day', 'In bed by 11:30'] },
  { weeks: '5-6', title: 'Rung 3 — The Move',     tasks: ['5 glasses of water', 'Walk 15 min OR bodyweight 10 min', 'Two meals + a vegetable on the plate', 'In bed by 11pm'] },
  { weeks: '7-8', title: 'Rung 4 — The Routine',  tasks: ['6 glasses of water', 'Movement daily, 1 longer session per week (30min)', 'Three real meals, vegetables daily', '7-9 hours sleep, consistent bedtime'] },
];

// ============ COST TABLE ============
const COSTS = [
  { item: 'Walking', cost: '$0', note: 'Shoes you already own. Outside or hallway.' },
  { item: 'Bodyweight workouts', cost: '$0', note: 'Pushups, squats, plank, lunges. No equipment.' },
  { item: 'Tap water', cost: '~$0', note: 'Reusable bottle if you don\'t have one: $5 at any store.' },
  { item: 'Cooking at home', cost: 'cheaper than takeout', note: 'Eggs, oats, rice, beans, frozen veg, chicken thighs are budget staples.' },
  { item: 'Sleep hygiene', cost: '$0', note: 'Phone-out-of-room is free. Blackout via towel over the window if needed.' },
  { item: 'Breathing / meditation', cost: '$0', note: 'YouTube has thousands of free guided sessions.' },
  { item: 'This app', cost: '$0', note: 'Runs in your browser. Data lives on your device.' },
];

// ============ WEEKLY TARGETS ============
const WEEKLY = [
  { label: 'Movement sessions',       target: '5 of 7 days' },
  { label: 'Real meals at a table',   target: '14+ across the week' },
  { label: 'Walks (any length)',      target: '5+' },
  { label: 'Nights with 7+ hrs sleep',target: '5 of 7' },
  { label: 'Days with 6+ glasses water', target: '5 of 7' },
  { label: 'Mind care blocks',        target: '5+' },
  { label: 'Drinking nights',         target: '0–2 (your call, no judgment)' },
];

// ============ MOOD CHIPS ============
const BODY_CHIPS = ['Energized','Tired','Sore','Strong','Sluggish','Hungover','Restless','Sick'];
const MIND_CHIPS = ['Calm','Anxious','Focused','Scattered','Happy','Low','Stressed','Bored'];

// ============ UTILITIES ============
function dateKey(d) {
  const y = d.getFullYear(), m = String(d.getMonth()+1).padStart(2,'0'), day = String(d.getDate()).padStart(2,'0');
  return `${y}-${m}-${day}`;
}
function load() {
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Migrate from v1 if present
      const v1 = localStorage.getItem('almanac_v1');
      if (v1) raw = v1;
    }
    if (!raw) return;
    const saved = JSON.parse(raw);
    Object.assign(state, saved);
    // Ensure new fields exist after migration
    if (!Array.isArray(state.events)) state.events = [];
    if (!state.gfSchedule || typeof state.gfSchedule !== 'object') state.gfSchedule = {};
    state.date = dateKey(new Date()); // always today on load
  } catch(e) { console.warn('Load failed', e); }
}
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch(e) { console.warn('Save failed', e); }
}

// ============ RENDER: HEADER + SEASON ============
function applyTheme(themeId) {
  document.body.dataset.theme = themeId;
  state.theme = themeId;
  const season = SEASONS.find(s => s.id === themeId);
  document.getElementById('crest').textContent = season.glyph;
  document.getElementById('seasonLabel').textContent = season.label;
  document.getElementById('seasonalGlyph').textContent = season.glyph;
  document.getElementById('seasonalCardTitle').textContent = SEASONAL_GUIDANCE[themeId].title;
  document.getElementById('seasonalSubtitle').textContent = SEASONAL_GUIDANCE[themeId].subtitle;
  const g = SEASONAL_GUIDANCE[themeId];
  document.getElementById('seasonalGuidance').innerHTML = g.text;
  // Re-buttons
  document.querySelectorAll('.season-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.season === themeId);
  });
  // Particles
  spawnParticles(season.particle);
}

function renderSeasonSwitcher() {
  const el = document.getElementById('seasonSwitcher');
  el.innerHTML = '';
  SEASONS.forEach(s => {
    const b = document.createElement('button');
    b.className = 'season-btn';
    b.dataset.season = s.id;
    b.textContent = `${s.glyph} ${s.label}`;
    b.addEventListener('click', () => {
      state.autoSeason = false;
      state.manualTheme = s.id;
      document.getElementById('autoSeason').checked = false;
      applyTheme(s.id);
      save();
    });
    el.appendChild(b);
  });
}

function refreshSeason() {
  if (state.autoSeason) {
    const detected = detectSeason(new Date());
    applyTheme(detected);
  } else if (state.manualTheme) {
    applyTheme(state.manualTheme);
  } else {
    applyTheme('autumn');
  }
}

// ============ PARTICLES ============
function spawnParticles(kind) {
  const root = document.getElementById('particles');
  root.innerHTML = '';
  const glyphs = {
    leaf:  ['🍂','🍁','🍃'],
    snow:  ['❄','❅','✻','·'],
    petal: ['✿','❀','✾','·'],
    sun:   ['✦','✧','·','·'],
    bat:   ['🦇','☾','·','✦'],
    heart: ['♥','♡','·','·'],
    star:  ['★','✦','✧','·'],
  };
  const set = glyphs[kind] || glyphs.leaf;
  const count = window.innerWidth < 600 ? 14 : 24;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.textContent = set[Math.floor(Math.random() * set.length)];
    p.style.left = Math.random() * 100 + 'vw';
    const dur = 8 + Math.random() * 12;
    p.style.animationDuration = dur + 's';
    p.style.animationDelay = (-Math.random() * dur) + 's';
    p.style.fontSize = (0.7 + Math.random() * 1.1) + 'rem';
    p.style.setProperty('--drift', (Math.random() * 200 - 100) + 'px');
    p.style.color = `color-mix(in srgb, var(--accent-bright) ${40 + Math.random()*40}%, var(--text-dim))`;
    root.appendChild(p);
  }
}

// ============ DATE BAR ============
function renderDateBar() {
  const now = new Date();
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  document.getElementById('dateDay').textContent = days[now.getDay()];
  document.getElementById('dateFull').textContent = `${months[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
}

// ============ SCHEDULE ============
function renderModeRow() {
  const el = document.getElementById('modeRow');
  el.innerHTML = '';
  Object.entries(DAY_MODES).forEach(([id, m]) => {
    const b = document.createElement('button');
    b.className = 'mode-btn';
    if (id === state.todayMode) b.classList.add('active');
    b.textContent = m.label;
    b.dataset.mode = id;
    b.addEventListener('click', () => {
      state.todayMode = id;
      // Reset today's schedule to the new mode template
      state.schedule[state.date] = DAY_MODES[id].schedule.map((s,i) => ({...s, id:i, done:false}));
      renderModeRow();
      renderSchedule();
      document.getElementById('modeDesc').textContent = m.desc;
      document.getElementById('recoveryCard').style.display = id === 'recovery' ? 'block' : 'none';
      save();
    });
    el.appendChild(b);
  });
  document.getElementById('modeDesc').textContent = DAY_MODES[state.todayMode].desc;
  document.getElementById('recoveryCard').style.display = state.todayMode === 'recovery' ? 'block' : 'none';
}

function renderSchedule() {
  const el = document.getElementById('schedule');
  el.innerHTML = '';
  if (!state.schedule[state.date]) {
    state.schedule[state.date] = DAY_MODES[state.todayMode].schedule.map((s,i) => ({...s, id:i, done:false}));
  }
  state.schedule[state.date].forEach((slot, idx) => {
    const div = document.createElement('div');
    div.className = 'slot' + (slot.done ? ' done' : '');
    div.innerHTML = `
      <div class="slot-time">${slot.time}</div>
      <div class="slot-task">${slot.task}<small>${slot.hint || ''}</small></div>
      <div class="slot-check"></div>
    `;
    div.querySelector('.slot-check').addEventListener('click', () => {
      state.schedule[state.date][idx].done = !slot.done;
      renderSchedule();
      save();
    });
    el.appendChild(div);
  });
}

// ============ HABITS ============
function renderHabits() {
  const el = document.getElementById('habitGrid');
  el.innerHTML = '';
  if (!state.habits[state.date]) state.habits[state.date] = {water:0, movement:0, meals:0, mind:0};
  HABITS.forEach(h => {
    const count = state.habits[state.date][h.id] || 0;
    const done = count >= h.target;
    const div = document.createElement('div');
    div.className = 'habit' + (done ? ' done' : '');
    div.innerHTML = `
      <div class="habit-icon">${h.icon}</div>
      <div class="habit-name">${h.name}</div>
      <div class="habit-target">${h.helpfulHint}</div>
      <div class="habit-counter">
        <button data-act="dec">−</button>
        <span class="count">${count} / ${h.target}</span>
        <button data-act="inc">+</button>
      </div>
    `;
    div.querySelector('[data-act="inc"]').addEventListener('click', e => {
      e.stopPropagation();
      state.habits[state.date][h.id] = Math.min(99, count + 1);
      renderHabits(); renderStreak(); renderStats(); save();
    });
    div.querySelector('[data-act="dec"]').addEventListener('click', e => {
      e.stopPropagation();
      state.habits[state.date][h.id] = Math.max(0, count - 1);
      renderHabits(); renderStreak(); renderStats(); save();
    });
    el.appendChild(div);
  });
}

// ============ WEEK STREAK ============
function dayCompletionScore(dateK) {
  const h = state.habits[dateK];
  if (!h) return 0;
  let hit = 0;
  HABITS.forEach(habit => { if ((h[habit.id]||0) >= habit.target) hit++; });
  return hit; // 0..4
}
function renderStreak() {
  const el = document.getElementById('streakGrid');
  el.innerHTML = '';
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dk = dateKey(d);
    const score = dayCompletionScore(dk);
    const div = document.createElement('div');
    div.className = 'streak-day';
    if (score === 4) div.classList.add('completed');
    else if (score >= 2) div.classList.add('partial');
    if (i === 0) div.classList.add('today');
    const dayName = ['SUN','MON','TUE','WED','THU','FRI','SAT'][d.getDay()];
    div.innerHTML = `<span class="d-label">${dayName}</span><span class="d-num">${d.getDate()}</span>`;
    el.appendChild(div);
  }
}

// ============ STATS ============
function renderStats() {
  const el = document.getElementById('statRow');
  // Compute over last 7 days
  const today = new Date();
  let fullDays = 0, partialDays = 0, totalWater = 0, totalMovement = 0, currentStreak = 0;
  let streakBroken = false;
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dk = dateKey(d);
    const score = dayCompletionScore(dk);
    if (score === 4) fullDays++;
    else if (score >= 2) partialDays++;
    if (state.habits[dk]) {
      totalWater += state.habits[dk].water || 0;
      totalMovement += state.habits[dk].movement || 0;
    }
    // Streak: any day with score>=2 keeps it alive
    if (!streakBroken) {
      if (score >= 2) currentStreak++;
      else if (i > 0) streakBroken = true; // today not yet done is okay
    }
  }
  const stats = [
    { num: fullDays,        label: 'Full days (7d)' },
    { num: partialDays,     label: 'Partial days (7d)' },
    { num: currentStreak,   label: 'Active streak' },
    { num: totalMovement,   label: 'Movement (7d)' },
    { num: totalWater,      label: 'Glasses water (7d)' },
  ];
  el.innerHTML = stats.map(s => `<div class="stat"><div class="stat-num">${s.num}</div><div class="stat-label">${s.label}</div></div>`).join('');
}

// ============ LADDER + COST + WEEKLY TARGETS ============
function renderLadder() {
  document.getElementById('ladder').innerHTML = LADDER.map(r => `
    <h3>${r.title} <span style="color: var(--text-dim); font-weight: 400; letter-spacing: 0.05em;">· weeks ${r.weeks}</span></h3>
    <ul style="list-style: none; padding-left: 0;">
      ${r.tasks.map(t => `<li style="padding: 0.3rem 0; padding-left: 1.2rem; position: relative;"><span style="position: absolute; left: 0; color: var(--accent-bright);">▸</span> ${t}</li>`).join('')}
    </ul>
  `).join('');
}
function renderCosts() {
  document.getElementById('costTable').innerHTML = `
    <table style="width:100%; border-collapse: collapse; margin-top: 0.5rem;">
      <thead><tr style="border-bottom: 1px solid var(--border);">
        <th style="text-align:left; padding: 0.5rem 0.4rem; font-family: var(--display-font); font-size: 0.78rem; letter-spacing: 0.1em; color: var(--text-dim);">Item</th>
        <th style="text-align:left; padding: 0.5rem 0.4rem; font-family: var(--display-font); font-size: 0.78rem; letter-spacing: 0.1em; color: var(--text-dim);">Cost</th>
        <th style="text-align:left; padding: 0.5rem 0.4rem; font-family: var(--display-font); font-size: 0.78rem; letter-spacing: 0.1em; color: var(--text-dim);">Note</th>
      </tr></thead>
      <tbody>
        ${COSTS.map(c => `<tr style="border-bottom: 1px solid var(--border);">
          <td style="padding: 0.55rem 0.4rem; font-weight: 600;">${c.item}</td>
          <td style="padding: 0.55rem 0.4rem; color: var(--highlight); font-family: var(--mono-font); font-size: 0.9rem;">${c.cost}</td>
          <td style="padding: 0.55rem 0.4rem; color: var(--text-dim); font-style: italic; font-size: 0.92rem;">${c.note}</td>
        </tr>`).join('')}
      </tbody>
    </table>`;
}
function renderWeekTargets() {
  document.getElementById('weekTargets').innerHTML = WEEKLY.map(w => `
    <div style="display: flex; justify-content: space-between; padding: 0.55rem 0; border-bottom: 1px dashed var(--border);">
      <span>${w.label}</span>
      <span style="color: var(--accent-bright); font-family: var(--mono-font); font-size: 0.9rem;">${w.target}</span>
    </div>
  `).join('');
}

// ============ REFLECTION ============
function renderChips() {
  const today = state.reflections[state.date] || {body:[], mind:[], note:''};
  const buildChips = (containerId, list, key) => {
    const el = document.getElementById(containerId);
    el.innerHTML = '';
    list.forEach(c => {
      const chip = document.createElement('div');
      chip.className = 'chip' + (today[key].includes(c) ? ' active' : '');
      chip.textContent = c;
      chip.addEventListener('click', () => {
        if (!state.reflections[state.date]) state.reflections[state.date] = {body:[], mind:[], note:''};
        const arr = state.reflections[state.date][key];
        const i = arr.indexOf(c);
        if (i >= 0) arr.splice(i, 1); else arr.push(c);
        renderChips();
        save();
      });
      el.appendChild(chip);
    });
  };
  buildChips('bodyChips', BODY_CHIPS, 'body');
  buildChips('mindChips', MIND_CHIPS, 'mind');
  document.getElementById('reflectionText').value = today.note || '';
}

function renderPastReflections() {
  const el = document.getElementById('pastReflections');
  const keys = Object.keys(state.reflections).filter(k => k !== state.date && (state.reflections[k].note || state.reflections[k].body.length || state.reflections[k].mind.length)).sort().reverse().slice(0, 7);
  if (!keys.length) { el.innerHTML = `<p style="color: var(--text-dim); font-style: italic;">No past reflections yet. Tonight is the first.</p>`; return; }
  el.innerHTML = keys.map(k => {
    const r = state.reflections[k];
    return `
      <div style="border-left: 2px solid var(--accent-soft); padding: 0.6rem 0.9rem; margin-bottom: 0.7rem; background: var(--bg-soft);">
        <div style="font-family: var(--mono-font); font-size: 0.75rem; color: var(--accent-bright); letter-spacing: 0.1em;">${k}</div>
        ${r.body.length || r.mind.length ? `<div style="margin-top: 0.3rem; font-size: 0.85rem;"><span style="color: var(--text-dim);">body:</span> ${r.body.join(', ') || '—'} · <span style="color: var(--text-dim);">mind:</span> ${r.mind.join(', ') || '—'}</div>` : ''}
        ${r.note ? `<div style="margin-top: 0.4rem; font-style: italic;">${r.note.replace(/</g,'&lt;')}</div>` : ''}
      </div>
    `;
  }).join('');
}

// ============ TABS ============
function setupTabs() {
  document.querySelectorAll('.tab').forEach(t => {
    t.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(x => x.classList.remove('active'));
      document.querySelectorAll('.panel').forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      document.getElementById('panel-' + t.dataset.panel).classList.add('active');
      if (t.dataset.panel === 'reflect') { renderChips(); renderPastReflections(); }
      if (t.dataset.panel === 'week') { renderStreak(); renderStats(); }
      if (t.dataset.panel === 'today') { renderTodayEvents(); renderSchedule(); renderHabits(); }
      if (t.dataset.panel === 'schedule') { renderGfWeek(); renderEventList(); }
    });
  });
}

// ============ EVENTS ============
const EVENT_TYPES = [
  { id: 'drinking',   label: 'Drinking',    glyph: '🍻', defaultDrinking: true },
  { id: 'date',       label: 'Date Night',  glyph: '🍽', defaultDrinking: false },
  { id: 'family',     label: 'Family',      glyph: '👨‍👩‍👧', defaultDrinking: false },
  { id: 'habbo',      label: 'Habbo Op',    glyph: '⚔', defaultDrinking: false },
  { id: 'doctor',     label: 'Doctor',      glyph: '⚕', defaultDrinking: false },
  { id: 'travel',     label: 'Travel',      glyph: '✈', defaultDrinking: false },
  { id: 'other',      label: 'Other',       glyph: '✦', defaultDrinking: false },
];

let evDraft = { type: null, drinking: false };

function renderEventTypes() {
  const el = document.getElementById('evType');
  el.innerHTML = '';
  EVENT_TYPES.forEach(t => {
    const b = document.createElement('div');
    b.className = 'ev-type' + (evDraft.type === t.id ? ' active' : '');
    b.textContent = `${t.glyph} ${t.label}`;
    b.addEventListener('click', () => {
      evDraft.type = t.id;
      // Auto-tick drinking checkbox if drinking type chosen
      if (t.defaultDrinking) {
        document.getElementById('evDrinking').checked = true;
        evDraft.drinking = true;
      }
      renderEventTypes();
    });
    el.appendChild(b);
  });
}

function addEvent() {
  const type = evDraft.type;
  const date = document.getElementById('evDate').value;
  const time = document.getElementById('evTime').value;
  const desc = document.getElementById('evDesc').value.trim();
  const drinking = document.getElementById('evDrinking').checked;

  if (!type) { alert('Pick an event type first.'); return; }
  if (!date) { alert('Pick a date.'); return; }

  const ev = {
    id: Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    type, date, time: time || null, desc, drinking
  };
  state.events.push(ev);
  state.events.sort((a,b) => (a.date+a.time||'') > (b.date+b.time||'') ? 1 : -1);

  // Apply smart bending if event is today
  if (date === state.date) {
    applySmartBending();
  }

  // If drinking, mark next day as recovery (only if user hasn't already set a mode for that day)
  if (drinking) {
    const next = new Date(date + 'T00:00:00');
    next.setDate(next.getDate() + 1);
    const nextKey = dateKey(next);
    if (!state.schedule[nextKey]) {
      // Pre-stage recovery mode for tomorrow morning
      state.schedule[nextKey] = DAY_MODES.recovery.schedule.map((s,i) => ({...s, id:i, done:false, _recoveryQueued:true}));
    }
  }

  // Reset draft
  evDraft = { type: null, drinking: false };
  document.getElementById('evDate').value = '';
  document.getElementById('evTime').value = '';
  document.getElementById('evDesc').value = '';
  document.getElementById('evDrinking').checked = false;
  renderEventTypes();
  renderEventList();
  renderTodayEvents();
  renderSchedule();
  save();
}

function clearEventForm() {
  evDraft = { type: null, drinking: false };
  document.getElementById('evDate').value = '';
  document.getElementById('evTime').value = '';
  document.getElementById('evDesc').value = '';
  document.getElementById('evDrinking').checked = false;
  renderEventTypes();
}

function renderEventList() {
  const el = document.getElementById('evList');
  const today = state.date;
  // Only show today and future
  const upcoming = state.events.filter(e => e.date >= today).slice(0, 30);
  if (!upcoming.length) {
    el.innerHTML = `<div class="ev-empty">No upcoming events. The schedule is yours.</div>`;
    return;
  }
  el.innerHTML = upcoming.map(e => {
    const t = EVENT_TYPES.find(x => x.id === e.type) || EVENT_TYPES.find(x => x.id === 'other');
    const d = new Date(e.date + 'T00:00:00');
    const dayName = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()];
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const dateLabel = `${dayName} ${months[d.getMonth()]} ${d.getDate()}`;
    const timeLabel = e.time ? ` · ${e.time}` : '';
    const tags = [];
    if (e.drinking) tags.push('<span class="ev-tag alert">drinking → recovery queued</span>');
    if (e.type === 'travel') tags.push('<span class="ev-tag">travel mode</span>');
    if (e.time && e.time >= '21:00') tags.push('<span class="ev-tag">late — soft morning</span>');
    if (e.date === today) tags.push('<span class="ev-tag alert">today</span>');
    return `
      <div class="ev-card ${e.drinking ? 'drinking' : ''} ${e.type === 'travel' ? 'travel' : ''}">
        <div>
          <div class="ev-meta">${t.glyph} ${t.label} · ${dateLabel}${timeLabel}</div>
          <div class="ev-title">${e.desc || t.label}</div>
          ${tags.length ? `<div class="ev-tags">${tags.join('')}</div>` : ''}
        </div>
        <button class="ev-del" data-id="${e.id}" title="Remove">×</button>
      </div>
    `;
  }).join('');
  el.querySelectorAll('.ev-del').forEach(btn => {
    btn.addEventListener('click', () => {
      state.events = state.events.filter(e => e.id !== btn.dataset.id);
      renderEventList(); renderTodayEvents(); save();
    });
  });
}

function renderTodayEvents() {
  const card = document.getElementById('todayEventsCard');
  const el = document.getElementById('todayEvents');
  const today = state.date;
  const todays = state.events.filter(e => e.date === today).sort((a,b) => (a.time||'99') > (b.time||'99') ? 1 : -1);
  if (!todays.length) { card.style.display = 'none'; return; }
  card.style.display = 'block';
  el.innerHTML = todays.map(e => {
    const t = EVENT_TYPES.find(x => x.id === e.type) || EVENT_TYPES.find(x => x.id === 'other');
    return `<div class="today-event">
      ${e.time ? `<span class="te-time">${e.time}</span>` : ''}
      ${t.glyph} <strong>${t.label}</strong>${e.desc ? ` — ${e.desc}` : ''}${e.drinking ? ' <span style="color:var(--accent-bright); font-size:0.85em;">· drinking</span>' : ''}
    </div>`;
  }).join('');
}

// ============ SMART BENDING ============
// Given today's events, bend the active schedule:
// - travel event → switch to travel mode
// - late event (>=21:00) → soften morning, push bedtime
// - drinking → tomorrow already pre-staged with recovery
// - dinner-out / date → replace dinner block with reminder
// - habbo op (with time) → add stretch reminder before
function applySmartBending() {
  const today = state.date;
  const todays = state.events.filter(e => e.date === today);
  if (!todays.length) return;

  // Travel auto-switches mode
  const hasTravel = todays.some(e => e.type === 'travel');
  if (hasTravel && state.todayMode !== 'travel') {
    state.todayMode = 'travel';
    state.schedule[today] = DAY_MODES.travel.schedule.map((s,i) => ({...s, id:i, done:false}));
    return; // Travel mode is its own thing; don't double-bend
  }

  // Make sure today's schedule exists
  if (!state.schedule[today]) {
    state.schedule[today] = DAY_MODES[state.todayMode].schedule.map((s,i) => ({...s, id:i, done:false}));
  }
  let sched = state.schedule[today];

  // Late event softening
  const hasLate = todays.some(e => e.time && e.time >= '21:00');
  if (hasLate) {
    sched.forEach(s => {
      if (s.time && s.time <= '08:00' && /walk|pushup|workout|bodyweight/i.test(s.task)) {
        s.task = '5-min stretch (light morning)';
        s.hint = 'Late night yesterday — keep it gentle.';
      }
      if (s.time === '23:00') { s.time = '23:45'; s.task = 'Lights out (late night allowance)'; }
    });
  }

  // Dinner-out replacement
  const dinnerEvents = todays.filter(e => e.type === 'date' || (e.type === 'family' && e.time && e.time >= '17:00'));
  if (dinnerEvents.length) {
    const ev = dinnerEvents[0];
    sched.forEach(s => {
      if (/dinner/i.test(s.task) && !/leaving|out/i.test(s.task)) {
        s.task = `Dinner out — leaving by ${ev.time || 'evening'}`;
        s.hint = `${ev.desc || 'Dinner out'} — eat a small snack at home if hungry early.`;
      }
    });
  }

  // Habbo op stretch reminder
  const habboEvents = todays.filter(e => e.type === 'habbo' && e.time);
  habboEvents.forEach(ev => {
    // Insert a 5-min stretch 15 min before
    const [h,m] = ev.time.split(':').map(Number);
    let preMin = m - 15;
    let preHour = h;
    if (preMin < 0) { preMin += 60; preHour -= 1; }
    const preTime = `${String(preHour).padStart(2,'0')}:${String(preMin).padStart(2,'0')}`;
    // Avoid duplicate insertion
    if (!sched.some(s => s.time === preTime && /habbo/i.test(s.task))) {
      sched.push({
        id: 1000 + sched.length,
        time: preTime,
        task: 'Stretch before Habbo op',
        hint: `${ev.desc || 'Habbo op'} at ${ev.time} — 2 min neck/back/hips first.`,
        done: false
      });
    }
  });

  // Re-sort by time (slots without time stay in original order)
  sched.sort((a,b) => {
    if (!a.time || a.time === '—') return 1;
    if (!b.time || b.time === '—') return -1;
    return a.time > b.time ? 1 : -1;
  });
  state.schedule[today] = sched;
}

// ============ GF SCHEDULE ============
function renderGfWeek() {
  const el = document.getElementById('gfWeekGrid');
  el.className = 'gf-week-grid';
  el.innerHTML = '';
  const today = new Date();
  // Show today + next 13 days = 2 weeks
  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dk = dateKey(d);
    const status = state.gfSchedule[dk]; // 'working' | 'off' | undefined
    const div = document.createElement('div');
    div.className = 'gf-day' + (status ? ` ${status}` : '') + (i === 0 ? ' today' : '');
    const dayName = ['SUN','MON','TUE','WED','THU','FRI','SAT'][d.getDay()];
    const statusLabel = status === 'working' ? 'Work' : status === 'off' ? 'Off' : '—';
    div.innerHTML = `<span class="gf-name">${dayName}</span><span class="gf-date">${d.getDate()}</span><span class="gf-status">${statusLabel}</span>`;
    div.addEventListener('click', () => {
      const cur = state.gfSchedule[dk];
      if (!cur) state.gfSchedule[dk] = 'working';
      else if (cur === 'working') state.gfSchedule[dk] = 'off';
      else delete state.gfSchedule[dk];
      renderGfWeek();
      // If this is today, re-evaluate today's mode suggestion
      if (i === 0) maybeSuggestGfMode();
      save();
    });
    el.appendChild(div);
  }
  // Need to add the grid class via parent (gfWeekGrid is the inner). Let me fix:
}

function maybeSuggestGfMode() {
  const status = state.gfSchedule[state.date];
  // Only auto-flip if user is still on default 'standard' and today's mode hasn't been touched manually for today
  if (status === 'working' && state.todayMode === 'standard') {
    state.todayMode = 'girlfriend_works';
    state.schedule[state.date] = DAY_MODES.girlfriend_works.schedule.map((s,i) => ({...s, id:i, done:false}));
    renderModeRow();
    renderSchedule();
  }
}

// ============ INSTALL HINT ============
function maybeShowInstallHint() {
  // Only on iOS Safari, only if not standalone, only if not dismissed
  const isiOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isStandalone = window.navigator.standalone || window.matchMedia('(display-mode: standalone)').matches;
  if (!isiOS || isStandalone || state.installHintDismissed) return;
  setTimeout(() => {
    const hint = document.getElementById('installHint');
    if (hint) hint.classList.add('show');
  }, 3000);
}

// ============ INIT ============
function init() {
  load();
  renderSeasonSwitcher();
  document.getElementById('autoSeason').checked = state.autoSeason !== false;
  document.getElementById('autoSeason').addEventListener('change', e => {
    state.autoSeason = e.target.checked;
    if (state.autoSeason) state.manualTheme = null;
    refreshSeason();
    save();
  });
  refreshSeason();
  renderDateBar();
  renderModeRow();
  // Auto-suggest GF mode based on today's gf status before rendering schedule
  maybeSuggestGfMode();
  // Apply any smart bending from today's events
  applySmartBending();
  renderSchedule();
  renderHabits();
  renderStreak();
  renderStats();
  renderLadder();
  renderCosts();
  renderWeekTargets();
  renderChips();
  renderPastReflections();
  setupTabs();

  // Schedule panel
  renderEventTypes();
  renderGfWeek();
  renderEventList();
  renderTodayEvents();
  // Pre-fill date input with today
  document.getElementById('evDate').value = state.date;
  document.getElementById('evAdd').addEventListener('click', addEvent);
  document.getElementById('evClear').addEventListener('click', clearEventForm);
  document.getElementById('evDrinking').addEventListener('change', e => {
    evDraft.drinking = e.target.checked;
  });

  // Install hint
  document.getElementById('ihClose').addEventListener('click', () => {
    state.installHintDismissed = true;
    document.getElementById('installHint').classList.remove('show');
    save();
  });
  maybeShowInstallHint();

  // Register service worker for PWA offline support
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {/* fine if it fails locally */});
  }

  document.getElementById('saveReflection').addEventListener('click', () => {
    if (!state.reflections[state.date]) state.reflections[state.date] = {body:[], mind:[], note:''};
    state.reflections[state.date].note = document.getElementById('reflectionText').value;
    save();
    renderPastReflections();
    const btn = document.getElementById('saveReflection');
    const old = btn.textContent;
    btn.textContent = 'Sealed ✓';
    setTimeout(() => btn.textContent = old, 1500);
  });

  document.getElementById('exportData').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `almanac-export-${state.date}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('resetToday').addEventListener('click', () => {
    if (!confirm('Reset today\'s schedule, habits, and reflection? Past days untouched.')) return;
    delete state.schedule[state.date];
    delete state.habits[state.date];
    delete state.reflections[state.date];
    state.todayMode = 'standard';
    renderModeRow(); renderSchedule(); renderHabits(); renderStreak(); renderStats(); renderChips();
    save();
  });

  // Re-detect season every 5 minutes (in case the day rolls over while open)
  setInterval(() => {
    const newDate = dateKey(new Date());
    if (newDate !== state.date) {
      state.date = newDate;
      renderDateBar();
      renderSchedule();
      renderHabits();
      renderStreak();
      renderStats();
      renderChips();
    }
    if (state.autoSeason) refreshSeason();
  }, 5 * 60 * 1000);
}

document.addEventListener('DOMContentLoaded', init);
