/* ORBIS — vertical slice: منجم ← مصنع ← رصيد ← وحدة، وخريطة ١٠×١٠ بمعركة متحركة */
'use strict';

// ================= بيانات =================
const TILE_W = 128, TILE_H = 64, MAP_N = 10;
const IRON_PRICE = 90;                 // سعر الطن (من ملف التصميم)
const MINE_BASE_HOUR = 45;             // طن/ساعة عند ليفل ١
const FACTORY_BASE_HOUR = 60;          // أقصى طن يحوّله المصنع/ساعة عند ليفل ١
const OFFLINE_CAP_H = 12;

// ٥ وحدات: أرخص وحدة في كل فرع من ملف التصميم
const UNITS = [
  { code: 'INF-A05', name: 'سِنان',  branch: 'القسم البري',      price: 135000,  stat: 76.8, color: '#a6c96a', shape: 'inf' },
  { code: 'ASM-A04',  name: 'خاطِف', branch: 'الصواريخ',          price: 380000,  stat: 82.0, color: '#c8a44a', shape: 'mis' },
  { code: 'AIR-D04', name: 'راصِد', branch: 'الطيران الهجومي',   price: 750000,  stat: 61.2, color: '#5b93c4', shape: 'air' },
  { code: 'AIR-E03', name: 'رقيب',  branch: 'الطيران الدفاعي',   price: 1720000, stat: 61.2, color: '#7b6ba8', shape: 'airdef' },
  { code: 'SEA-T06', name: 'نَبع',  branch: 'القسم البحري',      price: 2160000, stat: 68.0, color: '#3f8f8f', shape: 'sea' },
];
const UNIT_BY = Object.fromEntries(UNITS.map((u) => [u.code, u]));

// صور الوحدات الحقيقية (رندر في هناجر) — بتتضاف وحدة واحدة كل مرة
const UNIT_ART = {
  'INF-A05': 'assets/units/armour-01.webp',
  'ASM-A04':  'assets/units/arty-01.webp',
  'AIR-D04': 'assets/units/air-04.webp',
  'AIR-E03': 'assets/units/air-11.webp',
  'SEA-T06': 'assets/units/naval-01.webp',
};

// صور طولية: بنعرضها كاملة مع خلفية مموّهة من نفس الصورة بدل ما نقصها
const UNIT_PORTRAIT = {};

// ستة أسلحة بأسماء المستخدم — كل سلاح بيفتح كروت وحداته
const WEAPONS = [
  { key: 'air',   name: 'طيران',   title: 'سلاح الطيران',   art: 'assets/units/air-e03.webp' },
  { key: 'sea',   name: 'بحرية',   title: 'سلاح البحرية',   art: 'assets/units/sea-d01.webp' },
  { key: 'armor', name: 'مدرعات',  title: 'سلاح المدرعات',  art: 'assets/units/arm-l02.webp' },
  { key: 'tanks', name: 'دبابات',  title: 'سلاح الدبابات',  art: 'assets/units/arm-c01.webp' },
  { key: 'inf',   name: 'مشاة',    title: 'سلاح المشاة',    art: 'assets/units/inf-a05.webp' },
  { key: 'eng',   name: 'مهندسين', title: 'سلاح المهندسين', art: 'assets/units/eng-e06.webp' },
  { key: 'mis',   name: 'صواريخ',  title: 'سلاح الصواريخ',  art: 'assets/units/ashm-05.webp' },
];

// الوحدات اللي عندها رندر حقيقي بس — ٧ من ٣٠. الباقي مستني رندر.
const CARDS = [
  { code: "AIR-D04", weapon: 'air', name: "راصِد", role: "مسيّرة هجومية", price: 750000, avg: 61.2,
    stats: [["السرعة", 40], ["المدى", 78], ["التسليح", 72], ["الرادار", 66], ["المناورة", 50]], art: 'assets/units/air-d04.webp' },
  { code: "AIR-E03", weapon: 'air', name: "رقيب", role: "طائرة إنذار مبكر وتحكّم", price: 1720000, avg: 61.2,
    stats: [["السرعة", 62], ["المدى", 84], ["التسليح", 20], ["الرادار", 100], ["المناورة", 40]], art: 'assets/units/air-e03.webp' },
  { code: "AIR-W04", weapon: 'air', name: "ساتر", role: "طائرة حرب إلكترونية", price: 1750000, avg: 61.6,
    stats: [["السرعة", 68], ["المدى", 80], ["التسليح", 30], ["الرادار", 88], ["المناورة", 42]], art: 'assets/units/air-w04.webp' },
  { code: "AIR-A03", weapon: 'air', name: "منجل", role: "طائرة هجوم أرضي", price: 2440000, avg: 72.8,
    stats: [["السرعة", 62], ["المدى", 70], ["التسليح", 94], ["الرادار", 72], ["المناورة", 66]], art: 'assets/units/air-a03.webp' },
  { code: "AIR-S05", weapon: 'air', name: "سهم", role: "طائرة أسرع من الصوت", price: 3460000, avg: 86.8,
    stats: [["السرعة", 100], ["المدى", 76], ["التسليح", 84], ["الرادار", 88], ["المناورة", 86]], art: 'assets/units/air-s05.webp' },
  { code: "AIR-M01", weapon: 'air', name: "سيف", role: "مقاتلة متعددة المهام", price: 3530000, avg: 87.6,
    stats: [["السرعة", 90], ["المدى", 82], ["التسليح", 88], ["الرادار", 90], ["المناورة", 88]], art: 'assets/units/air-m01.webp' },
  { code: "AIR-I01", weapon: 'air', name: "خطّاف", role: "مقاتلة اعتراضية بعيدة المدى", price: 3560000, avg: 88.0,
    stats: [["السرعة", 96], ["المدى", 88], ["التسليح", 86], ["الرادار", 92], ["المناورة", 78]], art: 'assets/units/air-i01.webp' },
  { code: "AIR-F02", weapon: 'air', name: "حارس", role: "مقاتلة تفوق جوي", price: 3910000, avg: 92.2,
    stats: [["السرعة", 94], ["المدى", 80], ["التسليح", 97], ["الرادار", 98], ["المناورة", 92]], art: 'assets/units/air-f02.webp' },
  { code: "ADF-A06", weapon: 'air', name: "تُرس", role: "بطارية مضادة للصواريخ", price: 4140000, avg: 78.0,
    stats: [["المدى", 70], ["الارتفاع", 78], ["التسليح", 86], ["الرادار", 94], ["الحركة", 62]], art: 'assets/units/ad-a06.webp' },
  { code: "ADF-G05", weapon: 'air', name: "سَدّ", role: "منظومة دفاع جوي أرض-جو", price: 4800000, avg: 84.0,
    stats: [["المدى", 88], ["الارتفاع", 92], ["التسليح", 90], ["الرادار", 95], ["الحركة", 55]], art: 'assets/units/ad-g05.webp' },
  { code: "AIR-B02", weapon: 'air', name: "رعد", role: "قاذفة ثقيلة بعيدة المدى", price: 9360000, avg: 83.2,
    stats: [["السرعة", 78], ["المدى", 92], ["التسليح", 96], ["الرادار", 88], ["المناورة", 62]], art: 'assets/units/air-b02.webp' },
  { code: "SEA-T06", weapon: 'sea', name: "نَبع", role: "سفينة دعم وإمداد", price: 2160000, avg: 68.0,
    stats: [["السرعة", 64], ["المدى", 96], ["الحمولة", 90], ["الحماية", 44], ["المناورة", 46]], art: 'assets/units/sea-t06.webp' },
  { code: "SEA-P05", weapon: 'sea', name: "شوكة", role: "زورق صاروخي سريع", price: 2190000, avg: 77.6,
    stats: [["السرعة", 96], ["المدى", 62], ["التسليح", 84], ["الحساسات", 56], ["المناورة", 90]], art: 'assets/units/sea-p05.webp' },
  { code: "SEA-M04", weapon: 'sea', name: "رَصيف", role: "سفينة إنزال ونقل بحري", price: 4270000, avg: 71.6,
    stats: [["السرعة", 70], ["المدى", 84], ["الحمولة", 88], ["الدفاع الجوي", 58], ["المناورة", 58]], art: 'assets/units/sea-m04.webp' },
  { code: "SEA-F02", weapon: 'sea', name: "مِرصاد", role: "فرقاطة متعددة المهام", price: 5090000, avg: 83.6,
    stats: [["السرعة", 84], ["المدى", 86], ["التسليح", 82], ["السونار", 88], ["المناورة", 78]], art: 'assets/units/sea-f02.webp' },
  { code: "SEA-D01", weapon: 'sea', name: "حِصن", role: "مدمرة دفاع جوي", price: 7550000, avg: 85.2,
    stats: [["السرعة", 82], ["المدى", 88], ["التسليح", 90], ["الدفاع الجوي", 92], ["المناورة", 74]], art: 'assets/units/sea-d01.webp' },
  { code: "SEA-S05", weapon: 'sea', name: "ظل", role: "غواصة هجومية طويلة المدى", price: 9400000, avg: 83.0,
    stats: [["السرعة", 72], ["المدى", 95], ["التسليح", 90], ["السونار", 96], ["المناورة", 62]], art: 'assets/units/sea-s05.webp' },
  { code: "SEA-C03", weapon: 'sea', name: "جزيرة", role: "حاملة طائرات تقليدية", price: 22050000, avg: 75.2,
    stats: [["السرعة", 66], ["المدى", 94], ["الحمولة الجوية", 96], ["الدفاع الجوي", 72], ["المناورة", 48]], art: 'assets/units/sea-c03.webp' },
  { code: "ARM-L02", weapon: 'armor', name: "وَعِل", role: "مركبة قتال مشاة", price: 1370000, avg: 76.4,
    stats: [["السرعة", 78], ["التدريع", 72], ["التسليح", 76], ["الحساسات", 80], ["المناورة", 76]], art: 'assets/units/arm-l02.webp' },
  { code: "ART-R04", weapon: 'armor', name: "وابل", role: "راجمة صواريخ أرض-أرض", price: 1430000, avg: 80.0,
    stats: [["المدى", 92], ["الدقة", 66], ["قوة النار", 90], ["سرعة الرمي", 88], ["المناورة", 64]], art: 'assets/units/art-r04.webp' },
  { code: "ART-H03", weapon: 'armor', name: "مِطرقة", role: "مدفع هاوتزر ذاتي الحركة", price: 1960000, avg: 78.0,
    stats: [["المدى", 88], ["الدقة", 84], ["قوة النار", 82], ["سرعة الرمي", 76], ["المناورة", 60]], art: 'assets/units/art-h03.webp' },
  { code: "ARM-C01", weapon: 'tanks', name: "صخر", role: "دبابة قتال رئيسية ثقيلة", price: 2780000, avg: 81.2,
    stats: [["السرعة", 70], ["التدريع", 94], ["التسليح", 92], ["الحساسات", 84], ["المناورة", 66]], art: 'assets/units/arm-c01.webp' },
  { code: "INF-A05", weapon: 'inf', name: "سِنان", role: "منظومة مضادة للدروع محمولة", price: 135000, avg: 76.8,
    stats: [["المدى", 40], ["الاختراق", 94], ["الدقة", 90], ["الحركية", 82], ["الخِفّة", 78]], art: 'assets/units/inf-a05.webp' },
  { code: "ENG-E06", weapon: 'eng', name: "حَفّار", role: "مركبة هندسة قتالية", price: 1630000, avg: 75.2,
    stats: [["التدريع", 82], ["الحركية", 70], ["الهندسة", 90], ["الحساسات", 72], ["المناورة", 62]], art: 'assets/units/eng-e06.webp' },
  { code: "ASM-A04", weapon: 'mis', name: "خاطِف", role: "صاروخ جو-أرض دقيق", price: 380000, avg: 82.0,
    stats: [["المدى", 76], ["السرعة", 82], ["الرأس الحربي", 88], ["الدقة", 90], ["الاختراق", 74]], art: '' },
  { code: "SLM-A06", weapon: 'mis', name: "طارِق", role: "صاروخ بحر-أرض هجومي", price: 380000, avg: 82.8,
    stats: [["المدى", 84], ["السرعة", 72], ["الرأس الحربي", 90], ["الدقة", 86], ["الاختراق", 82]], art: '' },
  { code: "SAM-A03", weapon: 'mis', name: "حاجِز", role: "صاروخ أرض-جو اعتراضي", price: 390000, avg: 83.6,
    stats: [["المدى", 86], ["السرعة", 88], ["الرأس الحربي", 64], ["الدقة", 94], ["المناورة", 86]], art: 'assets/units/sam-03.webp' },
  { code: "SSM-A02", weapon: 'mis', name: "زلزال", role: "صاروخ أرض-أرض بعيد المدى", price: 390000, avg: 83.6,
    stats: [["المدى", 88], ["السرعة", 74], ["الرأس الحربي", 96], ["الدقة", 82], ["الاختراق", 78]], art: 'assets/units/ssm-02.webp' },
  { code: "AAM-A01", weapon: 'mis', name: "لاهِب", role: "صاروخ جو-جو مضاد للطائرات", price: 400000, avg: 84.4,
    stats: [["المدى", 72], ["السرعة", 96], ["الرأس الحربي", 68], ["الدقة", 94], ["المناورة", 92]], art: 'assets/units/aam-01.webp' },
  { code: "ASH-A05", weapon: 'mis', name: "حربة", role: "صاروخ أرض-بحر مضاد للسفن", price: 410000, avg: 85.6,
    stats: [["المدى", 90], ["السرعة", 78], ["الرأس الحربي", 92], ["الدقة", 88], ["المناورة", 80]], art: 'assets/units/ashm-05.webp' },
];
const weaponUnits = (key) => CARDS.filter((c) => c.weapon === key);
const starsFor = (avg) => (avg >= 90 ? 5 : avg >= 80 ? 4 : avg >= 70 ? 3 : avg >= 60 ? 2 : 1);
CARDS.forEach((u) => { if (!UNIT_BY[u.code]) UNIT_BY[u.code] = { code: u.code, name: u.name, price: u.price, stat: u.avg, branch: '' }; });
let ucWeapon = 'air', ucIndex = 0, ucOpen = false;

