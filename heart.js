/* ==========================================================
   ПОПЫТКА №5 — объёмное сердце из «я тебя люблю» на разных языках.
   Чистый WebGL, без библиотек. Каждая фраза — плоская табличка,
   всегда повёрнутая к зрителю; всё движение считает видеокарта.
   Берёт $, her и reduce из script.js.
   ========================================================== */
(function () {
  const PHRASES = [
    ['Я тебя люблю', 'русский'],
    ['Мен сені сүйемін', 'казахский'],
    ['I love you', 'английский'],
    ['Je t’aime', 'французский'],
    ['사랑해', 'корейский'],
    ['Ti amo', 'итальянский'],
    ['愛してる', 'японский'],
    ['Te amo', 'испанский'],
    ['Ich liebe dich', 'немецкий'],
    ['我爱你', 'китайский'],
    ['მიყვარხარ', 'грузинский'],
    ['Seni seviyorum', 'турецкий'],
    ['Я тебе кохаю', 'украинский'],
    ['Eu te amo', 'португальский'],
    ['Мен сени сүйөм', 'киргизский'],
    ['Kocham cię', 'польский'],
    ['أحبك', 'арабский'],
    ['Jag älskar dig', 'шведский'],
    ['Мин сине яратам', 'татарский'],
    ['Σ’ αγαπώ', 'греческий'],
    ['Men seni sevaman', 'узбекский'],
    ['Miluji tě', 'чешский'],
    ['Ես քեզ սիրում եմ', 'армянский'],
    ['Szeretlek', 'венгерский'],
    ['Обичам те', 'болгарский'],
    ['Minä rakastan sinua', 'финский'],
    ['Səni sevirəm', 'азербайджанский'],
    ['Anh yêu em', 'вьетнамский'],
    ['Я цябе кахаю', 'белорусский'],
    ['Ik hou van jou', 'нидерландский'],
    ['دوستت دارم', 'персидский'],
    ['Te iubesc', 'румынский'],
    ['Aš tave myliu', 'литовский'],
    ['Би чамд хайртай', 'монгольский'],
    ['Es tevi mīlu', 'латышский'],
    ['Nakupenda', 'суахили'],
    ['Ma armastan sind', 'эстонский'],
    ['Jeg elsker deg', 'норвежский'],
    ['אני אוהב אותך', 'иврит'],
    ['Volim te', 'хорватский'],
    ['Aku cinta kamu', 'индонезийский'],
    ['Ég elska þig', 'исландский'],
    ['Mahal kita', 'тагальский'],
    ['ผมรักคุณ', 'тайский'],
  ];

  const section = $('#attempt-5');
  if (!section) return;
  const canvas = $('#langCanvas'), stage = $('.lang__stage');
  const capText = $('#langText'), capName = $('#langName');
  $('#langCount').textContent = PHRASES.length;

  /* ---------- подпись снизу: фраза и язык ---------- */
  let capI = 0, capTimer = 0;
  const cap = $('.lang__cap');
  function nextCap() {
    cap.classList.add('swap');
    setTimeout(() => {
      capI = (capI + 1) % PHRASES.length;
      capText.textContent = PHRASES[capI][0];
      capName.textContent = PHRASES[capI][1];
      cap.classList.remove('swap');
    }, 260);
  }

  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) { stage.classList.add('no-gl'); return; }

  const VERT = `
    attribute vec3 aHome, aFar;
    attribute vec2 aCorner, aUV;
    attribute vec4 aSeed;                 // задержка, цвет, фаза, скорость
    uniform float uForm, uRot, uCam, uTime, uAspect, uF, uBeat, uDim, uNear, uDown;
    varying vec2 vUV; varying vec4 vCol;
    void main() {
      float t = clamp(uForm * 1.7 - aSeed.x * .7, 0., 1.);
      t = t * t * (3. - 2. * t);
      vec3 h = aHome * uBeat;
      float c = cos(uRot), s = sin(uRot);
      h = vec3(h.x * c + h.z * s, h.y, h.z * c - h.x * s);
      vec3 f = aFar;
      f.x = mod(f.x + uTime * (.12 + aSeed.w * .3) + 4., 8.) - 4.;   // россыпь плывёт вбок
      f.y += sin(uTime * .5 + aSeed.z) * .05;
      vec3 p = mix(f, h, t);
      p.y += sin(t * 3.1416) * (aSeed.w - .5) * .9;                  // летят дугой
      p.xy += aCorner * (1. + (1. - t) * .35);
      float d = uCam - p.z;
      gl_Position = d < .06 ? vec4(2., 2., 2., 1.) : vec4(p.x * uF / d / uAspect, p.y * uF / d - uDown, 0., 1.);
      float front = smoothstep(-.8, .75, h.z);
      vec3 col = aSeed.y < .5 ? vec3(1., .13, .27) : aSeed.y < .88 ? vec3(1., .38, .46) : vec3(1., .88, .84);
      col = mix(vec3(.86, .06, .24), col, mix(.8, smoothstep(.15, .7, front), t));   // дальние краснеют, а не сереют
      float light = mix(.8, mix(.5, 1.12, front), t);
      light *= .85 + .3 * sin(uTime * 1.6 + aSeed.z * 5.);
      float a = smoothstep(uNear * .3, uNear, d) * mix(.62, .95, t) * (1. - uDim * .62);
      vCol = vec4(col * light, a);
      vUV = aUV;
    }`;
  const FRAG = `
    precision mediump float;
    uniform sampler2D uTex; varying vec2 vUV; varying vec4 vCol;
    void main() {
      float a = texture2D(uTex, vUV).a * vCol.a;
      gl_FragColor = vec4(vCol.rgb * a, a * .38);    // альфа меньше цвета — наложения чуть светятся
    }`;

  // точка внутри объёмного сердца, подтянутая к поверхности
  const inside = (x, y, z) => { const a = x * x + 2.25 * z * z + y * y - 1; return a * a * a - x * x * y * y * y - .1125 * z * z * y * y * y < 0; };
  function heartPoint() {
    let x, y, z;
    do { x = (Math.random() - .5) * 2.4; y = (Math.random() - .5) * 2.5; z = (Math.random() - .5) * 1.5; } while (!inside(x, y, z));
    let k = 1;
    while (k < 6 && inside(x * k * 1.04, y * k * 1.04, z * k * 1.04)) k *= 1.04;
    k = 1 + (k - 1) * .6;
    return [x * k * .97, y * k - .1, z * k];
  }

  let prog, U, count = 0, tex;
  function setup() {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    U = {};
    ['uForm', 'uRot', 'uCam', 'uTime', 'uAspect', 'uF', 'uBeat', 'uDim', 'uNear', 'uDown'].forEach(n => (U[n] = gl.getUniformLocation(prog, n)));

    /* все фразы — на одной картинке */
    const TW = 2048, TH = 1024, FS = 58, ROW = 92, PAD = 10;
    const c = document.createElement('canvas'); c.width = TW; c.height = TH;
    const g = c.getContext('2d');
    g.font = `italic 600 ${FS}px "Cormorant Infant", Georgia, serif`;
    g.fillStyle = '#fff'; g.textBaseline = 'middle';
    let x = 0, y = 0;
    const cells = PHRASES.map(([t]) => {
      const w = Math.ceil(g.measureText(t).width) + PAD * 2;
      if (x + w > TW) { x = 0; y += ROW; }
      g.fillText(t, x + PAD, y + ROW / 2);
      const cell = { u0: x / TW, u1: (x + w) / TW, v0: y / TH, v1: (y + ROW) / TH, ratio: w / ROW };
      x += w;
      return cell;
    });
    tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const N = innerWidth < 720 ? 1700 : 2600, S = 14;
    const data = new Float32Array(N * 4 * S), idx = new Uint16Array(N * 6);
    for (let i = 0; i < N; i++) {
      const r = Math.random();                       // русский и казахский — чаще остальных
      const cell = cells[r < .16 ? 0 : r < .24 ? 1 : (Math.random() * cells.length) | 0];
      const hh = (.062 + Math.random() * .045) / 2, hw = hh * cell.ratio;
      const home = heartPoint();
      const far = [(Math.random() - .5) * 8, (Math.random() - .5) * 5.4, -2 + Math.random() * 4.4];
      const seed = [Math.random(), Math.random(), Math.random() * 6.28, Math.random()];
      [[-1, 1, cell.u0, cell.v0], [1, 1, cell.u1, cell.v0], [1, -1, cell.u1, cell.v1], [-1, -1, cell.u0, cell.v1]]
        .forEach(([cx, cy, u, v], k) => data.set([...home, ...far, cx * hw, cy * hh, u, v, ...seed], (i * 4 + k) * S));
      idx.set([0, 1, 2, 0, 2, 3].map(n => n + i * 4), i * 6);
    }
    count = N * 6;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    [['aHome', 3, 0], ['aFar', 3, 3], ['aCorner', 2, 6], ['aUV', 2, 8], ['aSeed', 4, 10]].forEach(([n, size, off]) => {
      const l = gl.getAttribLocation(prog, n);
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, size, gl.FLOAT, false, S * 4, off * 4);
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return true;
  }

  /* ---------- кадр ---------- */
  const seg = (p, a, b) => { const t = Math.max(0, Math.min(1, (p - a) / (b - a))); return t * t * (3 - 2 * t); };
  let raf = 0, last = 0, time = 0, rot = -.9, spin = 0, cur = null, dragging = false;

  function resize() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    return w / h;
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
    const target = Math.max(0, Math.min(1, -section.getBoundingClientRect().top / (section.offsetHeight - innerHeight)));
    cur = cur === null || reduce ? target : cur + (target - cur) * Math.min(1, dt * 7);   // сглаживаем рывки скролла

    const form = reduce ? 1 : seg(cur, .02, .32), zoom = seg(cur, .56, .84), end = seg(cur, .84, .93);
    if (!reduce) {
      time += dt;
      if (!dragging) { rot += dt * (.42 - zoom * .3) + spin * dt; spin *= Math.pow(.05, dt); }
    } else if (!dragging) rot = 0;

    const aspect = resize();
    const from = Math.max(5.3, 3.15 / aspect), to = aspect < 1 ? 1.4 : .62;
    const b = time % 1.25;                          // сердцебиение: тук-тук
    const beat = 1 + form * (.035 * Math.exp(-Math.pow((b - .12) / .07, 2)) + .022 * Math.exp(-Math.pow((b - .36) / .08, 2)));

    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.uForm, form); gl.uniform1f(U.uRot, rot); gl.uniform1f(U.uTime, time);
    gl.uniform1f(U.uCam, from * Math.pow(to / from, zoom));
    gl.uniform1f(U.uAspect, aspect); gl.uniform1f(U.uF, 2.4);
    gl.uniform1f(U.uBeat, beat); gl.uniform1f(U.uDim, end); gl.uniform1f(U.uNear, aspect < 1 ? .95 : .5);
    gl.uniform1f(U.uDown, aspect < 1 ? 0 : .05 * form * (1 - zoom));
    gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);

    stage.style.setProperty('--glow', (.25 + form * .45 + zoom * .3).toFixed(3));
    stage.classList.toggle('is-inside', zoom > .35);
    stage.classList.toggle('is-end', cur > .86);
    stage.classList.toggle('is-formed', form > .9 && zoom < .1);
  }

  /* ---------- крутить пальцем или мышкой ---------- */
  let px = 0;
  canvas.addEventListener('pointerdown', e => { dragging = true; px = e.clientX; spin = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - px; px = e.clientX;
    rot += dx * .009; spin = Math.max(-6, Math.min(6, dx * .35));
  });
  const drop = () => (dragging = false);
  canvas.addEventListener('pointerup', drop);
  canvas.addEventListener('pointercancel', drop);

  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); stop(); });
  canvas.addEventListener('webglcontextrestored', () => { canvas.width = 0; if (setup() && visible) play(); });

  let visible = false, ready = false;
  function play() {
    if (raf || !ready) return;
    last = performance.now(); raf = requestAnimationFrame(frame);
    if (!capTimer) capTimer = setInterval(nextCap, 1900);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; clearInterval(capTimer); capTimer = 0; }

  new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? play() : stop(); }).observe(section);

  const font = '600 58px "Cormorant Infant"';
  const fonts = document.fonts
    ? Promise.race([document.fonts.load('italic ' + font, 'Я люблю love'), new Promise(r => setTimeout(r, 3000))]).catch(() => {})
    : Promise.resolve();
  fonts.then(() => {
    ready = setup();
    if (!ready) { stage.classList.add('no-gl'); return; }
    if (visible) play();
  });
})();
