/* ==========================================================
   НАСТРОЙКИ — поменяй только это
   ========================================================== */
const CONFIG = {
  herName:  'Каролина',            // её имя, например 'Аня'. Пусто — будет «для тебя» / «Любимая»
  yourName: 'Равиль',      // твоя подпись под письмом
  startDate: '2026-08-15', // день, когда вы вместе (ГГГГ-ММ-ДД)
};
/* ========================================================== */

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- имена ---------- */
const her = CONFIG.herName.trim();
if (her) {
  $$('.her-name').forEach(el => (el.textContent = her));
  $$('.her-wrap').forEach(el => el.classList.add('on'));
  $$('.her-greet').forEach(el => (el.textContent = her));
}
$$('.your-name').forEach(el => (el.textContent = CONFIG.yourName));
$$('.year').forEach(el => (el.textContent = new Date().getFullYear()));

/* ---------- приветствие по времени суток ---------- */
(function () {
  const d = new Date(), h = d.getHours(), md = (d.getMonth() + 1) * 100 + d.getDate();
  $('#greet').textContent =
    md >= 1225 ? 'С наступающим' : md <= 107 ? 'С Новым годом' : md === 214 ? 'С Днём влюблённых' :
    h < 5 ? 'Не спишь' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер';
})();

/* ---------- летающие сердечки на фоне ---------- */
const sky = $('.sky');
if (!reduce && sky) {
  const colors = ['#FF5C8A', '#FFB86B', '#C9B6F5', '#FF9DBB', '#BFF0D8', '#BFE3FF'];
  for (let i = 0; i < 18; i++) {
    const h = document.createElement('i');
    h.className = 'fh';
    h.style.setProperty('--x',  Math.random() * 100 + 'vw');
    h.style.setProperty('--s',  12 + Math.random() * 26 + 'px');
    h.style.setProperty('--d',  16 + Math.random() * 18 + 's');
    h.style.setProperty('--dl', -Math.random() * 34 + 's');
    h.style.setProperty('--c',  colors[i % colors.length]);
    h.innerHTML = '<svg><use href="#heart"/></svg>';
    sky.appendChild(h);
  }
}

/* ---------- глазки следят за курсором ---------- */
const pupils = $('.mascot__pupils');
if (pupils && matchMedia('(pointer:fine)').matches) {
  window.addEventListener('pointermove', e => {
    const r = $('.mascot').getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, d / 260) * 3.2;
    pupils.style.transform = `translate(${(dx / d) * k}px, ${(dy / d) * k}px)`;
  }, { passive: true });
}

/* ---------- появление блоков при скролле ---------- */
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
  $$('[data-reveal]').forEach(el => io.observe(el));
} else {
  $$('[data-reveal]').forEach(el => el.classList.add('in'));
}

/* ---------- попытка 1: счётчик ---------- */
const start = new Date(CONFIG.startDate + 'T00:00:00');
const nums = {
  days:    $('[data-count="days"]'),
  hours:   $('[data-count="hours"]'),
  minutes: $('[data-count="minutes"]'),
  seconds: $('[data-count="seconds"]'),
};
const fmt = n => Math.floor(n).toLocaleString('ru-RU');
const plural = (n, [one, few, many]) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
};
function elapsed() {
  const ms = Math.max(0, Date.now() - start);
  return { days: ms / 864e5, hours: ms / 36e5, minutes: ms / 6e4, seconds: ms / 1e3 };
}
function renderStats(mult = 1) {
  const e = elapsed();
  for (const k in nums) if (nums[k]) nums[k].textContent = fmt(e[k] * mult);
}
const statsEl = $('.stats');
if (statsEl) {
  const statsIO = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return;
    statsIO.disconnect();
    if (reduce) { renderStats(); setInterval(renderStats, 1000); return; }
    const t0 = performance.now(), D = 1700;
    (function step(now) {
      const p = Math.min(1, (now - t0) / D);
      renderStats(1 - Math.pow(1 - p, 3));
      if (p < 1) requestAnimationFrame(step); else setInterval(renderStats, 1000);
    })(t0);
  }, { threshold: 0.3 });
  statsIO.observe(statsEl);
}