const BUILDINGS = {
  MINE:     { name: 'المنجم',  ico: '⛏',  tile: { x: 2, y: 3 }, cost: 110000, art: 'assets/buildings/iron_mine.png' },
  FACTORY:  { name: 'المصنع',  ico: '🏭', tile: { x: 6, y: 2 }, cost: 100000, art: 'assets/buildings/sawmill.png' },
  // مفيش صورة ثكنة لحد دلوقتي — الكود بيرسم شكل بديل
  BARRACKS: { name: 'الثكنة', ico: '🛡', tile: { x: 2, y: 6 }, cost: 120000, art: 'assets/buildings/barracks.png' },
};
const ENEMY_CAMP = { x: 8, y: 8 };

// مسارات صور التايلات (تتحط مكانها لما توصل؛ لو مش موجودة بيرسم بديل)
const ROAD_TILES = new Set(['road', 'road_v', 'road_cross']);
const TILE_ART = {
  grass:      'assets/tiles/grass.png',
  desert:     'assets/tiles/desert.png',
  dirt:       'assets/tiles/dirt.png',
  road:       'assets/tiles/road.png',        // طريق أفقي (ممتد على محور x)
  road_v:     'assets/tiles/road_v.png',      // طريق رأسي (ممتد على محور y)
  road_cross: 'assets/tiles/road_cross.png',  // تقاطع
  water:      'assets/tiles/water.png',
};

// ================= حالة =================
const KEY = 'orbis.slice.v1';
const $ = (s) => document.querySelector(s);
const nf = new Intl.NumberFormat('en-US');
const fmt = (n) => nf.format(Math.floor(Number(n) || 0));
const fmt1 = (n) => (Math.round(Number(n) * 10) / 10).toLocaleString('en-US');

function freshState() {
  return {
    credits: 500000,
    iron: 240000,          // starting_stock من ملف التصميم
    mine: 1, factory: 1, barracks: 1,
    army: { 'INF-A05': 4, 'ASM-A04': 3, 'AIR-D04': 2, 'AIR-E03': 2, 'SEA-T06': 1 },
    wins: 0, losses: 0,
    last: Date.now(),
  };
}
let state = load();

// أكواد قديمة كانت السيرفر بيرفضها (مفيش حرف بعد الشرطة) — بنرقّيها للحفظات القديمة
const CODE_FIX = { 'ASM-04': 'ASM-A04', 'AD-A06': 'ADF-A06', 'AD-G05': 'ADF-G05', 'SLM-06': 'SLM-A06',
  'SAM-03': 'SAM-A03', 'SSM-02': 'SSM-A02', 'AAM-01': 'AAM-A01', 'AShM-05': 'ASH-A05' };
function migrateArmy(army) {
  const out = {};
  for (const [k, v] of Object.entries(army || {})) {
    const nk = CODE_FIX[k] || k;
    out[nk] = (out[nk] || 0) + (Number(v) || 0);
  }
  return out;
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshState();
    const s = JSON.parse(raw);
    return Object.assign(freshState(), s, { army: migrateArmy(s.army) });
  } catch (e) { return freshState(); }
}
function save() { state.last = Date.now(); localStorage.setItem(KEY, JSON.stringify(state)); }

// معدلات
const minePerHour = () => MINE_BASE_HOUR * state.mine;
const convPerHour = () => FACTORY_BASE_HOUR * state.factory;
const armyCap = () => 10 + state.barracks * 4;
const armyCount = () => Object.values(state.army).reduce((a, b) => a + b, 0);
const armyPower = () => Object.entries(state.army).reduce((sum, [c, n]) => sum + (UNIT_BY[c] ? UNIT_BY[c].stat * n : 0), 0);

// الإنتاج والتحويل (شغال حتى وهو قافل، بس بسقف ١٢ ساعة)
function tick(now) {
  const dtMs = Math.min(now - state.last, OFFLINE_CAP_H * 3600 * 1000);
  if (dtMs <= 0) { state.last = now; return 0; }
  const h = dtMs / 3600000;
  const iron = minePerHour() * h;
  const conv = Math.min(iron, convPerHour() * h);
  state.iron += iron - conv;
  state.credits += conv * IRON_PRICE;
  state.last = now;
  return { iron, conv, credits: conv * IRON_PRICE };
}

// ================= واجهة الأرقام =================
function renderHud() {
  $('#hud-credits').textContent = fmt(state.credits);
  $('#hud-iron').textContent = fmt(state.iron);
  $('#hud-conv').textContent = fmt(convPerHour() * IRON_PRICE);
  $('#hud-units').textContent = armyCount() + '/' + armyCap();
  $('#hud-power').textContent = fmt(armyPower());
  $('#b-mine').textContent = 'LV ' + state.mine + ' · ' + fmt(minePerHour()) + ' طن/س';
  $('#b-factory').textContent = 'LV ' + state.factory + ' · ' + fmt(convPerHour()) + ' طن/س';
  $('#b-barracks').textContent = 'LV ' + state.barracks + ' · ' + armyCap() + ' وحدات';
  $('#attack').disabled = armyCount() === 0 || battle.active;
  $('#attack').textContent = battle.active ? 'معركة جارية…' : 'هجوم ⚔';
  $('#attack').classList.toggle('is-live', battle.active);
}

function toast(msg, bad) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.toggle('bad', !!bad);
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), bad ? 3200 : 4200);
}

// ================= لوحة المبنى =================
let openCode = null;
function openPanel(code) {
  openCode = code;
  const b = BUILDINGS[code];
  const lvl = state[code.toLowerCase()] || 1;
  $('#panel').classList.remove('is-hidden');
  $('#interior').classList.add('is-hidden');
  $('#panel-ico').textContent = b.ico;
  $('#panel-name').textContent = b.name;
  $('#panel-level').textContent = 'LV ' + lvl;
  const rows = [];
  if (code === 'MINE') {
    const left = 3600000 - (Date.now() % 3600000);
    const mm = Math.floor(left / 60000), ss = Math.floor((left % 60000) / 1000);
    rows.push(['الدورة', 'ساعة واحدة']);
    rows.push(['فاضل للدورة', '<span id="cycle-left">' + mm + ':' + String(ss).padStart(2, '0') + '</span>']);
    rows.push(['إنتاج الدورة', fmt(minePerHour()) + ' طن']);
    rows.push(['المخزون', fmt(state.iron) + ' طن']);
    rows.push(['قيمة الساعة', fmt(minePerHour() * IRON_PRICE) + ' رصيد']);
  } else if (code === 'FACTORY') {
    rows.push(['التحويل', fmt(convPerHour()) + ' طن/س']);
    rows.push(['رصيد/ساعة', fmt(convPerHour() * IRON_PRICE)]);
  } else {
    rows.push(['سعة الجيش', armyCap() + ' وحدة']);
    rows.push(['الوحدات', String(armyCount())]);
  }
  rows.push(['التكلفة', fmt(b.cost * Math.pow(1.6, lvl - 1))]);
  rows.push(['المستوى الجاي', 'LV ' + (lvl + 1)]);
  $('#panel-stats').innerHTML = rows.map(([k, v]) => `<div class="stat"><span>${k}</span><b>${v}</b></div>`).join('');
  if (code === 'MINE') startCycleTimer(); else stopCycleTimer();
  const cost = Math.round(b.cost * Math.pow(1.6, lvl - 1));
  const btn = $('#panel-action');
  btn.textContent = 'تطوير لـ LV ' + (lvl + 1) + ' · ' + fmt(cost);
  btn.disabled = state.credits < cost;
  btn.dataset.up = code;
}
let cycleTimer = null;
function startCycleTimer() {
  stopCycleTimer();
  cycleTimer = setInterval(() => {
    const el = document.getElementById('cycle-left');
    if (!el) return stopCycleTimer();
    const left = 3600000 - (Date.now() % 3600000);
    const mm = Math.floor(left / 60000), ss = Math.floor((left % 60000) / 1000);
    el.textContent = mm + ':' + String(ss).padStart(2, '0');
  }, 1000);
}
function stopCycleTimer() { if (cycleTimer) { clearInterval(cycleTimer); cycleTimer = null; } }

function closePanels() { stopCycleTimer(); $('#panel').classList.add('is-hidden'); $('#interior').classList.add('is-hidden'); $('#uscreen').classList.add('is-hidden'); openCode = null; ucOpen = false; }

function upgrade(code) {
  const lvl = state[code.toLowerCase()] || 1;
  const cost = Math.round(BUILDINGS[code].cost * Math.pow(1.6, lvl - 1));
  if (state.credits < cost) return toast('الرصيد مش كفاية', true);
  state.credits -= cost;
  state[code.toLowerCase()] = lvl + 1;
  save(); renderHud(); openPanel(code);
  toast(BUILDINGS[code].name + ' بقى LV ' + (lvl + 1));
}

// ================= داخل المبنى العسكري: أنواع الأسلحة =================
function openInterior(code) {
  $('#panel').classList.add('is-hidden');
  $('#uscreen').classList.add('is-hidden');
  ucOpen = false;
  $('#interior').classList.remove('is-hidden');
  const b = BUILDINGS[code] || BUILDINGS.BARRACKS;
  $('#interior-title').textContent = b.name;
  $('#interior-cap').textContent = armyCount() + '/' + armyCap() + ' وحدة';
  $('#force-row').innerHTML = WEAPONS.map((w) => {
    const list = weaponUnits(w.key);
    const sub = list.length ? list.length + ' وحدة' : 'مفيش وحدات';
    return `<button class="fcard${w.art ? '' : ' fcard-soon'}" data-weapon="${w.key}" type="button"${list.length ? '' : ' disabled'}>
      ${w.art ? `<img class="fcard-img" src="${w.art}" alt="${w.name}" loading="lazy"><span class="fcard-shade"></span>` : ''}
      <span class="fcard-body"><b>${w.name}</b><i>${sub}</i></span>
    </button>`;
  }).join('');
}

// ================= شاشة كارت الوحدة =================
function openUnitScreen(key, idx) {
  ucWeapon = key; ucIndex = idx || 0; ucOpen = true;
  $('#panel').classList.add('is-hidden');
  $('#interior').classList.add('is-hidden');
  $('#uscreen').classList.remove('is-hidden');
  renderUnitScreen();
}

