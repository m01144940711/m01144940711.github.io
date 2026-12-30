/* ORBIS — طبقة السحابة: تسجيل/دخول + حفظ الحالة على السيرفر + عدّاد المتصلين.
   الملف ده بيشتغل فوق slice.js من غير ما يغيّر منطق اللعبة. */
'use strict';

const CLOUD_KEY = 'orbis.cloud.token';
// الواجهة على Surge والسيرفر على Netlify — الاتنين مجانيين ومن غير كارت
const API_BASE = 'https://orbis-cloud.netlify.app';
const $c = (s) => document.querySelector(s);

const LOCAL_ACC = 'orbis.local.account';
const CALL_TIMEOUT_MS = 2500;

const Cloud = {
  token() { return localStorage.getItem(CLOUD_KEY) || ''; },
  setToken(t) { if (t) localStorage.setItem(CLOUD_KEY, t); else localStorage.removeItem(CLOUD_KEY); },
  isLocal() { return (this.token() || '').indexOf('local:') === 0; },
  async call(path, opts = {}) {
    const headers = { 'content-type': 'application/json' };
    const t = this.token();
    if (t && !this.isLocal()) headers.authorization = 'Bearer ' + t;
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), CALL_TIMEOUT_MS) : null;
    let res;
    try {
      res = await fetch(API_BASE + '/api/' + path, {
        method: opts.method || 'GET',
        headers,
        body: opts.body ? JSON.stringify(opts.body) : undefined,
        signal: ctrl ? ctrl.signal : undefined,
      });
    } catch (e) {
      const err = new Error('مفيش اتصال بالسيرفر');
      err.status = 0;
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }
    let data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok) {
      const err = new Error((data && data.error) || 'مشكلة في الاتصال بالسيرفر');
      err.status = res.status;
      throw err;
    }
    return data || {};
  },
};

function localAccount(email, password) {
  let all = {};
  try { all = JSON.parse(localStorage.getItem(LOCAL_ACC) || '{}') || {}; } catch (e) { all = {}; }
  const key = email.toLowerCase();
  const existing = all[key];
  if (existing && existing.pass !== password) {
    const err = new Error('الباسورد مش مظبوط للحساب المحلي ده');
    err.status = 401;
    throw err;
  }
  if (!existing) {
    all[key] = { pass: password, at: Date.now() };
    try { localStorage.setItem(LOCAL_ACC, JSON.stringify(all)); } catch (e) { }
  }
  localStorage.setItem('orbis.local.lastEmail', email);
  return 'local:' + key;
}
function localAccountName() {
  const e = localStorage.getItem('orbis.local.lastEmail') || '';
  return e.split('@')[0] || 'قائد';
}

// ---------- عدّاد المتصلين ----------
function setOnline(n) {
  const v = typeof n === 'number' ? String(n) : '—';
  const chip = $c('#hud-online');
  if (chip) chip.textContent = v;
  const chip2 = $c('#auth-online');
  if (chip2) chip2.textContent = typeof n === 'number' ? 'متصلين دلوقتي: ' + n : '';
}

// ---------- حفظ على السيرفر (بعد كل تغيير، بتأخير بسيط) ----------
let cloudTimer = null;
let cloudBusy = false;
let cloudPending = false;

async function pushState() {
  if (!Cloud.token() || Cloud.isLocal()) return;
  if (cloudBusy) { cloudPending = true; return; }
  cloudBusy = true;
  const sentSig = stateSig();
  try {
    const r = await Cloud.call('save', { method: 'POST', body: { state } });
    // لو اللاعب غيّر حاجة (شراء/تطوير) والطلب لسه في السكة، رد السيرفر مايمسحهاش
    if (stateSig() === sentSig) {
      if (r.state) { Object.assign(state, r.state); if (typeof migrateArmy === 'function') state.army = migrateArmy(state.army); }
      lastSig = stateSig();
    } else {
      cloudPending = true;
    }
    if (typeof r.online === 'number') setOnline(r.online);
  } catch (e) {
    if (e.status === 401) { Cloud.setToken(''); showAuth('الجلسة انتهت — سجّل دخول تاني'); }
  } finally {
    cloudBusy = false;
    if (cloudPending) { cloudPending = false; pushState(); }
  }
}

const localSave = window.save;
let lastSig = '';

// بصمة سريعة للحالة — عشان مانبعتش نفس الحاجة كل ثانية
function stateSig() {
  return JSON.stringify([
    Math.floor(state.credits), Math.floor(state.iron),
    state.mine, state.factory, state.barracks,
    state.army, state.wins, state.losses,
  ]);
}

window.save = function saveWithCloud() {
  localSave();
  if (!Cloud.token()) return;
  if (cloudTimer) return;                       // فيه حفظ مجدول بالفعل
  cloudTimer = setTimeout(() => {
    cloudTimer = null;
    const s = stateSig();
    if (s === lastSig) return;                  // مفيش تغيير حقيقي
    lastSig = s;
    pushState();
  }, 1500);
};