/* ---------- сердечки-частицы ---------- */
const GLYPHS = ['💗', '💖', '💕', '❤️', '🩷', '💘'];
function burst(x, y, n = 24, power = 1, up = false) {
  if (reduce) return;
  for (let i = 0; i < n; i++) {
    const el = document.createElement('span');
    el.className = 'pheart';
    el.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0];
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.fontSize = 14 + Math.random() * 16 + 'px';
    document.body.appendChild(el);
    const a = up ? -Math.PI / 2 + (Math.random() - 0.5) * 1.3 : Math.random() * Math.PI * 2;
    const v = (90 + Math.random() * 170) * power;
    const dx = Math.cos(a) * v, dy = Math.sin(a) * v - (up ? 70 : 0);
    const rot = (Math.random() - 0.5) * 180, sc = 0.8 + Math.random() * 0.8;
    el.animate(
      [
        { transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
        { transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(${sc}) rotate(${rot}deg)`, opacity: 0 },
      ],
      { duration: 900 + Math.random() * 700, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' }
    ).onfinish = () => el.remove();
  }
}

/* ---------- попытка 4: любомер ---------- */
const section = $('#attempt-4');
const sticky  = $('.meter-sticky');
const fill    = $('.meter__fill');
const tube    = $('.meter__tube');
const pct     = $('#meterPct');
const status  = $('#meterStatus');
const labels  = $$('.meter__scale li').map(li => ({ li, at: parseFloat(li.style.getPropertyValue('--at')) }));
const STATUS  = [[0, 'нравишься'], [0.2, 'очень нравишься'], [0.4, 'люблю'], [0.6, 'очень люблю'], [0.8, 'максимум прибора']];

let over = false, steam = null, raf = 0;
function tubeTop() { const r = tube.getBoundingClientRect(); return [r.left + r.width / 2, r.top]; }
function startSteam() {
  burst(...tubeTop(), 28, 1.4, true);
  if (reduce) return;
  steam = setInterval(() => burst(...tubeTop(), 3, 0.8, true), 240);
}
function stopSteam() { clearInterval(steam); steam = null; }

function updateMeter() {
  raf = 0;
  if (!section) return;
  const rect = section.getBoundingClientRect();
  const total = section.offsetHeight - window.innerHeight;
  const p = Math.max(0, Math.min(1, -rect.top / total));
  fill.style.transform = `scaleY(${p})`;
  labels.forEach(({ li, at }) => li.classList.toggle('lit', p >= at));

  if (p >= 0.985) {
    if (!over) {
      over = true;
      sticky.classList.add('is-over');
      pct.textContent = '∞';
      status.textContent = 'ошибка: вне диапазона';
      startSteam();
    }
  } else {
    if (over) { over = false; sticky.classList.remove('is-over'); stopSteam(); }
    pct.textContent = Math.round(p * 100) + '%';
    status.textContent = STATUS.filter(s => p >= s[0]).pop()[1];
  }
}
function requestMeter() { if (!raf) raf = requestAnimationFrame(updateMeter); }
window.addEventListener('scroll', requestMeter, { passive: true });
window.addEventListener('resize', requestMeter);
requestMeter();

/* ---------- видео в полароиде: играет, когда видно ---------- */
$$('.polaroid video').forEach(v => {
  new IntersectionObserver(([en]) => {
    if (en.isIntersecting) v.play().catch(() => {}); else v.pause();
  }, { threshold: 0.4 }).observe(v);
});

/* ---------- финал: звёзды складываются в слова ---------- */
(function () {
  const canvas = $('#starsCanvas');
  if (!canvas) return;
  const card = canvas.closest('.finale__card');
  if (reduce || !canvas.getContext) { card.classList.add('no-stars'); return; }

  const ctx = canvas.getContext('2d');
  const PAL = ['#FF5C8A', '#FF9DBB', '#FFB86B', '#C9B6F5', '#FFFFFF'];
  const MAX = 2200;                       // максимум звёзд (чтобы телефон не грелся)
  const FONT = 'Marmelad, Nunito, sans-serif';
  const WORDS = ['я люблю тебя', her || 'ты'];
  let W = 0, H = 0, phases = [], phase = -1, until = 0, raf = 0, parts = [];

  // рисуем фигуру на невидимом холсте и берём точки, где есть краска
  function sample(draw) {
    const off = document.createElement('canvas'); off.width = W; off.height = H;
    const c = off.getContext('2d'); c.fillStyle = c.strokeStyle = '#fff';
    draw(c);
    const d = c.getImageData(0, 0, W, H).data;
    let step = 2, pts;
    do {
      pts = [];
      for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step)
        if (d[(y * W + x) * 4 + 3] > 120) pts.push([x + (Math.random() - .5), y + (Math.random() - .5)]);
      step++;
    } while (pts.length > MAX);
    for (let i = pts.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; }
    return pts;
  }
  const text = str => sample(c => {
    c.font = `100px ${FONT}`;
    const size = Math.floor(100 * Math.min(W * 0.9 / c.measureText(str).width, H * 0.62 / 100));
    c.font = `${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(str, W / 2, H / 2);
  });
  const heart = () => sample(c => {
    const s = Math.min(H * 0.72 / 29, W * 0.8 / 32);
    c.lineWidth = Math.max(7, s * 1.6); c.lineJoin = c.lineCap = 'round'; c.beginPath();
    for (let t = 0; t <= Math.PI * 2 + 0.06; t += 0.04) {
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      const px = W / 2 + x * s, py = H / 2 - (y + 2.5) * s;
      t === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
    }
    c.closePath(); c.stroke();
  });
  const scatter = () => { const p = []; for (let i = 0; i < MAX; i++) p.push([Math.random() * W, Math.random() * H]); return p; };

  function build() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // hold = сколько длится фаза целиком (перелёт ~3.5 с + пауза на месте)
    phases = [
      { pts: scatter(),       hold: 3000 },
      { pts: text(WORDS[0]),  hold: 6500 },
      { pts: text(WORDS[1]),  hold: 6500 },
      { pts: heart(),         hold: 6500 },
    ];
    if (!parts.length) for (let i = 0; i < MAX; i++) parts.push({
      x: Math.random() * W, y: Math.random() * H, sx: 0, sy: 0, tx: 0, ty: 0,
      t0: 0, dur: 1, nx: 0, ny: 0, amp: 0,
      c: (Math.random() * PAL.length) | 0, r: 1.1 + Math.random() * 1.3, tw: Math.random() * 6.28, dim: true,
    });
  }
  const ease = p => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2); // медленно тронулись — медленно прибыли
  function setPhase(i, now) {
    phase = i; const pts = phases[i].pts; until = now + phases[i].hold;
    parts.forEach((p, n) => {
      p.sx = p.x; p.sy = p.y;
      if (n < pts.length) { p.tx = pts[n][0]; p.ty = pts[n][1]; p.dim = false; }
      else { p.tx = Math.random() * W; p.ty = Math.random() * H; p.dim = true; }
      p.t0 = now + Math.random() * 700;            // каждая звезда стартует со своей задержкой
      p.dur = 1800 + Math.random() * 1600;         // и летит своё время (1.8–3.4 с)
      const dx = p.tx - p.sx, dy = p.ty - p.sy, d = Math.hypot(dx, dy) || 1;
      p.nx = -dy / d; p.ny = dx / d;                // перпендикуляр — чтобы летела дугой, а не по линейке
      p.amp = (Math.random() - .5) * Math.min(90, d * .5);
    });
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now > until) setPhase((phase + 1) % phases.length, now);
    const t = now / 1000;
    ctx.clearRect(0, 0, W, H);
    for (let ci = 0; ci <= PAL.length; ci++) {          // последняя группа — тусклая «пыль»
      const dim = ci === PAL.length;
      ctx.beginPath();
      for (const p of parts) {
        if (dim ? !p.dim : (p.dim || p.c !== ci)) continue;
        const k = Math.max(0, Math.min(1, (now - p.t0) / p.dur)), e = ease(k), arc = Math.sin(k * Math.PI) * p.amp;
        p.x = p.sx + (p.tx - p.sx) * e + p.nx * arc;
        p.y = p.sy + (p.ty - p.sy) * e + p.ny * arc;
        const x = p.x + Math.sin(t * 1.1 + p.tw) * .45, y = p.y + Math.cos(t * .9 + p.tw) * .45;
        const r = p.r * (dim ? .6 : 1 + .25 * Math.sin(t * 2 + p.tw));
        ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 6.2832);
      }
      ctx.globalAlpha = dim ? .22 : .95; ctx.fillStyle = dim ? '#C9B6F5' : PAL[ci]; ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  const start = () => { if (!raf) { until = 0; raf = requestAnimationFrame(frame); } };
  const stop  = () => { cancelAnimationFrame(raf); raf = 0; };

  const ready = document.fonts ? document.fonts.load(`100px ${FONT}`).catch(() => {}) : Promise.resolve();
  ready.then(() => {
    build();
    new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop()), { threshold: 0.2 }).observe(canvas);
    let tm; window.addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(() => { build(); until = 0; phase = -1; }, 200); });
  });
})();