function renderUnitScreen() {
  const w = WEAPONS.find((x) => x.key === ucWeapon) || WEAPONS[0];
  const list = weaponUnits(w.key);
  $('#us-chips').innerHTML = WEAPONS.map((x) => {
    const has = weaponUnits(x.key).length;
    return `<button class="uchip${x.key === w.key ? ' on' : ''}" data-weapon="${x.key}" type="button"${has ? '' : ' disabled'}>${x.name}</button>`;
  }).join('');
  $('#us-title').textContent = w.title;
  $('#us-count').textContent = list.length + ' وحدة';
  if (!list.length) return;
  ucIndex = ((ucIndex % list.length) + list.length) % list.length;
  const u = list[ucIndex];
  const art = $('#us-art'), img = $('#us-img');
  if (u.art) { art.classList.remove('is-missing'); img.style.display = ''; img.src = u.art; img.alt = u.name; }
  else { art.classList.add('is-missing'); img.style.display = 'none'; img.removeAttribute('src'); img.alt = ''; }
  $('#us-name').textContent = u.name;
  $('#us-role').textContent = u.role;
  const st = starsFor(u.avg);
  $('#us-stars').innerHTML = '<b>' + '★'.repeat(st) + '</b><i>' + '☆'.repeat(5 - st) + '</i>';
  $('#us-power').textContent = fmt(Math.round(u.avg * 100));
  const top3 = u.stats.slice().sort((x, y) => y[1] - x[1]).slice(0, 3);
  $('#us-bars').innerHTML = top3.map(([lab, v]) => `<span class="ubar"><i>${lab}</i><u style="--v:${(v / 100).toFixed(2)}"></u><b>${v}</b></span>`).join('');
  const owned = state.army[u.code] || 0;
  const can = state.credits >= u.price && armyCount() < armyCap();
  $('#us-buy').innerHTML = `<button class="us-buy" data-buy="${u.code}" type="button"${can ? '' : ' disabled'}>شراء · ${fmt(u.price)}</button><span class="us-owned">مملوك ${owned}</span>`;
  $('#us-dots').innerHTML = list.map((_, i) => `<i class="${i === ucIndex ? 'on' : ''}"></i>`).join('');
  $('#us-pos').textContent = 'الوحدة ' + (ucIndex + 1) + ' من ' + list.length;
}

function cardStep(d) {
  const list = weaponUnits(ucWeapon);
  if (!list.length) return;
  ucIndex = ((ucIndex + d) % list.length + list.length) % list.length;
  renderUnitScreen();
}

function buyUnit(code) {
  const u = UNIT_BY[code];
  if (!u) return;
  if (armyCount() >= armyCap()) return toast('الثكنة مليانة — طوّرها', true);
  if (state.credits < u.price) return toast('الرصيد مش كفاية', true);
  state.credits -= u.price;
  state.army[code] = (state.army[code] || 0) + 1;
  save(); renderHud();
  if (ucOpen) renderUnitScreen();
  toast('اتضافت وحدة ' + u.name + ' للجيش');
}
// ================= الخريطة =================
const canvas = $('#map');
const ctx = canvas.getContext('2d');
let DPR = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
const view = { scale: 1, ox: 0, oy: 0, w: 0, h: 0 };
// كاميرا الخريطة: زووم + سحب + قصور حركي (فوق نفس view عشان كل الرسم القديم يفضل زي ما هو)
const cam = { zoom: 1, px: 0, py: 0, vx: 0, vy: 0, fit: { s: 1, ox: 0, oy: 0 }, box: { x0: 0, x1: 0, y0: 0, y1: 0 } };
const ZOOM_MAX = 3;
const CX = (MAP_N - 1) * TILE_W / 2;          // إزاحة عشان الخريطة تبدأ من ٠

const isoX = (x, y) => (x - y) * TILE_W / 2 + CX;
const isoY = (x, y) => (x + y) * TILE_H / 2;

function hash(x, y) { const h = (x * 374761393 + y * 668265263) ^ 0x5bf03635; return ((h ^ (h >> 13)) >>> 0) / 4294967295; }

// ضوضاء ناعمة: بتعمل بقع كبيرة متصلة بدل ما كل مربع ياخد نوعه لوحده
function smoothNoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const sm = (u) => u * u * (3 - 2 * u);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  const u = sm(xf), v = sm(yf);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

const TERRAIN = [];
for (let y = 0; y < MAP_N; y++) {
  for (let x = 0; x < MAP_N; x++) {
    let t = 'grass';
    const ROAD_ROW = 5, ROAD_COL = 5;
    const n1 = smoothNoise(x * 0.40 + 3.7, y * 0.40 + 1.3);
    const n2 = smoothNoise(x * 0.85 + 11.2, y * 0.85 + 5.5);
    if (y === ROAD_ROW && x === ROAD_COL) t = 'road_cross';
    else if (y === ROAD_ROW) t = 'road';
    else if (x === ROAD_COL) t = 'road_v';
    else if (x >= 7 && y <= 2) t = 'water';
    else if (n1 > 0.37) t = 'desert';
    else if (n1 < 0.16 && n2 > 0.42) t = 'dirt';
    else if (n1 < 0.11) t = 'dirt';
    TERRAIN.push({ x, y, t });
  }
}

// صور التايلات والمباني (بتتحمّل لو موجودة، وإلا بنرسم بديل)
const IMG = {};

// بنقصّ الحواف الشفافة من الصورة عشان المبنى يقف على التايل بالظبط مش طاير ولا غرقان
function trimArt(img) {
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  let minX = c.width, minY = c.height, maxX = -1, maxY = -1;
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      if (d[(y * c.width + x) * 4 + 3] > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return { img, sx: 0, sy: 0, sw: img.width, sh: img.height };
  return { img, sx: minX, sy: minY, sw: maxX - minX + 1, sh: maxY - minY + 1 };
}

function loadArt(path, doTrim) {
  if (!path) return;
  const im = new Image();
  im.onerror = () => { IMG[path] = null; };
  im.onload = () => {
    // التايلات معيّنات جاهزة جوه الصورة، فبناخدها كاملة (القص بيقصّ المعين نفسه)
    if (doTrim === false) {
      // صورة التايل ٢٥٦×١٢٨ والمعين الحقيقي جواها ١٢٨×٦٤ في النص بالظبط
      IMG[path] = { img: im, sx: im.width * 0.25, sy: im.height * 0.25, sw: im.width * 0.5, sh: im.height * 0.5 };
      VAR.delete(path.split('/').pop().replace('.png', ''));
      ground = null;   // صورة جديدة وصلت → نعيد بناء كاش الأرض
      return;
    }
    try { IMG[path] = trimArt(im); }
    catch (e) { IMG[path] = { img: im, sx: 0, sy: 0, sw: im.width, sh: im.height }; }
    ground = null;
  };
  im.src = path;
}
Object.values(TILE_ART).forEach((p) => loadArt(p, false));

// ---------- نسخ متعددة من كل تايل (variants) عشان التكرار مايبانش ----------
// كل نسخة = انعكاس أفقي/رأسي + تعديل لون خفيف، ومفيش نسخة واحدة متكررة بنفس الموضع.
const VAR = new Map();
const TONE = ['none', 'brightness(1.07) saturate(1.05)', 'brightness(0.93) saturate(0.96)',
  'brightness(1.03) sepia(0.10) saturate(1.06)', 'brightness(0.97) hue-rotate(-6deg)', 'brightness(1.05) contrast(1.05)'];
function variantsOf(key) {
  if (VAR.has(key)) return VAR.get(key);
  const a = IMG[TILE_ART[key]];
  if (!a) { VAR.set(key, []); return []; }
  const out = [];
  for (let i = 0; i < 8; i++) {
    const cv = document.createElement('canvas');
    cv.width = a.sw; cv.height = a.sh;
    const g = cv.getContext('2d');
    try {
      // المية خامتها فيها حلقات واضحة بتتكرر — بنطمسها شوية فتبقى عمق مية مش نمط
      g.filter = key === 'water' ? 'blur(3px) saturate(1.15) brightness(' + (0.92 + (i % 3) * 0.06) + ')' : TONE[i % TONE.length];
    } catch (e) { /* متصفح قديم */ }
    g.save();
    g.translate(i & 1 ? cv.width : 0, i & 2 ? cv.height : 0);
    g.scale(i & 1 ? -1 : 1, i & 2 ? -1 : 1);
    const ov = key === 'water' ? 6 : 0;
    g.drawImage(a.img, a.sx, a.sy, a.sw, a.sh, -ov, -ov, cv.width + ov * 2, cv.height + ov * 2);
    g.restore();
    out.push(cv);
  }
  VAR.set(key, out);
  return out;
}

// بقع ملمس مأخوذة من نفس صورة التايل (مش رسم جديد) — بتكسر تكرار الخامة على التراب
function stampDetail(g, key, cx, cy, x, y) {
  const a = IMG[TILE_ART[key]];
  if (!a) return;
  for (let i = 0; i < 6; i++) {
    const h1 = hash(x * 11 + i * 3, y * 5 + 7), h2 = hash(x * 3 + i * 7, y * 9 + 1);
    const h3 = hash(x * 5 + i * 13, y * 17 + i);
    const sc = 0.14 + h3 * 0.34;
    const sw = a.sw * sc, sh = a.sh * sc;
    const sx = a.sx + h1 * (a.sw - sw) * 0.9, sy = a.sy + h2 * (a.sh - sh) * 0.9;
    const dw = sw * 1.9, dh = sh * 1.9;
    g.globalAlpha = 0.3 + h3 * 0.4;
    g.drawImage(a.img, sx, sy, sw, sh, cx + (h2 - 0.5) * 96 - dw / 2, cy + (h1 - 0.5) * 40 - dh / 2, dw, dh);
  }
  g.globalAlpha = 1;
}

// ملمس الأسفلت: خامة تراب حقيقية بنمط soft-light = حبيبات أسفلت + آثار كاوتش
function roadGrain(g, kind, cx, cy) {
  const d = IMG[TILE_ART.dirt];
  if (d) {
    g.save();
    g.globalCompositeOperation = 'soft-light';
    g.globalAlpha = 0.55;
    g.drawImage(d.img, d.sx, d.sy, d.sw, d.sh, cx - TILE_W / 2 - 1, cy - TILE_H / 2 - 1, TILE_W + 2, TILE_H + 2);
    g.restore();
  }
  if (kind === 'road_cross') return;
  const dir = kind === 'road' ? [TILE_W / 2, TILE_H / 2] : [-TILE_W / 2, TILE_H / 2];
  const len = Math.hypot(dir[0], dir[1]);
  const n = [-dir[1] / len, dir[0] / len];
  g.save();
  for (const k of [-13, 13]) {
    g.beginPath();
    g.moveTo(cx - dir[0] + n[0] * k, cy - dir[1] + n[1] * k);
    g.lineTo(cx + dir[0] + n[0] * k, cy + dir[1] + n[1] * k);
    g.strokeStyle = 'rgba(0,0,0,.13)';
    g.lineWidth = 9;
    g.stroke();
  }
  g.restore();
}

// معين بحواف متعرجة بدل الخط المستقيم — بيمنع الخط الشبكي بين التايلات
function wobblePath(g, cx, cy, w, h, seed, amp) {
  const N = 5;
  const pts = [];
  const side = (ax, ay, bx, by, k) => {
    for (let i = 0; i < N; i++) {
      const u = i / N;
      const px = ax + (bx - ax) * u, py = ay + (by - ay) * u;
      const nx = -(by - ay), ny = (bx - ax);
      const len = Math.hypot(nx, ny) || 1;
      const off = (hash(seed + k * 97 + i * 31, i * 7 + k) - 0.5) * 2 * amp;
      pts.push([px + (nx / len) * off, py + (ny / len) * off]);
    }
  };
  const T = [cx, cy - h / 2], R = [cx + w / 2, cy], B = [cx, cy + h / 2], L = [cx - w / 2, cy];
  side(T[0], T[1], R[0], R[1], 1);
  side(R[0], R[1], B[0], B[1], 2);
  side(B[0], B[1], L[0], L[1], 3);
  side(L[0], L[1], T[0], T[1], 4);
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
}
Object.values(BUILDINGS).forEach((b) => loadArt(b.art));

const TILE_COLORS = {
  grass: ['#3f4a2b', '#46522f', '#39442a'],
  desert: ['#5d5334', '#665a39', '#544b30'],
  dirt: ['#4a4030', '#524736', '#443b2c'],
  road: ['#3a3a2e', '#424236', '#35352a'],
  road_v: ['#3a3a2e', '#424236', '#35352a'],
  road_cross: ['#3a3a2e', '#424236', '#35352a'],
  water: ['#1f3a44', '#24424d', '#1b333c'],
};

function diamond(g, cx, cy, w, h) {
  g.beginPath();
  g.moveTo(cx, cy - h / 2);
  g.lineTo(cx + w / 2, cy);
  g.lineTo(cx, cy + h / 2);
  g.lineTo(cx - w / 2, cy);
  g.closePath();
}

function resize() {
  const r = canvas.getBoundingClientRect();
  DPR = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  canvas.width = Math.round(r.width * DPR);
  canvas.height = Math.round(r.height * DPR);
  view.w = r.width; view.h = r.height;
  const mapW = MAP_N * TILE_W;
  // الكادر بيتظبط على كل حاجة مهمة: المباني (بكامل ارتفاعها) + معسكر العدو
  const ys = [-9999, 9999];
  let top = 9999, bot = -9999;
  Object.values(BUILDINGS).forEach((b) => {
    const y = isoY(b.tile.x, b.tile.y);
    top = Math.min(top, y - 196); bot = Math.max(bot, y + 34);
  });
  const cy = isoY(ENEMY_CAMP.x, ENEMY_CAMP.y);
  top = Math.min(top, cy - 90); bot = Math.max(bot, cy + 44);
  const contentH = bot - top;
  const scaleX = view.w / mapW;
  const scaleY = view.h / contentH;
  view.scale = Math.min(scaleX, scaleY) * 0.99;
  view.ox = (view.w - mapW * view.scale) / 2;
  view.oy = (view.h - contentH * view.scale) / 2 - top * view.scale;
  cam.fit = { s: view.scale, ox: view.ox, oy: view.oy };
  cam.box = { x0: 0, x1: (MAP_N - 1) * TILE_W, y0: top, y1: bot };
  applyCam();
}

// ---------- كاميرا الخريطة ----------
function applyCam() {
  view.scale = cam.fit.s * cam.zoom;
  view.ox = cam.fit.ox + cam.px;
  view.oy = cam.fit.oy + cam.py;
  clampCam();
}

function clampCam() {
  if (cam.zoom <= 1.0001) {
    cam.zoom = 1; cam.px = 0; cam.py = 0;
    view.scale = cam.fit.s; view.ox = cam.fit.ox; view.oy = cam.fit.oy;
    return;
  }
  const s = view.scale, b = cam.box;
  const cw = (b.x1 - b.x0) * s, ch = (b.y1 - b.y0) * s;
  if (cw <= view.w) view.ox = (view.w - cw) / 2 - b.x0 * s;
  else view.ox = Math.min(-b.x0 * s, Math.max(view.w - b.x1 * s, view.ox));
  if (ch <= view.h) view.oy = (view.h - ch) / 2 - b.y0 * s;
  else view.oy = Math.min(-b.y0 * s, Math.max(view.h - b.y1 * s, view.oy));
  cam.px = view.ox - cam.fit.ox;
  cam.py = view.oy - cam.fit.oy;
}

// تقريب حوالين نقطة على الشاشة (بكسل داخل الـ canvas)
function zoomAt(sx, sy, factor) {
  const ns = Math.max(1, Math.min(ZOOM_MAX, cam.zoom * factor));
  if (Math.abs(ns - cam.zoom) < 0.0005) return;
  const wx = (sx - view.ox) / view.scale;
  const wy = (sy - view.oy) / view.scale;
  cam.zoom = ns;
  const s = cam.fit.s * ns;
  view.scale = s;
  view.ox = sx - wx * s;
  view.oy = sy - wy * s;
  cam.px = view.ox - cam.fit.ox;
  cam.py = view.oy - cam.fit.oy;
  clampCam();
}

function resetCam() { cam.zoom = 1; cam.px = 0; cam.py = 0; cam.vx = 0; cam.vy = 0; applyCam(); }

function toScreen(x, y) {
  return { x: view.ox + isoX(x, y) * view.scale, y: view.oy + isoY(x, y) * view.scale };
}

let ground = null;
const GROUND_PAD = 72;

function drawMap(g, t) {
  const s = view.scale;
  g.save();
  g.translate(view.ox, view.oy);
  g.scale(s, s);
  // قاعدة الهضبة
  g.fillStyle = '#0e1209';
  diamond(g, isoX((MAP_N - 1) / 2, (MAP_N - 1) / 2), isoY((MAP_N - 1) / 2, (MAP_N - 1) / 2) + 26, MAP_N * TILE_W + 46, MAP_N * TILE_H + 40);
  g.fill();
  g.strokeStyle = 'rgba(200,164,74,.16)'; g.lineWidth = 2; g.stroke();
  // الأرض بتترسم مرة واحدة في كاش (ثقيلة: تدرجات + دمج حواف) وبعد كده بنلزقها
  const gpx = groundPx(s);
  if (!ground || ground.px !== gpx) buildGround(s, gpx);
  if (ground) g.drawImage(ground.cv, ground.x, ground.y, ground.w, ground.h);
  drawWater(g, t);
  g.restore();
}

function groundPx(s) {
  return Math.max(0.4, Math.min(2.2, Math.round(s * DPR * 4) / 4));
}

function buildGround(s, gpx) {
  const px = gpx || s * DPR;
  const w = MAP_N * TILE_W + GROUND_PAD * 2, h = MAP_N * TILE_H + GROUND_PAD * 2;
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.ceil(w * px));
  cv.height = Math.max(1, Math.ceil(h * px));
  const g = cv.getContext('2d');
  g.scale(px, px);
  g.translate(GROUND_PAD, GROUND_PAD);
  drawGround(g);
  ground = { cv, s, px, x: -GROUND_PAD, y: -GROUND_PAD, w, h };
}

