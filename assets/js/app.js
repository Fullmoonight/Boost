/* Boost: logika aplikacji. Konta i postępy zapisują się w localStorage tej przeglądarki. */
(function () {
  'use strict';
  const D = window.BB_DATA;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const appEl = $('#app'), sheetRoot = $('#sheet-root'), toastEl = $('#toast');

  /* ---------------- Ikony ---------------- */
  const I = {
    sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>',
    today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/></svg>',
    timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2"/><path d="M9.5 2.8h5"/><path d="M12 3v3"/></svg>',
    bowl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11h18a9 9 0 0 1-18 0Z"/><path d="M8 20.5h8"/><circle cx="9" cy="7" r="2.2"/><path d="M14 8.5c.5-2.5 2.5-4 5-4-.3 2.5-2.2 4-5 4Z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12Z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M9 8h7M9 11.5h5"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 2 5 13.5h6L9.5 22 19 10h-6.2L13.5 2Z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5L8 5.5Z"/></svg>',
    pill: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3.5" y="8.5" width="17" height="7" rx="3.5" transform="rotate(-35 12 12)"/><path d="m9.6 8.6 4.8 6.8" /></svg>',
    drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.5s6 6.3 6 10.5a6 6 0 0 1-12 0c0-4.2 6-10.5 6-10.5Z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>',
    skip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 5.5 15 12l-9 6.5v-13Z"/><path d="M18.5 5.5v13"/></svg>'
  };

  /* ---------------- Dane i zapis ---------------- */
  const LS = 'boostbowl.v1';
  let db;
  try { db = JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { db = {}; }
  db.users = db.users || {}; db.current = db.current || null;
  const persist = () => { try { localStorage.setItem(LS, JSON.stringify(db)); } catch (e) { /* tryb prywatny */ } };
  const save = () => { persist(); queuePush(); };
  const user = () => (db.current && db.users[db.current]) || null;
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return 'h' + (h >>> 0).toString(36); };
  const plusDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const DEMO = 'demo@boost.app';
  const DEMO_EXAMS = () => [{ id: 'e1', name: 'Anatomia', date: plusDays(9) }, { id: 'e2', name: 'Statystyka', date: plusDays(16) }, { id: 'e3', name: 'Angielski B2', date: plusDays(31) }];
  /* Wbudowane konto demo, żeby każdy mógł od razu zajrzeć do środka */
  if (!db.users['demo@boost.app']) {
    db.users['demo@boost.app'] = { name: 'Ola', email: 'demo@boost.app', pass: hash('boost123'), mode: 'focus', exams: DEMO_EXAMS(), demo: true, days: {}, created: Date.now() };
  }
  /* Konto demo dostaje historię z ostatnich dni, żeby statystyki tygodnia miały co pokazać */
  (function seedDemo(u) {
    if (!u || u.histSeeded) return;
    const P = [[4, 2000, 5, 3, 2], [3, 1500, 4, 2, 1], [5, 2250, 5, 3, 3], [2, 1250, 3, 2, 0], [4, 1750, 5, 3, 2], [1, 1000, 2, 1, 0]];
    const S = ['sniadanie', 'przekaska', 'obiad', 'shake', 'kolacja'], SU = ['wit-d', 'omega', 'kreatyna'];
    P.forEach(([pom, water, meals, supps, boosts], i) => {
      const dt = new Date(); dt.setDate(dt.getDate() - (i + 1));
      const k = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
      if (u.days[k]) return;
      const rest = dt.getDay() === 0;
      u.days[k] = { eaten: Object.fromEntries(S.slice(0, meals).map(x => [x, true])), skipped: {}, swaps: {}, boosted: Object.fromEntries(S.slice(0, boosts).map(x => [x, true])), water, waterLog: [], supps: Object.fromEntries(SU.slice(0, supps).map(x => [x, true])), pomos: rest ? 0 : pom };
    });
    u.histSeeded = true;
  })(db.users['demo@boost.app']);
  /* Na razie działa tylko tryb Focus; egzaminy to lista zamiast jednej daty */
  Object.values(db.users).forEach(u => {
    if (u.mode && u.mode !== 'focus') u.mode = 'focus';
    if (u.mode && !u.study) u.study = { perDay: 4, rest: [0] };
    if (!u.exams && u.mode) u.exams = u.email === 'demo@boost.app' ? DEMO_EXAMS() : (u.exam && u.exam !== 'skip' ? [{ id: 'e1', name: 'Egzamin', date: u.exam }] : []);
  });
  persist();
  const pad = n => String(n).padStart(2, '0');
  const dateKey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  function day() {
    const u = user(); u.days = u.days || {};
    const k = dateKey(new Date());
    return (u.days[k] = u.days[k] || { eaten: {}, skipped: {}, swaps: {}, boosted: {}, water: 0, waterLog: [], supps: {}, pomos: 0 });
  }
  /* ---------------- Synchronizacja konta z Supabase ---------------- */
  const profileOf = u => ({ name: u.name, mode: u.mode || null, study: u.study || null, demo: !!u.demo, days: u.days || {} });
  const stamp = u => hash(JSON.stringify(profileOf(u)));
  const emptyDay = d => !d || !(d.water || d.pomos || ['eaten', 'skipped', 'swaps', 'boosted', 'supps'].some(k => Object.values(d[k] || {}).some(Boolean)));
  let pushT = null;
  function queuePush() {
    const u = user(); if (!Cloud.owns(u) || u.synced === stamp(u)) return;
    clearTimeout(pushT); pushT = setTimeout(() => pushNow(u).catch(() => {}), 800);
  }
  async function pushNow(u) {
    if (!Cloud.owns(u)) return;
    const st = stamp(u);
    await Cloud.pushProfile(profileOf(u)); u.synced = st; persist();
  }
  /* pobiera profil i egzaminy; niewysłane zmiany z tego urządzenia mają pierwszeństwo */
  async function pullAll(u) {
    const r = await Cloud.pullProfile();
    const dirty = u.synced !== stamp(u);
    if (r) {
      const days = Object.assign({}, r.days);
      if (dirty) Object.entries(u.days || {}).forEach(([k, d]) => { if (!emptyDay(d) || emptyDay(days[k])) days[k] = d; });
      if (dirty && u.mode) Object.assign(u, { days }); else Object.assign(u, r, { days });
      if (!dirty) u.synced = stamp(u);
    }
    await Cloud.syncExams(u);
    if (dirty) await pushNow(u);
    persist();
  }
  const syncInBackground = u => {
    if (!Cloud.owns(u)) return;
    pullAll(u).then(() => { if (user() === u && ui.screen === 'app') render(); })
      .catch(e => { if (e.code === 'session_expired' && user() === u) { db.current = null; persist(); ui.draft = { email: u.email }; closeSheet(); go('login'); toast('Zaloguj się ponownie.'); } });
  };
  const mealFor = slot => D.byId[day().swaps[slot]] || D.byId[D.PLANS.focus[slot]];
  const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

  /* ---------------- Stan interfejsu ---------------- */
  /* Dodatkowa poza Berry: czyta w czasie sesji (patrzy w dół, lekko zmrużone oczy) */
  if (window.Berry && Berry.STATES) Berry.STATES.reading = { label: 'Czytanie', pitch: 22, lookY: .5, topL: .8, topR: .8, leafLift: 2 };
  const ui = { screen: 'start', tab: 'dzis', pantry: 'przepisy', filter: 'all', rf: { slot: null, time: null, nutr: null }, draft: {}, tipIdx: 0 };
  let berries = [];
  function mountBerries(root) {
    $$('[data-berry]', root).forEach(el => {
      if (el._berry) return;
      const o = { fxColor: '#FF6B4A', fxColor2: '#282CCF' };
      if (el.dataset.small) Object.assign(o, { detail: 'small', eyeScale: 1.2 });
      const p = new Berry.Player(el, o);
      if (el.dataset.interact !== 'off') p.interact(() => berryTalk(el));
      if (el.dataset.state) p.set(el.dataset.state);
      el._berry = p; berries.push(p);
    });
  }
  function killBerries(root) {
    berries = berries.filter(p => { if (!root || root.contains(p.el)) { try { p.destroy(); } catch (e) {} p.el._berry = null; return false; } return true; });
  }
  const berryIn = sel => { const el = $(sel); return el && el._berry; };
  /* Co Berry mówi po stuknięciu: zależy od miejsca i fazy sesji */
  const TALK = {
    dzis: ['Hej, to łaskocze.', 'Nie jestem przyciskiem. No dobra, trochę jestem.', 'Klikasz jagodę zamiast się uczyć? Szanuję. Ale nie.', 'Stuknij trzy razy szybko. Zobaczysz salto.', 'Borówki mają antocyjany. Ja mam jeszcze charyzmę.', 'Psst. Szklanka wody sama się nie wypije.', 'Patrz w plan, nie na mnie. Chociaż rozumiem.', 'Jeszcze raz i zacznę liczyć to jako kardio.'],
    spiz: ['Wszystko tu jest pyszne. Sprawdzałam.', 'Nie, mnie nie dodasz do owsianki.', 'Weź coś z zieleniną. Jelita wyślą Ci kartkę z podziękowaniem.', 'Głodny mózg pisze głupie odpowiedzi. Coś przegryź.', 'Łosoś, jajka, orzechy. Moja święta trójca.'],
    focus: ['Ciii, uczymy się.', 'Ja czytam, Ty czytasz. Umowa?', 'Klikanie jagody nie liczy się do nauki.', 'Wracaj do notatek. Pilnuję.'],
    rest: ['Hej, ja tu mam przerwę!', 'Pięć minut drzemki, proszę.', 'Odhacz coś z listy niżej. Ja odpoczywam za nas dwoje.'],
    idle: ['Wpisz zadanie i jedziemy.', 'Książkę już mam. Czekam na Ciebie.', 'Start jest tam, pod zegarem. Tylko mówię.']
  };
  const lastTalk = {};
  function berryTalk(el) {
    let k = el.dataset.say; if (!k) return;
    if (k === 'sess') k = sess.phase === 'focus' ? 'focus' : sess.phase === 'idle' ? 'idle' : 'rest';
    const pool = TALK[k].filter(t => t !== lastTalk[k]), line = lastTalk[k] = pool[Math.floor(Math.random() * pool.length)];
    const bubble = el.dataset.bubble && $(el.dataset.bubble);
    if (bubble) {
      bubble.classList.add('swap'); clearTimeout(berryTalk.t);
      setTimeout(() => { bubble.textContent = line; bubble.classList.remove('swap'); }, 120);
      berryTalk.t = setTimeout(() => { const b = $(el.dataset.bubble); if (b) { b.classList.add('swap'); setTimeout(() => { b.innerHTML = b.dataset.orig; b.classList.remove('swap'); }, 120); } }, 4200);
    } else speak(el, line);
  }
  function speak(el, line) {
    const host = toastEl.parentElement; if (!host) return;
    let b = host.querySelector('.say-bubble');
    if (!b) { b = document.createElement('div'); b.className = 'say-bubble'; host.appendChild(b); }
    const hr = host.getBoundingClientRect(), r = el.getBoundingClientRect();
    b.textContent = line; b.classList.remove('show', 'left', 'right');
    const w = Math.min(230, hr.width - 32); b.style.width = w + 'px';
    const roomRight = hr.right - r.right - 12;
    const side = roomRight >= w * .72 ? 'right' : 'left';
    let x = side === 'right' ? r.right - hr.left + 6 : r.left - hr.left - w - 6;
    x = Math.max(12, Math.min(hr.width - w - 12, x));
    b.classList.add(side);
    b.style.left = x + 'px'; b.style.top = Math.max(12, r.top - hr.top + r.height * .18) + 'px';
    requestAnimationFrame(() => b.classList.add('show'));
    clearTimeout(speak.t); speak.t = setTimeout(() => b.classList.remove('show'), Math.max(3000, line.length * 65));
  }

  function toast(msg, ms) {
    toastEl.textContent = msg;
    toastEl.classList.toggle('no-nav', ui.screen !== 'app');
    toastEl.classList.toggle('lift', !!$('.sess-pill', appEl));
    toastEl.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.classList.remove('show'), Math.max(ms || 0, 3400 + msg.length * 50));
  }

  /* ---------------- Rozeta (odcisk odżywczy) ---------------- */
  function petal(len, r0) {
    r0 = r0 || 0;
    const L = r0 + 6 + len * (44 - r0), w = Math.max(4, Math.min(L * .34, 17));
    return `M0 0C${w} ${-L * .3} ${w} ${-L * .86} 0 ${-L}C${-w} ${-L * .86} ${-w} ${-L * .3} 0 0Z`;
  }
  function rosette(vals, o) {
    o = o || {};
    const tg = o.target ? D.NUTRIENTS.map((n, i) => `<g transform="rotate(${i * 60})"><path d="${petal(1, o.center ? o.center - 2 : 0)}" fill="#ECE9F6"/></g>`).join('') : '';
    const g = o.target ? '' : o.ghost !== false ? `<circle r="46" fill="none" stroke="${o.dark ? 'rgba(255,255,255,.14)' : '#E7E7E3'}" stroke-dasharray="2 4"/>` : '';
    const petals = D.NUTRIENTS.map((n, i) => {
      const v = Math.max(0, Math.min(1, vals[n.id] || 0));
      const op = o.dim && !o.dim.includes(n.id) ? .3 : .95;
      const st = o.grow ? ` style="animation-delay:${(o.delay || 0) + i * 90}ms"` : '';
      return `<g transform="rotate(${i * 60})"><path d="${petal(v, o.center ? o.center - 2 : 0)}" fill="${n.color}" fill-opacity="${op}"${st}/></g>`;
    }).join('');
    const c = o.center ? `<circle r="${o.center}" fill="${o.dark ? '#0E0E0E' : '#fff'}"/>` : `<circle r="3.5" fill="${o.dark ? '#fff' : '#0E0E0E'}"/>`;
    return `<svg class="rosette ${o.grow ? 'grow' : ''}" viewBox="-50 -50 100 100" aria-hidden="true">${g}${tg}<g>${petals}</g>${c}</svg>`;
  }
  /* rozeta z podpisami składników wokół */
  function rosetteLabeled(vals, key, o) {
    const labels = D.NUTRIENTS.map((n, i) => {
      const a = (i * 60 - 90) * Math.PI / 180, r = 47;
      const cls = key ? (key.includes(n.id) ? 'key' : 'dim') : '';
      return `<span class="${cls}" style="left:${50 + r * Math.cos(a)}%;top:${50 + r * Math.sin(a)}%"><i style="background:${n.color}"></i>${n.label}</span>`;
    }).join('');
    return `<div class="ros-lab">${rosette(vals, Object.assign({ ghost: true }, o))}${labels}</div>`;
  }
  const planVals = mode => {
    const sum = {}; D.NUTRIENTS.forEach(n => { sum[n.id] = 0; });
    Object.values(D.PLANS[mode]).forEach(id => D.NUTRIENTS.forEach(n => { sum[n.id] += D.byId[id].n[n.id] || 0; }));
    return Object.fromEntries(D.NUTRIENTS.map(n => [n.id, Math.min(1, sum[n.id] / TARGET)]));
  };
  const petalIco = (len, color) => `<svg class="ico" viewBox="-24 -47 48 50"><path d="${petal(len)}" fill="${color}"/></svg>`;
  function howList() {
    return `<div class="how">
      <div><svg class="ico" viewBox="-30 -47 60 50"><path d="${petal(.3)}" fill="#282CCF" fill-opacity=".45" transform="translate(-13 0)"/><path d="${petal(.9)}" fill="#282CCF" transform="translate(13 0)"/></svg><span><b>Każdy płatek to składnik odżywczy</b>Jego wielkość pokazuje, jak bogaty w ten składnik jest wybrany posiłek.</span></div>
      <div><span class="ico">${rosette(planVals('focus'), { ghost: false })}</span><span><b>Odhacz posiłek, a rozeta nabierze kolorów</b>Szare płatki to cel na dziś. Twoje zadanie: zapełnić je do wieczora.</span></div>
      <div><span class="ico" style="display:grid;place-items:center;border-radius:50%;background:var(--coral);color:#fff"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg></span><span><b>Boostery to ekstra dodatki</b>Dorzucone do posiłku mocno go ubogacają, więc szybciej osiągasz odżywczy cel dnia.</span></div>
    </div>`;
  }
  const TINT = { omega: ['#E8E9FF', '#282CCF'], bialko: ['#FFE9E2', '#D9482A'], blonnik: ['#FFF3D3', '#A87700'], antyox: ['#F1E8FF', '#7A3DE0'], wit: ['#FFE6EF', '#C93A6E'], min: ['#DFF5EF', '#11806A'] };
  const topNutrient = r => D.NUTRIENTS.reduce((a, n) => ((r.n[n.id] || 0) > (r.n[a] || 0) ? n.id : a), 'omega');
  /* ---------------- Ilustracje dań (wektor, bez zdjęć) ---------------- */
  /* Punkty rozrzucone po elipsie (widok 3/4): złoty kąt + lekki szum, posortowane od tyłu do przodu */
  const SPOTS = (n, off, rx, ry, cx, cy) => Array.from({ length: n }, (_, i) => {
    const a = (i * 137.508 + off) * Math.PI / 180, rr = Math.sqrt((i + .55) / n) * (.92 + ((i * 7 + off) % 5) * .02);
    return [+(cx + rx * rr * Math.cos(a)).toFixed(1), +(cy + ry * rr * Math.sin(a)).toFixed(1)];
  });
  const shade = (c, amt) => { const n = parseInt(c.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v + amt))); return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join(''); };
  function topping(kind, c, x, y, k) {
    const rot = (k * 67) % 360, T = `transform="translate(${x} ${y}) rotate(${rot}) scale(1 .78)"`;
    switch (kind) {
      case 'dot': return `<g><ellipse cx="${x}" cy="${y + 1.6}" rx="3.8" ry="1.6" fill="#000" opacity=".12"/><circle cx="${x}" cy="${y}" r="3.8" fill="${c}"/><path d="M${x - 2.2} ${y + .8}a3.8 3.8 0 0 0 4.6 2.2" stroke="${shade(c, -40)}" stroke-width="1.2" fill="none" opacity=".6"/><circle cx="${x - 1.3}" cy="${y - 1.4}" r="1.1" fill="#fff" opacity=".55"/></g>`;
      case 'nut': return `<g ${T}><path d="M-5.5 0C-5.5-4-1.5-5.5 0-3.2 1.5-5.5 5.5-4 5.5 0S1.5 5.5 0 3.2C-1.5 5.5-5.5 4-5.5 0Z" fill="${c}"/><path d="M-3-1.5q1.5 1 0 3M3-1.5q-1.5 1 0 3" stroke="${shade(c, -45)}" stroke-width=".9" fill="none"/></g>`;
      case 'leaf': return `<g ${T}><path d="M0-7.5C5.5-3.5 5 3.5 0 7.5-5 3.5-5.5-3.5 0-7.5Z" fill="${c}"/><path d="M0-7.5C-5-3.5-5 3.5 0 7.5Z" fill="${shade(c, 22)}"/><path d="M0-6v12" stroke="${shade(c, -35)}" stroke-width=".8"/></g>`;
      case 'cube': return `<g transform="translate(${x} ${y}) rotate(${rot % 40 - 20})"><path d="M-4-1 0-3.5 4-1 4 3 0 5.5-4 3Z" fill="${shade(c, -28)}"/><path d="M-4-1 0-3.5 4-1 0 1.5Z" fill="${c}"/><path d="M0 1.5 4-1 4 3 0 5.5Z" fill="${shade(c, -14)}"/></g>`;
      case 'square': return `<g transform="translate(${x} ${y}) rotate(${rot % 50 - 25})"><rect x="-5" y="-3.4" width="10" height="7.6" rx="1.2" fill="${shade(c, -15)}"/><rect x="-5" y="-4.4" width="10" height="7" rx="1.2" fill="${c}"/><path d="M0-4.4v7M-5-.9h10" stroke="#fff" stroke-opacity=".14"/></g>`;
      case 'slice': return `<g transform="translate(${x} ${y}) scale(1 .62)"><circle r="7.4" fill="${shade(c, -25)}" cy="1.6"/><circle r="7.4" fill="${c}"/><circle r="5" fill="#fff" opacity=".4"/><circle r="1.5" fill="#fff" opacity=".9"/>${[0, 60, 120, 180, 240, 300].map(a => `<circle cx="${(3.3 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(3.3 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r=".7" fill="#2B2A3A" opacity=".6"/>`).join('')}</g>`;
      case 'seed': return `<ellipse cx="${x}" cy="${y}" rx="1.2" ry="1.9" fill="${c}" transform="rotate(${rot} ${x} ${y})"/>`;
      case 'egg': return `<g transform="translate(${x} ${y}) scale(1 .7)"><path d="M-14-1C-14-12-2-14 6-11 14-7 15 5 8 10 1 15-12 11-14-1Z" fill="#fff"/><circle r="6.2" fill="#F5A90F" cy="1"/><circle r="6.2" fill="#F7B92B"/><circle cx="-2" cy="-2" r="1.8" fill="#fff" opacity=".7"/></g>`;
    }
    return '';
  }
  const tops = (list, rx, ry, cx, cy) => `<g class="d-tops">${topsRaw(list, rx, ry, cx, cy)}</g>`;
  const gloss = (id, cx, cy, rx, ry) => `<defs><radialGradient id="${id}" cx=".38" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".55" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;
  const SPARK = '<g class="d-spark" fill="#fff"><path d="M14 30l1.6 4.4L20 36l-4.4 1.6L14 42l-1.6-4.4L8 36l4.4-1.6Z"/><path d="M104 20l1.2 3.3 3.3 1.2-3.3 1.2-1.2 3.3-1.2-3.3-3.3-1.2 3.3-1.2Z"/><path d="M108 66l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1Z"/></g>';
  const topsRaw = (list, rx, ry, cx, cy) => {
    const all = [];
    (list || []).forEach(([kind, c, n], g) => SPOTS(n, g * 53 + 20, kind === 'egg' ? rx * .5 : rx, kind === 'egg' ? ry * .5 : ry, cx, cy).forEach(([x, y], k) => all.push({ kind, c, x, y, k: k + g, z: kind === 'seed' ? 1 : 0 })));
    return all.sort((a, b) => a.z - b.z || a.y - b.y).map(t => topping(t.kind, t.c, t.x, t.y, t.k)).join('');
  };
  const steam = (x, y) => `<g class="steam" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".9"><path d="M${x - 10} ${y}c-4-5 4-8 0-14"/><path d="M${x} ${y - 3}c-4-5 4-8 0-14"/><path d="M${x + 10} ${y}c-4-5 4-8 0-14"/></g>`;
  function dishSvg(r) {
    const a = r.art || { t: 'bowl', base: '#EEE' };
    let b = '';
    if (a.t === 'bowl') {
      const ink = a.bowl || '#FFFFFF', band = a.band || '#E4DEFF';
      b = `<ellipse cx="60" cy="102" rx="38" ry="6" fill="#14124A" opacity=".12"/>
        <path d="M12 58c0 26 21 44 48 44s48-18 48-44Z" fill="${ink}"/>
        <path d="M14 70c6 16 22 26 46 26s40-10 46-26c-2 4-4 7-6 10-8 9-22 14-40 14S28 89 20 80c-2-3-4-6-6-10Z" fill="${band}"/>
        <path d="M60 102c27 0 48-18 48-44h-6c0 23-18 40-42 40Z" fill="#14124A" opacity=".06"/>
        <ellipse cx="60" cy="58" rx="48" ry="17" fill="${ink}"/><ellipse cx="60" cy="58" rx="48" ry="17" fill="none" stroke="#14124A" stroke-opacity=".06" stroke-width="1.5"/>
        <ellipse cx="60" cy="59" rx="42" ry="13.5" fill="${shade(a.base, -18)}"/><ellipse cx="60" cy="58" rx="40" ry="12" fill="${a.base}"/>${gloss('gb' + r.id, 60, 58, 40, 12)}
        <ellipse cx="54" cy="55" rx="24" ry="5" fill="#fff" opacity=".18"/>
        ${a.swirl ? `<path d="M44 58c4-6 18-7 24-2s-4 9-12 7" fill="none" stroke="${a.swirl}" stroke-width="3.5" stroke-linecap="round" opacity=".92"/>` : ''}
        ${tops(a.top, 33, 9.5, 60, 58)}
        <path d="M20 66c6 12 20 22 40 24" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".55"/>
        ${a.hot ? steam(60, 34) : ''}`;
    } else if (a.t === 'pan') {
      b = `<ellipse cx="58" cy="96" rx="44" ry="7" fill="#14124A" opacity=".12"/>
        <path d="M96 62l20-12q4-2 5 2t-3 5l-20 12Z" fill="#3B3950"/><path d="M98 66l20-11" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>
        <path d="M10 62v8c0 12 21 22 48 22s48-10 48-22v-8Z" fill="#26243A"/>
        <ellipse cx="58" cy="62" rx="48" ry="19" fill="#3B3950"/>
        <ellipse cx="58" cy="63" rx="42" ry="15.5" fill="${shade(a.base, -30)}"/><ellipse cx="58" cy="62" rx="41" ry="14.5" fill="${a.base}"/>${gloss('gp' + r.id, 58, 62, 41, 14.5)}
        ${a.base === '#F7D54A' ? SPOTS(11, 5, 32, 10, 58, 62).map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4.2" fill="#FCE79A" opacity=".85"/>`).join('') : `<ellipse cx="50" cy="58" rx="22" ry="5" fill="#fff" opacity=".12"/>`}
        ${tops(a.top, 33, 10.5, 58, 62)}
        <path d="M16 70c8 10 24 16 42 17" stroke="#fff" stroke-opacity=".14" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        ${a.hot ? steam(56, 38) : ''}`;
    } else if (a.t === 'plate') {
      b = `<ellipse cx="60" cy="94" rx="50" ry="8" fill="#14124A" opacity=".1"/>
        <ellipse cx="60" cy="78" rx="54" ry="20" fill="#E9E6F4"/><ellipse cx="60" cy="75" rx="54" ry="20" fill="#fff"/><ellipse cx="60" cy="75" rx="40" ry="14" fill="none" stroke="#EFEDF6" stroke-width="2"/>
        <path d="M58 72c-6-12 2-22 16-22s24 8 20 20c-2 6-10 9-20 9s-14-2-16-7Z" fill="${shade(a.grain, -25)}"/><path d="M58 70c-5-11 3-20 16-20s22 7 19 18c-2 5-9 8-19 8s-14-1-16-6Z" fill="${a.grain}"/>
        ${SPOTS(16, 0, 14, 7, 75, 64).map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.7" ry="1.2" fill="#fff" opacity=".35"/>`).join('')}
        <g transform="rotate(-8 40 74)"><path d="M14 78v-6q0-8 9-8h32q9 0 9 8v6q0 8-9 8H23q-9 0-9-8Z" fill="${shade(a.fish, -35)}"/><path d="M14 72q0-8 9-8h32q9 0 9 8 0 6-9 6H23q-9 0-9-6Z" fill="${a.fish}"/>
          ${[24, 32, 40, 48, 56].map(x => `<path d="M${x} 65q3 5 0 12" stroke="#fff" stroke-opacity=".6" stroke-width="1.8" fill="none"/>`).join('')}<path d="M18 68q20-4 42 0" stroke="#fff" stroke-opacity=".25" stroke-width="2" fill="none"/></g>
        ${[[70, 86], [84, 82], [96, 76]].map(([x, y]) => `<g><path d="M${x - 2} ${y}h4l-1-9h-2Z" fill="#9CCB86"/><circle cx="${x - 5}" cy="${y - 10}" r="5" fill="${shade(a.veg, -15)}"/><circle cx="${x + 5}" cy="${y - 10}" r="5" fill="${shade(a.veg, -15)}"/><circle cx="${x}" cy="${y - 14}" r="6" fill="${a.veg}"/><circle cx="${x - 2}" cy="${y - 16}" r="1.6" fill="#fff" opacity=".3"/></g>`).join('')}
        <g transform="translate(32 58) rotate(-20)"><path d="M-8 0a8 5 0 0 0 16 0Z" fill="#F6D66B"/><path d="M-8 0h16" stroke="#E8B83A" stroke-width="1.5"/></g>
        ${steam(60, 40)}`;
    } else if (a.t === 'glass') {
      const id = 'g' + r.id.replace(/\W/g, '');
      b = `<defs><clipPath id="${id}"><path d="M36 24h48l-6 74q-1 6-7 6H49q-6 0-7-6Z"/></clipPath></defs>
        <ellipse cx="60" cy="106" rx="28" ry="5" fill="#14124A" opacity=".12"/>
        <path d="M36 24h48l-6 74q-1 6-7 6H49q-6 0-7-6Z" fill="#fff" fill-opacity=".7"/>
        <g clip-path="url(#${id})"><rect x="30" y="34" width="60" height="80" fill="${a.base}"/><rect x="66" y="34" width="20" height="80" fill="#000" opacity=".08"/>
          ${a.layer ? `<path d="M30 34h60v14c-10 4-20-2-30 2s-20 0-30-2Z" fill="${a.layer}"/>` : ''}
          ${a.foam ? `<path d="M30 32h60v10c-8 3-14-2-22 1s-14-1-22 1-12-1-16-2Z" fill="${a.foam}"/>` : ''}
          <rect x="42" y="30" width="5" height="76" rx="2.5" fill="#fff" opacity=".35"/>
          <g class="d-bub" fill="#fff" opacity=".55"><circle cx="52" cy="96" r="1.8"/><circle cx="64" cy="100" r="1.3"/><circle cx="72" cy="92" r="1.6"/><circle cx="58" cy="88" r="1.1"/></g></g>
        <ellipse cx="60" cy="24" rx="24" ry="4.5" fill="#fff" stroke="#E3E0F0" stroke-width="1.5"/>
        <path d="M36 24h48l-6 74q-1 6-7 6H49q-6 0-7-6Z" fill="none" stroke="#fff" stroke-width="2.5"/>
        ${a.straw ? `<path d="M66 40 76 6l10 3" fill="none" stroke="${a.straw}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M68 34l3-10" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>` : ''}
        ${tops(a.top, 13, 3.5, 56, 26)}`;
    } else if (a.t === 'toast') {
      const bread = 'M22 48C20 26 40 20 49 28c6-9 20-9 25 0 10-7 28-1 26 20l-3 44q0 5-5 5H30q-5 0-5-5Z';
      b = `<ellipse cx="60" cy="100" rx="52" ry="9" fill="#14124A" opacity=".1"/><ellipse cx="60" cy="96" rx="54" ry="12" fill="#fff"/>
        <g transform="translate(60 62) scale(1 .78) rotate(-6) translate(-60 -60)">
        <path d="${bread}" fill="#A86A33" transform="translate(0 7)"/><path d="${bread}" fill="#C98B4E"/>
        <path d="${bread}" fill="#F0D3A0" transform="translate(60 64) scale(.86) translate(-60 -64)"/>
        <path d="${bread}" fill="${a.spread}" transform="translate(60 66) scale(.72) translate(-60 -64)"/>
        ${SPOTS(14, 3, 20, 20, 60, 64).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="${shade(a.spread, -30)}" opacity=".6"/>`).join('')}
        </g>${tops(a.top, 22, 15, 60, 62)}`;
    } else if (a.t === 'balls') {
      b = `<ellipse cx="60" cy="98" rx="52" ry="9" fill="#14124A" opacity=".1"/><ellipse cx="60" cy="90" rx="54" ry="17" fill="#EDE8F5"/><ellipse cx="60" cy="87" rx="54" ry="17" fill="#fff"/>` +
        [[36, 64, 16], [80, 62, 15], [24, 84, 13], [58, 84, 17], [94, 84, 13]].map(([x, y, rr], k) => {
          const c = k % 2 ? '#7A5236' : a.base;
          return `<ellipse cx="${x + 2}" cy="${y + rr - 2}" rx="${rr * .85}" ry="3" fill="#14124A" opacity=".14"/><circle cx="${x}" cy="${y}" r="${rr}" fill="${c}"/>
          <path d="M${x - rr} ${y}a${rr} ${rr} 0 0 0 ${rr * 2} 0a${rr} ${rr * .7} 0 0 1 ${-rr * 2} 0Z" fill="#000" opacity=".14"/>
          ${k % 2 ? SPOTS(10, k * 40, rr * .8, rr * .8, x, y).map(([px, py]) => `<rect x="${px}" y="${py}" width="3.4" height="1.4" rx=".7" fill="${a.coat}" transform="rotate(${(px * 7) % 180} ${px} ${py})"/>`).join('') : SPOTS(7, k * 40, rr * .7, rr * .7, x, y).map(([px, py]) => `<circle cx="${px}" cy="${py}" r="1.2" fill="#2A170E" opacity=".45"/>`).join('')}
          <ellipse cx="${x - rr * .35}" cy="${y - rr * .45}" rx="${rr * .3}" ry="${rr * .18}" fill="#fff" opacity=".22"/>`;
        }).join('');
    }
    if (a.side === 'avo') b += `<g transform="translate(100 92) rotate(-25) scale(1 .85)"><ellipse rx="13" ry="17" fill="#3F6B2A"/><ellipse rx="10.5" ry="14.5" fill="#B9D77A"/><ellipse rx="10.5" ry="14.5" fill="none" stroke="#E4EFA9" stroke-width="2" opacity=".6"/><circle cy="3" r="5.5" fill="#8A5A2B"/><circle cx="-1.5" cy="1.5" r="1.5" fill="#fff" opacity=".35"/></g>`;
    return `<svg viewBox="0 0 120 120" aria-hidden="true">${b}${SPARK}</svg>`;
  }
  const dishBg = r => (r.art && r.art.bg) || TINT[topNutrient(r)][0];
  const thumb = (r, size) => `<span class="thumb" style="width:${size}px;height:${size}px;background:${dishBg(r)}">${dishSvg(r)}</span>`;
  const SUPP_T = { 'wit-d': ['#FFF3D3', '#A87700'], omega: ['#E8E9FF', '#282CCF'], kreatyna: ['#F1E8FF', '#7A3DE0'] };
  const recVals = (r, boosted) => Object.fromEntries(D.NUTRIENTS.map(n => [n.id, ((r.n[n.id] || 0) + (boosted && r.booster.add[n.id] || 0)) / 5]));
  const TARGET = 13;
  function dayVals() { return valsFor(day()); }
  function valsFor(d) {
    const sum = {};
    D.NUTRIENTS.forEach(n => { sum[n.id] = 0; });
    D.SLOTS.forEach(s => {
      if (!d.eaten || !d.eaten[s.id]) return;
      const r = D.byId[d.swaps && d.swaps[s.id]] || D.byId[D.PLANS.focus[s.id]];
      D.NUTRIENTS.forEach(n => { sum[n.id] += (r.n[n.id] || 0) + (d.boosted && d.boosted[s.id] ? (r.booster.add[n.id] || 0) : 0); });
    });
    const vals = {}; let pct = 0;
    D.NUTRIENTS.forEach(n => { vals[n.id] = Math.min(1, sum[n.id] / TARGET); pct += vals[n.id]; });
    return { vals, pct: Math.round(pct / D.NUTRIENTS.length * 100) };
  }

  /* ---------------- Router ---------------- */
  function go(screen, opts) {
    ui.screen = screen; Object.assign(ui, opts || {});
    render(true);
  }
  const SLOGANS = [
    { i: I.drop, t: 'W końcu zadbasz o nawodnienie', k: 'nawodnienie', a: 'zanim rozboli Cię głowa', s: 'wink' },
    { i: I.bowl, t: 'Posiłki, które robią robotę', k: 'robotę', a: 'zamiast drzemki po obiedzie', s: 'joy' },
    { i: I.pill, t: 'Suplementy, które Twój mózg wybrałby sam', k: 'mózg', a: 'gdyby tylko mógł', s: 'curious' },
    { i: I.timer, t: 'Pomodoro zawsze pod ręką', k: 'Pomodoro', a: 'przerwy też się liczą', s: 'attentive' }
  ];
  const SLOGAN_MS = 4200;
  const SQUIG = '<svg class="squig" viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true"><path d="M2 8 C 20 2, 34 11, 52 6 S 86 2, 118 7" fill="none" stroke="#7C6CFF" stroke-width="3.2" stroke-linecap="round"/></svg>';
  function words(x) {
    let k = 0;
    const w = (str, cls) => str.split(' ').map(p => `<span class="w ${cls || ''}${p === x.k ? ' key' : ''}" style="animation-delay:${(k++) * 45}ms">${p}${p === x.k ? SQUIG : ''}</span>`).join(' ');
    return `${w(x.t)} <span class="aside">${w('(' + x.a + ')', 'mut')}</span>`;
  }
  function showSlogan(i, manual) {
    const t = $('#claim-t'); if (!t) return;
    i = (i + SLOGANS.length) % SLOGANS.length; ui.slogan = i;
    clearInterval(ui.sloganT); ui.sloganT = setInterval(() => showSlogan(ui.slogan + 1), SLOGAN_MS);
    const x = SLOGANS[i];
    t.classList.add('out');
    setTimeout(() => {
      t.innerHTML = words(x); t.classList.remove('out');
      const ic = $('#claim-ico'); ic.innerHTML = x.i; ic.classList.remove('pop'); void ic.offsetWidth; ic.classList.add('pop');
      $$('.story button').forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('done', k < i); });
      const b = berryIn('.intro-berry'); b && b.react(x.s);
    }, manual ? 120 : 300);
  }
  function render(fresh) {
    clearInterval(ui.sloganT); clearInterval(ui.readT);
    const sc = $('.screen', appEl), top = sc && !fresh ? sc.scrollTop : 0;
    /* Berry przeżywa przerysowanie tego samego ekranu: przenosimy żywą postać zamiast tworzyć nową (bez skoku animacji) */
    const bKey = (el, i) => el.id || ('b' + i + (el.dataset.say || ''));
    const keepB = {};
    if (!fresh) $$('[data-berry]', appEl).forEach((el, i) => { if (el._berry) keepB[bKey(el, i)] = el; });
    else killBerries(appEl);
    const sb = toastEl.parentElement && toastEl.parentElement.querySelector('.say-bubble'); if (sb) sb.classList.remove('show');
    const keepX = {}; $$('[data-keep-x]', appEl).forEach(c => { keepX[c.dataset.keepX] = c.scrollLeft; });
    const view = VIEWS[ui.screen === 'app' ? ui.tab : ui.screen];
    appEl.innerHTML = view() + (ui.screen === 'app' ? sessPill() + nav() : '');
    $$('[data-berry]', appEl).forEach((el, i) => {
      const old = keepB[bKey(el, i)]; if (!old) return;
      delete keepB[bKey(el, i)];
      const st = el.dataset.state, was = old.dataset.state;
      old.className = el.className;
      Object.keys(old.dataset).forEach(k => { delete old.dataset[k]; });
      Object.assign(old.dataset, el.dataset);
      el.replaceWith(old);
      if (st && st !== was) old._berry.set(st);
    });
    berries = berries.filter(p => { if (document.contains(p.el)) return true; try { p.destroy(); } catch (e) {} p.el._berry = null; return false; });
    const nsc = $('.screen', appEl);
    if (nsc) { nsc.scrollTop = top; if (fresh) nsc.classList.add('fade-in'); }
    $$('[data-keep-x]', appEl).forEach(c => { if (keepX[c.dataset.keepX]) c.scrollLeft = keepX[c.dataset.keepX]; });
    mountBerries(appEl);
    const after = AFTER[ui.screen === 'app' ? ui.tab : ui.screen];
    after && after(fresh);
  }
  function sessPill() {
    if (sess.phase === 'idle' || ui.tab === 'sesja') return '';
    const brk = sess.phase !== 'focus';
    return `<button class="sess-pill ${brk ? 'brk' : ''} ${sess.running ? '' : 'paused'}" data-act="tab" data-id="sesja">
      ${sess.running ? '<span class="sp-dot"></span>' : `<span class="sp-pz">${I.pause}</span>`}<span class="sp-l">${sess.running ? (brk ? (sess.phase === 'long' ? 'Długa przerwa' : 'Przerwa') : 'Sesja') : 'Pauza · ' + (brk ? 'przerwa' : 'sesja')}</span>
      <b class="num" id="pill-time">${fmt(sess.left)}</b><span class="sp-go">${I.chev}</span></button>`;
  }
  function nav() {
    const t = (id, label, icon) => `<button data-act="tab" data-id="${id}" class="${ui.tab === id ? 'on' : ''}" aria-label="${label}">${icon}${id === 'sesja' && sess.running ? '<span class="pip"></span>' : ''}<span>${label}</span></button>`;
    return `<nav class="nav">${t('dzis', 'Dziś', I.today)}${t('sesja', 'Sesja', I.timer)}${t('spizarnia', 'Ściąga', I.book)}</nav>`;
  }

  const bowlSvg = `<svg class="bowl" viewBox="0 0 230 110" aria-hidden="true"><path d="M8 10h214c0 55-48 96-107 96S8 65 8 10Z" fill="#14124A"/><rect x="0" y="2" width="230" height="14" rx="7" fill="#14124A"/></svg>`;

  /* ---------------- Widoki ---------------- */
  const VIEWS = {
    start: () => {
      const oats = D.byId.jajecznica, d = { omega: 4, bialko: 3, blonnik: 4, antyox: 5, wit: 3, min: 3 };
      return `
      <section class="screen no-nav intro">
        <div class="intro-top"><span class="intro-logo"><i>${I.bolt}</i>Boost</span></div>
        <div class="collage" aria-hidden="true">
          <div class="blob"></div>
          <div class="cc cc-meal">
            ${thumb(oats, 46)}
            <div><b>Jajecznica na pełnej</b><small>08:00 · 10 min</small></div>
          </div>
          <div class="cc cc-ros"><div class="ros-mini">${rosette(d, { ghost: false })}</div><b>84%</b><small>dzisiejszej rozety</small></div>
          <div class="cc cc-supp"><span class="ti" style="background:#E8E9FF;color:#282CCF">${I.pill}</span><div><b>Omega-3</b><small>z obiadem</small></div><span class="ok">${I.check}</span></div>
          <div class="cc cc-water"><span class="drop">${I.drop}</span><b>1,5 / 2 l</b></div>
          <svg class="doodle arrow" viewBox="0 0 60 50"><path d="M6 8 C 18 30, 34 40, 52 38 M44 31 L53 38 L45 45" fill="none" stroke="#14124A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <svg class="doodle spark" viewBox="0 0 24 24"><path d="M12 2v6M12 16v6M2 12h6M16 12h6" stroke="#FF6B4A" stroke-width="2.4" stroke-linecap="round"/></svg>
          <svg class="doodle spark s2" viewBox="0 0 24 24"><path d="M12 4v5M12 15v5M4 12h5M15 12h5" stroke="#F5B700" stroke-width="2.6" stroke-linecap="round"/></svg>
          <div class="intro-berry berry-slot" data-berry></div>
        </div>
        <div class="claim" aria-live="polite">
          <h1 class="claim-t" id="claim-t">${words(SLOGANS[0])}</h1>
          <span class="claim-ico" id="claim-ico" hidden>${SLOGANS[0].i}</span>
        </div>
        <div class="story">${SLOGANS.map((x, k) => `<button data-act="slogan" data-id="${k}" class="${k ? '' : 'on'}" aria-label="Hasło ${k + 1}"><i></i></button>`).join('')}</div>
        <div class="start-actions">
          <button class="btn block" data-act="go" data-id="register">Załóż konto</button>
          <button class="btn block white" data-act="go" data-id="login">Mam już konto</button>
        </div>
      </section>`;
    },

    register: () => {
      const d = ui.draft, e = ui.errors || {};
      return `
      <section class="screen no-nav">
        <button class="back" data-act="go" data-id="start" aria-label="Wróć">${I.back}</button>
        <h1 class="h1">Załóż konto</h1>
        <p class="sub" style="margin-top:8px">Minuta i masz plan na cały dzień.</p>
        <form id="f-reg" novalidate>
          <div class="field"><label for="r-name">Imię</label><input class="input ${e.name ? 'bad' : ''}" id="r-name" name="name" autocomplete="given-name" value="${esc(d.name)}" placeholder="Jak się do Ciebie zwracać?"><div class="err">${e.name || ''}</div></div>
          <div class="field" style="margin-top:4px"><label for="r-email">E-mail</label><input class="input ${e.email ? 'bad' : ''}" id="r-email" name="email" type="email" autocomplete="email" value="${esc(d.email)}" placeholder="ty@uczelnia.pl"><div class="err">${e.email || ''}</div></div>
          <div class="field" style="margin-top:4px"><label for="r-pass">Hasło</label><input class="input ${e.pass ? 'bad' : ''}" id="r-pass" name="pass" type="password" autocomplete="new-password" placeholder="Co najmniej 6 znaków"><div class="err">${e.pass || ''}</div></div>
          <button class="sr" type="submit">Dalej</button>
        </form>
        <div class="form-foot">
          <button class="btn block" data-act="register">Dalej</button>
          <p class="small">Masz konto? <button class="link" data-act="go" data-id="login">Zaloguj się</button></p>
        </div>
      </section>`;
    },

    login: () => {
      const d = ui.draft, e = ui.errors || {};
      return `
      <section class="screen no-nav">
        <button class="back" data-act="go" data-id="start" aria-label="Wróć">${I.back}</button>
        <h1 class="h1">Wracasz?</h1>
        <p class="sub" style="margin-top:8px">I dobrze. Lepiej teraz niż w noc przed egzaminem.</p>
        ${ui.mailSent ? `<div class="card" role="status" style="margin-top:16px"><b>Sprawdź skrzynkę</b><p class="sub" style="margin-top:8px">Kliknij link wysłany na ${esc(ui.mailSent)}, żeby potwierdzić adres. Nie ma go? Zajrzyj do spamu.</p></div>` : ''}
        <form id="f-log" novalidate>
          <div class="field"><label for="l-email">E-mail</label><input class="input ${e.email ? 'bad' : ''}" id="l-email" name="email" type="email" autocomplete="email" value="${esc(d.email)}"><div class="err">${e.email || ''}</div></div>
          <div class="field" style="margin-top:4px"><label for="l-pass">Hasło</label><input class="input ${e.pass ? 'bad' : ''}" id="l-pass" name="pass" type="password" autocomplete="current-password"><div class="err">${e.pass || ''}</div></div>
          <button class="sr" type="submit">Zaloguj</button>
        </form>
        <p class="small" style="margin-top:8px"><button class="link" data-act="go" data-id="forgot">Nie pamiętasz hasła?</button></p>
        <div class="form-foot">
          <button class="btn block" data-act="login">Zaloguj się</button>
          <p class="small">Nie masz konta? <button class="link" data-act="go" data-id="register">Załóż je</button></p>
        </div>
      </section>`;
    },

    forgot: () => {
      const d = ui.draft, e = ui.errors || {};
      return `
      <section class="screen no-nav">
        <button class="back" data-act="go" data-id="login" aria-label="Wróć">${I.back}</button>
        <h1 class="h1">Nowe hasło</h1>
        <p class="sub" style="margin-top:8px">Wpisz e-mail swojego konta. Wyślemy link do ustawienia nowego hasła.</p>
        ${ui.resetSent ? `<div class="card" role="status" style="margin-top:16px"><b>Sprawdź skrzynkę</b><p class="sub" style="margin-top:8px">Jeśli ${esc(ui.resetSent)} ma u nas konto, link już leci. Nie ma go? Zajrzyj do spamu.</p></div>` : ''}
        <form id="f-forgot" novalidate>
          <div class="field"><label for="fg-email">E-mail</label><input class="input ${e.email ? 'bad' : ''}" id="fg-email" name="email" type="email" autocomplete="email" value="${esc(d.email)}"><div class="err">${e.email || ''}</div></div>
          <button class="sr" type="submit">Wyślij link</button>
        </form>
        <div class="form-foot">
          <button class="btn block" data-act="forgot">Wyślij link</button>
        </div>
      </section>`;
    },

    newpass: () => {
      const e = ui.errors || {};
      return `
      <section class="screen no-nav">
        <button class="back" data-act="newpass-cancel" aria-label="Wróć">${I.back}</button>
        <h1 class="h1">Ustaw nowe hasło</h1>
        <p class="sub" style="margin-top:8px">Dla konta ${esc(ui.recover.email)}. Na innych urządzeniach trzeba będzie zalogować się ponownie.</p>
        <form id="f-newpass" novalidate>
          <div class="field"><label for="np-pass">Nowe hasło</label><input class="input ${e.pass ? 'bad' : ''}" id="np-pass" name="pass" type="password" autocomplete="new-password" placeholder="Co najmniej 6 znaków"><div class="err">${e.pass || ''}</div></div>
          <button class="sr" type="submit">Zapisz hasło</button>
        </form>
        <div class="form-foot">
          <button class="btn block" data-act="newpass">Zapisz hasło</button>
        </div>
      </section>`;
    },

    'ob-mode': () => {
      const m = ui.draft.mode = ui.draft.mode || 'focus';
      return `
      <section class="screen no-nav">
        <div class="progress"><i class="on"></i><i></i><i></i><i></i></div>
        <p class="eyebrow">Cześć, ${esc(user().name)}</p>
        <h1 class="h1" style="margin-top:8px">Co ma Ci dawać jedzenie?</h1>
        <p class="sub" style="margin-top:8px">Od tego zależy plan posiłków. Na start Focus, kolejne tryby już się gotują.</p>
        <div class="stack" style="margin-top:24px">
          ${Object.values(D.MODES).map(md => `
            <button class="choice ${m === md.id ? 'on' : ''} ${md.soon ? 'soon' : ''}" data-act="pick-mode" data-id="${md.id}" ${md.soon ? 'disabled aria-disabled="true"' : ''}>
              <div class="mini-ros">${rosette(Object.fromEntries(D.NUTRIENTS.map(n => [n.id, md.key.includes(n.id) ? 1 : .35])), { ghost: false, dim: md.key })}</div>
              <div style="flex:1"><div class="choice-title">${md.name}</div><div class="choice-sub">${md.lead}</div></div>
              ${md.soon ? '<span class="soon-tag">Wkrótce</span>' : ''}
            </button>`).join('')}
        </div>
        <div class="form-foot"><button class="btn block" data-act="ob-next" ${m ? '' : 'disabled'}>Dalej</button></div>
      </section>`;
    },

    'ob-rosette': () => {
      const mode = user().mode;
      return `
      <section class="screen no-nav">
        <div class="progress"><i class="on"></i><i></i><i></i></div>
        <p class="eyebrow">Cześć, ${esc(user().name)}</p>
        <h1 class="h1" style="margin-top:8px">Poznaj rozetę dnia</h1>
        <p class="sub" style="margin-top:8px">Głowa pracuje najlepiej, gdy ciało dostaje wszystko, czego potrzebuje. Rozeta pokazuje, jak Ci to idzie: każdy posiłek dokłada płatki, a pełny kwiat to dzień bez braków. Tak wygląda rozeta Twojego planu.</p>
        <div style="margin-top:16px">${rosetteLabeled(planVals('focus'), null, { grow: true, delay: 200 })}</div>
        ${howList()}
        <div class="form-foot"><button class="btn block" data-act="go" data-id="ob-study">Jasne, dalej</button></div>
      </section>`;
    },

    'ob-study': () => {
      const st = ui.draft.study = ui.draft.study || { perDay: 4, rest: [0] };
      return `
      <section class="screen no-nav">
        <button class="back" data-act="go" data-id="ob-rosette" aria-label="Wróć">${I.back}</button>
        <div class="progress"><i class="on"></i><i class="on"></i><i></i></div>
        <h1 class="h1">Ile chcesz się uczyć?</h1>
        <p class="sub" style="margin-top:8px">Jedna sesja to 25 minut skupienia i 5 przerwy. Berry będzie pilnować, ile zostało.</p>
        <div style="margin-top:24px">${studyPicker(st, 'ob')}</div>
        <div class="form-foot"><button class="btn block" data-act="go" data-id="ob-exam">Dalej</button></div>
      </section>`;
    },

    'ob-exam': () => {
      const dr = ui.draft;
      return `
      <section class="screen no-nav">
        <button class="back" data-act="go" data-id="ob-study" aria-label="Wróć">${I.back}</button>
        <div class="progress"><i class="on"></i><i class="on"></i><i class="on"></i></div>
        <h1 class="h1">Jaki egzamin najbliżej?</h1>
        <p class="sub" style="margin-top:8px">Pokażemy, ile zostało czasu. Kolejne egzaminy dodasz potem na ekranie Dziś.</p>
        <div class="field" style="margin-top:24px"><label for="ex-name">Przedmiot</label><input class="input" id="ex-name" maxlength="40" placeholder="np. Anatomia" value="${esc(dr.exName || '')}"><div class="err"></div></div>
        <div class="field" style="margin-top:4px"><label>Data</label>${datePicker('ob', dr.exDate)}</div>
        <div class="form-foot">
          <button class="btn block" data-act="ob-finish" id="ex-go">Ułóż mój plan</button>
          <button class="btn block light" style="margin-top:8px" data-act="ob-finish" data-id="skip">Dodam później</button>
        </div>
      </section>`;
    },

    'ob-ready': () => `
      <section class="screen no-nav">
        <div class="ready">
          <div class="berry-slot" data-berry data-state="thinking" data-interact="off"></div>
          <h1 class="h1" id="ready-title">Układam plan…</h1>
          <div class="reveal hide" id="ready-more">
            <p class="sub" style="max-width:300px;margin:0 auto">Tryb ${D.MODES[user().mode].name}. Pierwsze płatki rozety czekają na śniadanie.</p>
            <div class="ready-list"><span>5 posiłków</span><span>3 suplementy</span><span>Sesje po 25 min</span></div>
          </div>
        </div>
        <div class="form-foot reveal hide" id="ready-btn"><button class="btn block" data-act="enter">Wchodzę</button></div>
      </section>`,

    dzis: () => {
      const u = user(), d = day(), h = new Date().getHours();
      const hello = h < 5 ? 'Dobranoc' : h < 12 ? 'Dzień dobry' : h < 18 ? 'Cześć' : 'Dobry wieczór';
      const date = new Date().toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' });
      const { vals, pct } = dayVals();
      return `
      <section class="screen">
        <header class="top">
          <div class="top-l"><div class="head-berry berry-slot" id="tip-berry" data-berry data-small="1" data-say="dzis" data-state="${dayProgress().done ? 'confirming' : 'curious'}"></div>
          <div><h1 class="h1">${hello}, ${esc(u.name)}</h1><p class="sub" style="margin-top:8px">${date.charAt(0).toUpperCase() + date.slice(1)} · ${D.MODES[u.mode].name}</p></div></div>
          <button class="avatar" data-act="profile" aria-label="Profil">${esc(u.name.charAt(0).toUpperCase())}</button>
        </header>
        <div class="stack">
          ${askCard()}
          ${nowCard()}
          ${examCard()}
          <div class="bento">
            <button class="card rosette-card pressable ${pct >= 100 ? 'full' : ''}" data-act="rosette" aria-label="Rozeta dnia, ${pct} procent. Jak czytać rozetę">
              <span style="display:flex;justify-content:space-between;align-items:center"><span class="eyebrow">Rozeta dnia</span><span class="help" aria-hidden="true">?</span></span>
              <div class="rosette-wrap">${pct >= 100 ? '<span class="ros-glow"></span>' : ''}${rosette(vals, { center: 17, target: true })}<div class="rosette-center num">${pct >= 100 ? I.check : pct + '%'}</div></div>
              <span class="small" style="text-align:left">${pct >= 100 ? 'Komplet! Wszystkie płatki' : pct ? 'Zapełnij do wieczora' : 'Zacznij od śniadania'}</span>
            </button>
            ${sessionCard(d)}
          </div>
          ${weekCard()}
          ${waterCard()}
          ${suppCard()}
          ${planCard()}
        </div>
      </section>`;
    },

    sesja: () => {
      const d = day();
      const late = new Date().getHours() >= 23 || new Date().getHours() < 4;
      const paused = sess.phase !== 'idle' && !sess.running;
      const phaseLabel = paused ? (sess.phase === 'focus' ? 'Pauza · nauka zatrzymana' : 'Pauza · przerwa zatrzymana') : sess.phase === 'focus' ? `Skupienie · runda ${(d.pomos % 4) + 1}` : sess.phase === 'long' ? 'Długa przerwa' : sess.phase === 'break' ? 'Przerwa' : 'Gotowe do startu';
      const quote = paused ? 'Zegar stoi. Wciśnij Wznów, gdy wrócisz.' : sess.phase === 'idle' ? (late ? D.LINES.sessionLate : sess.idleLine) : sess.phase === 'focus' ? (sess.task ? `Teraz: ${esc(sess.task)}. Tylko to, nic więcej.` : FOCUS_LINES[d.pomos % FOCUS_LINES.length]) : sess.breakLine;
      return `
      <section class="screen ${paused ? 'sess-paused' : ''}">
        <header class="top"><div><h1 class="h1">Sesja</h1><p class="sub" style="margin-top:8px">${sessGoal() ? `Plan na dziś: ${Math.min(d.pomos, sessGoal())} z ${sessGoal()} sesji. 25 minut nauki, 5 przerwy.` : 'Dziś masz wolne. Jeśli chcesz, sesja i tak działa.'}</p></div></header>
        <div class="session">
          ${sess.phase === 'idle' ? `<input class="task-input" id="task" maxlength="60" placeholder="Czego dziś się uczysz?" value="${esc(sess.task)}">` : ''}
          <div class="timer-ring ${sess.phase === 'break' || sess.phase === 'long' ? 'break' : ''}">
            <svg viewBox="0 0 272 272"><circle class="track" cx="136" cy="136" r="128"/><circle class="prog" cx="136" cy="136" r="128" stroke-dasharray="${RING}" stroke-dashoffset="${ringOffset()}"/></svg>
            ${paused ? `<span class="pause-badge">${I.pause.replace('<svg', '<svg width="14" height="14"')}Pauza</span>` : ''}
            <div class="sess-pal ${paused ? '' : sess.phase === 'focus' ? 'reading' : sess.phase === 'break' || sess.phase === 'long' ? 'sleeping' : ''} ${sess.running ? '' : 'paused'}">
              <div class="berry-slot" id="sess-berry" data-berry data-say="sess"></div>
              ${sess.phase === 'focus' && !paused ? `${BOOK}` : ''}
              ${(sess.phase === 'break' || sess.phase === 'long') && !paused ? '<span class="zz"><i>z</i><i>z</i><i>Z</i></span>' : ''}
            </div>
          </div>
          <div class="timer-time ${paused ? 'is-paused' : ''}" id="t-time">${fmt(sess.left)}</div>
          <div class="eyebrow timer-phase">${phaseLabel}</div>
          <div class="dots dark" style="margin-top:12px">${[0, 1, 2, 3].map(i => `<i class="${i < d.pomos % 4 || (d.pomos && d.pomos % 4 === 0 && sess.phase === 'long') ? 'on' : ''}"></i>`).join('')}</div>
          <div class="timer-actions">
            ${sess.phase !== 'idle' ? `<button class="t-act" data-act="sess-stop"><span class="icon-btn">${I.close}</span>Przerwij</button>` : ''}
            <button class="btn ${sess.phase === 'focus' ? '' : 'blue'}" data-act="sess-toggle">${sess.running ? I.pause.replace('<svg', '<svg width="18" height="18"') + 'Pauza' : I.play.replace('<svg', '<svg width="18" height="18"') + (sess.phase === 'idle' ? 'Start' : 'Wznów')}</button>
            ${sess.phase !== 'idle' ? `<button class="t-act" data-act="sess-skip"><span class="icon-btn">${I.skip}</span>Pomiń</button>` : ''}
          </div>
          ${sess.phase === 'idle' && d.pomos ? `<button class="link sess-reset" data-act="sess-reset-day">Wyzeruj dzisiejsze sesje</button>` : ''}
          <p class="quote" id="t-quote">${quote}</p>
          ${(sess.phase === 'break' || sess.phase === 'long') ? breakCard() : ''}
        </div>
      </section>`;
    },

    spizarnia: () => {
      if (ui.article) return articleView(ui.article);
      const isR = ui.pantry === 'przepisy';
      let body, fbar = '';
      if (isR) {
        const F = ui.rf, list = recFilter(F), act = fActive(F);
        fbar = `
          <div class="filter-bar">
            <button class="f-btn ${act.length ? 'on' : ''}" data-act="f-open">${I.sliders}Filtry${act.length ? `<b>${act.length}</b>` : ''}</button>
            <span class="f-count">${list.length} ${pl(list.length, 'przepis', 'przepisy', 'przepisów')}</span>
          </div>`;
        body = `
          ${act.length ? `<div class="f-tags">${act.map(([k, l, c]) => `<button class="f-tag" data-act="f-clear" data-id="${k}" ${c ? `style="--c:${c}"` : ''}>${c ? '<i></i>' : ''}${l}<span>${I.close}</span></button>`).join('')}</div>` : ''}
          ${list.length ? `<div class="bento">${list.map((r, i) => recipeCard(r, i)).join('')}</div>` : `<div class="empty"><p class="sub">${D.LINES.noResults}</p></div>`}`;
      } else {
        body = `<div class="stack">${D.TRICKS.map((t, i) => `
          <button class="t-card pressable ${i === 0 ? 'lav' : ''}" data-act="trick" data-id="${t.id}">
            <span class="n">${pad(i + 1)} · ${t.read} min czytania</span>
            <span class="h3">${t.title}</span>
            <span class="sub">${t.lead}</span>
          </button>`).join('')}</div>`;
      }
      return `
      <section class="screen">
        <header class="top"><h1 class="h1">Ściąga</h1><div class="head-berry berry-slot" data-berry data-small="1" data-state="suggesting" data-say="spiz"></div></header>
        <div class="p-sticky" id="p-sticky">
          <div class="seg"><button class="${isR ? 'on' : ''}" data-act="pantry" data-id="przepisy">Przepisy</button><button class="${!isR ? 'on' : ''}" data-act="pantry" data-id="triki">Triki na naukę</button></div>
          ${fbar}
        </div>
        ${body}
      </section>`;
    }
  };

  function articleView(id) {
    const t = D.TRICKS.find(x => x.id === id), i = D.TRICKS.indexOf(t);
    const r = t.cta.type === 'recipe' && D.byId[t.cta.id];
    const cta = r ? `
      <div class="art-cta">
        <span class="eyebrow">Przepis do tego triku · ${t.cta.label}</span>
        <button class="art-rec pressable" data-act="recipe" data-id="${r.id}">${thumb(r, 64)}<span><b>${esc(r.name)}</b><small>${esc(r.desc)}</small></span><span class="art-go">${I.chev}</span></button>
        <button class="btn block" data-act="recipe" data-id="${r.id}">Zobacz przepis</button>
      </div>` : `
      <div class="art-cta">
        <span class="eyebrow">Wypróbuj od razu</span>
        <button class="btn block" data-act="tab" data-id="sesja">${t.cta.label}</button>
      </div>`;
    return `
      <section class="screen article-view">
        <button class="back" data-act="article-back" aria-label="Wróć do trików">${I.back}</button>
        <span class="eyebrow">Trik ${pad(i + 1)} · ${t.read} min czytania</span>
        <h1 class="h1 art-title">${t.title}</h1>
        <p class="art-lead">${t.lead}</p>
        <div class="art-body">${t.body.map(p => `<p>${p}</p>`).join('')}</div>
        ${cta}
      </section>`;
  }

  const AFTER = {
    spizarnia: () => {
      const sc = $('.screen', appEl), st = $('#p-sticky');
      if (!sc || !st) return;
      const upd = () => st.classList.toggle('stuck', st.getBoundingClientRect().top - sc.getBoundingClientRect().top <= parseFloat(getComputedStyle(appEl).getPropertyValue('--top')) + 1);
      sc.addEventListener('scroll', upd, { passive: true }); upd();
    },
    start: fresh => {
      if (fresh) setTimeout(() => { const b = berryIn('.intro-berry'); b && b.react('hello'); }, 600);
      ui.slogan = 0; ui.sloganT = setInterval(() => showSlogan(ui.slogan + 1), SLOGAN_MS);
    },
    register: () => bindForm('#f-reg', 'register'),
    login: () => bindForm('#f-log', 'login'),
    forgot: () => bindForm('#f-forgot', 'forgot'),
    newpass: () => bindForm('#f-newpass', 'newpass'),
    'ob-exam': () => {
      const n = $('#ex-name');
      n.addEventListener('input', () => { ui.draft.exName = n.value.trim(); if (ui.draft.exName) fieldErr(n, ''); });
    },
    'ob-ready': () => {
      setTimeout(() => {
        const b = berryIn('.ready .berry-slot'); if (!b) return;
        b.set('neutral'); b.react('joy');
        $('#ready-title').textContent = 'Gotowe, ' + user().name + '.';
        $$('.reveal').forEach(el => el.classList.remove('hide'));
      }, 1700);
    },
    sesja: () => {
      const t = $('#task'); t && t.addEventListener('input', () => { sess.task = t.value; });
      const b = berryIn('#sess-berry');
      if (!b) return;
      if (sess.phase !== 'idle' && !sess.running) { b.set('attentive'); return; }
      if (sess.phase === 'focus') {
        b.set('reading');
        if (sess.running) { let k = 0; ui.readT = setInterval(() => { k++; b.lookAt(k % 6 === 5 ? 0 : (k % 2 ? .55 : -.55), .9); }, 900); }
      } else if (sess.phase !== 'idle') b.set('rest');
    }
  };

  function bindForm(sel, act) {
    const f = $(sel); if (!f) return;
    f.addEventListener('submit', e => { e.preventDefault(); ACT[act](); });
    $$('input', f).forEach(i => i.addEventListener('input', () => { if (i.name !== 'pass') ui.draft[i.name] = i.value; }));
  }

  /* ---------------- Kafle ekranu Dziś ---------------- */
  const SLOT_TITLE = { sniadanie: 'Czas na śniadanie', przekaska: 'Czas na przekąskę', obiad: 'Czas na obiad', shake: 'Czas na shake’a', kolacja: 'Czas na kolację' };
  function nextSlot() { const d = day(); return D.SLOTS.find(s => !d.eaten[s.id] && !d.skipped[s.id]); }
  function nowCard() {
    const d = day(), s = nextSlot();
    if (!s) {
      if (dayProgress().done) return '';
      return `<div class="card dark now"><div class="now-body"><span class="eyebrow">Posiłki</span>
        <div class="now-title">Wszystkie posiłki zaliczone</div><div class="now-meal" style="display:block">Zostało jeszcze kilka rzeczy z planu: zerknij na wodę, suplementy i sesje.</div>
        <div class="now-actions" style="grid-template-columns:1fr"><button class="btn white" data-act="tab" data-id="spizarnia">Zajrzyj do przepisów</button></div></div></div>`;
    }
    const r = mealFor(s.id), isNow = nowMin() >= toMin(s.time) - 30;
    const events = D.SLOTS.filter(x => x.id !== s.id && !d.eaten[x.id] && !d.skipped[x.id]).map(x => ({ t: x.time, l: x.label }))
      .concat(D.SUPPS.filter(x => !d.supps[x.id]).map(x => ({ t: x.time, l: x.name })))
      .filter(e => toMin(e.t) > toMin(s.time)).sort((a, b) => toMin(a.t) - toMin(b.t));
    const nx = events[0];
    return `
    <div class="card dark now">
      <div class="now-body">
        <div class="now-row"><span class="eyebrow">${isNow ? 'Teraz' : 'Następnie'} · ${s.time}</span><button class="eyebrow" style="color:#fff;display:flex;align-items:center;gap:4px;text-transform:none;letter-spacing:0;font-size:15px" data-act="plan-scroll">Plan dnia <span style="width:16px;display:inline-block">${I.chev}</span></button></div>
        <div class="now-main"><div><div class="now-title">${SLOT_TITLE[s.id]}</div>
        <button class="now-meal" data-act="recipe" data-id="${r.id}">${esc(r.short)} · ${r.time} min</button></div></div>
        <button class="boost-chip ${d.boosted[s.id] ? 'on' : ''}" data-act="boost" data-id="${s.id}">
          <span class="bx">${d.boosted[s.id] ? I.check : I.bolt}</span>
          <span class="t"><b>Booster:</b> ${esc(r.booster.text)}</span>
        </button>
        <div class="now-actions">
          <button class="btn" data-act="swap" data-id="${s.id}">Zmień</button>
          <button class="btn" data-act="skip" data-id="${s.id}">Pomiń</button>
          <button class="btn white" data-act="eat" data-id="${s.id}">Zjedzony</button>
        </div>
      </div>
      ${nx ? `<div class="now-foot">Potem: ${nx.l} · ${nx.t}</div>` : ''}
    </div>`;
  }

  function tips() {
    const u = user(), d = day(), m = nowMin(), out = [];
    const ex = upcoming()[0];
    if (ex) {
      if (ex.days === 0) out.push({ t: `Dziś ${esc(ex.name)}. Śniadanie z białkiem, woda w plecaku. Resztę już umiesz.`, s: 'confirming' });
      else if (ex.days <= 3) out.push({ t: `${esc(ex.name)} za ${ex.days} ${ex.days === 1 ? 'dzień' : 'dni'}. Teraz powtórki i sen, nowy materiał odpuść.`, s: 'attentive', a: ['Odpal sesję', 'tab', 'sesja'] });
      else out.push({ t: `Najbliższy egzamin: ${esc(ex.name)} za ${ex.days} dni. Zrób dziś jedną sesję tylko pod niego.`, s: 'suggesting', a: ['Odpal sesję', 'tab', 'sesja'] });
    }
    const goal = sessGoal(), sl = goal - Math.min(d.pomos, goal);
    if (sl > 0) out.push({ t: d.pomos ? `${d.pomos} z ${goal} sesji za Tobą. Następna teraz, zanim zdążysz się rozmyślić.` : `Dziś w planie ${goal} ${pl(goal, 'sesja', 'sesje', 'sesji')} nauki. Pierwsza jest najtrudniejsza, więc miejmy ją z głowy.`, s: 'attentive', a: ['Odpal sesję', 'tab', 'sesja'] });
    const sp = D.SUPPS.find(x => !d.supps[x.id] && toMin(x.time) <= m + 30);
    if (sp) out.push({ t: `Pora na ${sp.name}. ${sp.with.charAt(0).toUpperCase() + sp.with.slice(1)}, a potem z głowy.`, s: 'suggesting', a: ['Wzięte', 'supp', sp.id] });
    if (m > 12 * 60 && d.water < 1000) out.push({ t: `Dopiero ${d.water} ml wody, a jest po południu. Dolej szklankę, zanim rozboli Cię głowa.`, s: 'attentive', a: ['+ Szklanka', 'water', '250'] });
    const s = nextSlot();
    if (s) { const r = mealFor(s.id); out.push({ t: r.quip, s: 'suggesting', a: ['Zobacz przepis', 'recipe', r.id] }); }
    const t = D.TRICKS[(new Date().getDate()) % D.TRICKS.length];
    out.push({ t: `${t.title}. ${t.lead}`, s: 'curious', a: ['Czytaj', 'trick', t.id] });
    return out;
  }
  const pl = (n, one, few, many) => n === 1 ? one : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) ? few : many;
  const WD = ['Nd', 'Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So'], WD_ORDER = [1, 2, 3, 4, 5, 6, 0];
  const study = () => user().study || { perDay: 4, rest: [0] };
  const restDay = () => study().rest.includes(new Date().getDay());
  const sessGoal = () => (restDay() ? 0 : study().perDay);
  function studyPicker(st, prefix) {
    return `
      <div class="field"><label>Sesje nauki dziennie</label>
        <div class="stepper"><button data-act="${prefix}-per" data-id="-1" aria-label="Mniej" ${st.perDay <= 1 ? 'disabled' : ''}>−</button><span class="num"><b>${st.perDay}</b> × 25 min</span><button data-act="${prefix}-per" data-id="1" aria-label="Więcej" ${st.perDay >= 8 ? 'disabled' : ''}>+</button></div></div>
      <div class="field" style="margin-top:16px"><label>Dni wolne od nauki</label>
        <div class="days">${WD_ORDER.map(k => `<button class="${st.rest.includes(k) ? 'on' : ''}" data-act="${prefix}-rest" data-id="${k}" aria-pressed="${st.rest.includes(k)}">${WD[k]}</button>`).join('')}</div></div>`;
  }
  /* Postęp dnia: sesje, posiłki, woda, suplementy */
  function dayProgress() {
    const d = day(), goal = sessGoal();
    const items = [
      { k: 'sesje', l: 'Sesje', v: goal ? Math.min(d.pomos, goal) : 0, of: goal, rest: !goal, act: ['tab', 'sesja'] },
      { k: 'posilki', l: 'Posiłki', v: D.SLOTS.filter(s => d.eaten[s.id] || d.skipped[s.id]).length, of: D.SLOTS.length, act: ['plan-scroll', ''] },
      { k: 'woda', l: 'Woda', v: Math.min(8, Math.round(d.water / 250)), of: 8, act: ['water', '250'] },
      { k: 'supl', l: 'Suplementy', v: D.SUPPS.filter(x => d.supps[x.id]).length, of: D.SUPPS.length, act: ['plan-scroll', ''] }
    ];
    const done = items.every(x => x.rest || x.v >= x.of);
    const left = items.filter(x => !x.rest && x.v < x.of);
    return { items, done, left };
  }
  function celebrateIfDone() {
    const d = day(), p = dayProgress();
    if (p.done && !d.celebrated) {
      d.celebrated = true; save(); render();
      setTimeout(() => {
        const b = berryIn('#tip-berry'); b && b.react('joy');
        confetti($('#day-card')); toast('Plan na dziś zrobiony. Tak to się robi.', 3500);
      }, 250);
    } else if (!p.done && d.celebrated) { d.celebrated = false; save(); }
  }
  function confetti(host) {
    if (!host) return;
    const C = ['#FF6B4A', '#FFD84D', '#5258EE', '#FF7FAA', '#1FB59C', '#9B5CF6'];
    for (let i = 0; i < 28; i++) {
      const c = document.createElement('i'); c.className = 'conf';
      c.style.cssText = `left:${10 + Math.random() * 80}%;background:${C[i % C.length]};--dx:${(Math.random() - .5) * 160}px;--r:${Math.random() * 720}deg;animation-delay:${Math.random() * .2}s`;
      host.appendChild(c); setTimeout(() => c.remove(), 1600);
    }
  }
  const daysTo = date => Math.round((new Date(date + 'T00:00') - new Date(dateKey(new Date()) + 'T00:00')) / 864e5);
  const upcoming = () => (user().exams || []).map(e => Object.assign({}, e, { days: daysTo(e.date) })).filter(e => e.days >= 0).sort((a, b) => a.days - b.days);
  const MON = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];
  ui.dp = {};
  function datePicker(id, value) {
    if (!ui.dp[id]) { const d = value ? new Date(value + 'T00:00') : new Date(); ui.dp[id] = { open: false, y: d.getFullYear(), m: d.getMonth(), value: value || '', err: false }; }
    return `<div class="dp" id="dp-${id}">${dpInner(id)}</div>`;
  }
  function dpInner(id) {
    const st = ui.dp[id], now = new Date(), today = dateKey(now);
    let cal = '';
    if (st.open) {
      const off = (new Date(st.y, st.m, 1).getDay() + 6) % 7, n = new Date(st.y, st.m + 1, 0).getDate(), cells = [];
      for (let i = 0; i < off; i++) cells.push('<span></span>');
      for (let dd = 1; dd <= n; dd++) { const k = dateKey(new Date(st.y, st.m, dd)); cells.push(`<button type="button" class="dp-d ${k === st.value ? 'on' : ''} ${k === today ? 'today' : ''}" ${k < today ? 'disabled' : ''} data-act="dp-pick" data-id="${id}|${k}">${dd}</button>`); }
      const canPrev = st.y > now.getFullYear() || (st.y === now.getFullYear() && st.m > now.getMonth());
      cal = `<div class="dp-cal"><div class="dp-head"><button type="button" class="dp-nav" data-act="dp-nav" data-id="${id}|-1" ${canPrev ? '' : 'disabled'} aria-label="Poprzedni miesiąc">${I.back}</button><b>${MON[st.m]} ${st.y}</b><button type="button" class="dp-nav" data-act="dp-nav" data-id="${id}|1" aria-label="Następny miesiąc">${I.chev}</button></div>
        <div class="dp-wd">${['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'].map(w => `<span>${w}</span>`).join('')}</div><div class="dp-grid">${cells.join('')}</div></div>`;
    }
    return `<button type="button" class="input dp-field ${st.err ? 'bad' : ''} ${st.open ? 'open' : ''}" data-act="dp-toggle" data-id="${id}"><span class="dp-ico">${I.cal}</span><span class="${st.value ? '' : 'ph'}">${st.value ? fmtDate(st.value) : 'Wybierz datę'}</span></button>${cal}<div class="err">${st.err ? 'To pole jest wymagane. Wybierz datę egzaminu.' : ''}</div>`;
  }
  const dpRedraw = id => { const el = $('#dp-' + id); if (el) el.innerHTML = dpInner(id); };
  function fieldErr(input, msg) { input.classList.toggle('bad', !!msg); const e = input.parentElement.querySelector('.err'); if (e) e.textContent = msg || ''; }
  const fmtDate = date => new Date(date + 'T00:00').toLocaleDateString('pl-PL', { weekday: 'short', day: 'numeric', month: 'long' });
  function examCard() {
    const list = upcoming().slice(0, 3);
    return `
    <div class="card">
      <div class="card-head"><span class="eyebrow">Egzaminy</span><button class="btn xs light" data-act="exams">${list.length ? 'Wszystkie' : 'Dodaj'}</button></div>
      ${list.length ? `<div class="exams">${list.map((e, k) => `
        <button class="exam ${k === 0 ? 'first' : ''}" data-act="exams">
          <span class="exam-days num">${e.days === 0 ? 'dziś' : e.days}<small>${e.days === 0 ? '' : e.days === 1 ? 'dzień' : 'dni'}</small></span>
          <span class="exam-name">${esc(e.name)}</span><span class="exam-date">${fmtDate(e.date)}</span>
        </button>`).join('')}</div>` : `<p class="sub">Dodaj egzaminy, a pokażemy, ile zostało czasu i co dziś powtarzać.</p>`}
    </div>`;
  }
  function examsSheet(keep) {
    const list = upcoming(), sb = keep && $('.sheet-body', sheetRoot), top = sb ? sb.scrollTop : 0;
    if (!keep) delete ui.dp.ex;
    openSheet(`
      <div style="padding:16px 4px 0"><span class="eyebrow">Sesja egzaminacyjna</span><h2 class="h2" style="margin-top:8px">Twoje egzaminy</h2>
      <p class="sub" style="margin-top:8px">Dodaj każdy egzamin. Na ekranie Dziś zobaczysz, ile zostało do najbliższych.</p></div>
      <div class="card" style="margin-top:16px">${list.length ? `<div class="rows">${list.map(e => `
        <div class="row"><span class="exam-days sm num">${e.days === 0 ? 'dziś' : e.days}<small>${e.days === 0 ? '' : 'dni'}</small></span>
        <div class="row-main"><div class="row-title">${esc(e.name)}</div><div class="row-sub">${fmtDate(e.date)}</div></div>
        <button class="icon-btn" style="width:34px;height:32px" data-act="exam-del" data-id="${e.id}" aria-label="Usuń ${esc(e.name)}">${I.close}</button></div>`).join('')}</div>` : '<p class="sub">Na razie pusto.</p>'}</div>
      <form class="card" id="f-exam" style="margin-top:12px" novalidate>
        <span class="eyebrow">Nowy egzamin</span>
        <div class="field" style="margin-top:12px"><label for="ex-n">Przedmiot</label><input class="input" id="ex-n" name="name" placeholder="np. Biochemia" maxlength="40"><div class="err"></div></div>
        <div class="field" style="margin-top:4px"><label>Data</label>${datePicker('ex', '')}</div>
        <button class="btn block" style="margin-top:8px" type="submit">${I.plus.replace('<svg', '<svg width="18" height="18"')}Dodaj egzamin</button>
      </form>`, { full: true, label: 'Egzaminy', keep });
    if (keep) $('.sheet-body', sheetRoot).scrollTop = top;
    const f = $('#f-exam'), n = $('#ex-n');
    n.addEventListener('input', () => { if (n.value.trim()) fieldErr(n, ''); });
    f.addEventListener('submit', e => {
      e.preventDefault(); const name = n.value.trim(), st = ui.dp.ex;
      fieldErr(n, name ? '' : 'To pole jest wymagane. Wpisz nazwę przedmiotu.');
      st.err = !st.value; dpRedraw('ex');
      if (!name || !st.value) return;
      const ex = { id: 'e' + Date.now(), name, date: st.value }; user().exams.push(ex); save(); Cloud.addExam(user(), ex).then(persist, () => {}); ui.tipIdx = 0; delete ui.dp.ex; render(); examsSheet(true); toast(`${name} na liście.`);
    });
  }
  const ASK_ON = false; /* „Zapytaj Berry” ukryte na razie, kod zostaje */
  function askCard() {
    const p = dayProgress();
    if (p.done) return `<div class="card ask-done" id="day-card"><span class="eyebrow">Plan na dziś</span><p class="ask-done-t">Zrobiony! Ja bym sobie postawiła za to pomnik.</p><p class="small">Rozeta pełna, woda wypita, sesje odhaczone. Odpocznij.</p></div>`;
    if (!ASK_ON) return '';
    if (!ui.ask) return `<button class="ask-pill" id="day-card" data-act="ask"><span class="ask-ico">${I.chat}</span><span>Zapytaj Berry, co teraz</span><span class="ask-go">${I.chev}</span></button>`;
    const list = tips(), tip = list[ui.tipIdx % list.length];
    return `
    <div class="card ask-card" id="day-card">
      <div class="ask-head"><span class="eyebrow">Berry radzi</span><button class="ask-x" data-act="ask-close" aria-label="Zwiń radę">${I.close}</button></div>
      <p class="ask-t">${tip.t}</p>
      <div class="hero-act">${tip.a ? `<button class="btn xs" data-act="${tip.a[1]}" data-id="${tip.a[2]}">${tip.a[0]}</button>` : ''}${list.length > 1 ? `<button class="hero-more" data-act="tip-next">Inna rada</button>` : ''}</div>
    </div>`;
  }

  const WATER_GOAL = 2000;
  const waterLabel = ml => (ml / 1000).toFixed(2).replace(/0$/, '').replace('.', ',');
  const GLASS_P = 'M4.5 4h19l-2.4 28.6a3 3 0 0 1-3 2.7h-8.2a3 3 0 0 1-3-2.7Z';
  const glass = (i, on) => `<button class="glass ${on ? 'on' : ''}" data-act="water-set" data-id="${i + 1}" aria-label="Szklanka ${i + 1}"><svg viewBox="0 0 28 38" aria-hidden="true"><clipPath id="gl${i}"><path d="${GLASS_P}"/></clipPath><g clip-path="url(#gl${i})"><g class="liq"><path d="M-14 11c4-2.5 7-2.5 11 0s7 2.5 11 0 7-2.5 11 0 7 2.5 11 0 7-2.5 11 0V40h-55Z"/></g></g><path class="gl-o" d="${GLASS_P}"/><path class="gl-s" d="M8.5 9l1.6 20"/></svg></button>`;
  const waterSub = gl => gl >= 8 ? `<span class="goal-badge">${I.check}Cel osiągnięty</span> Nerki przesyłają pozdrowienia.` : gl === 0 ? 'Stuknij szklankę, kiedy ją wypijesz.' : `Jeszcze ${8 - gl} ${pl(8 - gl, 'szklanka', 'szklanki', 'szklanek')}. Stuknij, kiedy wypijesz.`;
  function waterCard() {
    const d = day(), gl = Math.min(8, Math.round(d.water / 250));
    return `
    <div class="card water ${gl >= 8 ? 'full' : ''}" id="water">
      <div class="water-top">
        <div><span class="eyebrow">Woda</span><div class="water-num num"><span id="w-num">${waterLabel(d.water)}</span><small> / 2 l</small></div></div>
        <div class="water-btns"><button class="icon-btn" data-act="water" data-id="-250" aria-label="Odejmij szklankę" ${d.water ? '' : 'disabled'}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 12h12"/></svg></button>
        <button class="btn sm" data-act="water" data-id="250">${I.plus.replace('<svg', '<svg width="18" height="18"')}Szklanka <small class="w-ml">250 ml</small></button></div>
      </div>
      <div class="glasses">${Array.from({ length: 8 }, (_, i) => glass(i, i < gl)).join('')}</div>
      <p class="small" id="w-gl">${waterSub(gl)}</p>
    </div>`;
  }
  function waterUpdate(added) {
    const w = $('#water'); if (!w) return false;
    const d = day(), gl = Math.min(8, Math.round(d.water / 250));
    $$('.glass', w).forEach((g, i) => { const on = i < gl; if (on && !g.classList.contains('on') && added) { g.classList.add('pop'); setTimeout(() => g.classList.remove('pop'), 700); } g.classList.toggle('on', on); });
    $('#w-num').textContent = waterLabel(d.water); $('#w-gl').innerHTML = waterSub(gl);
    if (gl >= 8 && !w.classList.contains('full') && added) confetti(w);
    w.classList.toggle('full', gl >= 8);
    const mb = $('[data-id="-250"]', w); if (mb) mb.disabled = !d.water;
    return true;
  }
  function setWater(ml, el) {
    const d = day(), before = d.water; d.water = Math.max(0, ml); save();
    if (!(ui.tab === 'dzis' && el && el.closest('#water') && waterUpdate(d.water > before))) render();
    if (dayProgress().done) celebrateIfDone();
    else if (before < WATER_GOAL && d.water >= WATER_GOAL) { const b = berryIn('#tip-berry') || berryIn('#sess-berry'); if (b) { b.react('joy'); speak(b.el, 'Dwa litry! Wypiłabym za to, ale już nie mam miejsca.'); } else toast(D.LINES.waterGoal); }
  }
  function segRing(n, k, live) {
    n = Math.max(1, n); const C = 56, Rr = 42, gap = n > 1 ? 14 : 0, pt = a => [(C + Rr * Math.cos(a * Math.PI / 180)).toFixed(2), (C + Rr * Math.sin(a * Math.PI / 180)).toFixed(2)];
    let out = '';
    for (let i = 0; i < n; i++) {
      const a0 = -90 + i * 360 / n + gap / 2, a1 = -90 + (i + 1) * 360 / n - gap / 2 - (n === 1 ? .01 : 0), [x0, y0] = pt(a0), [x1, y1] = pt(a1);
      out += `<path class="${i < k ? 'on' : ''} ${live && i === k ? 'live' : ''}" d="M${x0} ${y0}A${Rr} ${Rr} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}"/>`;
    }
    return `<svg class="seg-ring" viewBox="0 0 112 112" aria-hidden="true">${out}</svg>`;
  }
  function sessionCard(d) {
    const g = sessGoal(), done = g && d.pomos >= g;
    const txt = sess.running ? (sess.phase === 'focus' ? 'Trwa sesja · ' : 'Przerwa · ') + fmt(sess.left) : !g ? 'Dzień wolny od nauki' : done ? 'Komplet! Wszystkie sesje' : d.pomos ? `Jeszcze ${g - d.pomos} do planu` : 'Zacznij pierwszą rundę';
    return `
            <button class="card session-card pressable ${done ? 'done' : ''}" data-act="tab" data-id="sesja" aria-label="Sesja nauki: ${d.pomos} z ${g}">
              <span style="display:flex;justify-content:space-between;align-items:center"><span class="eyebrow">Sesja nauki</span><span class="sc-play">${done && !sess.running ? I.check : I.play}</span></span>
              <div class="rosette-wrap">${done ? '<span class="ros-glow"></span>' : ''}${segRing(g || 1, Math.min(d.pomos, g || 1), sess.running && sess.phase === 'focus')}<div class="rosette-center num">${done ? I.check : `<span>${d.pomos}<small>/${g || 0}</small></span>`}</div></div>
              <span class="small" style="text-align:left">${txt}</span>
            </button>`;
  }
  function weekData() {
    const u = user(), out = [];
    for (let i = 6; i >= 0; i--) {
      const dt = new Date(); dt.setDate(dt.getDate() - i);
      const k = dateKey(dt), d = u.days[k] || {}, v = valsFor(d), st = u.study || { perDay: 4, rest: [0] };
      out.push({ k, wd: WD[dt.getDay()], today: i === 0, vals: v.vals, pct: v.pct, pomos: d.pomos || 0, goal: st.rest.includes(dt.getDay()) ? 0 : st.perDay, water: d.water || 0,
        meals: D.SLOTS.filter(s => d.eaten && d.eaten[s.id]).length, supps: D.SUPPS.filter(s => d.supps && d.supps[s.id]).length });
    }
    return out;
  }
  const litres = ml => (ml / 1000).toFixed(1).replace('.', ',');
  function weekCard() {
    const w = weekData(), ses = w.reduce((a, x) => a + x.pomos, 0), avgW = w.reduce((a, x) => a + x.water, 0) / 7, full = w.filter(x => x.pct >= 100).length;
    return `
    <button class="card week-card pressable" data-act="stats">
      <div class="card-head"><span class="eyebrow">Twój tydzień</span><span class="small wk-more">Statystyki <i>${I.chev}</i></span></div>
      <div class="week-ros">${w.map(x => `<div class="wr ${x.today ? 'today' : ''}"><div class="wr-r">${rosette(x.vals, { target: true })}</div><span>${x.today ? 'Dziś' : x.wd}</span></div>`).join('')}</div>
      <div class="week-sum">
        <div><b class="num">${ses}</b><small>${pl(ses, 'sesja', 'sesje', 'sesji')} nauki</small></div>
        <div><b class="num">${litres(avgW)} l</b><small>wody dziennie</small></div>
        <div><b class="num">${full}</b><small>${pl(full, 'pełna rozeta', 'pełne rozety', 'pełnych rozet')}</small></div>
      </div>
    </button>`;
  }
  function statsSheet() {
    const w = weekData();
    const ses = w.reduce((a, x) => a + x.pomos, 0), plan = w.reduce((a, x) => a + x.goal, 0);
    const avgPct = Math.round(w.reduce((a, x) => a + x.pct, 0) / 7), avgW = w.reduce((a, x) => a + x.water, 0) / 7;
    const best = w.slice().sort((a, b) => b.pct - a.pct)[0];
    const ratio = plan ? ses / plan : 1;
    const line = ratio >= .85 ? 'Tydzień jak z podręcznika. Tak trzymaj, a sesja sama się zda.' : ratio >= .55 ? 'Solidnie. Dwie sesje więcej i będzie rekord tygodnia.' : 'Bywało lepiej. Zacznij od jednej sesji dziennie, reszta przyjdzie.';
    const chart = (title, sub, vals, goals, max, fmtv, cls) => `
      <div class="card st-card"><div class="card-head"><span class="eyebrow">${title}</span><span class="small">${sub}</span></div>
        <div class="st-bars ${cls}">${w.map((x, i) => `<div class="st-col ${x.today ? 'today' : ''}"><span class="st-v num">${fmtv(vals[i])}</span>
          <div class="st-track">${goals && goals[i] ? `<i class="st-goal" style="bottom:${Math.min(100, goals[i] / max * 100)}%"></i>` : ''}<i class="st-fill ${goals && goals[i] && vals[i] >= goals[i] ? 'ok' : ''}" style="height:${Math.max(4, Math.min(100, vals[i] / max * 100))}%"></i></div>
          <span class="st-d">${x.today ? 'Dziś' : x.wd}</span></div>`).join('')}</div></div>`;
    openSheet(`
      <div style="padding:16px 4px 0"><span class="eyebrow">Ostatnie 7 dni</span><h2 class="h2" style="margin-top:8px">Twój tydzień</h2></div>
      <div class="quip right" style="margin-top:16px"><div class="berry-slot" data-berry data-small="1" data-state="${ratio >= .85 ? 'confirming' : 'suggesting'}" data-say="dzis"></div><p>${line}</p></div>
      <div class="st-tiles">
        <div class="st-tile"><b class="num">${ses}<small>/${plan}</small></b><span>sesji nauki</span></div>
        <div class="st-tile"><b class="num">${avgPct}%</b><span>średnio rozety</span></div>
        <div class="st-tile"><b class="num">${litres(avgW)} l</b><span>wody dziennie</span></div>
      </div>
      ${chart('Sesje nauki', 'kreska to plan dnia', w.map(x => x.pomos), w.map(x => x.goal), Math.max(6, ...w.map(x => Math.max(x.pomos, x.goal))), v => v, 'sess')}
      ${chart('Rozeta dnia', 'w procentach planu', w.map(x => x.pct), w.map(() => 100), 100, v => v + '%', 'ros')}
      ${chart('Woda', 'kreska to 2 litry', w.map(x => x.water), w.map(() => 2000), 2500, v => litres(v), 'water')}
      <p class="small" style="margin:12px 8px 0">Najlepszy dzień: ${best.today ? 'dziś' : best.wd}, ${best.pct}% rozety.</p>`, { full: true, label: 'Twój tydzień' });
  }
  function suppCard() {
    const d = day(), n = D.SUPPS.filter(s => d.supps[s.id]).length;
    return `
    <div class="card">
      <div class="card-head" style="margin-bottom:8px"><span class="eyebrow">Suplementy</span><span class="small num" style="font-weight:600">${n} / ${D.SUPPS.length}</span></div>
      <div class="rows">${D.SUPPS.map(s => `
        <div class="row ${d.supps[s.id] ? 'done' : ''}">
          <span class="ti" style="background:${SUPP_T[s.id][0]};color:${SUPP_T[s.id][1]}">${I.pill}</span>
          <button class="row-main" style="text-align:left" data-act="supp-why" data-id="${s.id}"><div class="row-title">${s.name} <span class="dose">${s.dose}</span></div><div class="row-sub">${s.time} · ${s.with}</div></button>
          <button class="check ${d.supps[s.id] ? 'on' : ''}" data-act="supp" data-id="${s.id}" aria-label="${s.name}: ${d.supps[s.id] ? 'wzięte' : 'oznacz jako wzięte'}">${I.check}</button>
        </div>`).join('')}</div>
    </div>`;
  }
  function planCard() {
    const d = day(), next = nextSlot();
    const done = D.SLOTS.filter(s => d.eaten[s.id]).length;
    return `
    <div class="card" id="plan">
      <div class="card-head"><span class="eyebrow">Plan dnia</span><span class="small num" style="font-weight:600">${done} / ${D.SLOTS.length}</span></div>
      <ol class="tl">${D.SLOTS.map(s => {
        const r = mealFor(s.id), st = d.eaten[s.id] ? 'done' : d.skipped[s.id] ? 'skipped' : next && next.id === s.id ? 'next' : '';
        return `<li class="tl-item ${st}">
          <span class="tl-time num">${s.time}</span>
          <span class="tl-dot"></span>
          <div class="tl-card">
            <button data-act="recipe" data-id="${r.id}" tabindex="-1" aria-hidden="true">${thumb(r, 56)}</button>
            <button class="row-main" style="text-align:left" data-act="recipe" data-id="${r.id}">
              <span class="tl-slot">${s.label}${st === 'next' ? ' · teraz' : ''}</span>
              <span class="row-title" style="display:block">${esc(r.short)}</span>
              <span class="row-sub" style="display:block">${d.skipped[s.id] ? 'Pominięty' : d.boosted[s.id] ? '⚡ z boosterem' : r.time + ' min'}</span>
            </button>
            <button class="check ${d.eaten[s.id] ? 'on' : ''}" data-act="eat" data-id="${s.id}" aria-label="${s.label}: ${d.eaten[s.id] ? 'zjedzony' : 'oznacz jako zjedzony'}">${I.check}</button>
          </div>
        </li>`;
      }).join('')}</ol>
    </div>`;
  }

  const richIn = (r, n) => D.NUTRIENTS.slice().sort((a, b) => (r.n[b.id] || 0) - (r.n[a.id] || 0)).slice(0, n || 2);
  const richTags = (r, n) => `<span class="rich">${richIn(r, n).map(x => `<span style="background:${TINT[x.id][0]};color:${TINT[x.id][1]}"><i style="background:${x.color}"></i>${x.label}</span>`).join('')}</span>`;
  const slotNames = r => r.slot.map(x => D.SLOTS.find(s => s.id === x).label.replace('Shake przed nauką', 'Shake')).join(', ');
  function recipeCard(r, i) {
    const wide = i % 3 === 0;
    const art = dishSvg(r), tint = dishBg(r);
    const meta = `${r.time} min · ${slotNames(r)}`;
    if (wide) return `<button class="r-card wide pressable" data-act="recipe" data-id="${r.id}"><div class="art" style="background:${tint}">${art}</div><div class="r-info"><div><div class="r-name">${esc(r.name)}</div><div class="r-desc">${esc(r.desc)}</div><div class="r-meta">${meta}</div>${richTags(r, 3)}</div></div></button>`;
    return `<button class="r-card pressable" data-act="recipe" data-id="${r.id}"><div class="art" style="background:${tint}">${art}</div><div><div class="r-name">${esc(r.short)}</div><div class="r-meta">${meta}</div>${richTags(r, 2)}</div></button>`;
  }

  /* ---------------- Sesja (pomodoro) ---------------- */
  const RING = 2 * Math.PI * 128;
  const BOOK = `<svg class="book" viewBox="0 0 120 72" aria-hidden="true"><defs>
    <linearGradient id="bkL" x1="1" x2="0"><stop offset="0" stop-color="#E9E4F7"/><stop offset=".18" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FBFAFF"/></linearGradient>
    <linearGradient id="bkR" x1="0" x2="1"><stop offset="0" stop-color="#E9E4F7"/><stop offset=".18" stop-color="#FFFFFF"/><stop offset="1" stop-color="#F7F5FF"/></linearGradient></defs>
    <ellipse cx="60" cy="68" rx="48" ry="3.5" fill="#2E2275" opacity=".12"/>
    <path d="M60 20C45 12 24 11 5 16v46c19-5 40-4 55 4 15-8 36-9 55-4V16c-19-5-40-4-55 4Z" fill="#2E2275"/>
    <path d="M60 19C46 12 27 11 9 15v44c18-4 37-3 51 4Z" fill="#DCD6F0"/><path d="M60 19c14-7 33-8 51-4v44c-18-4-37-3-51 4Z" fill="#D5CEEC"/>
    <path d="M60 17C46 10 27 9 10 13v44c17-4 36-3 50 4Z" fill="url(#bkL)"/><path d="M60 17c14-7 33-8 50-4v44c-17-4-36-3-50 4Z" fill="url(#bkR)"/>
    <path class="page" d="M60 17c14-7 33-8 50-4v44c-17-4-36-3-50 4Z" fill="url(#bkR)"/>
    <g stroke="#CFC8EA" stroke-width="2.2" stroke-linecap="round"><path d="M20 24c9-1.6 19-1 28 1.4M20 31c9-1.4 18-.9 27 1.2M20 38c9-1.4 19-.9 28 1.3M20 45c7-1 14-.8 20 .6"/><path d="M72 25.4c9-2.4 19-3 28-1.4M73 32.2c9-2.1 18-2.6 27-1.2M72 39.3c9-2.2 19-2.7 28-1.3M72 46.2c6-1.4 13-1.6 20-.6"/></g>
    <path d="M86 11.6v17l3.4-2.6 3.4 2.6V11.2c-2.3 0-4.6.1-6.8.4Z" fill="#FFD84D"/>
    <path d="M60 17v44" stroke="#2E2275" stroke-opacity=".12" stroke-width="1.5"/></svg>`;
  const FOCUS_LINES = ['Jedna rzecz naraz. Multitasking to mit, nie supermoc.', 'Mózg nie robi dwóch rzeczy naraz, tylko szybko skacze między nimi. I za każdym razem gubi wątek.', 'Powiadomienia poczekają. Egzamin nie.', 'Tylko to jedno zadanie. Reszta świata ma 25 minut wolnego.'];
  const CHALLENGES = [
    ['Wstań i rozciągnij się', 'Ręce w górę, skłon, skręt. Minuta i krew wraca do głowy.'],
    ['20 pajacyków', 'Tętno w górę, senność w dół. Sąsiedzi to przeżyją.'],
    ['Zimna woda na twarz', 'Przemyj buzię i nadgarstki. Poczujesz się jak nówka.'],
    ['Przejdź się po macie z akupresurą', 'Dwie minuty boso i budzisz się szybciej niż po kawie.'],
    ['Otwórz okno', 'Trzy głębokie wdechy. Mózg lubi tlen bardziej niż scrollowanie.'],
    ['Patrz w dal przez 20 sekund', 'Oczy po 25 minutach w notatkach też chcą przerwy.'],
    ['Przejdź się po mieszkaniu', 'Bez telefonu. Tak, to możliwe.'],
    ['Połóż się na macie z akupresurą', 'Pięć minut i plecy wybaczą Ci krzesło.']
  ];
  const sess = { phase: 'idle', running: false, left: 25 * 60, total: 25 * 60, endAt: 0, task: '', idleLine: pick(D.LINES.sessionIdle), breakLine: '', breakN: 0, iv: 0 };
  const unit = () => (user() && user().demo ? 1 : 60);
  const dur = ph => (ph === 'focus' ? 25 : ph === 'long' ? 15 : 5) * unit();
  const fmt = s => pad(Math.floor(Math.max(0, s) / 60)) + ':' + pad(Math.max(0, Math.ceil(s)) % 60);
  function ringOffset() { return (RING * (1 - sess.left / sess.total)).toFixed(1); }
  function tick() {
    if (!sess.running) return;
    sess.left = Math.max(0, (sess.endAt - Date.now()) / 1000);
    const t = $('#t-time'); if (t) t.textContent = fmt(sess.left);
    const pt = $('#pill-time'); if (pt) pt.textContent = fmt(sess.left);
    const p = $('.timer-ring .prog'); if (p) p.setAttribute('stroke-dashoffset', ringOffset());
    if (sess.left <= 0) phaseDone();
  }
  function startTimer() {
    sess.running = true; sess.endAt = Date.now() + sess.left * 1000;
    clearInterval(sess.iv); sess.iv = setInterval(tick, 250);
  }
  function stopTimer() { sess.running = false; clearInterval(sess.iv); }
  function setPhase(ph) { toastEl.classList.remove('show'); sess.phase = ph; sess.total = sess.left = ph === 'idle' ? dur('focus') : dur(ph); }
  function beep() {
    try {
      const C = window.AudioContext || window.webkitAudioContext; const c = beep.c = beep.c || new C();
      [0, .18].forEach(o => { const g = c.createGain(), osc = c.createOscillator(); osc.frequency.value = 880; osc.connect(g); g.connect(c.destination); g.gain.setValueAtTime(.0001, c.currentTime + o); g.gain.exponentialRampToValueAtTime(.12, c.currentTime + o + .02); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + o + .16); osc.start(c.currentTime + o); osc.stop(c.currentTime + o + .2); });
    } catch (e) { /* bez dźwięku */ }
  }
  function phaseDone(skipped) {
    stopTimer(); if (!skipped) beep();
    const d = day();
    if (sess.phase === 'focus') {
      if (!skipped) { d.pomos++; save(); if (dayProgress().done && !d.celebrated) { d.celebrated = true; save(); setTimeout(() => toast('To była ostatnia sesja z planu. Dzień zrobiony!', 3500), 3200); } }
      const long = d.pomos > 0 && d.pomos % 4 === 0 && !skipped;
      sess.breakLine = long ? D.LINES.longBreak : D.LINES.breaks[sess.breakN++ % D.LINES.breaks.length];
      sess.brk = {}; setPhase(long ? 'long' : 'break'); startTimer();
      if (ui.screen === 'app') {
        if (ui.tab === 'sesja') {
          render(); const b = berryIn('#sess-berry');
          if (b && !skipped) { b.set('neutral'); b.react('joy', () => { if (sess.phase === 'break' || sess.phase === 'long') b.set('rest'); }); toast(long ? 'Cztery rundy za Tobą. Należy Ci się dłuższa przerwa.' : `Runda zaliczona! Masz już ${d.pomos} dziś. Teraz przerwa.`, 3000); }
        } else { render(); toast(skipped ? sess.breakLine : `Runda zaliczona. ${sess.breakLine}`, 4000); }
      }
    } else {
      setPhase('idle'); sess.idleLine = 'Przerwa minęła. Wracamy, póki głowa jest świeża.';
      if (ui.screen === 'app') { render(); if (ui.tab !== 'sesja') toast('Koniec przerwy. Następna runda czeka.'); else { const b = berryIn('#sess-berry'); b && b.react('hello'); } }
    }
  }
  function breakCard() {
    const d = day(), long = sess.phase === 'long';
    const s = nextSlot(), r = s && mealFor(s.id);
    const supp = D.SUPPS.find(x => !d.supps[x.id] && toMin(x.time) <= nowMin() + 60);
    const n = sess.breakN, pick3 = [0, 1, 2].map(k => (n * 3 + k) % 7);
    if (long) pick3[2] = 7;
    sess.brkSet = pick3;
    const done = sess.brk || {}, nDone = pick3.filter(i => done[i]).length;
    const ch = pick3.map(i => `<div class="row ch ${done[i] ? 'done' : ''}"><div class="row-main"><div class="row-title">${CHALLENGES[i][0]}</div><div class="row-sub">${CHALLENGES[i][1]}</div></div><button class="check ${done[i] ? 'on' : ''}" data-act="brk" data-id="${i}" aria-label="${CHALLENGES[i][0]}: ${done[i] ? 'zrobione' : 'odhacz'}">${I.check}</button></div>`).join('');
    const extra = [`<div class="row"><div class="row-main"><div class="row-title">Szklanka wody</div><div class="row-sub">Masz ${waterLabel(d.water)} z 2 l</div></div><button class="btn xs" data-act="water" data-id="250">+250 ml</button></div>`];
    if (r && (long || ['przekaska', 'shake'].includes(s.id))) extra.push(`<div class="row"><button data-act="recipe" data-id="${r.id}" tabindex="-1">${thumb(r, 44)}</button><button class="row-main" style="text-align:left" data-act="recipe" data-id="${r.id}"><div class="row-title">${esc(r.short)}</div><div class="row-sub">${s.label} z planu · ${r.time} min</div></button><button class="btn xs light" data-act="eat" data-id="${s.id}">Zjedzone</button></div>`);
    if (supp) extra.push(`<div class="row"><div class="row-main"><div class="row-title">${supp.name} · ${supp.dose}</div><div class="row-sub">${supp.with}</div></div><button class="btn xs light" data-act="supp" data-id="${supp.id}">Wzięte</button></div>`);
    return `<div class="card break-card">
      <div class="card-head" style="margin-bottom:8px"><span class="eyebrow">Wyzwania na przerwę</span><span class="small num" style="font-weight:600">${nDone} / 3</span></div>
      <div class="rows">${ch}</div>
    </div>
    <div class="card break-card">
      <div class="card-head" style="margin-bottom:8px"><span class="eyebrow">Przy okazji</span></div>
      <div class="rows">${extra.join('')}</div>
    </div>`;
  }

  /* ---------------- Arkusze ---------------- */
  const SLOT_F = [['sniadanie', 'Śniadanie'], ['przekaska', 'Przekąska'], ['obiad', 'Obiad'], ['shake', 'Shake'], ['kolacja', 'Kolacja']];
  const TIME_F = [['5', 'Do 5 min'], ['10', 'Do 10 min'], ['20', 'Do 20 min']];
  const recFilter = F => D.RECIPES.filter(r => (!F.slot || r.slot.includes(F.slot)) && (!F.time || r.time <= +F.time) && (!F.nutr || (r.n[F.nutr] || 0) >= 4));
  function fActive(F) {
    const out = [];
    if (F.slot) out.push(['slot', SLOT_F.find(x => x[0] === F.slot)[1]]);
    if (F.time) out.push(['time', TIME_F.find(x => x[0] === F.time)[1]]);
    if (F.nutr) { const n = D.NUTRIENTS.find(x => x.id === F.nutr); out.push(['nutr', 'Bogate w: ' + n.label, n.color]); }
    return out;
  }
  function filterSheet(keep) {
    const F = ui.fd, n = recFilter(F).length;
    const grp = (k, title, opts) => `<div class="f-grp"><span class="eyebrow">${title}</span><div class="f-opts">${opts.map(([v, l, c]) => `<button class="chip ${F[k] === v ? 'on' : ''}" data-act="f-set" data-k="${k}" data-id="${v}">${c ? `<i class="legend-dot" style="background:${c}"></i>` : ''}${l}</button>`).join('')}</div></div>`;
    const sb = keep && $('.sheet-body', sheetRoot), top = sb ? sb.scrollTop : 0;
    openSheet(`<div style="padding:16px 4px 4px;display:flex;justify-content:space-between;align-items:baseline;padding-right:48px"><h2 class="h2">Filtry</h2>${fActive(F).length ? '<button class="link" data-act="f-reset">Wyczyść</button>' : ''}</div>
      ${grp('slot', 'Posiłek', SLOT_F)}
      ${grp('time', 'Czas przygotowania', TIME_F)}
      ${grp('nutr', 'Bogate w składnik odżywczy', D.NUTRIENTS.map(x => [x.id, x.label, x.color]))}`,
      { label: 'Filtry', keep, foot: `<button class="btn block" data-act="f-apply" ${n ? '' : 'disabled'}>${n ? `Pokaż ${n} ${pl(n, 'przepis', 'przepisy', 'przepisów')}` : 'Brak przepisów, zmień filtry'}</button>` });
    if (top) { const nb = $('.sheet-body', sheetRoot); nb && (nb.scrollTop = top); }
  }
  function openSheet(html, o) {
    o = o || {};
    if (!o.keep) toastEl.classList.remove('show');
    closeSheet(true);
    sheetRoot.innerHTML = `<div class="scrim ${o.keep ? 'no-anim' : ''}" data-act="close-sheet"></div>
      <div class="sheet ${o.full ? 'full' : ''} ${o.keep ? 'no-anim' : ''}" role="dialog" aria-modal="true" aria-label="${esc(o.label || '')}">
        <div class="sheet-grab"></div>
        <button class="icon-btn sheet-close" data-act="close-sheet" aria-label="Zamknij" style="width:40px;height:40px">${I.close}</button>
        <div class="sheet-body">${html}</div>
        ${o.foot ? `<div class="sheet-foot">${o.foot}</div>` : ''}
      </div>`;
    mountBerries(sheetRoot);
    ui.sheet = o;
  }
  function closeSheet(instant) {
    if (!sheetRoot.firstChild) return;
    ui.sheet = null;
    if (instant) { killBerries(sheetRoot); sheetRoot.innerHTML = ''; return; }
    $$('.scrim, .sheet', sheetRoot).forEach(el => el.classList.add('closing'));
    setTimeout(() => { killBerries(sheetRoot); sheetRoot.innerHTML = ''; }, 240);
  }

  const ACC = { sniadanie: 'śniadanie', przekaska: 'przekąskę', obiad: 'obiad', shake: 'shake’a', kolacja: 'kolację' };
  function recipeSheet(id) {
    const r = D.byId[id], d = day();
    const slot = D.SLOTS.find(s => mealFor(s.id).id === id);
    const boosted = slot && d.boosted[slot.id];
    const nList = D.NUTRIENTS.slice().sort((a, b) => (r.n[b.id] || 0) - (r.n[a.id] || 0)).map(n => {
      const v = (r.n[n.id] || 0) + (boosted ? (r.booster.add[n.id] || 0) : 0);
      return `<div class="nl"><i style="background:${n.color}"></i><span>${n.label}</span><div class="bar"><i style="width:${Math.min(1, v / 5) * 100}%;background:${n.color}"></i></div></div>`;
    }).join('');
    let foot;
    if (slot) {
      foot = `<button class="btn block ${d.eaten[slot.id] ? 'light' : ''}" data-act="eat" data-id="${slot.id}" data-close="1">${d.eaten[slot.id] ? 'Cofnij: niezjedzony' : 'Zjedzony'}</button>`;
    } else {
      const opts = r.slot.map(s => D.SLOTS.find(x => x.id === s));
      foot = opts.length === 1 ? `<button class="btn block" data-act="put" data-id="${r.id}" data-slot="${opts[0].id}">Dodaj do planu</button>` : `<button class="btn block" data-act="put-ask" data-id="${r.id}">Dodaj do planu</button>`;
    }
    openSheet(`
      <div class="rec-hero" style="background:${dishBg(r)}">${dishSvg(r)}</div>
      <div style="padding:16px 4px 0">
        <div class="tags"><span class="tag blue">${slotNames(r)}</span><span class="tag">${r.time} min</span>${slot ? `<span class="tag">w planie o ${slot.time}</span>` : ''}</div>
        <h2 class="h2" style="margin-top:12px">${esc(r.name)}</h2>
        <p class="sub rec-desc">${esc(r.desc)}</p>
      </div>
      <div class="seg rec-seg" style="margin-top:16px"><button class="on" data-act="rec-tab" data-id="przepis">Przepis</button><button data-act="rec-tab" data-id="ciekawostki">Ciekawostki</button></div>
      <div class="stack rec-pane" data-pane="przepis">
        <div class="quip right"><div class="berry-slot" data-berry data-small="1" data-state="suggesting" data-say="spiz"></div><p>${esc(r.quip)}</p></div>
        <div class="card"><div class="card-head" style="margin-bottom:12px"><span class="eyebrow">Bogactwo składników</span>${boosted ? '<span class="small">z boosterem</span>' : ''}</div>
          <div class="rec-ros"><div class="ros-s">${rosette(recVals(r, boosted), { ghost: false })}</div><div class="nls">${nList}</div></div></div>
        <div class="card"><span class="eyebrow">Składniki</span><ul class="ingr" style="margin-top:12px">${r.ingredients.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div class="card"><span class="eyebrow">Przygotowanie</span><ol class="steps" style="margin-top:12px">${r.steps.map(x => `<li><span>${esc(x)}</span></li>`).join('')}</ol></div>
        <div class="booster-card">
          <span class="eyebrow">Booster</span>
          <span class="h3">${esc(r.booster.text)}</span>
          <span style="opacity:.85;line-height:1.4">${esc(r.booster.why)}</span>
          ${slot ? `<button class="btn sm white" data-act="boost" data-id="${slot.id}" data-close="1">${boosted ? 'Usuń booster' : 'Dodaj do posiłku'}</button>` : ''}
        </div>
      </div>
      <div class="stack rec-pane" data-pane="ciekawostki" hidden>
        ${r.power ? `<div class="card"><span class="eyebrow">Co robią składniki</span><div class="power">${r.power.map(([k, n, t]) => { const c = D.NUTRIENTS.find(x => x.id === n); return `<div><i style="background:${TINT[n][0]};color:${TINT[n][1]}">${petalIco(.8, c.color)}</i><p><b>${esc(k)}</b>${esc(t)}</p></div>`; }).join('')}</div></div>` : ''}
      </div>`, { full: true, foot, label: r.name });
  }

  function trickSheet(id) {
    const t = D.TRICKS.find(x => x.id === id), i = D.TRICKS.indexOf(t);
    const foot = t.cta.type === 'session' ? `<button class="btn block" data-act="tab" data-id="sesja" data-close="1">${t.cta.label}</button>` : `<button class="btn block" data-act="recipe" data-id="${t.cta.id}">${t.cta.label}</button>`;
    openSheet(`
      <div style="padding:16px 4px 0" class="article">
        <span class="eyebrow">Trik ${pad(i + 1)} · ${t.read} min</span>
        <h2 class="h1" style="margin:12px 0 12px;font-size:30px">${t.title}</h2>
        <p class="h3" style="color:#0E0E0E;font-weight:500;margin-bottom:16px">${t.lead}</p>
        <div class="stack" style="gap:16px">${t.body.map(p => `<p>${p}</p>`).join('')}</div>
      </div>`, { full: true, foot, label: t.title });
  }

  function swapSheet(slotId) {
    const cur = mealFor(slotId), s = D.SLOTS.find(x => x.id === slotId);
    const list = D.RECIPES.filter(r => r.slot.includes(slotId) && r.id !== cur.id);
    openSheet(`
      <div style="padding:16px 4px 8px"><span class="eyebrow">${s.label} · ${s.time}</span><h2 class="h2" style="margin-top:8px">Na co zamieniamy?</h2><p class="sub" style="margin-top:8px">Teraz: ${esc(cur.short)}</p></div>
      <div class="card" style="margin-top:12px"><div class="rows">${list.map(r => `
        <button class="row" style="width:100%;text-align:left" data-act="put" data-id="${r.id}" data-slot="${slotId}">
          ${thumb(r, 48)}
          <span class="row-main"><span class="row-title" style="display:block">${esc(r.short)}</span><span class="row-sub" style="display:block">${r.time} min · booster: ${esc(r.booster.text.toLowerCase())}</span></span>
          <span style="width:20px;color:#A3A39E">${I.chev}</span>
        </button>`).join('')}</div></div>`, { label: 'Zamień posiłek' });
  }

  function rosetteSheet() {
    const { vals, pct } = dayVals(), u = user();
    openSheet(`
      <div style="padding:16px 4px 0"><span class="eyebrow">Rozeta dnia</span><h2 class="h2" style="margin-top:8px">${pct}% planu na dziś</h2>
      <p class="sub" style="margin-top:8px">${pct >= 100 ? 'Komplet. Wszystkie płatki na swoim miejscu.' : 'Odhaczaj posiłki, a rozeta będzie nabierać kolorów. Twoje zadanie: zapełnić ją do wieczora.'}</p></div>
      <div class="card" style="margin-top:16px;padding:24px 12px">${rosetteLabeled(vals, null, { grow: true, target: true })}</div>
      <h3 class="h3" style="margin:24px 4px 0">Jak czytać rozetę</h3>
      ${howList()}
      <div class="card" style="margin-top:12px"><span class="eyebrow">Twój wynik na dziś</span><div class="n-rows" style="margin-top:12px">${D.NUTRIENTS.map(n => `<div class="n-row"><span><i class="legend-dot" style="background:${n.color}"></i>${n.label}</span><div class="bar"><i style="width:${vals[n.id] * 100}%;background:${n.color}"></i></div></div>`).join('')}</div></div>`, { label: 'Rozeta dnia' });
  }

  function profileSheet(keep) {
    const u = user(), sb = keep && $('.sheet-body', sheetRoot), top = sb ? sb.scrollTop : 0;
    openSheet(`
      <div style="display:flex;gap:16px;align-items:center;padding:16px 4px 4px">
        <span class="avatar" style="background:var(--plum);color:#fff;border:0;width:60px;height:64px;font-size:24px">${esc(u.name.charAt(0).toUpperCase())}</span>
        <div><h2 class="h2">${esc(u.name)}</h2><p class="sub">${esc(u.email)}</p></div>
      </div>
      <div class="stack" style="margin-top:16px">
        <div class="card"><span class="eyebrow">Tryb</span>
          <div class="chips mode-chips" style="margin-top:12px">${Object.values(D.MODES).map(m => `<button class="chip ${u.mode === m.id ? 'on' : 'ghost-chip'} ${m.soon ? 'soon' : ''}" ${m.soon ? 'disabled' : ''}>${m.name}${m.soon ? ' <small>wkrótce</small>' : ''}</button>`).join('')}</div></div>
        <div class="card"><span class="eyebrow">Plan nauki</span><div style="margin-top:12px">${studyPicker(u.study || { perDay: 4, rest: [0] }, 'p')}</div></div>
        <div class="card" style="padding:8px 16px"><button class="link-row" data-act="exams"><span><b>Egzaminy</b><small>${u.exams.length ? u.exams.length + ' na liście' : 'Brak, dodaj pierwszy'}</small></span><span class="chev">${I.chev}</span></button></div>
        <div class="card"><div class="row" style="padding:0;border:0">
          <div class="row-main"><div class="row-title">Szybka sesja (tryb testowy)</div><div class="row-sub">Minuty w sesji zamieniają się w sekundy. Cała runda nauki trwa 25 sekund, przerwa 5, więc w minutę sprawdzisz, jak działa sesja.</div></div>
          <button class="switch ${u.demo ? 'on' : ''}" data-act="demo" role="switch" aria-checked="${!!u.demo}" aria-label="Szybka sesja"></button></div></div>
        <div class="card"><div class="rows">
          <button class="row" style="width:100%;text-align:left" data-act="reset-day"><span class="row-main row-title">Wyczyść dzisiejszy dzień</span></button>
          ${Cloud.owns(u) ? '<button class="row" style="width:100%;text-align:left" data-act="pass-change"><span class="row-main row-title">Zmień hasło</span></button>' : ''}
          <button class="row" style="width:100%;text-align:left" data-act="logout"><span class="row-main row-title">Wyloguj się</span></button>
          ${Cloud.owns(u) || (u.email !== DEMO && u.pass) ? '<button class="row" style="width:100%;text-align:left" data-act="acc-del"><span class="row-main row-title" style="color:#B3261E">Usuń konto</span></button>' : ''}
        </div></div>
        <p class="small" style="padding:4px 8px">Dawki i wartości są orientacyjne, dla zdrowych dorosłych. Jeśli bierzesz leki albo coś Ci dolega, zapytaj lekarza.</p>
      </div>`, { full: true, label: 'Profil', keep });
    if (keep) { const nb = $('.sheet-body', sheetRoot); nb.scrollTop = top; }
  }

  /* ---------------- Hasło i usuwanie konta ---------------- */
  const passErr = p => p === '123456' || p === 'qwerty' ? 'To hasło zna każdy, łącznie z Twoim współlokatorem.' : p.length < 6 ? 'Co najmniej 6 znaków.' : '';
  const passField = (id, label, auto) => `<div class="field" style="margin-top:0"><label for="${id}">${label}</label><input class="input" id="${id}" type="password" autocomplete="${auto}"><div class="err"></div></div>`;
  /* formularz w arkuszu: blokuje przycisk na czas zapytania, błąd pokazuje pod właściwym polem */
  function bindSheetForm(sel, check, run, fieldFor) {
    const f = $(sel), btn = $('button[type=submit]', f), label = btn.textContent;
    $$('input', f).forEach(i => i.addEventListener('input', () => fieldErr(i, '')));
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (btn.disabled || !check()) return;
      btn.disabled = true; btn.textContent = 'Chwila…';
      try { await run(); } catch (err) {
        if (!f.isConnected) return;
        btn.disabled = false; btn.textContent = label;
        fieldErr(fieldFor(err.code), err.code === 'invalid_credentials' ? 'To nie jest Twoje obecne hasło.' : (AUTH_ERR[err.code] || [0, 'Coś nie zadziałało po naszej stronie. Spróbuj ponownie za chwilę.'])[1]);
      }
    });
  }
  function passSheet() {
    const u = user();
    openSheet(`
      <div style="padding:16px 4px 0"><h2 class="h2">Zmień hasło</h2><p class="sub" style="margin-top:8px">Na innych urządzeniach trzeba będzie zalogować się ponownie.</p></div>
      <form class="card" id="f-pass" style="margin-top:16px" novalidate>
        ${passField('cp-old', 'Obecne hasło', 'current-password')}${passField('cp-new', 'Nowe hasło', 'new-password')}
        <button class="btn block" style="margin-top:8px" type="submit">Zapisz hasło</button>
      </form>`, { full: true, label: 'Zmień hasło' });
    const o = $('#cp-old'), n = $('#cp-new');
    bindSheetForm('#f-pass', () => {
      const ne = passErr(n.value) || (n.value === o.value ? 'To samo hasło co teraz. Wymyśl inne.' : '');
      fieldErr(o, o.value ? '' : 'Wpisz obecne hasło.'); fieldErr(n, ne);
      return o.value && !ne;
    }, async () => {
      await Cloud.signIn(u.email, o.value); await Cloud.setPassword(n.value);
      closeSheet(); toast('Hasło zmienione.');
    }, code => code === 'invalid_credentials' ? o : n);
  }
  function deleteSheet() {
    const u = user();
    openSheet(`
      <div style="padding:16px 4px 0"><h2 class="h2">Usunąć konto?</h2><p class="sub" style="margin-top:8px">Znikną plan, historia dni i egzaminy na wszystkich urządzeniach. Tego nie da się cofnąć.</p></div>
      <form class="card" id="f-del" style="margin-top:16px" novalidate>
        ${passField('da-pass', 'Wpisz hasło, żeby potwierdzić', 'current-password')}
        <button class="btn block" style="margin-top:8px;background:#B3261E;color:#fff" type="submit">Usuń konto na zawsze</button>
        <button class="btn block light" style="margin-top:8px" type="button" data-act="close-sheet">Zostaję</button>
      </form>`, { full: true, label: 'Usuń konto' });
    const p = $('#da-pass');
    bindSheetForm('#f-del', () => { fieldErr(p, p.value ? '' : 'Wpisz hasło.'); return p.value; }, async () => {
      if (Cloud.owns(u)) { await Cloud.signIn(u.email, p.value); clearTimeout(pushT); await Cloud.deleteAccount(); }
      else if (u.pass !== hash(p.value)) throw { code: 'invalid_credentials' };
      stopTimer(); setPhase('idle'); delete db.users[u.email]; db.current = null; persist();
      closeSheet(); ui.draft = {}; go('start'); setTimeout(() => toast('Konto usunięte.'), 300);
    }, () => p);
  }

  /* ---------------- Akcje ---------------- */
  const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  const AUTH_ERR = {
    invalid_credentials: ['pass', 'E-mail albo hasło się nie zgadza. W sesji zdarza się najlepszym.'],
    email_not_confirmed: ['email', 'Najpierw kliknij link w mailu potwierdzającym.'],
    user_already_exists: ['email', 'To konto już istnieje. Może chcesz się zalogować?'],
    email_exists: ['email', 'To konto już istnieje. Może chcesz się zalogować?'],
    email_address_invalid: ['email', 'Ten adres nie przejdzie. Wpisz inny.'],
    validation_failed: ['email', 'Sprawdź, czy adres jest poprawny.'],
    weak_password: ['pass', 'To hasło jest za słabe. Wymyśl trudniejsze.'],
    over_request_rate_limit: ['pass', 'Za dużo prób naraz. Odczekaj chwilę i spróbuj ponownie.'],
    over_email_send_rate_limit: ['email', 'Za dużo maili naraz. Spróbuj za godzinę albo zajrzyj na konto demo.'],
    same_password: ['pass', 'To samo hasło co poprzednio. Wymyśl inne.'],
    session_expired: ['pass', 'Minęło za dużo czasu. Zacznij od nowa na ekranie logowania.'],
    no_session: ['pass', 'Minęło za dużo czasu. Zacznij od nowa na ekranie logowania.'],
    email_address_not_authorized: ['email', 'Na ten adres nie wyślemy jeszcze maila. Wypróbuj konto demo.'],
    otp_expired: ['email', 'Link z maila wygasł. Poproś o nowe hasło albo zarejestruj się jeszcze raz.'],
    network: ['pass', 'Brak połączenia. Sprawdź internet i spróbuj ponownie.']
  };
  function enterAs(u) {
    db.current = u.email; persist(); ui.errors = null; ui.draft = {}; ui.mailSent = null;
    if (!u.mode) go('ob-rosette'); else go('app', { tab: 'dzis' });
  }
  /* po udanym logowaniu: pobiera dane z chmury i wpuszcza do aplikacji */
  async function openAccount(email, name) {
    const u = db.users[email] || { name: name || email.split('@')[0], email, mode: null, exam: null, demo: false, days: {}, exams: [], created: Date.now() };
    try { await pullAll(u); } catch (err) { Cloud.signOut(); throw err; }
    delete u.pass; db.users[email] = u;
    enterAs(u);
  }
  /* jedno wywołanie naraz, przycisk zablokowany do odpowiedzi */
  async function authRun(act, fn, field) {
    if (ui.authBusy) return;
    ui.authBusy = true;
    const screen = ui.screen, btn = $(`.form-foot [data-act="${act}"]`);
    if (btn) { btn.disabled = true; btn.textContent = 'Chwila…'; }
    try { await fn(); } catch (err) {
      const [f, t] = AUTH_ERR[err.code] || ['pass', 'Coś nie zadziałało po naszej stronie. Spróbuj ponownie za chwilę.'];
      ui.errors = { [field || f]: t };
      if (ui.screen === screen) render();
    } finally { ui.authBusy = false; }
  }
  const ACT = {
    go: id => { ui.errors = null; ui.resetSent = null; go(id); },
    forgot: () => {
      const email = $('#fg-email').value.trim().toLowerCase();
      ui.draft.email = email; ui.resetSent = null;
      const e = !email ? 'Wpisz e-mail.' : !emailOk(email) ? 'Coś tu nie gra. Brakuje małpy albo kropki?' : email === DEMO ? 'Konto demo ma stałe hasło: boost123.' : '';
      ui.errors = e ? { email: e } : null;
      if (e) { render(); return; }
      authRun('forgot', async () => { await Cloud.recover(email); ui.resetSent = email; render(true); }, 'email');
    },
    newpass: () => {
      const pass = $('#np-pass').value, e = passErr(pass), a = ui.recover;
      ui.errors = e ? { pass: e } : null;
      if (e) { render(); return; }
      authRun('newpass', async () => {
        await Cloud.setPassword(pass);
        /* hasło już zapisane: gdy dane się nie pobiorą, wystarczy się zalogować */
        try { await openAccount(a.email, a.name); } catch (err) { ui.draft = { email: a.email }; go('login'); }
        ui.recover = null; toast('Nowe hasło zapisane.');
      }, 'pass');
    },
    'newpass-cancel': () => { Cloud.signOut(); ui.errors = null; go('login'); ui.recover = null; },
    'pass-change': () => passSheet(),
    'acc-del': () => deleteSheet(),
    tab: id => { closeSheet(); if (id === 'spizarnia' && ui.tab === 'spizarnia') ui.article = null; ui.tab = id; if (ui.screen !== 'app') ui.screen = 'app'; render(true); },
    register: () => {
      const name = $('#r-name').value.trim(), email = $('#r-email').value.trim().toLowerCase(), pass = $('#r-pass').value;
      Object.assign(ui.draft, { name, email });
      const e = {};
      if (!name) e.name = 'Jak mamy się do Ciebie zwracać?';
      if (!emailOk(email)) e.email = email ? 'Coś tu nie gra. Brakuje małpy albo kropki?' : 'Bez e-maila nie odzyskasz konta.';
      else if (db.users[email]) e.email = 'To konto już istnieje. Może chcesz się zalogować?';
      if (pass === '123456' || pass === 'qwerty') e.pass = 'To hasło zna każdy, łącznie z Twoim współlokatorem.';
      else if (pass.length < 6) e.pass = 'Co najmniej 6 znaków.';
      ui.errors = e;
      if (Object.keys(e).length) { render(); return; }
      authRun('register', async () => {
        const r = await Cloud.signUp(email, pass, name);
        ui.errors = null;
        if (!r.session) { ui.draft = { email }; ui.mailSent = email; go('login'); return; }
        db.users[email] = { name, email, mode: null, exam: null, demo: false, days: {}, created: Date.now() };
        db.current = email; save(); ui.draft = {};
        go('ob-rosette');
      });
    },
    login: () => {
      const email = $('#l-email').value.trim().toLowerCase(), pass = $('#l-pass').value;
      ui.draft.email = email;
      const e = {}, local = db.users[email];
      if (!emailOk(email)) e.email = email ? 'Coś tu nie gra. Brakuje małpy albo kropki?' : 'Wpisz e-mail.';
      if (!pass) e.pass = 'Wpisz hasło.';
      /* konto demo działa bez chmury */
      else if (email === DEMO && local.pass !== hash(pass)) e.pass = 'Hasło się nie zgadza. W sesji zdarza się najlepszym.';
      ui.errors = e;
      if (Object.keys(e).length) { render(); return; }
      if (email === DEMO) { Cloud.signOut(); enterAs(local); return; }
      authRun('login', async () => {
        let name = '';
        try { name = (await Cloud.signIn(email, pass)).name; } catch (err) {
          /* konto sprzed Supabase Auth: przenosimy je, a do potwierdzenia maila działa lokalnie */
          if (!['invalid_credentials', 'email_not_confirmed'].includes(err.code) || !local || !local.pass || local.pass !== hash(pass)) throw err;
          const r = err.code === 'email_not_confirmed' ? {} : await Cloud.signUp(email, pass, local.name).catch(x => { if (x.code === 'user_already_exists') throw err; return {}; });
          if (!r.session) { enterAs(local); return; }
        }
        await openAccount(email, name);
      });
    },
    'pick-mode': id => { if (D.MODES[id].soon) return; ui.draft.mode = id; render(); },
    slogan: id => showSlogan(Number(id), true),
    'ob-next': () => { user().mode = 'focus'; save(); go('ob-rosette'); },
    'ob-per': id => { const st = ui.draft.study; st.perDay = Math.max(1, Math.min(8, st.perDay + Number(id))); render(); },
    'ob-rest': id => { const st = ui.draft.study, k = Number(id); st.rest = st.rest.includes(k) ? st.rest.filter(x => x !== k) : st.rest.concat(k); render(); },
    'p-per': id => { const u = user(); u.study = u.study || { perDay: 4, rest: [0] }; u.study.perDay = Math.max(1, Math.min(8, u.study.perDay + Number(id))); save(); profileSheet(true); render(); },
    'p-rest': id => { const u = user(), k = Number(id); u.study = u.study || { perDay: 4, rest: [0] }; u.study.rest = u.study.rest.includes(k) ? u.study.rest.filter(x => x !== k) : u.study.rest.concat(k); save(); profileSheet(true); render(); },
    'dp-toggle': id => { const st = ui.dp[id]; st.open = !st.open; dpRedraw(id); },
    'dp-nav': v => { const [id, dir] = v.split('|'), st = ui.dp[id]; st.m += Number(dir); if (st.m < 0) { st.m = 11; st.y--; } if (st.m > 11) { st.m = 0; st.y++; } dpRedraw(id); },
    'dp-pick': v => { const [id, k] = v.split('|'), st = ui.dp[id]; st.value = k; st.open = false; st.err = false; dpRedraw(id); if (id === 'ob') ui.draft.exDate = k; },
    'ob-finish': id => {
      if (id !== 'skip') {
        const n = $('#ex-name'), st = ui.dp.ob; ui.draft.exName = n.value.trim(); ui.draft.exDate = st.value;
        fieldErr(n, ui.draft.exName ? '' : 'To pole jest wymagane. Wpisz nazwę przedmiotu.');
        st.err = !st.value; dpRedraw('ob');
        if (!ui.draft.exName || !st.value) return;
      }
      ACT['ob-save'](id);
    },
    'ob-save': id => { const u = user(), dr = ui.draft; u.mode = 'focus'; u.study = dr.study || { perDay: 4, rest: [0] }; u.exams = id !== 'skip' && dr.exName && dr.exDate ? [{ id: 'e1', name: dr.exName, date: dr.exDate }] : []; save(); if (Cloud.owns(u)) Cloud.syncExams(u).then(persist, () => {}); go('ob-ready'); },
    enter: () => { ui.draft = {}; go('app', { tab: 'dzis' }); setTimeout(() => toast('Plan na dziś gotowy. Zacznij od góry.'), 600); },

    eat: (id, el) => {
      const d = day(), was = d.eaten[id];
      d.eaten[id] = !was; if (!was) delete d.skipped[id];
      save();
      if (el && el.dataset.close) closeSheet();
      render();
      const before = was ? null : dayVals().pct;
      if (!was) {
        if (dayProgress().done) celebrateIfDone();
        else { const b = berryIn('#tip-berry'); b && b.confirm(); if (ui.tab === 'dzis') toast(`Zapisane. Rozeta dnia: ${before}%.`); }
        const c = $(`.check[data-id="${id}"]`); c && c.classList.add('pop');
      }
    },
    skip: id => { const d = day(); d.skipped[id] = true; save(); render(); toast('Pominięte. Jeden posiłek nie robi różnicy, cały tydzień już tak.'); celebrateIfDone(); },
    boost: (id, el) => {
      const d = day(); d.boosted[id] = !d.boosted[id]; save();
      if (el && el.dataset.close) closeSheet();
      render();
      if (d.boosted[id]) { toast('Booster dodany. Rozeta dostanie więcej płatków.'); const b = berryIn('#tip-berry'); b && b.react('wink'); }
    },
    swap: id => swapSheet(id),
    put: (id, el) => {
      const slot = el.dataset.slot, d = day(), old = mealFor(slot);
      if (D.PLANS.focus[slot] === id) delete d.swaps[slot]; else d.swaps[slot] = id;
      delete d.boosted[slot]; save(); closeSheet();
      if (ui.tab !== 'dzis') { ui.tab = 'dzis'; render(true); } else render();
      toast(`${D.byId[id].short} wchodzi do planu. ${old.short} poczeka na inny dzień.`);
    },
    recipe: id => recipeSheet(id),
    'rec-tab': (id, el) => { $$('.rec-seg button', sheetRoot).forEach(b => b.classList.toggle('on', b === el)); $$('.rec-pane', sheetRoot).forEach(p => { p.hidden = p.dataset.pane !== id; }); },
    trick: id => { ui.article = id; ui.tab = 'spizarnia'; closeSheet(true); render(true); },
    'article-back': () => { ui.article = null; ui.pantry = 'triki'; render(true); },
    'put-ask': id => {
      const r = D.byId[id], f = $('.sheet-foot', sheetRoot); if (!f) return;
      f.innerHTML = `<p class="small put-q">Na który posiłek?</p><div class="put-opts">${r.slot.map(sl => `<button class="btn" data-act="put" data-id="${r.id}" data-slot="${sl}">Na ${ACC[sl]}</button>`).join('')}</div>`;
    },
    'f-open': () => { ui.fd = Object.assign({}, ui.rf); filterSheet(); },
    'f-set': (v, el) => { const k = el.dataset.k; ui.fd[k] = ui.fd[k] === v ? null : v; filterSheet(true); },
    'f-reset': () => { ui.fd = { slot: null, time: null, nutr: null }; filterSheet(true); },
    'f-apply': () => { ui.rf = Object.assign({}, ui.fd); closeSheet(); render(); },
    'f-clear': k => { ui.rf[k] = null; render(); },
    'nutr-pick-old': () => {
      const cnt = id => D.RECIPES.filter(r => (r.n[id] || 0) >= 4).length;
      openSheet(`<div style="padding:16px 4px 8px"><h2 class="h2">W czym ma być bogaty?</h2><p class="sub" style="margin-top:8px">Wybierz jeden składnik, pokażemy przepisy, w których jest go najwięcej.</p></div>
        <div class="card" style="margin-top:12px;padding:8px 16px"><div class="rows">
          <button class="row pick-row ${!ui.nutr ? 'on' : ''}" data-act="nutr" data-id=""><span class="row-main row-title">Dowolny składnik</span><span class="radio"></span></button>
          ${D.NUTRIENTS.map(n => `<button class="row pick-row ${ui.nutr === n.id ? 'on' : ''}" data-act="nutr" data-id="${n.id}"><i class="legend-dot" style="background:${n.color}"></i><span class="row-main"><span class="row-title" style="display:block">${n.label}</span><span class="row-sub" style="display:block">${cnt(n.id)} ${pl(cnt(n.id), 'przepis', 'przepisy', 'przepisów')}</span></span><span class="radio"></span></button>`).join('')}
        </div></div>`, { label: 'Bogate w' });
    },
    rosette: () => rosetteSheet(),
    stats: () => statsSheet(),
    profile: () => profileSheet(),
    'close-sheet': () => closeSheet(),
    'plan-scroll': () => { const p = $('#plan'); p && p.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    'tip-next': () => { ui.tipIdx++; render(); const b = berryIn('#tip-berry'); b && b.react('curious'); },
    ask: () => { ui.ask = true; render(); const b = berryIn('#tip-berry'); b && b.react('bigeyes'); },
    'ask-close': () => { ui.ask = false; render(); },
    water: (ml, el) => setWater(day().water + Number(ml), el),
    'water-set': (n, el) => { const d = day(), ml = Number(n) * 250; setWater(Math.min(8, Math.round(d.water / 250)) === Number(n) ? ml - 250 : ml, el); },
    exams: () => examsSheet(),
    'exam-del': id => { const u = user(); u.exams = u.exams.filter(e => e.id !== id); save(); Cloud.delExam(u, id); render(); examsSheet(true); },
    supp: id => {
      const d = day(); d.supps[id] = !d.supps[id]; save(); render();
      if (d.supps[id] && dayProgress().done) { celebrateIfDone(); return; }
      if (d.supps[id]) { const s = D.SUPPS.find(x => x.id === id); const c = $(`.check[data-id="${id}"]`); c && c.classList.add('pop'); if (D.SUPPS.every(x => d.supps[x.id])) toast('Wszystkie suplementy na dziś odhaczone.'); else toast(`${s.name} odhaczona.`, 1600); }
    },
    'supp-why': id => { const x = D.SUPPS.find(q => q.id === id); toast(x.why, 4500); },
    filter: id => { ui.filter = id; render(); },
    pantry: id => { ui.pantry = id; render(); },
    demo: () => { const u = user(); u.demo = !u.demo; save(); if (!sess.running && sess.phase === 'idle') setPhase('idle'); profileSheet(); render(); toast(u.demo ? 'Tryb testowy włączony: runda trwa 25 sekund.' : 'Wracamy do prawdziwych minut.'); },
    'reset-day': () => { const u = user(); delete u.days[dateKey(new Date())]; save(); closeSheet(); ui.tipIdx = 0; render(); toast('Dzień wyczyszczony. Czysta karta.'); },
    logout: () => { const u = user(); clearTimeout(pushT); if (Cloud.owns(u)) (u.synced === stamp(u) ? Promise.resolve() : pushNow(u)).catch(() => {}).then(() => { if (Cloud.owns(u) && !user() && !ui.authBusy) Cloud.signOut(); }); stopTimer(); setPhase('idle'); db.current = null; persist(); closeSheet(); ui.draft = {}; go('start'); setTimeout(() => toast(D.LINES.logout), 300); },

    'sess-toggle': () => {
      if (sess.phase === 'idle') {
        const t = $('#task'); if (t) sess.task = t.value.trim();
        setPhase('focus'); startTimer(); render();
        toast(sess.task ? `Sesja wystartowała: ${sess.task}, 25 minut.` : 'Sesja 25 minut wystartowała.', 2200);
      } else if (sess.running) { stopTimer(); toastEl.classList.remove('show'); render(); }
      else { startTimer(); render(); }
    },
    brk: id => {
      sess.brk = sess.brk || {}; sess.brk[id] = !sess.brk[id];
      const set = sess.brkSet || [], n = set.filter(i => sess.brk[i]).length;
      render();
      if (sess.brk[id]) {
        const b = berryIn('#sess-berry'); b && b.react(n === set.length ? 'joy' : 'wink');
        toast(n === set.length ? 'Przerwa wykorzystana na sto procent. Szacun.' : pick(['Zaliczone. Głowa już dziękuje.', 'O to chodziło. Jeszcze jedno?', 'Tak się robi przerwę, nie scrollowanie.']), 2400);
      }
    },
    'sess-skip': () => { sess.left = 0; phaseDone(true); },
    'sess-stop': () => {
      openSheet(`<div style="padding:16px 4px 0"><h2 class="h2">${sess.phase === 'focus' ? 'Przerwać tę sesję?' : 'Zakończyć przerwę i sesję?'}</h2><p class="sub" style="margin-top:8px">${sess.phase === 'focus' ? 'Niedokończona runda nie wlicza się do planu. Licznik wróci do 25:00.' : 'Wrócisz do ekranu startu. Zrobione sesje zostają w planie.'}</p></div>`,
        { label: 'Przerwij sesję', foot: `<div class="stack" style="gap:8px"><button class="btn block" data-act="close-sheet">Wracam do nauki</button><button class="btn block ghost danger" data-act="sess-stop-ok">${sess.phase === 'focus' ? 'Przerwij sesję' : 'Zakończ'}</button></div>` });
    },
    'sess-stop-ok': () => { closeSheet(); stopTimer(); setPhase('idle'); sess.idleLine = pick(D.LINES.sessionIdle); render(); },
    'sess-reset-day': () => {
      openSheet(`<div style="padding:16px 4px 0"><h2 class="h2">Wyzerować dzisiejsze sesje?</h2><p class="sub" style="margin-top:8px">Licznik wróci do 0 z ${sessGoal() || 0}. Historia z poprzednich dni zostaje.</p></div>`,
        { label: 'Wyzeruj sesje', foot: `<div class="stack" style="gap:8px"><button class="btn block" data-act="close-sheet">Zostaw, jak jest</button><button class="btn block ghost danger" data-act="sess-reset-ok">Wyzeruj</button></div>` });
    },
    'sess-reset-ok': () => { day().pomos = 0; save(); closeSheet(); render(); }
  };

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const fn = ACT[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el.dataset.id, el); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.sheet) closeSheet(); });

  /* zegar paska statusu w ramce */
  const clock = () => { const d = new Date(); $('#clock').textContent = d.getHours() + ':' + pad(d.getMinutes()); };
  clock(); setInterval(clock, 15000);

  /* start */
  setPhase('idle');
  const u = user();
  if (u && u.mode && u.exams) { ui.screen = 'app'; ui.tab = 'dzis'; }
  else if (u && !u.mode) ui.screen = 'ob-rosette';
  else if (u && u.mode) ui.screen = 'ob-exam';
  render(true);
  Cloud.fromLink().then(a => {
    if (a && a.recovery) { db.current = null; persist(); ui.recover = a; go('newpass'); return; }
    return a ? openAccount(a.email, a.name) : syncInBackground(u);
  })
    .catch(err => { if (err.code === 'session_expired') return; ui.errors = { [(AUTH_ERR[err.code] || ['pass'])[0]]: (AUTH_ERR[err.code] || [0, 'Zaloguj się, żeby wejść na konto.'])[1] }; go('login'); });
})();