/* ---------- полоса прогресса сверху ---------- */
(function () {
  const bar = $('.progress__bar');
  if (!bar) return;
  let raf = 0;
  const draw = () => {
    raf = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    bar.style.width = (p * 100).toFixed(2) + '%';
    bar.classList.toggle('on', p > 0.01);
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(draw); }, { passive: true });
  addEventListener('resize', draw);
  draw();
})();

/* ---------- сердечки от касания ---------- */
addEventListener('pointerdown', e => {
  if (e.target.closest('button, a, video, .lb, .polaroid')) return;
  burst(e.clientX, e.clientY, 7, 0.65);
}, { passive: true });

/* ---------- попытка 1: сколько до круглой даты ---------- */
(function () {
  const el = $('#milestone');
  if (!el) return;
  const d = Math.floor((Date.now() - start) / 864e5);
  const marks = [30, 50, 100, 150, 200, 250, 300, 365, 500, 730, 1000];
  const next = marks.find(m => m > d);
  const now = new Date();                       // ближайшая «месяцовка» — то же число следующего месяца
  const mark = new Date(now.getFullYear(), now.getMonth(), start.getDate());
  if (mark <= now) mark.setMonth(mark.getMonth() + 1);
  const left = Math.ceil((mark - now) / 864e5);
  const say = [];
  if (next) say.push(`до ${next} дней вместе — ${next - d} ${plural(next - d, ['день', 'дня', 'дней'])}`);
  if (left > 0 && left <= 31) say.push(`а «месяцовка» уже через ${left} ${plural(left, ['день', 'дня', 'дней'])}`);
  el.textContent = say.length ? '🎂 ' + say.join(', ') : '';
})();