function drawGround(g) {
  for (let sum = 0; sum <= 2 * (MAP_N - 1); sum++) {
    for (let x = Math.max(0, sum - (MAP_N - 1)); x <= Math.min(MAP_N - 1, sum); x++) {
      const y = sum - x;
      const tile = TERRAIN.find((t) => t.x === x && t.y === y);
      const cx = isoX(x, y), cy = isoY(x, y);
      const art = IMG[TILE_ART[tile.t]];
      const under = ROAD_TILES.has(tile.t) ? IMG[TILE_ART.grass] : null;
      if (under) {
        g.save();
        wobblePath(g, cx, cy, TILE_W + 5, TILE_H + 5, x * 31 + y * 17, 4.5);
        g.clip();
        g.drawImage(under.img, under.sx, under.sy, under.sw, under.sh,
          cx - TILE_W / 2 - 1.5, cy - TILE_H / 2 - 1.5, TILE_W + 3, TILE_H + 3);
        g.restore();
      }
      const vs = variantsOf(tile.t);
      if (art && tile.t === 'water') {
        waterBase(g, tile, cx, cy);
      } else if (art) {
        const v = vs.length ? vs[Math.floor(hash(x * 7 + 3, y * 13 + 5) * vs.length) % vs.length] : null;
        g.save();
        wobblePath(g, cx, cy, TILE_W + 5, TILE_H + 5, x * 31 + y * 17, 4.5);
        g.clip();
        if (v) g.drawImage(v, cx - TILE_W / 2 - 1.5, cy - TILE_H / 2 - 1.5, TILE_W + 3, TILE_H + 3);
        else g.drawImage(art.img, art.sx, art.sy, art.sw, art.sh,
          cx - TILE_W / 2 - 1.5, cy - TILE_H / 2 - 1.5, TILE_W + 3, TILE_H + 3);
        if (tile.t === 'dirt' || tile.t === 'desert') stampDetail(g, tile.t, cx, cy, x, y);
        if (ROAD_TILES.has(tile.t)) roadGrain(g, tile.t, cx, cy);
        g.restore();
      } else {
        const cols = TILE_COLORS[tile.t] || TILE_COLORS.grass;
        const c = cols[Math.floor(hash(x, y) * cols.length)];
        diamond(g, cx, cy, TILE_W - 1.5, TILE_H - 1);
        g.fillStyle = c; g.fill();
      }
    }
  }
  blendEdges(g);
}

// ---------- دمج الحدود بين أنواع الأرض ----------
// بدل خط مستقيم بين النجيلة والترابي: قناع متعرج (noise mask) بيدخّل خامة الجار جوه التايل
const EDGE_DIRS = [
  { dx: 1, dy: 0, a: [TILE_W / 2, 0], b: [0, TILE_H / 2] },
  { dx: -1, dy: 0, a: [-TILE_W / 2, 0], b: [0, -TILE_H / 2] },
  { dx: 0, dy: 1, a: [0, TILE_H / 2], b: [-TILE_W / 2, 0] },
  { dx: 0, dy: -1, a: [0, -TILE_H / 2], b: [TILE_W / 2, 0] },
];
const SOFT_T = new Set(['grass', 'desert', 'dirt']);
const MASK = {};

function at(x, y) { return TERRAIN.find((t) => t.x === x && t.y === y) || null; }

// ضوضاء ناعمة (blobs) بتتحوّل لقناع شفافية
let NOISE = null;
function noiseCv() {
  if (NOISE) return NOISE;
  const c = document.createElement('canvas');
  c.width = 40; c.height = 20;
  const g = c.getContext('2d');
  const d = g.createImageData(40, 20);
  for (let i = 0; i < 40 * 20; i++) {
    const v = Math.random();
    d.data[i * 4] = 255; d.data[i * 4 + 1] = 255; d.data[i * 4 + 2] = 255;
    d.data[i * 4 + 3] = v > 0.34 ? 255 : Math.round(v * 420);
  }
  g.putImageData(d, 0, 0);
  NOISE = c;
  return c;
}

function edgeMask(dir, depth, soft) {
  const key = dir.dx + ',' + dir.dy + ',' + depth;
  if (MASK[key]) return MASK[key];
  const cv = document.createElement('canvas');
  cv.width = TILE_W; cv.height = TILE_H;
  const g = cv.getContext('2d');
  const mx = (dir.a[0] + dir.b[0]) / 2, my = (dir.a[1] + dir.b[1]) / 2;
  const nx = -mx, ny = -my;
  const nl = Math.hypot(nx, ny) || 1;
  const gx0 = TILE_W / 2 + mx, gy0 = TILE_H / 2 + my;
  const grd = g.createLinearGradient(gx0, gy0, gx0 + (nx / nl) * depth, gy0 + (ny / nl) * depth);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.65, 'rgba(255,255,255,0.55)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  diamond(g, TILE_W / 2, TILE_H / 2, TILE_W, TILE_H);
  g.clip();
  g.fillStyle = grd;
  g.fillRect(0, 0, TILE_W, TILE_H);
  // نعرّش القناع عشان الحد يبقى طبيعي مش خط
  g.globalCompositeOperation = 'destination-out';
  g.globalAlpha = soft ? 0.55 : 0.4;
  g.imageSmoothingEnabled = true;
  g.drawImage(noiseCv(), 0, 0, TILE_W, TILE_H);
  MASK[key] = cv;
  return cv;
}

function blendEdge(g, tile, dir, nb, depth, alpha, soft) {
  const art = IMG[TILE_ART[nb.t]];
  if (!art) return;
  const vs = variantsOf(nb.t);
  const v = vs.length ? vs[Math.floor(hash(tile.x * 7 + 3, tile.y * 13 + 5) * vs.length) % vs.length] : null;
  const cx = isoX(tile.x, tile.y), cy = isoY(tile.x, tile.y);
  const m = edgeMask(dir, depth, soft);
  if (!blendEdge.cv) { blendEdge.cv = document.createElement('canvas'); blendEdge.cv.width = TILE_W; blendEdge.cv.height = TILE_H; }
  const t2 = blendEdge.cv.getContext('2d');
  t2.clearRect(0, 0, TILE_W, TILE_H);
  if (v) t2.drawImage(v, 0, 0, TILE_W, TILE_H);
  else t2.drawImage(art.img, art.sx, art.sy, art.sw, art.sh, 0, 0, TILE_W, TILE_H);
  t2.globalCompositeOperation = 'destination-in';
  t2.drawImage(m, 0, 0);
  t2.globalCompositeOperation = 'source-over';
  g.save();
  g.globalAlpha = alpha;
  g.drawImage(blendEdge.cv, cx - TILE_W / 2, cy - TILE_H / 2);
  g.restore();
}

