/* Berry — parametryczna postać 2.5D (borówka).
   Jeden model dla stilli, ikon, UI i animacji. Punkty leżą na kuli i są rzutowane,
   więc obrót przesuwa żyłki, oczy i liście tak, jak przesuwałyby się na bryle.
   Bez zależności. Eksport: window.Berry.{svg, Player, STATES, DEFAULT, COLORS} */
(function (root) {
  'use strict';

  const COLORS = {
    body: '#282CCF', shade: '#5258EE', leaf: '#12A150', leafDark: '#0B7A3C', crown: '#14124A', eye: '#FFFFFF'
  };

  const DEFAULT = {
    yaw: 0, pitch: 24, roll: 0, sx: 1, sy: 1,
    lookX: 0, lookY: 0,
    topL: 1, topR: 1, botL: 1, botR: 1,   /* wysokość powiek: 1 = pełne oko, 0 = linia, ujemne bot = oko-uśmiech */
    pupil: 1, browL: 0, browR: 0, browTilt: 0,
    leafYaw: 0, leafLift: 0, hop: 0, wave: 0, heart: 0
  };

  /* Stany: tylko liczby. Żaden stan nie używa skośnych brwi skierowanych do środka ani opadniętych powiek w dół. */
  const STATES = {
    neutral:    { label: 'Spokój',        lookY: .05 },
    attentive:  { label: 'Uwaga',         yaw: 5, pitch: 21, pupil: 1.12, leafLift: 5 },
    thinking:   { label: 'Namysł',        yaw: 16, pitch: 18, lookX: .75, lookY: -.95, topL: .72, topR: .72, roll: -3 },
    suggesting: { label: 'Propozycja',    yaw: -18, pitch: 28, lookX: -.7, lookY: .7, leafLift: 3 },
    confirming: { label: 'Potwierdzenie', pitch: 26, botL: -1, botR: -1, leafLift: 7 },
    welcome:    { label: 'Powrót',        yaw: 6, pitch: 24, roll: 4, lookX: .1, topL: .66, topR: .66, leafLift: 4 },
    /* emocje: krótkie reakcje na zdarzenie albo dotyk; ten sam model, żadnych nowych rysunków */
    hello:      { label: 'Powitanie',     yaw: -6, botL: -1, botR: -1, leafLift: 10, wave: 30, roll: -3 },
    love:       { label: 'Miłość',        heart: 1, leafLift: 8, roll: 3 },
    joy:        { label: 'Radość',        botL: -1, botR: -1, leafLift: 16, hop: 12, pitch: 18 },
    wink:       { label: 'Oczko',         yaw: 8, botR: -1, roll: 4, leafLift: 6 },
    surprised:  { label: 'Zaskoczenie',   pupil: 1.32, pitch: 18, leafLift: 16 },
    curious:    { label: 'Ciekawość',     yaw: 12, roll: 9, lookX: .55, lookY: -.3, topR: .78 },
    comfort:    { label: 'Wsparcie',      yaw: -4, roll: -5, topL: .68, topR: .68, pitch: 28 },
    bigeyes:    { label: 'Wielkie oczy',  pupil: 1.55, pitch: 16, leafLift: 20 },
    shy:        { label: 'Nieśmiałość',   yaw: -22, lookX: -.8, lookY: .5, roll: -6, topL: .7, topR: .7, leafLift: 3 },
    nope:       { label: 'Nie-nie',       topL: .8, topR: .8, leafLift: 4 },
    dizzy:      { label: 'Zawrót głowy',  topL: .45, topR: .45, botL: .45, botR: .45, pitch: 20 },
    hide:       { label: 'Chowanie',      sx: 1.28, sy: .5, topL: .5, topR: .5, pitch: 30, leafLift: -6 },
    peek:       { label: 'Rozglądanie',   pupil: 1.1, leafLift: 6 },
    rest:       { label: 'Drzemka',       topL: .03, topR: .03, botL: .03, botR: .03, roll: 5, pitch: 30, sy: .97, sx: 1.02 }
  };

  const KY = .97;
  const rad = d => d * Math.PI / 180;
  const f = n => (Math.round(n * 100) / 100).toString();

  /* Rzut punktu z kuli jednostkowej */
  function project(lon, lat, yaw, pitch) {
    const la = rad(lat), lo = rad(lon + yaw), p = rad(pitch);
    const x = Math.cos(la) * Math.sin(lo), y = Math.sin(la), z = Math.cos(la) * Math.cos(lo);
    return { x, y: (y * Math.cos(p) - z * Math.sin(p)) * KY, z: z * Math.cos(p) + y * Math.sin(p) };
  }

  /* Liść cytrusa: jedna gładka forma */
  const LEAF = 'M0 0C10-20 34-33 60-30C76-28 88-16 96 0C86 12 72 22 56 24C32 27 10 16 0 0Z';

  const HEART = 'M0 .92C-1.5-.06-1.06-1-.46-1C-.2-1 0-.82 0-.6C0-.82.2-1 .46-1C1.06-1 1.5-.06 0 .92Z';
  let uid = 0;

  function leafMarkup(c, leaf, base, pose) {
    const lo = rad(leaf.lon + pose.leafYaw), el = rad(leaf.el + pose.leafLift), p = rad(pose.pitch);
    const vx = Math.cos(el) * Math.sin(lo), vy0 = Math.sin(el), vz0 = Math.cos(el) * Math.cos(lo);
    const vy = vy0 * Math.cos(p) - vz0 * Math.sin(p), vz = vz0 * Math.cos(p) + vy0 * Math.sin(p);
    const len = Math.max(.36, Math.hypot(vx, vy));
    const ang = Math.atan2(-vy, vx) * 180 / Math.PI;
    const wid = .72 + .28 * Math.abs(Math.cos(lo));
    return { z: vz, s: `<path transform="translate(${f(base.x)} ${f(base.y)}) rotate(${f(ang + (leaf.wave ? pose.wave : 0))}) scale(${f(len * leaf.size)} ${f(wid * leaf.size)})" d="${LEAF}" fill="${leaf.fill || c.leaf}"/>` };
  }

  /* Płaszczyzna-cząstka: klin kuli między dwoma południkami. Jedyny detal bryły i główny sygnał obrotu. */
  function lune(lon0, lon1, P, R, cx, cy) {
    /* przemiatanie równoleżnikami: w każdym rzędzie bierzemy tylko widoczny fragment klina */
    const L = [], Rr = [], st = Math.max(1.5, (lon1 - lon0) / 14);
    for (let lat = -88; lat <= 88; lat += 5) {
      let a = null, b = null;
      for (let lon = lon0; lon <= lon1 + .01; lon += st) {
        const q = project(lon, lat, P.yaw, P.pitch);
        if (q.z >= 0) { const pt = `${f(cx + R * q.x)} ${f(cy - R * q.y)}`; if (a === null) a = pt; b = pt; }
      }
      if (a !== null) { L.push(a); Rr.unshift(b); }
    }
    return L.length ? 'M' + L.concat(Rr).join('L') + 'Z' : '';
  }

  function eyeMarkup(c, side, P, o, R, cx, cy) {
    const es = o.eyeScale;
    const lon = side * o.eyeLon + P.lookX * 17, lat = 6 - P.lookY * 14;
    const q = project(lon, lat, P.yaw, P.pitch);
    if (q.z < .03) return '';
    const ex = cx + R * q.x, ey = cy - R * q.y;
    const fore = Math.max(.16, Math.min(1, q.z * 1.04));
    const rx = 13.5 * es * fore * P.pupil, ry = 21 * es * P.pupil;
    const top = side < 0 ? P.topL : P.topR, bot = side < 0 ? P.botL : P.botR;
    const col = o.colors.eye, tilt = q.x * 9;
    const wrap = m => `<g transform="rotate(${f(tilt)} ${f(ex)} ${f(ey)})">${m}</g>`;
    /* serce: to samo miejsce i rozmiar co oko, rośnie sprężyście */
    if (P.heart > .35) {
      const s = 25 * es * Math.min(1.15, P.heart);
      return `<path transform="translate(${f(ex)} ${f(ey)}) rotate(${f(tilt)}) scale(${f(s * Math.max(.5, fore))} ${f(s)})" d="${HEART}" fill="${col}"/>`;
    }
    /* oko-uśmiech i domknięcie to jedna kreska o grubości proporcjonalnej do oka */
    if (bot < 0 || top + bot < .3) {
      const lift = bot < 0 ? ry * .62 : ry * .1, w = rx * 1.28;
      return wrap(`<path d="M${f(ex - w)} ${f(ey + lift * .5)}Q${f(ex)} ${f(ey - lift * 1.6)} ${f(ex + w)} ${f(ey + lift * .5)}" fill="none" stroke="${col}" stroke-width="${f(7 * es)}" stroke-linecap="round"/>`);
    }
    const ht = ry * top, hb = ry * bot, k = 1.33;
    return wrap(`<path d="M${f(ex - rx)} ${f(ey)}C${f(ex - rx)} ${f(ey - ht * k)} ${f(ex + rx)} ${f(ey - ht * k)} ${f(ex + rx)} ${f(ey)}C${f(ex + rx)} ${f(ey + hb * k)} ${f(ex - rx)} ${f(ey + hb * k)} ${f(ex - rx)} ${f(ey)}Z" fill="${col}"/>`);
  }

  /* Korona borówki: pięć ząbków leżących na kuli, unoszą się ponad powierzchnię. Obraca się z bryłą. */
  function crown(c, P, R, cx, cy) {
    const e = project(0, 90, P.yaw, P.pitch), ex = cx + R * e.x, ey = cy - R * e.y;
    const sq = Math.max(.34, Math.sin(rad(P.pitch)) * 1.15), pts = [];
    for (let k = 0; k < 10; k++) {
      const a = rad(k * 36 + P.yaw - 90), r = k % 2 === 0 ? 37 : 19;
      const lift = k % 2 === 0 ? 5 : 0;
      pts.push(`${f(ex + Math.cos(a) * r)} ${f(ey + Math.sin(a) * r * sq - lift)}`);
    }
    return `<path d="M${pts.join('L')}Z" fill="${c.crown}" stroke="${c.crown}" stroke-width="8" stroke-linejoin="round"/>`;
  }

  /* Główna funkcja: zwraca wnętrze <svg viewBox="0 0 240 270"> */
  function inner(pose, opts) {
    const P = Object.assign({}, DEFAULT, pose);
    const o = Object.assign({ detail: 'full', eyeScale: 1, eyeLon: 21, colors: COLORS, id: 'h' + (++uid), leaves: 2 }, opts);
    const c = o.colors, id = o.id;
    const R = 96, cx = 120, cy = 164;
    const clip = id + 'b';
    let back = '', front = '';

    const pole = project(0, 90, P.yaw, P.pitch);
    const lean = Math.sin(rad(P.leafYaw - P.yaw)) * 10;
    const base = { x: cx + R * pole.x + lean, y: cy - R * pole.y - 6 };
    const L = [{ lon: 64, el: 40, size: .82, wave: true }, { lon: -100, el: 30, size: .56, fill: c.leafDark }].slice(0, o.leaves)
      .map(l => leafMarkup(c, l, base, P));
    L.forEach(l => { back += l.s; });

    /* nalot: jedna jaśniejsza płaszczyzna między południkami */
    const seg = [[56, 122], [196, 262]].map(w => `<path d="${lune(w[0], w[1], P, R, cx, cy)}" fill="${c.shade}"/>`).join('');
    const ry = R * KY;
    const body = `<clipPath id="${clip}"><ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${f(ry)}"/></clipPath><ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${f(ry)}" fill="${c.body}"/>` +
      `<g clip-path="url(#${clip})">${seg}` + eyeMarkup(c, -1, P, o, R, cx, cy) + eyeMarkup(c, 1, P, o, R, cx, cy) + `</g>` + crown(c, P, R, cx, cy);

    const by = cy + ry;
    const t = `translate(${cx} ${f(by)}) rotate(${f(P.roll)} 0 ${-R}) scale(${f(P.sx)} ${f(P.sy)}) translate(${-cx} ${f(-by)})`;
    return `<g transform="translate(0 ${f(-P.hop)})"><g transform="${t}">${back}${body}${front}</g></g>`;
  }

  function svg(pose, opts) {
    const o = opts || {};
    const a = o.title ? `role="img" aria-label="${o.title}"` : 'aria-hidden="true"';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.viewBox || '0 0 240 270'}" ${a}>${inner(pose, o)}</svg>`;
  }

  /* ---------- Animacja: sprężyny kaskadowe ---------- */
  /* Oczy są najszybsze, bryła wolniejsza, liście najwolniejsze i lekko niedotłumione.
     Stąd naturalna kolejność: spojrzenie -> głowa -> dobicie liści. */
  const GROUPS = {
    eyes:  { k: 340, d: 34, keys: ['lookX', 'lookY', 'pupil'] },
    lids:  { k: 620, d: 48, keys: ['topL', 'topR', 'botL', 'botR', 'browL', 'browR', 'browTilt'] },
    body:  { k: 95,  d: 19, keys: ['yaw', 'pitch', 'roll', 'sx', 'sy'] },
    leaf:  { k: 42,  d: 6.6, keys: ['leafYaw', 'leafLift'] },
    hop:   { k: 240, d: 15, keys: ['hop'] },
    wave:  { k: 300, d: 16, keys: ['wave'] },
    heart: { k: 260, d: 17, keys: ['heart'] }
  };
  const SPR = {};
  Object.values(GROUPS).forEach(g => g.keys.forEach(k => { SPR[k] = g; }));

  const mq = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false, addEventListener() {} };

  class Player {
    constructor(el, opts) {
      this.el = el; this.opts = Object.assign({ id: 'hp' + (++uid), idle: true }, opts);
      this.state = 'neutral';
      this.pose = Object.assign({}, DEFAULT, STATES.neutral); this.pose.leafYaw = this.pose.yaw;
      this.target = Object.assign({}, this.pose);
      this.vel = {}; Object.keys(this.pose).forEach(k => { this.vel[k] = 0; });
      this.paused = false; this.raf = 0; this.last = 0; this.timers = new Set();
      this.reduced = !!mq.matches;
      this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      this.svg.setAttribute('viewBox', this.opts.viewBox || '0 0 240 270');
      this.svg.setAttribute('aria-hidden', 'true');
      this.svg.style.overflow = 'visible';
      this.fx = []; this.seq = 0; this.busy = false; this.taps = []; this.tapN = 0;
      el.appendChild(this.svg);
      this.draw();
      if (this.opts.idle) this.scheduleIdle();
      this.onMq = e => { this.reduced = e.matches; if (e.matches) this.snap(); };
      if (mq.addEventListener) mq.addEventListener('change', this.onMq);
    }
    draw() { this.svg.innerHTML = inner(this.pose, this.opts) + this.fx.map(p => {
      const o = Math.min(1, (p.life - p.age) / .45), sc = p.s * Math.min(1, p.age / .14 + .3);
      const d = p.k === 'heart' ? HEART : 'M0-1C.14-.26.26-.14 1 0C.26.14.14.26 0 1C-.14.26-.26.14-1 0C-.26-.14-.14-.26 0-1Z';
      return `<path transform="translate(${f(p.x)} ${f(p.y)}) rotate(${f(p.r)}) scale(${f(sc)})" d="${d}" fill="${p.c}" opacity="${f(o)}"/>`;
    }).join(''); }
    later(fn, ms) { const t = setTimeout(() => { this.timers.delete(t); fn(); }, ms); this.timers.add(t); return t; }
    clearTimers() { this.timers.forEach(clearTimeout); this.timers.clear(); }
    setTarget(values) {
      Object.assign(this.target, values);
      if ('yaw' in values && !('leafYaw' in values)) this.target.leafYaw = values.yaw;
      if (this.reduced || this.paused) { this.snap(); return; }
      this.wake();
    }
    snap() { Object.assign(this.pose, this.target); Object.keys(this.vel).forEach(k => { this.vel[k] = 0; }); this.draw(); }
    wake() { if (!this.raf) { this.last = 0; this.raf = requestAnimationFrame(t => this.tick(t)); } }
    tick(t) {
      this.raf = 0;
      if (this.paused) return;
      const dt = Math.min(.034, this.last ? (t - this.last) / 1000 : .016); this.last = t;
      let moving = false;
      for (const k in this.target) {
        const g = SPR[k]; if (!g) continue;
        const x = this.pose[k], v = this.vel[k], tg = this.target[k];
        const a = g.k * (tg - x) - g.d * v;
        const nv = v + a * dt, nx = x + nv * dt;
        this.vel[k] = nv; this.pose[k] = nx;
        if (Math.abs(tg - nx) > .002 || Math.abs(nv) > .01) moving = true;
      }
      this.fx = this.fx.filter(p => {
        p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.r += p.w * dt; return p.age < p.life;
      });
      if (this.fx.length) moving = true;
      this.draw();
      if (moving) { this.raf = requestAnimationFrame(n => this.tick(n)); } else { this.last = 0; }
    }
    set(name) {
      const s = STATES[name]; if (!s) return; this.state = name;
      const v = Object.assign({}, DEFAULT, s); delete v.label;
      this.setTarget(v);
    }
    lookAt(x, y) { this.setTarget({ lookX: x, lookY: y }); }
    /* Mrugnięcie 70 ms w dół, 40 ms przytrzymanie, 120 ms w górę */
    blink() {
      if (this.reduced || this.paused) return;
      const s = Object.assign({}, DEFAULT, STATES[this.state]);
      if (s.botL < 0 || this.busy) return;
      const set = (a, b) => { this.target.topL = this.target.topR = a; this.target.botL = this.target.botR = b; this.wake(); };
      set(.04, .04);
      this.later(() => set(s.topL, s.botL), 110);
    }
    /* Obrót i powrót: oczy prowadzą, bryła idzie za nimi, liście dobijają */
    turn(deg) {
      if (this.reduced || this.paused) return false;
      const d = deg == null ? 38 : deg, base = this.state;
      this.setTarget({ lookX: Math.sign(d) * .75 });
      this.later(() => this.setTarget({ yaw: d }), 90);
      this.later(() => this.setTarget({ lookX: -Math.sign(d) * .75 }), 1250);
      this.later(() => this.setTarget({ yaw: -d }), 1340);
      this.later(() => this.set(base), 2500);
      return true;
    }
    glance(x, y, hold) {
      if (this.reduced || this.paused) return;
      const s = Object.assign({}, DEFAULT, STATES[this.state]);
      this.setTarget({ lookX: x, lookY: y, yaw: s.yaw + x * 12 });
      this.later(() => this.setTarget({ lookX: s.lookX, lookY: s.lookY, yaw: s.yaw }), hold || 900);
    }
    /* Potwierdzenie: krótki przysiad i oko-uśmiech, liście dobijają. Razem ok. 700 ms */
    confirm() {
      this.set('confirming');
      if (this.reduced || this.paused) return;
      this.setTarget({ sx: 1.035, sy: .955, leafLift: 16 });
      this.later(() => this.setTarget({ sx: 1, sy: 1, leafLift: 7 }), 170);
    }
    /* Cząstki: serca unoszą się, iskry rozbiegają. Tylko przy reakcji, nigdy w spoczynku. */
    emit(k, n, o) {
      if (this.reduced || this.paused) return;
      const c = this.opts.fxColor || '#FF6B4A', c2 = this.opts.fxColor2 || '#FFD84D';
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, heart = k === 'heart';
        this.fx.push(heart
          ? { k, x: 120 + (Math.random() - .5) * 150, y: 96 + Math.random() * 40, vx: (Math.random() - .5) * 26, vy: -66 - Math.random() * 40, g: 0, r: (Math.random() - .5) * 30, w: (Math.random() - .5) * 30, s: 11 + Math.random() * 8, age: -i * .13, life: 1.25, c }
          : { k, x: 120, y: 160, vx: Math.cos(a) * (150 + Math.random() * 110), vy: Math.sin(a) * (150 + Math.random() * 110) - 40, g: 260, r: 0, w: 120, s: 8 + Math.random() * 8, age: 0, life: .85, c: i % 2 ? c : c2 });
      }
      this.wake();
    }
    /* Sekwencje emocji. Każda wraca do stanu bazowego. */
    react(name, done) {
      const seq = ++this.seq, base = this.state, s = (fn, ms) => this.later(() => { if (seq === this.seq) fn(); }, ms);
      if (!STATES[name]) return;
      this.busy = true;
      const pose = Object.assign({}, DEFAULT, STATES[base]); delete pose.label; delete pose.leafYaw;
      const end = ms => s(() => { this.busy = false; this.setTarget(Object.assign({}, pose, { leafYaw: pose.yaw })); done && done(); }, ms);
      const v = Object.assign({}, DEFAULT, STATES[name]); delete v.label; v.leafYaw = v.yaw;
      if (this.reduced || this.paused) { this.setTarget(v); end(1500); return; }
      if (name === 'hello') {
        this.setTarget(Object.assign({}, v, { wave: 0 })); this.target.hop = 14; s(() => this.setTarget({ hop: 0 }), 170);
        [[120, 36], [300, -20], [480, 36], [660, -20], [840, 30], [1050, 0]].forEach(([ms, a]) => s(() => this.setTarget({ wave: a }), ms));
        end(1500);
      } else if (name === 'love') {
        this.setTarget(Object.assign({}, v, { sx: 1.04, sy: .96 })); s(() => this.setTarget({ sx: 1, sy: 1 }), 180);
        this.emit('heart', 6);
        s(() => this.setTarget({ roll: -4 }), 520); s(() => this.setTarget({ roll: 4 }), 1040); s(() => this.setTarget({ roll: 0 }), 1500);
        end(1950);
      } else if (name === 'joy') {
        this.setTarget({ sx: 1.08, sy: .9, botL: -1, botR: -1, leafLift: 2 });
        s(() => { this.setTarget({ sx: .97, sy: 1.05, hop: 54, yaw: 360, leafYaw: 360, leafLift: 18 }); this.emit('spark', 12); }, 130);
        s(() => this.setTarget({ hop: 0 }), 430);
        s(() => this.setTarget({ sx: 1.05, sy: .93 }), 610); s(() => this.setTarget({ sx: 1, sy: 1 }), 740);
        s(() => { ['yaw', 'leafYaw'].forEach(k => { this.pose[k] -= 360; this.target[k] -= 360; }); }, 1500);
        end(1560);
      } else if (name === 'rest') {
        this.setTarget(v); [700, 1500, 2300].forEach(ms => { s(() => this.setTarget({ sy: 1, sx: 1 }), ms); s(() => this.setTarget({ sy: .97, sx: 1.02 }), ms + 400); });
        end(3100);
      } else if (name === 'comfort') {
        this.setTarget(v); s(() => this.emit('heart', 1), 500); end(1900);
      } else if (name === 'surprised') {
        this.setTarget(Object.assign({}, v, { hop: 20 })); s(() => this.setTarget({ hop: 0 }), 150); end(1000);
      } else if (name === 'bigeyes') {
        this.setTarget(Object.assign({}, v, { hop: 26, sx: .94, sy: 1.08 })); this.emit('spark', 6);
        s(() => this.setTarget({ hop: 0, sx: 1, sy: 1 }), 170); end(1300);
      } else if (name === 'shy') {
        this.setTarget(v); s(() => this.emit('heart', 2), 300); end(1700);
      } else if (name === 'nope') {
        this.setTarget(v); [[0, 24], [150, -24], [300, 22], [450, -20], [600, 10], [760, 0]].forEach(([ms, a]) => s(() => this.setTarget({ yaw: a, lookX: -a / 30 }), ms));
        end(1100);
      } else if (name === 'dizzy') {
        this.setTarget({ yaw: 720, leafYaw: 720, sx: 1.04, sy: .96 });
        s(() => this.setTarget(Object.assign({}, v, { yaw: 720, leafYaw: 720 })), 650);
        [[800, 9], [1050, -9], [1300, 7], [1550, -5], [1800, 0]].forEach(([ms, r]) => s(() => this.setTarget({ roll: r, lookX: r / 12 }), ms));
        s(() => { ['yaw', 'leafYaw'].forEach(k => { this.pose[k] -= 720; this.target[k] -= 720; }); }, 1900);
        end(2000);
      } else if (name === 'hide') {
        this.setTarget(Object.assign({}, v, { hop: -18 }));
        s(() => this.setTarget({ sx: 1, sy: 1, hop: 30, pupil: 1.45, topL: 1, topR: 1, leafLift: 22 }), 900);
        s(() => this.setTarget({ hop: 0 }), 1080); end(1600);
      } else if (name === 'peek') {
        this.setTarget(v);
        s(() => this.setTarget({ yaw: -28, lookX: -.85 }), 60); s(() => this.setTarget({ yaw: 28, lookX: .85 }), 700);
        s(() => this.setTarget({ yaw: 0, lookX: 0, lookY: -.4 }), 1350); end(1800);
      } else { this.setTarget(v); end(name === 'wink' ? 620 : 1400); }
    }
    /* Patrzy za kursorem, reaguje na klik, potrójny klik i przytrzymanie kursora */
    interact(cb) {
      const el = this.el, react = n => { this.react(n); cb && cb(n); };
      const order = this.opts.taps || ['hello', 'wink', 'bigeyes', 'love', 'nope', 'dizzy', 'hide', 'peek', 'shy', 'surprised'];
      let lastTap = '';
      el.addEventListener('click', () => {
        const now = Date.now(); this.taps = this.taps.filter(t => now - t < 900); this.taps.push(now);
        if (this.taps.length >= 3) { this.taps = []; react('joy'); return; }
        const pool = order.filter(n => n !== lastTap); lastTap = pool[Math.floor(Math.random() * pool.length)];
        react(lastTap);
      });
      let hold = 0;
      el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold = setTimeout(() => { if (!this.busy) react('love'); }, 1100); });
      el.addEventListener('pointerleave', () => clearTimeout(hold));
      el.addEventListener('pointerdown', () => clearTimeout(hold));
      if (this.reduced) return;
      let pend = 0, last = null;
      this.onMove = e => {
        last = e; if (pend) return;
        pend = requestAnimationFrame(() => {
          pend = 0;
          if (this.busy || this.paused || this.reduced || this.state !== 'neutral') return;
          const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
          const dx = (last.clientX - r.left - r.width / 2) / (r.width * 2.2), dy = (last.clientY - r.top - r.height / 2) / (r.height * 2.2);
          this.setTarget({ lookX: Math.max(-.85, Math.min(.85, dx)), lookY: Math.max(-.85, Math.min(.85, dy)) });
        });
      };
      addEventListener('pointermove', this.onMove, { passive: true });
    }
    scheduleIdle() {
      if (!this.opts.idle) return;
      const wait = 3200 + Math.random() * 3300;
      this.idleT = this.later(() => {
        if (!this.paused && !this.reduced && !document.hidden) {
          this.blink();
          if (Math.random() < .16) this.later(() => this.blink(), 320);
        }
        this.scheduleIdle();
      }, wait);
    }
    pause(v) {
      this.paused = v;
      if (v) { if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; this.clearTimers(); this.snap(); }
      else { this.last = 0; if (this.opts.idle) this.scheduleIdle(); }
    }
    destroy() { if (this.onMove) removeEventListener('pointermove', this.onMove); this.pause(true); if (mq.removeEventListener) mq.removeEventListener('change', this.onMq); this.el.removeChild(this.svg); }
  }

  root.Berry = { svg, inner, Player, STATES, DEFAULT, COLORS, reduced: () => !!mq.matches };
})(window);