/* ---------- автомат с записками ---------- */
(function () {
  const machine = $('.machine'), btn = $('#gachaBtn'), note = $('#gachaNote'), balls = $('.machine__balls');
  if (!machine) return;

  const NOTES = [
    'Ты сегодня красивая. Как и вчера. Как и завтра.',
    'Напоминание: тебя очень любят.',
    'Если устала — приходи, обниму.',
    'Ты моя любимая причина улыбаться без повода.',
    'Выигрыш: один поцелуй. Можно забрать при встрече.',
    'Ты делаешь обычный день не обычным.',
    'Я скучаю, даже когда ты рядом. Это нечестно, но правда.',
    'Спасибо, что ты выбрала меня.',
    'Купон: один ужин, который готовлю я. Бессрочный.',
    'Ты пахнешь домом.',
    'Даже когда ты ворчишь — ты милая. Особенно когда ворчишь.',
    'Сегодня твой день. И завтра тоже. Я так решил.',
    'Ты — лучшее, что случилось со мной в этом году.',
    'Купон: один фильм, который выбираешь ты. Без споров.',
    'Если что-то пойдёт не так — я рядом. Это не обсуждается.',
    'Ты умнее, чем думаешь. И красивее, чем видишь.',
    'Твои руки до сих пор мои любимые.',
    'Обещаю смеяться над твоими шутками. Даже над несмешными.',
    'Я бы выбрал тебя снова. И снова. И ещё раз.',
    'Эта записка — просто повод сказать: я тебя люблю.',
  ];
  const PAL = ['#FF5C8A', '#FFB86B', '#C9B6F5', '#BFF0D8', '#BFE3FF', '#FFEFA8', '#FF9DBB'];
  const N = 24;
  for (let i = 0; i < N; i++) {
    const b = document.createElement('i');
    b.style.setProperty('--l', (i / N) * 88 + Math.random() * 5 + '%');   // раскладываем ровно, но с разбросом
    b.style.setProperty('--b', 2 + Math.random() * 26 + '%');
    b.style.setProperty('--s', 16 + Math.random() * 16 + 'px');
    b.style.setProperty('--c', PAL[i % PAL.length]);
    b.style.animationDelay = -Math.random() + 's';
    balls.appendChild(b);
  }

  // какие записки уже выпадали — помним между визитами
  const KEY = 'love-notes', counter = $('#gachaCount'), capsule = $('.capsule');
  let got = new Set();
  try { got = new Set(JSON.parse(localStorage.getItem(KEY) || '[]').filter(i => i in NOTES)); } catch (e) {}
  const showCount = () => {
    counter.textContent = got.size >= NOTES.length
      ? `Все ${NOTES.length} записок твои. Главный приз — я.`
      : got.size ? `Собрано записок: ${got.size} из ${NOTES.length}` : `Внутри ${NOTES.length} записок. Соберёшь все?`;
  };
  showCount();

  let bag = [];
  const pull = () => {
    if (!bag.length) { bag = NOTES.map((_, i) => i); if (got.size < NOTES.length) bag = bag.filter(i => !got.has(i)); for (let i = bag.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [bag[i], bag[j]] = [bag[j], bag[i]]; } }
    const i = bag.pop();
    got.add(i); showCount();
    try { localStorage.setItem(KEY, JSON.stringify([...got])); } catch (e) {}
    return NOTES[i];
  };

  btn.addEventListener('click', () => {
    if (machine.classList.contains('spin')) return;
    machine.classList.remove('won'); machine.classList.add('spin'); btn.disabled = true;
    capsule.style.setProperty('--c', PAL[(Math.random() * PAL.length) | 0]);
    const wait = reduce ? 120 : 850;
    setTimeout(() => {
      note.textContent = pull();
      machine.classList.remove('spin'); machine.classList.add('won'); btn.disabled = false;
      btn.querySelector('span').textContent = 'Ещё одну';
      const r = $('.machine__slot').getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 14, 0.9, true);
    }, wait);
  });
})();