function blendEdges(g) {
  for (let y = 0; y < MAP_N; y++) {
    for (let x = 0; x < MAP_N; x++) {
      const tile = at(x, y);
      if (!tile || !SOFT_T.has(tile.t)) continue;
      EDGE_DIRS.forEach((d) => {
        const nb = at(x + d.dx, y + d.dy);
        if (!nb || !SOFT_T.has(nb.t) || nb.t === tile.t) return;
        blendEdge(g, tile, d, nb, 24, 0.98, false);
        blendEdge(g, tile, d, nb, 46, 0.62, true);
      });
    }
  }
}

// ---------- مية متحركة ----------
function diamondInto(g, cx, cy, w, h) {
  g.moveTo(cx, cy - h / 2);
  g.lineTo(cx + w / 2, cy);
  g.lineTo(cx, cy + h / 2);
  g.lineTo(cx - w / 2, cy);
  g.closePath();
}

function lakeBox() {
  const wet = TERRAIN.filter((z) => z.t === 'water');
  if (!wet.length) return null;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  wet.forEach((z) => {
    const cx = isoX(z.x, z.y), cy = isoY(z.x, z.y);
    x0 = Math.min(x0, cx - TILE_W / 2); x1 = Math.max(x1, cx + TILE_W / 2);
    y0 = Math.min(y0, cy - TILE_H / 2); y1 = Math.max(y1, cy + TILE_H / 2);
  });
  return { wet, x0, y0, x1, y1 };
}

// قاعدة المية (ثابتة): تدرّج عمق + خامة مموّهة شفافة
function waterBase(g, tile, cx, cy) {
  const lb = lakeBox();
  if (!lb) return;
  const dg = g.createLinearGradient(0, lb.y0, 0, lb.y1);
  dg.addColorStop(0, '#1d5566');
  dg.addColorStop(0.55, '#17434f');
  dg.addColorStop(1, '#0f3038');
  g.save();
  wobblePath(g, cx, cy, TILE_W + 5, TILE_H + 5, tile.x * 31 + tile.y * 17, 4.5);
  g.clip();
  g.fillStyle = dg;
  g.fillRect(cx - TILE_W / 2 - 2, cy - TILE_H / 2 - 2, TILE_W + 4, TILE_H + 4);
  const vv = variantsOf('water');
  const v = vv.length ? vv[Math.floor(hash(tile.x * 7 + 3, tile.y * 13 + 5) * vv.length) % vv.length] : null;
  if (v) {
    g.filter = 'blur(5px)';
    g.globalAlpha = 0.16;
    g.drawImage(v, cx - TILE_W / 2 - 1.5, cy - TILE_H / 2 - 1.5, TILE_W + 3, TILE_H + 3);
    g.filter = 'none';
    g.globalAlpha = 1;
  }
  g.restore();
}

// الموج (متحرك كل فريم): خطوط عبر البحيرة كلها + لمعات
function drawWater(g, t) {
  const lb = lakeBox();
  if (!lb) return;
  const { wet, x0, y0, x1, y1 } = lb;
  g.save();
  g.beginPath();
  wet.forEach((z) => diamondInto(g, isoX(z.x, z.y), isoY(z.x, z.y), TILE_W + 3, TILE_H + 3));
  g.clip();
  const ph = t / 1000;
  for (let i = 0, yy = y0; yy < y1; yy += 7, i++) {
    const drift = ((ph * 9 + i * 3.7) % 60) - 30;
    g.beginPath();
    for (let px = x0; px <= x1 + 8; px += 8) {
      const u = (px - x0) / 26;
      const py = yy + Math.sin(u + ph * 1.3 + i * 0.9) * 2.2 + Math.sin(u * 0.37 - ph * 0.7) * 3.4 + drift * 0.12;
      if (px === x0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    const a = 0.08 + 0.16 * (0.5 + 0.5 * Math.sin(ph * 2 + i * 1.7));
    g.strokeStyle = i % 3 === 0 ? 'rgba(214,240,250,' + a.toFixed(3) + ')' : 'rgba(8,28,38,' + (a * 0.85).toFixed(3) + ')';
    g.lineWidth = i % 3 === 0 ? 2.0 : 1.3;
    g.stroke();
  }
  for (let i = 0; i < 26; i++) {
    const hx = hash(i * 7 + 1, i * 13 + 5), hy = hash(i * 3 + 9, i * 11 + 2);
    const tw = 0.5 + 0.5 * Math.sin(ph * 2.2 + i * 1.9);
    if (tw < 0.55) continue;
    g.globalAlpha = (tw - 0.55) * 0.55;
    g.fillStyle = '#dff4ff';
    g.fillRect(x0 + hx * (x1 - x0), y0 + hy * (y1 - y0), 2.2, 1.4);
  }
  g.globalAlpha = 1;
  g.restore();
}

// ---------- رسم المباني ----------
function buildingScreen(code) {
  const b = BUILDINGS[code];
  return toScreen(b.tile.x, b.tile.y);
}

// نسخة من صورة المبنى مدفّية شوية عشان تركب على ألوان الأرض ومتبانش ملزوقة
const GRADED = {};
function gradedArt(path) {
  if (GRADED[path]) return GRADED[path];
  const a = IMG[path];
  if (!a) return null;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(a.sw));
  c.height = Math.max(1, Math.round(a.sh));
  const x = c.getContext('2d');
  x.drawImage(a.img, a.sx, a.sy, a.sw, a.sh, 0, 0, c.width, c.height);
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = 'rgba(124,96,50,.20)';    // دفء الضوء
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = 'rgba(16,18,10,.10)';     // خفض التباين
  x.fillRect(0, 0, c.width, c.height);
  GRADED[path] = c;
  return c;
}

// نسخة سودة مصغّرة 1/8 بنفس شكل المبنى — لما تتكبّر بتطلع ظل ناعم من غير ctx.filter
const SILH = {};
function shadowArt(path) {
  if (SILH[path]) return SILH[path];
  const a = IMG[path];
  if (!a) return null;
  const w = Math.max(1, Math.round(a.sw / 8));
  const h = Math.max(1, Math.round(a.sh / 8));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = true;
  x.imageSmoothingQuality = 'high';
  x.drawImage(a.img, a.sx, a.sy, a.sw, a.sh, 0, 0, w, h);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = '#0b0c07';
  x.fillRect(0, 0, w, h);
  SILH[path] = c;
  return c;
}

function shadowArtOld(path) {
  if (SILH[path]) return SILH[path];
  const a = IMG[path];
  if (!a) return null;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(a.sw));
  c.height = Math.max(1, Math.round(a.sh));
  const x = c.getContext('2d');
  x.drawImage(a.img, a.sx, a.sy, a.sw, a.sh, 0, 0, c.width, c.height);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = '#0b0c07';
  x.fillRect(0, 0, c.width, c.height);
  SILH[path] = c;
  return c;
}

function drawBuilding(g, code, t) {
  const b = BUILDINGS[code];
  const p = toScreen(b.tile.x, b.tile.y);
  const s = view.scale;
  const h = (code === 'BARRACKS' ? 138 : 150) * s;   // ارتفاع المبنى على الشاشة
  const art = IMG[b.art];
  const w = art ? h * ((art.sw / art.sh) || 1) : 96 * s;
  g.save();
  if (art) {
    // ظل بشكل المبنى نفسه، مزحلق لتحت وجوه، ومنعّم — بيثبّته على الأرض
    const sh = shadowArt(b.art);
    if (sh) {
      g.globalAlpha = 0.62;
      g.drawImage(sh, p.x - w / 2 + 11 * s, p.y - h + 15 * s, w, h);
      g.globalAlpha = 1;
    }
  } else {
    g.globalAlpha = 0.35;
    g.fillStyle = '#000';
    diamond(g, p.x, p.y + 4 * s, 92 * s, 44 * s); g.fill();
    g.globalAlpha = 1;
  }
  if (art) {
    const graded = gradedArt(b.art);
    g.drawImage(graded, p.x - w / 2, p.y - h, w, h);
  } else {
    drawBuildingShape(g, code, p.x, p.y, h);
  }
  // توهج اختياري للثكنة وقت المعركة
  if (code === 'BARRACKS' && battle.active) {
    g.globalAlpha = 0.18 + 0.12 * Math.sin(t / 220);
    g.fillStyle = '#c8a44a';
    diamond(g, p.x, p.y, 110 * s, 54 * s); g.fill();
    g.globalAlpha = 1;
  }
  g.restore();
}

function drawBuildingLabel(g, code) {
  const b = BUILDINGS[code], s = view.scale;
  const p = buildingScreen(code);
  g.save();
  g.font = `700 ${Math.round(11 * Math.max(0.85, s * 1.6))}px Cairo, sans-serif`;
  g.textAlign = 'center';
  const tw = g.measureText(b.name).width + 14;
  g.fillStyle = 'rgba(8,9,6,.88)';
  g.fillRect(p.x - tw / 2, p.y + 12 * s, tw, 17);
  g.strokeStyle = 'rgba(200,164,74,.55)'; g.lineWidth = 1;
  g.strokeRect(p.x - tw / 2 + .5, p.y + 12 * s + .5, tw - 1, 16);
  g.fillStyle = '#d8b45c';
  g.fillText(b.name, p.x, p.y + 24 * s);
  g.restore();
}

function drawBuildingShape(g, code, x, y, h) {
  const s = view.scale;
  const w = 96 * s, bh = h * 0.62;
  const col = code === 'MINE' ? ['#5a4a2c', '#6d5934', '#42361f']
    : code === 'FACTORY' ? ['#3e4247', '#4c5157', '#2c3034']
    : ['#3b4a32', '#48593c', '#2c3826'];
  // جسم
  g.fillStyle = col[0];
  g.beginPath();
  g.moveTo(x - w / 2, y);
  g.lineTo(x - w / 2, y - bh);
  g.lineTo(x, y - bh - w * 0.28);
  g.lineTo(x + w / 2, y - bh);
  g.lineTo(x + w / 2, y);
  g.lineTo(x, y + w * 0.18);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1; g.stroke();
  // وش أمامي
  g.fillStyle = col[1];
  g.beginPath();
  g.moveTo(x - w / 2, y);
  g.lineTo(x, y + w * 0.18);
  g.lineTo(x + w / 2, y);
  g.lineTo(x + w / 2, y - bh * 0.5);
  g.lineTo(x, y - bh * 0.5 + w * 0.16);
  g.lineTo(x - w / 2, y - bh * 0.5);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(200,164,74,.35)';
  g.beginPath(); g.moveTo(x - w / 2, y - bh * 0.5); g.lineTo(x, y - bh * 0.5 + w * 0.16); g.lineTo(x + w / 2, y - bh * 0.5); g.stroke();

  if (code === 'MINE') {
    // برج رفع
    g.strokeStyle = '#c8a44a'; g.lineWidth = 2.5 * s;
    g.beginPath();
    g.moveTo(x - 10 * s, y - bh - 6 * s); g.lineTo(x, y - bh - 40 * s); g.lineTo(x + 10 * s, y - bh - 6 * s);
    g.stroke();
    g.beginPath(); g.moveTo(x, y - bh - 40 * s); g.lineTo(x + 20 * s, y - bh - 34 * s); g.stroke();
    g.fillStyle = '#c8a44a';
    g.fillRect(x - 4 * s, y - bh * 0.35, 8 * s, 12 * s);
  } else if (code === 'FACTORY') {
    // مدخنتين ودخان
    g.fillStyle = '#2c3034';
    g.fillRect(x - 26 * s, y - bh - 26 * s, 11 * s, 30 * s);
    g.fillRect(x + 14 * s, y - bh - 34 * s, 9 * s, 38 * s);
    g.fillStyle = 'rgba(200,200,200,.13)';
    for (let i = 0; i < 3; i++) {
      const t = (Date.now() / 900 + i) % 3;
      g.beginPath(); g.arc(x - 20 * s + t * 6 * s, y - bh - 34 * s - t * 14 * s, (4 + t * 3) * s, 0, 7); g.fill();
    }
    g.fillStyle = '#c8a44a';
    g.fillRect(x - w / 2 + 6 * s, y - bh * 0.42, 10 * s, 10 * s);
  } else {
    // ثكنة: علم وسلاح
    g.strokeStyle = '#c8a44a'; g.lineWidth = 2 * s;
    g.beginPath(); g.moveTo(x + 26 * s, y - bh * 0.5); g.lineTo(x + 26 * s, y - bh * 0.5 - 30 * s); g.stroke();
    g.fillStyle = '#c0574a';
    g.beginPath(); g.moveTo(x + 26 * s, y - bh * 0.5 - 30 * s); g.lineTo(x + 44 * s, y - bh * 0.5 - 25 * s); g.lineTo(x + 26 * s, y - bh * 0.5 - 20 * s); g.closePath(); g.fill();
    g.fillStyle = '#0d100a';
    g.fillRect(x - 12 * s, y - bh * 0.36, 24 * s, 14 * s);
  }
}