// ---------- شاشة الدخول ----------
let authMode = 'login';

function showAuth(msg) {
  const el = $c('#auth');
  if (!el) return;
  el.classList.remove('is-hidden');
  $c('#auth-error').textContent = msg || '';
  setTimeout(() => { const f = $c('#auth-email'); if (f) f.focus(); }, 60);
}
function hideAuth() {
  const el = $c('#auth');
  if (el) el.classList.add('is-hidden');
}

function setAuthMode(mode) {
  authMode = mode;
  $c('#tab-login').classList.toggle('is-active', mode === 'login');
  $c('#tab-register').classList.toggle('is-active', mode === 'register');
  $c('#auth-submit').textContent = mode === 'login' ? 'دخول' : 'إنشاء الحساب';
  $c('#auth-pass').setAttribute('autocomplete', mode === 'login' ? 'current-password' : 'new-password');
  $c('#auth-error').textContent = '';
}

async function submitAuth(e) {
  if (e) e.preventDefault();
  const email = $c('#auth-email').value.trim();
  const password = $c('#auth-pass').value;
  const btn = $c('#auth-submit');
  const errEl = $c('#auth-error');
  errEl.textContent = '';
  if (!email || !password) { errEl.textContent = 'اكتب الإيميل والباسورد'; return; }
  btn.disabled = true;
  btn.textContent = 'لحظة…';
  let entered = false;
  try {
    const r = await Cloud.call(authMode === 'login' ? 'login' : 'register', { method: 'POST', body: { email, password } });
    Cloud.setToken(r.token);
    if (r.state) { Object.assign(state, r.state); if (typeof migrateArmy === 'function') state.army = migrateArmy(state.army); }
    setOnline(r.online);
    entered = true;
    hideAuth();
    renderHud();
    toast(authMode === 'login' ? 'أهلاً بيك تاني يا ' + (state.player_name || 'قائد') : 'الحساب اتعمل — تقدمك بقى محفوظ على السيرفر');
  } catch (err) {
    const offline = !err.status || err.status === 0 || err.status >= 500 || err.status === 404 || err.status === 405;
    if (offline) {
      try {
        Cloud.setToken(localAccount(email, password));
        entered = true;
        hideAuth();
        renderHud();
        setOnline(1);
        toast('اتفتح حساب على الجهاز — التقدم محفوظ هنا');
      } catch (e2) {
        errEl.textContent = e2.message || 'حصل خطأ';
      }
    } else {
      errEl.textContent = err.message || 'حصل خطأ';
    }
  } finally {
    btn.disabled = false;
    btn.textContent = authMode === 'login' ? 'دخول' : 'إنشاء الحساب';
    if (!entered) setAuthMode(authMode);
  }
}

// ---------- بدء التشغيل ----------
async function cloudBoot() {
  if (!Cloud.token()) { showAuth(); return; }
  if (Cloud.isLocal()) {
    hideAuth();
    if (!state.player_name) state.player_name = localAccountName();
    renderHud();
    setOnline(1);
    toast('بتلعب على حساب محلي على الجهاز');
    return;
  }
  try {
    const r = await Cloud.call('state');
    if (r.state) { Object.assign(state, r.state); if (typeof migrateArmy === 'function') state.army = migrateArmy(state.army); }
    setOnline(r.online);
    hideAuth();
    renderHud();
  } catch (e) {
    if (e.status === 401) { Cloud.setToken(''); showAuth('سجّل دخول تاني'); }
    else { hideAuth(); toast('مفيش اتصال بالسيرفر دلوقتي — بتلعب على نسخة محفوظة', true); }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const form = $c('#auth-form');
  if (form) form.addEventListener('submit', submitAuth);
  const tl = $c('#tab-login');
  const tr = $c('#tab-register');
  if (tl) tl.addEventListener('click', () => setAuthMode('login'));
  if (tr) tr.addEventListener('click', () => setAuthMode('register'));
  setAuthMode('login');
  cloudBoot();
  // نبض كل ٢٥ ثانية عشان عدّاد المتصلين يفضل صح
  setInterval(async () => {
    if (!Cloud.token() || Cloud.isLocal()) return;
    try {
      const r = await Cloud.call('ping', { method: 'POST' });
      if (typeof r.online === 'number') setOnline(r.online);
    } catch (e) { /* الشبكة قطعت — نحاول في النبض اللي بعده */ }
  }, 25000);
  // نحفظ قبل ما يقفل الصفحة
  window.addEventListener('pagehide', () => { if (Cloud.token()) { try { navigator.sendBeacon && navigator.sendBeacon(API_BASE + '/api/ping'); } catch (e) {} } });
});