/* ---------- маскот и котики: погладь — ответят ---------- */
function pettable(el, bubble, lines) {
  let n = 0, tm = 0;
  el.addEventListener('click', () => {
    const r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 9, 0.7, true);
    bubble.textContent = lines[n++ % lines.length];
    el.classList.add('happy', 'petted');
    clearTimeout(tm); tm = setTimeout(() => el.classList.remove('happy'), 2200);
  });
}
pettable($('#mascot'), $('#mascotSay'), ['ой, щекотно', her ? `привет, ${her}!` : 'привет!', 'я тут из-за тебя', 'внизу есть котики', 'ещё разок?']);
pettable($('#cats'), $('#catsSay'), ['мур', 'мур-мур', 'за ушком, пожалуйста', 'теперь соседа', 'мы — это вы', 'мррррр']);

/* ---------- письмо в конверте ---------- */
(function () {
  const wrap = $('#letter'), env = $('#envelope'), card = $('#letterCard');
  wrap.classList.add('sealed');
  env.addEventListener('click', () => {
    if (env.classList.contains('open')) return;
    env.classList.add('open'); env.setAttribute('aria-expanded', 'true');
    setTimeout(() => {
      const r = env.getBoundingClientRect();
      wrap.classList.replace('sealed', 'unsealed');
      card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
      card.focus({ preventScroll: true });
      burst(r.left + r.width / 2, r.top + r.height / 2, 26, 1.1);
    }, reduce ? 0 : 750);
  });
})();

/* ---------- лайтбокс: фото во весь экран ---------- */
(function () {
  const lb = $('#lb'); if (!lb) return;
  const img = $('#lbImg'), vid = $('#lbVid'), cap = $('#lbCap');
  const items = $$('.polaroid').map(fig => ({
    src: (fig.querySelector('img') || fig.querySelector('video')).getAttribute('src'),
    video: !!fig.querySelector('video'),
    cap: fig.querySelector('figcaption').textContent,
  }));
  let i = 0, last = null;

  function show(n) {
    i = (n + items.length) % items.length;
    const it = items[i];
    vid.pause();
    img.hidden = it.video; vid.hidden = !it.video;
    if (it.video) { vid.src = it.src; vid.play().catch(() => {}); } else { img.src = it.src; vid.removeAttribute('src'); }
    cap.textContent = it.cap;
  }
  function open(n) {
    last = document.activeElement;
    show(n); lb.hidden = false; document.body.style.overflow = 'hidden';
    void lb.offsetWidth;                         // форсим reflow, чтобы transition сработал
    lb.classList.add('on');
    $('#lbClose').focus({ preventScroll: true });
  }
  function close() {
    lb.classList.remove('on'); vid.pause();
    setTimeout(() => { lb.hidden = true; vid.removeAttribute('src'); }, 250);
    document.body.style.overflow = '';
    last && last.focus();
  }

  $$('.polaroid').forEach((fig, n) => {
    fig.tabIndex = 0; fig.setAttribute('role', 'button');
    fig.addEventListener('click', () => open(n));
    fig.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(n); } });
  });
  $('#lbClose').addEventListener('click', close);
  $('#lbPrev').addEventListener('click', () => show(i - 1));
  $('#lbNext').addEventListener('click', () => show(i + 1));
  lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb__fig')) close(); });
  addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
  let x0 = null;
  lb.addEventListener('touchstart', e => (x0 = e.touches[0].clientX), { passive: true });
  lb.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();

/* ---------- итог: кнопка ---------- */
const btn = $('#loveBtn'), count = $('#loveCount');
let clicks = 0;
if (btn) {
  btn.addEventListener('click', () => {
    clicks++;
    const r = btn.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 32, 1.25);
    count.textContent = clicks === 1
      ? 'Так и знал 🥹'
      : `Нажато ${clicks} ${plural(clicks, ['раз', 'раза', 'раз'])} — и каждый раз взаимно.`;
    count.classList.add('show');
    btn.textContent = 'Ещё раз ♥';
  });
}