// ---------- خيمة العدو ----------
function drawEnemyCamp(g, t) {
  const p = toScreen(ENEMY_CAMP.x, ENEMY_CAMP.y);
  const s = view.scale;
  const pulse = 0.5 + 0.5 * Math.sin(t / 500);
  g.save();
  // أرض المعسكر (تراب مدكوك)
  g.globalAlpha = 0.55;
  g.fillStyle = '#5b4f34';
  diamond(g, p.x, p.y + 2 * s, 118 * s, 58 * s);
  g.fill();
  g.globalAlpha = 1;
  // خيمة isometric: وجهين + مدخل + عمود علم
  const bw = 42 * s, bh = 20 * s, hgt = 52 * s;
  const B = p.y, T = p.y - hgt;
  // الوجه اليسار (فاتح)
  g.beginPath();
  g.moveTo(p.x - bw, B); g.lineTo(p.x, B + bh); g.lineTo(p.x, T); g.closePath();
  g.fillStyle = '#7d7554'; g.fill();
  // الوجه اليمين (غامق)
  g.beginPath();
  g.moveTo(p.x + bw, B); g.lineTo(p.x, B + bh); g.lineTo(p.x, T); g.closePath();
  g.fillStyle = '#565040'; g.fill();
  // خط الحرف + شريط أحمر على الحرف
  g.strokeStyle = 'rgba(30,26,18,.55)'; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(p.x, T); g.lineTo(p.x, B + bh); g.stroke();
  g.strokeStyle = 'rgba(192,87,74,' + (0.5 + pulse * 0.4).toFixed(2) + ')';
  g.lineWidth = 2;
  g.beginPath(); g.moveTo(p.x, T + 6 * s); g.lineTo(p.x, B + bh - 4 * s); g.stroke();
  // مدخل غامق
  g.fillStyle = '#221c14';
  g.beginPath();
  g.moveTo(p.x - 8 * s, B + bh - 2 * s);
  g.lineTo(p.x, B + bh + 3 * s);
  g.lineTo(p.x + 8 * s, B + bh - 2 * s);
  g.lineTo(p.x, B + bh - 20 * s);
  g.closePath(); g.fill();
  // أكياس رمل على الأطراف
  g.fillStyle = '#8a7d55';
  for (let i = 0; i < 5; i++) {
    const u = (i - 2) * 0.42;
    const bx = p.x + u * bw * 1.5, by = B + bh * (1 - Math.abs(u) * 0.55) + 2 * s;
    g.beginPath();
    g.ellipse(bx, by, 7 * s, 4 * s, 0, 0, Math.PI * 2);
    g.fill();
  }
  // عمود العلم
  g.strokeStyle = '#3a352a'; g.lineWidth = 2 * s;
  g.beginPath(); g.moveTo(p.x, T); g.lineTo(p.x, T - 26 * s); g.stroke();
  // علم العدو بيرفرف
  g.beginPath();
  const fy = T - 26 * s, fw = 26 * s, fh = 13 * s;
  g.moveTo(p.x, fy);
  for (let i = 0; i <= 6; i++) {
    const u = i / 6;
    g.lineTo(p.x + u * fw, fy + Math.sin(t / 220 + u * 3.6) * 2.4 * s);
  }
  for (let i = 6; i >= 0; i--) {
    const u = i / 6;
    g.lineTo(p.x + u * fw, fy + fh + Math.sin(t / 220 + u * 3.6 + 0.6) * 2.6 * s);
  }
  g.closePath();
  g.fillStyle = '#8f2f26'; g.fill();
  g.restore();
}

// ================= المعركة المتحركة =================
const battle = { active: false, units: [], fx: [], over: false, overAt: 0, startedAt: 0, result: null };
const RANGE = 0.55, SPEED = 1.15, ATK_EVERY = 0.8;

// تشكيل المعركة: جيشنا تحت/شمال، العدو فوق/يمين، صفوف منتظمة بمسافات
// (u = عرض الشاشة/٢، v = ارتفاع الشاشة/٢) وبعدها نرجع للتايل: x = u+v ، y = v-u
const FORM = {
  ours:  { u: -1.9, v: 4.8, du: 0.95, dv: 0.86 },   // تحت-شمال
  enemy: { u:  1.8, v: 3.0, du: 0.95, dv: -0.86 },  // فوق-يمين
};
function spawnPoint(side, i, n) {
  const f = FORM[side] || FORM.ours;
  const cols = 4;
  const c = i % cols, r = Math.floor(i / cols);
  const u = f.u + (c - (cols - 1) / 2) * f.du;
  const v = f.v + r * f.dv;
  return { x: u + v, y: v - u };
}

function makeUnit(side, code, i, n) {
  const u = UNIT_BY[code] || UNITS[0];
  const p = spawnPoint(side, i, n);
  const hp = (120 + u.stat * 2.0) * (side === 'ours' ? 1.15 : 1.0);
  return {
    id: side + i + '-' + Math.random().toString(36).slice(2, 6),
    side, code, name: u.name, color: side === 'ours' ? u.color : '#a8544a',
    shape: u.shape, stat: u.stat,
    x: p.x, y: p.y, hp, maxHp: hp,
    atkAt: Math.random() * 0.5, dead: false, deathT: 0, hitAt: 0, lunge: 0,
  };
}

function startBattle() {
  if (battle.active) return;
  preloadBattleArt();
  const ours = [];
  let i = 0;
  Object.entries(state.army).forEach(([code, n]) => { for (let k = 0; k < n; k++) ours.push(makeUnit('ours', code, i++, armyCount())); });
  if (!ours.length) return toast('مفيش وحدات — اشتري من الثكنة', true);

  const myPower = armyPower() || 1;
  const targetPower = myPower * (0.6 + Math.random() * 0.3);
  const enemies = [];
  let p = 0, guard = 0;
  while (p < targetPower && guard++ < 60) {
    const u = UNITS[Math.floor(Math.random() * UNITS.length)];
    if (p + u.stat > targetPower * 1.6 && enemies.length >= 9) break;
    enemies.push(makeUnit('enemy', u.code, enemies.length, 6));
    p += u.stat;
  }
  battle.units = ours.concat(enemies);
  battle.active = true; battle.over = false; battle.overAt = 0; battle.result = null;
  battle.startedAt = performance.now(); battle.fx = [];
  closePanels();
  renderHud();
  toast('المعركة بدأت — ' + ours.length + ' ضد ' + enemies.length);
}

function alive(side) { return battle.units.filter((u) => u.side === side && !u.dead); }

function updateBattle(dt, t) {
  // حركة وإصابة
  for (const u of battle.units) {
    if (u.dead) { u.deathT += dt; continue; }
    const foes = alive(u.side === 'ours' ? 'enemy' : 'ours');
    if (!foes.length) continue;
    let near = foes[0], nd = 1e9;
    for (const f of foes) { const d = Math.hypot(f.x - u.x, f.y - u.y); if (d < nd) { nd = d; near = f; } }
    if (nd > RANGE) {
      const sp = SPEED * (u.shape === 'air' || u.shape === 'airdef' ? 1.35 : u.shape === 'sea' ? 0.75 : 1);
      // مطاردة أقرب عدو على طول — عشان الطرفين يتلاقوا في نص الخريطة ومستناش حد يعلق
      const goal = near;
      const gdx = goal.x - u.x, gdy = goal.y - u.y;
      const gd = Math.hypot(gdx, gdy) || 1;
      u.x += gdx / gd * sp * dt;
      u.y += gdy / gd * sp * dt;
      u.moving = true;
    } else {
      u.moving = false;
      u.atkAt += dt;
      if (u.atkAt >= ATK_EVERY) {
        u.atkAt = 0;
        u.lunge = 1;
        const dmg = Math.round(6 + u.stat * 0.32 + (Math.random() - 0.5) * 8);
        near.hp -= dmg;
        near.hitAt = 0.25;
        battle.fx.push({ type: 'dmg', x: near.x + (Math.random() - 0.5) * 0.25, y: near.y + (Math.random() - 0.5) * 0.25, text: '-' + dmg, t: 0, life: 0.9, side: u.side });
        battle.fx.push({ type: 'spark', x: near.x, y: near.y, t: 0, life: 0.28 });
        if (near.hp <= 0 && !near.dead) {
          near.dead = true; near.deathT = 0;
          battle.fx.push({ type: 'dmg', x: near.x, y: near.y, text: '☠', t: 0, life: 1.1, side: near.side });
        }
      }
    }
    u.lunge = Math.max(0, u.lunge - dt * 4);
    u.hitAt = Math.max(0, (u.hitAt || 0) - dt);
  }
  // تباعد بسيط عشان الوحدات متتراكبش
  const live = battle.units.filter((u) => !u.dead);
  for (let i = 0; i < live.length; i++) {
    for (let j = i + 1; j < live.length; j++) {
      const a = live[i], b = live[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 0.001;
      if (d < 0.44) {
        const push = (0.44 - d) * dt * 7;
        a.x -= dx / d * push; a.y -= dy / d * push;
        b.x += dx / d * push; b.y += dy / d * push;
      }
    }
  }
  // المؤثرات
  for (const f of battle.fx) f.t += dt;
  battle.fx = battle.fx.filter((f) => f.t < f.life);

  // نهاية
  if (!battle.over) {
    const o = alive('ours').length, e = alive('enemy').length;
    if (o === 0 || e === 0) { battle.over = true; battle.overAt = t; battle.result = e === 0 ? 'win' : 'lose'; }
    // سقف زمني: لو المعركة طوّلت نحسمها بنسبة الصحة الباقية — عشان المعركة متعلقش
    else if (t - battle.startedAt > 75000) {
      const hpOf = (side) => battle.units.filter((u) => u.side === side && !u.dead).reduce((a, u) => a + Math.max(0, u.hp), 0);
      const ho = hpOf('ours'), he = hpOf('enemy');
      battle.over = true; battle.overAt = t; battle.result = ho >= he ? 'win' : 'lose';
    }
  } else if (t - battle.overAt > 900) {
    finishBattle();
  }
}

function finishBattle() {
  const win = battle.result === 'win';
  // اللي مات من وحداتنا بيتشال من الجيش
  const lost = {};
  battle.units.filter((u) => u.side === 'ours' && u.dead).forEach((u) => { lost[u.code] = (lost[u.code] || 0) + 1; });
  Object.entries(lost).forEach(([c, n]) => { state.army[c] = Math.max(0, (state.army[c] || 0) - n); });
  let loot = 0, iron = 0;
  if (win) {
    const enemyPower = battle.units.filter((u) => u.side === 'enemy').reduce((s, u) => s + u.stat, 0);
    loot = Math.round(enemyPower * 12000 + minePerHour() * IRON_PRICE * 0.5);
    iron = Math.round(enemyPower * 18);
    state.credits += loot; state.iron += iron; state.wins += 1;
    toast('انتصار! غنيمة ' + fmt(loot) + ' رصيد + ' + fmt(iron) + ' طن حديد');
  } else {
    state.losses += 1;
    toast('خسارة — خسرت ' + Object.values(lost).reduce((a, b) => a + b, 0) + ' وحدة', true);
  }
  battle.active = false;
  save(); renderHud();
  setTimeout(() => { battle.units = []; battle.fx = []; }, 400);
}

// ---------- رسم الوحدات ----------
// صور الوحدات الحقيقية (نفس اللي في كارت الوحدة) — بنستخدمها في المعركة بدل المكعبات
const ART_OF = {};
CARDS.forEach((c) => { if (c.art) ART_OF[c.code] = c.art; });
Object.entries(UNIT_ART).forEach(([code, p]) => { if (p) ART_OF[code] = p; });
let battleArtLoaded = false;
function loadSprite(path) {
  if (!path || IMG[path]) return;
  const im = new Image();
  im.onerror = () => { IMG[path] = null; };
  im.onload = () => {
    try { IMG[path] = trimArt(im); }
    catch (e) { IMG[path] = { img: im, sx: 0, sy: 0, sw: im.width, sh: im.height }; }
  };
  im.src = path;
}
function preloadBattleArt() {
  if (battleArtLoaded) return;
  battleArtLoaded = true;
  Object.values(ART_OF).forEach(loadSprite);
  Object.entries(CUT_ART).forEach(([code, src]) => loadCutSprite(code, src));
}
const SPRITE_CACHE = {};
// نسخ شفافة للوحدات (خلفية مقصوصة) — أول ٨ أنواع من المولّد
const CUT_ART = {
  'INF-A05': 'cut-infantry.png',
  'ARM-C01': 'cut-tank.png',
  'ART-R04': 'cut-artillery.png',
  'ADF-G05': 'cut-airdef.png',
  'AIR-F02': 'cut-fighter.png',
  'AIR-B02': 'cut-bomber.png',
  'AIR-I01': 'cut-transport.png',
  'AIR-S05': 'cut-recon.png',
};
const CUT_OF = {};          // code → canvas جاهز
// لو الوحدة ملهاش رندر مقصوص، بنستخدم أقرب نوع من التمانية (نفس صور العدو كمان)
const CUT_BY_SHAPE = { inf: 'INF-A05', mis: 'ART-R04', air: 'AIR-F02', airdef: 'ADF-G05', sea: 'AIR-I01', tank: 'ARM-C01' };
function loadCutSprite(code, src) {
  const im = new Image();
  im.onload = () => {
    const c = document.createElement('canvas');
    c.width = im.naturalWidth; c.height = im.naturalHeight;
    c.getContext('2d').drawImage(im, 0, 0);
    CUT_OF[code] = c;
  };
  im.onerror = () => { CUT_OF[code] = null; };
  im.src = src;
}

function battleSprite(u) {
  const path = ART_OF[u.code];
  if (!path) return null;
  // لو فيه نسخة شفافة للوحدة دي نستخدمها زي ما هي (بدون قص ولا ماسك)
  if (CUT_OF[u.code]) return CUT_OF[u.code];
  // غير كده: أقرب نوع من التمانية حسب شكل الوحدة (للطرفين)
  const byShape = CUT_BY_SHAPE[u.shape];
  if (byShape && CUT_OF[byShape]) return CUT_OF[byShape];
  const a = IMG[path];
  if (!a || !a.img || !a.img.naturalWidth) return null;
  if (SPRITE_CACHE[path]) return SPRITE_CACHE[path];
  const S = 256;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const g = c.getContext('2d');
  // الرندرات صور هنجر كاملة (مفيش شفافية)، فبناخد وسطها اللي فيه الوحدة
  const csx = a.sx + a.sw * 0.30, csy = a.sy + a.sh * 0.33;
  const csw = a.sw * 0.40, csh = a.sh * 0.38;
  g.drawImage(a.img, csx, csy, csw, csh, 0, 0, S, S);
  // حواف ناعمة بدل المستطيل الحاد
  g.globalCompositeOperation = 'destination-in';
  const grd = g.createRadialGradient(S * 0.5, S * 0.55, S * 0.22, S * 0.5, S * 0.55, S * 0.5);
  grd.addColorStop(0, 'rgba(0,0,0,1)');
  grd.addColorStop(0.62, 'rgba(0,0,0,1)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, S, S);
  SPRITE_CACHE[path] = c;
  return c;
}

function unitSprite(u) {
  const path = ART_OF[u.code];
  if (!path) return null;
  const a = IMG[path];
  return (a && a.img && a.img.naturalWidth) ? a : null;
}

function drawUnit(g, u, t) {
  const p = toScreen(u.x, u.y);
  const s = view.scale;
  const size = (u.shape === 'air' || u.shape === 'airdef' ? 15 : 17) * Math.min(1.3, Math.max(0.9, s * 2.0));
  const lift = u.shape === 'air' || u.shape === 'airdef' ? 26 * s : 0;
  const fade = u.dead ? Math.max(0, 1 - u.deathT / 0.6) : 1;
  if (fade <= 0) return;
  g.save();
  g.globalAlpha = fade;
  // ظل
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.beginPath(); g.ellipse(p.x, p.y, size * 0.7, size * 0.32, 0, 0, 7); g.fill();
  const cx = p.x, cy = p.y - lift - (u.lunge > 0 ? 3 : 0) - (u.dead ? u.deathT * 10 : 0);
  g.translate(cx, cy);
  // الوحدة بصورتها بس — من غير دايرة ولا إطار
  const sp = battleSprite(u);
  const hh = size * 2.1;
  if (sp) {
    let ww = hh * (sp.width / Math.max(1, sp.height));
    const maxW = size * 4.6;
    if (ww > maxW) ww = maxW;
    g.save();
    if (u.side === 'enemy') g.scale(-1, 1);
    g.drawImage(sp, -ww / 2, -hh * 0.86, ww, hh);
    g.restore();
    if (u.hitAt > 0) {
      g.globalAlpha = Math.min(0.55, u.hitAt * 1.8) * fade;
      g.fillStyle = '#fff';
      g.beginPath(); g.ellipse(0, -hh * 0.34, ww * 0.34, hh * 0.3, 0, 0, 7); g.fill();
      g.globalAlpha = fade;
    }
    // خط رفيع تحت الصورة بلون الفريق (بدل الإطار)
    g.strokeStyle = u.side === 'ours' ? '#93c46b' : '#c0574a';
    g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(-ww * 0.32, hh * 0.26); g.lineTo(ww * 0.32, hh * 0.26); g.stroke();
  } else {
    // وحدات لسه مستنية رندر: شكل مؤقت بسيط
    const rr = size * 0.55;
    g.fillStyle = u.hitAt > 0 ? '#fff' : (u.side === 'ours' ? (u.color || '#7d8f5a') : '#a8544a');
    g.beginPath(); g.arc(0, 0, rr, 0, 7); g.fill();
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.beginPath(); g.arc(0, 0, rr * 0.34, 0, 7); g.fill();
  }
  g.restore();

  // شريط الصحة
  if (!u.dead) {
    const w = size * 1.65, hpw = Math.max(0, u.hp / u.maxHp);
    const by = cy + size * 0.95;
    g.fillStyle = 'rgba(0,0,0,.65)';
    g.fillRect(cx - w / 2, by, w, 3.2);
    g.fillStyle = u.side === 'ours' ? '#8a9a5b' : '#c0574a';
    g.fillRect(cx - w / 2, by, w * hpw, 3.2);
  }
}

function drawFx(g) {
  for (const f of battle.fx) {
    const p = toScreen(f.x, f.y);
    const k = f.t / f.life;
    if (f.type === 'dmg') {
      g.globalAlpha = 1 - k;
      g.font = '800 13px Cairo, sans-serif';
      g.textAlign = 'center';
      g.fillStyle = f.side === 'ours' ? '#e8d27a' : '#e07a6a';
      g.fillText(f.text, p.x, p.y - 34 - k * 26);
      g.globalAlpha = 1;
    } else if (f.type === 'spark') {
      g.globalAlpha = 1 - k;
      g.strokeStyle = '#ffd98a'; g.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * Math.PI * 2 + k * 2;
        const r = 6 + k * 16;
        g.beginPath();
        g.moveTo(p.x + Math.cos(a) * 4, p.y - 18 + Math.sin(a) * 4);
        g.lineTo(p.x + Math.cos(a) * r, p.y - 18 + Math.sin(a) * r);
        g.stroke();
      }
      g.globalAlpha = 1;
    }
  }
}


// ================= حياة على الخريطة (عربيات، ناس، دخان، أعلام) =================
const amb = { cars: [], people: [], smoke: [], ready: false, lastSmoke: 0 };

function initAmbient() {
  const CAR_COLORS = ['#b8443a', '#3f5f8c', '#8a7c3c', '#6a6a6a', '#7b4a6a', '#3f6b52', '#cfc9b6'];
  amb.cars = [];
  for (let i = 0; i < 8; i++) {
    const vertical = i % 2 === 1;
    amb.cars.push({
      vertical,
      dir: i < 4 ? 1 : -1,
      t: Math.random(),
      speed: 0.05 + Math.random() * 0.035,
      color: CAR_COLORS[i % CAR_COLORS.length],
      truck: Math.random() > 0.72,
    });
  }
  amb.people = [];
  for (let i = 0; i < 16; i++) {
    const vertical = i % 2 === 1;
    amb.people.push({
      vertical,
      dir: i % 4 < 2 ? 1 : -1,
      t: Math.random(),
      speed: 0.014 + Math.random() * 0.012,
      side: (i % 4 < 2 ? 1 : -1) * (0.56 + Math.random() * 0.10),
      phase: Math.random() * 6.283,
      shirt: ['#6d5a3c', '#3f4d5c', '#5c4a4a', '#4a5c46', '#5a4f6b', '#7a6a4a'][i % 6],
    });
  }
  amb.smoke = [];
  amb.ready = true;
}

// مكان على الطريق: الصف 5 (أفقي) أو العمود 5 (رأسي)
function roadPos(vertical, dir, t, side) {
  const L = MAP_N - 1;
  const along = dir > 0 ? t * L : (1 - t) * L;
  const off = side * (dir > 0 ? 1 : -1);
  return vertical
    ? { x: 5 + off, y: along }
    : { x: along, y: 5 + off };
}

function updateAmbient(dt, t) {
  if (!amb.ready) initAmbient();
  for (const c of amb.cars) { c.t += c.speed * dt; if (c.t > 1) c.t -= 1; }
  for (const p of amb.people) { p.t += p.speed * dt; if (p.t > 1) p.t -= 1; }

  // دخان من مدخنة المصنع
  const sc = view.scale;
  if (t - amb.lastSmoke > 220) {
    amb.lastSmoke = t;
    const b = buildingScreen('FACTORY');
    amb.smoke.push({
      x: b.x + 34 * sc + (Math.random() - 0.5) * 6 * sc,
      y: b.y - 150 * sc,
      age: 0, life: 3.2 + Math.random() * 1.4,
      r: (5 + Math.random() * 5) * sc,
      vx: (8 + Math.random() * 10) * sc,
      vy: -(16 + Math.random() * 10) * sc,
    });
  }
  for (const p of amb.smoke) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += 6 * sc * dt; }
  amb.smoke = amb.smoke.filter((p) => p.age < p.life);
}

function drawCar(g, c) {
  const pos = roadPos(c.vertical, c.dir, c.t, 0.17);
  const s = toScreen(pos.x, pos.y);
  const sc = view.scale;
  const dx = c.vertical ? -TILE_W / 2 : TILE_W / 2;
  const dy = TILE_H / 2;
  const ang = Math.atan2(c.dir * dy, c.dir * dx);
  const len = (c.truck ? 26 : 17) * sc, wid = (c.truck ? 13 : 12) * sc;
  g.save();
  g.translate(s.x, s.y);
  g.rotate(ang);
  // ظل
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.beginPath(); g.ellipse(1.5 * sc, 1.5 * sc, len * 0.55, wid * 0.62, 0, 0, 7); g.fill();
  // جسم
  g.fillStyle = c.color;
  g.fillRect(-len / 2, -wid / 2, len, wid);
  // كابينة
  const cabW = c.truck ? len * 0.34 : len * 0.46;
  g.fillStyle = 'rgba(255,255,255,.18)';
  g.fillRect(-cabW / 2, -wid / 2 + 1.4 * sc, cabW, wid - 2.8 * sc);
  g.fillStyle = 'rgba(20,26,32,.55)';
  g.fillRect(-cabW / 2 + 1.2 * sc, -wid / 2 + 2.4 * sc, cabW - 2.4 * sc, wid - 4.8 * sc);
  // عجل
  g.fillStyle = 'rgba(12,12,12,.85)';
  g.fillRect(-len * 0.34, -wid / 2 - 1 * sc, 4 * sc, 2 * sc);
  g.fillRect(-len * 0.34, wid / 2 - 1 * sc, 4 * sc, 2 * sc);
  g.fillRect(len * 0.22, -wid / 2 - 1 * sc, 4 * sc, 2 * sc);
  g.fillRect(len * 0.22, wid / 2 - 1 * sc, 4 * sc, 2 * sc);
  // أنوار
  g.fillStyle = '#ffe9a8';
  g.fillRect(len / 2 - 2 * sc, -wid / 2 + 1.6 * sc, 2 * sc, 2.6 * sc);
  g.fillRect(len / 2 - 2 * sc, wid / 2 - 4.2 * sc, 2 * sc, 2.6 * sc);
  g.restore();
}

function drawPerson(g, p, t) {
  const pos = roadPos(p.vertical, p.dir, p.t, p.side);
  const s = toScreen(pos.x, pos.y);
  const sc = view.scale;
  const step = Math.sin(t / 190 + p.phase);
  const bob = Math.abs(step) * 1.1 * sc;
  const H = 12 * sc;
  g.fillStyle = 'rgba(0,0,0,.32)';
  g.beginPath(); g.ellipse(s.x, s.y, 4.2 * sc, 2 * sc, 0, 0, 7); g.fill();
  // رجلين
  g.strokeStyle = '#2b2b28'; g.lineWidth = 1.7 * sc; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(s.x - 0.9 * sc, s.y - 4.5 * sc);
  g.lineTo(s.x - 0.9 * sc + step * 1.6 * sc, s.y);
  g.moveTo(s.x + 0.9 * sc, s.y - 4.5 * sc);
  g.lineTo(s.x + 0.9 * sc - step * 1.6 * sc, s.y);
  g.stroke();
  // جسم
  g.fillStyle = p.shirt;
  g.beginPath();
  g.moveTo(s.x - 2.4 * sc, s.y - H + 3.2 * sc + bob);
  g.lineTo(s.x + 2.4 * sc, s.y - H + 3.2 * sc + bob);
  g.lineTo(s.x + 1.9 * sc, s.y - 4.2 * sc + bob);
  g.lineTo(s.x - 1.9 * sc, s.y - 4.2 * sc + bob);
  g.closePath(); g.fill();
  // راس
  g.fillStyle = '#c9a27a';
  g.beginPath(); g.arc(s.x, s.y - H + 1.4 * sc + bob, 2.3 * sc, 0, 7); g.fill();
}

function drawSmoke(g) {
  for (const p of amb.smoke) {
    const k = p.age / p.life;
    g.globalAlpha = 0.30 * (1 - k);
    g.fillStyle = '#cfd3d6';
    g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}

function drawFlag(g, code, t) {
  const b = buildingScreen(code);
  const sc = view.scale;
  const px = b.x + 46 * sc, py = b.y - 118 * sc;   // قاعدة السارية
  g.strokeStyle = '#2a2a26'; g.lineWidth = 1.6 * sc;
  g.beginPath(); g.moveTo(px, py); g.lineTo(px, py - 42 * sc); g.stroke();
  const top = py - 42 * sc, w = 26 * sc, h = 15 * sc;
  g.beginPath();
  g.moveTo(px, top);
  for (let i = 0; i <= 6; i++) {
    const u = i / 6;
    g.lineTo(px + u * w, top + Math.sin(t / 180 + u * 3.4) * 2.2 * sc);
  }
  for (let i = 6; i >= 0; i--) {
    const u = i / 6;
    g.lineTo(px + u * w, top + h + Math.sin(t / 180 + u * 3.4 + 0.7) * 2.6 * sc);
  }
  g.closePath();
  g.fillStyle = code === 'BARRACKS' ? '#7a2f2a' : '#3c4a34';
  g.fill();
  g.restore && g.restore();
}

// ---------- حلقة الرسم ----------
let lastFrame = performance.now();
function frame(t) {
  const dt = Math.min(0.05, (t - lastFrame) / 1000);
  lastFrame = t;
  if (battle.active) updateBattle(dt, t);

  // قصور حركي: الخريطة بتكمل شوية بعد ما تسيب إيدك
  if (!ptrs.size && cam.zoom > 1.0001 && (Math.abs(cam.vx) > 0.2 || Math.abs(cam.vy) > 0.2)) {
    view.ox += cam.vx; view.oy += cam.vy;
    const ox0 = view.ox, oy0 = view.oy;
    cam.px = view.ox - cam.fit.ox; cam.py = view.oy - cam.fit.oy;
    clampCam();
    if (Math.abs(view.ox - ox0) > 0.5) cam.vx = 0;
    if (Math.abs(view.oy - oy0) > 0.5) cam.vy = 0;
    cam.vx *= 0.92; cam.vy *= 0.92;
  }

  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, view.w, view.h);
  drawMap(ctx, t);

  const drawables = [];
  Object.keys(BUILDINGS).forEach((code) => drawables.push({ y: buildingScreen(code).y, draw: () => drawBuilding(ctx, code, t) }));
  drawables.push({ y: toScreen(ENEMY_CAMP.x, ENEMY_CAMP.y).y - 1, draw: () => drawEnemyCamp(ctx, t) });
  battle.units.forEach((u) => drawables.push({ y: toScreen(u.x, u.y).y, draw: () => drawUnit(ctx, u, t) }));
  // حياة الشارع
  updateAmbient(dt, t);
  amb.people.forEach((p) => { const pp = roadPos(p.vertical, p.dir, p.t, p.side); drawables.push({ y: toScreen(pp.x, pp.y).y, draw: () => drawPerson(ctx, p, t) }); });
  amb.cars.forEach((c) => { const pp = roadPos(c.vertical, c.dir, c.t, 0.17); drawables.push({ y: toScreen(pp.x, pp.y).y + 1, draw: () => drawCar(ctx, c) }); });
  drawables.sort((a, b) => a.y - b.y).forEach((d) => d.draw());
  drawSmoke(ctx);
  drawFlag(ctx, 'BARRACKS', t);
  // اللافتات فوق كل المباني عشان ماتتغطّاش
  Object.keys(BUILDINGS).forEach((code) => drawBuildingLabel(ctx, code));

  if (battle.active) {
    drawFx(ctx);
    const o = alive('ours').length, e = alive('enemy').length;
    const label = battle.over ? (battle.result === 'win' ? 'انتصار' : 'خسارة') : 'معركة جارية';
    ctx.font = '800 14px Cairo, sans-serif';
    ctx.textAlign = 'center';
    const txt = label + ' · ' + o + ' ضد ' + e;
    const w = ctx.measureText(txt).width + 24;
    ctx.fillStyle = 'rgba(10,11,8,.78)';
    ctx.fillRect(view.w / 2 - w / 2, 8, w, 26);
    ctx.strokeStyle = battle.over ? (battle.result === 'win' ? '#8a9a5b' : '#c0574a') : '#c8a44a';
    ctx.lineWidth = 1;
    ctx.strokeRect(view.w / 2 - w / 2, 8, w, 26);
    ctx.fillStyle = battle.over ? (battle.result === 'win' ? '#8a9a5b' : '#c0574a') : '#c8a44a';
    ctx.fillText(txt, view.w / 2, 26);
    $('#battle-state').textContent = battle.over ? (battle.result === 'win' ? 'انتصار' : 'خسارة') : 'معركة جارية';
  } else {
    $('#battle-state').textContent = state.wins || state.losses ? 'فوز ' + state.wins + ' · خسارة ' + state.losses : '';
  }
  requestAnimationFrame(frame);
}

// ---------- ربط الأزرار ----------
function showShop() {
  openInterior('BARRACKS');
}

document.addEventListener('click', (e) => {
  const up = e.target.closest('[data-up]');
  if (up && !up.disabled) return upgrade(up.dataset.up);
  const buy = e.target.closest('[data-buy]');
  if (buy && !buy.disabled) return buyUnit(buy.dataset.buy);
  const open = e.target.closest('[data-open]');
  if (open) return open.dataset.open === 'BARRACKS' ? showShop() : openPanel(open.dataset.open);
  if (e.target.closest('#attack')) return startBattle();
  const wb = e.target.closest('[data-weapon]');
  if (wb && !wb.disabled) return openUnitScreen(wb.dataset.weapon, 0);
  if (e.target.closest('#us-next')) return cardStep(1);
  if (e.target.closest('#us-prev')) return cardStep(-1);
  if (e.target.closest('#us-back')) { ucOpen = false; return openInterior('BARRACKS'); }
  if (e.target.closest('#us-x')) return closePanels();
  if (e.target.closest('#cam-in')) return zoomAt(view.w / 2, view.h / 2, 1.3);
  if (e.target.closest('#cam-out')) return zoomAt(view.w / 2, view.h / 2, 0.77);
  if (e.target.closest('#cam-reset')) return resetCam();
  if (e.target.closest('#panel-close') || e.target.closest('#interior-close')) return closePanels();
});

// ---------- تحكم الكاميرا: سحب / تقريب بإصبعين / عجلة / أزرار ----------
const ptrs = new Map();
let dragStart = null, pinchD = 0, pinchC = null, lastMove = 0, tapOk = false;

function canvasPoint(e) {
  const r = canvas.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

function pinchData() {
  const a = [...ptrs.values()];
  const dx = a[1].x - a[0].x, dy = a[1].y - a[0].y;
  return { d: Math.hypot(dx, dy), c: { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2 } };
}

// الضغط (مش السحب) بيفتح المبنى — نفس سلوك الأول بالظبط
function tapAt(px, py) {
  let best = null, bd = 90;
  Object.keys(BUILDINGS).forEach((code) => {
    const p = buildingScreen(code);
    const d = Math.hypot(p.x - px, (p.y - 40) - py);
    if (d < bd) { bd = d; best = code; }
  });
  if (best) (best === 'BARRACKS' ? showShop() : openPanel(best));
  else closePanels();
}

canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  const p = canvasPoint(e);
  ptrs.set(e.pointerId, p);
  cam.vx = 0; cam.vy = 0;
  if (ptrs.size === 1) {
    dragStart = { x: p.x, y: p.y, t: performance.now(), moved: 0 };
    tapOk = true;
  } else if (ptrs.size === 2) {
    tapOk = false;
    const pd = pinchData();
    pinchD = pd.d; pinchC = pd.c;
  }
});

canvas.addEventListener('pointermove', (e) => {
  if (!ptrs.has(e.pointerId)) return;
  e.preventDefault();
  const p = canvasPoint(e);
  const prev = ptrs.get(e.pointerId);
  ptrs.set(e.pointerId, p);

  if (ptrs.size === 1) {
    const dx = p.x - prev.x, dy = p.y - prev.y;
    if (dragStart) dragStart.moved += Math.hypot(dx, dy);
    if (cam.zoom > 1.0001) {
      view.ox += dx; view.oy += dy;
      cam.px = view.ox - cam.fit.ox; cam.py = view.oy - cam.fit.oy;
      clampCam();
      cam.vx = dx; cam.vy = dy;
      lastMove = performance.now();
    }
  } else if (ptrs.size === 2) {
    const pd = pinchData();
    if (pinchD > 0) {
      zoomAt(pinchC.x, pinchC.y, pd.d / pinchD);
      view.ox += pd.c.x - pinchC.x; view.oy += pd.c.y - pinchC.y;
      cam.px = view.ox - cam.fit.ox; cam.py = view.oy - cam.fit.oy;
      clampCam();
    }
    pinchD = pd.d; pinchC = pd.c;
  }
}, { passive: false });

function endPointer(e) {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.delete(e.pointerId);
  if (ptrs.size === 0) {
    pinchD = 0; pinchC = null;
    const quick = dragStart && performance.now() - dragStart.t < 450 && dragStart.moved < 9;
    if (tapOk && quick) tapAt(dragStart.x, dragStart.y);
    dragStart = null; tapOk = false;
    if (performance.now() - lastMove > 90) { cam.vx = 0; cam.vy = 0; }
  } else if (ptrs.size === 1) {
    const rest = [...ptrs.values()][0];
    dragStart = { x: rest.x, y: rest.y, t: performance.now(), moved: 0 };
    tapOk = false; pinchD = 0; pinchC = null;
  }
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  const p = canvasPoint(e);
  zoomAt(p.x, p.y, e.deltaY < 0 ? 1.12 : 0.89);
}, { passive: false });

window.addEventListener('resize', resize);

// ---------- تشغيل ----------
resize();
tick(Date.now());
save();
renderHud();
setInterval(() => { const d = tick(Date.now()); save(); renderHud(); if (d && d.conv > 0 && openCode) openPanel(openCode); }, 1000);
requestAnimationFrame(frame);
// نحمّل صور الوحدات في الخلفية بعد ما الخريطة تظهر (عشان المعركة تبدأ ومعاها الرندرات)
setTimeout(preloadBattleArt, 2500);
