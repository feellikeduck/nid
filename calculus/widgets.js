// الرسوم التفاعلية. كل دالة تأخذ عنصرًا وترسم داخله
{
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const n = (v, d = 3) => { let s = v.toFixed(d); if (s.includes('.')) s = s.replace(/\.?0+$/, ''); return `<bdi dir="ltr">${(s === '-0' ? '0' : s).replace('-', '−')}</bdi>`; };
// مساحة رسم 640×360 بحدود x0..x1 و y0..y1
const plane = (x0, x1, y0, y1, H = 360) => {
  const W = 640, X = x => (x - x0) / (x1 - x0) * W, Y = y => H - (y - y0) / (y1 - y0) * H;
  const cl = y => Math.max(y0 - (y1 - y0), Math.min(y1 + (y1 - y0), y));
  const path = (f, a = x0, b = x1) => { let d = '', pen = false; for (let i = 0; i <= 240; i++) { const x = a + (b - a) * i / 240, y = f(x); if (!isFinite(y)) { pen = false; continue; } d += (pen ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(cl(y)).toFixed(1); pen = true; } return d; };
  const between = (f, g, a, b) => { let p = []; for (let i = 0; i <= 120; i++) { const x = a + (b - a) * i / 120; p.push([x, f(x)]); } for (let i = 120; i >= 0; i--) { const x = a + (b - a) * i / 120; p.push([x, g(x)]); } return 'M' + p.map(([x, y]) => X(x).toFixed(1) + ' ' + Y(cl(y)).toFixed(1)).join('L') + 'Z'; };
  const axes = (tx = [], ty = []) => `<path class="ax" d="M0 ${Y(0)}H${W}M${X(0)} 0V${H}"/>` + tx.map(t => `<text x="${X(t)}" y="${Math.min(H - 4, Y(0) + (innerWidth < 800 ? 30 : 18))}" text-anchor="middle">${String(t).replace('-', '−')}</text>`).join('') + ty.map(t => `<text x="${X(0) - 7}" y="${Y(t) + 5}" text-anchor="end">${String(t).replace('-', '−')}</text>`).join('');
  return { X, Y, W, H, path, between, axes, svg: (inner, label) => `<svg class="plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${inner}</svg>` };
};
const chips = (names, on) => { const c = el('<div class="chips"></div>'); names.forEach((t, i) => { const b = el(`<button class="chip" type="button" aria-pressed="${!i}">${t}</button>`); b.onclick = () => { [...c.children].forEach(x => x.setAttribute('aria-pressed', x === b)); on(i); }; c.append(b); }); return c; };
const slider = (label, min, max, step, val, on) => { const l = el(`<label><span></span><input type="range" min="${min}" max="${max}" step="${step}" value="${val}"></label>`), i = l.lastChild, s = l.firstChild; const up = () => { s.innerHTML = label(+i.value); }; i.oninput = () => { up(); on(+i.value); }; up(); return l; };
// المنحنى ينرسم من اليسار أول مرة يظهر فيها على الشاشة
const drawIn = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; drawIn.unobserve(e.target); if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; e.target.querySelectorAll('.f,.h').forEach(p => { const n = p.getTotalLength(); p.animate([{ strokeDasharray: `${n} ${n}`, strokeDashoffset: n }, { strokeDasharray: `${n} ${n}`, strokeDashoffset: 0 }], { duration: 700, easing: 'cubic-bezier(.77,0,.175,1)' }); }); }), { threshold: .4 });
const shell = (box, ...parts) => { box.className = 'w'; box.replaceChildren(...parts); drawIn.observe(box); };

window.WIDGETS = {
  riemann(box, demo) {
    let N = 6, mode = 0; const P = plane(-.4, 3.25, -1.6, 10), f = x => 9 - x * x, g = el('<div></div>'), o = el('<div class="out" aria-live="polite"></div>');
    const draw = () => {
      const dx = 3 / N, off = [0, 1, .5][mode]; let sum = 0, r = '';
      for (let k = 0; k < N; k++) { const h = f((k + off) * dx); sum += h * dx; r += `<rect class="a" x="${P.X(k * dx)}" y="${P.Y(h)}" width="${P.X(dx) - P.X(0)}" height="${Math.max(0, P.Y(0) - P.Y(h))}"/>`; }
      g.innerHTML = P.svg(r + P.axes([1, 2, 3], [3, 6, 9]) + `<path class="f" d="${P.path(f, 0, 3)}"/><text class="big" x="430" y="60">y = 9 − x²</text>`, 'مستطيلات تحت المنحنى 9 ناقص x تربيع');
      o.innerHTML = `<span>مجموع المستطيلات <b>${n(sum)}</b></span><span>المساحة الحقيقية <b>18</b></span>`;
    };
    shell(box, chips(['يسار', 'يمين', 'منتصف'], i => { mode = i; draw(); }), g, slider(v => `المستطيلات ${v}`, 2, 60, 1, N, v => { run = 0; N = v; draw(); }), o); draw();
    // أول زيارة: المستطيلات تزيد لحالها لين 24 وتوقف أول ما تلمس الشريط
    let run = 0; if (demo) { const i = box.querySelector('input'), t0 = performance.now() + 500; run = 1; const tick = t => { if (!run || !box.isConnected) return; const k = Math.min(1, Math.max(0, (t - t0) / 1400)), v = Math.round(6 + 18 * (1 - (1 - k) ** 3)); if (v !== N) { N = v; i.value = v; i.previousSibling.textContent = `المستطيلات ${v}`; draw(); } if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
  },
  taylor(box) {
    const fact = k => k < 2 ? 1 : k * fact(k - 1);
    const F = [
      ['e^x', Math.exp, k => 1 / fact(k), [-4, 4, -3, 9]],
      ['sin x', Math.sin, k => k % 2 ? (k % 4 == 1 ? 1 : -1) / fact(k) : 0, [-8, 8, -3, 3]],
      ['cos x', Math.cos, k => k % 2 ? 0 : (k % 4 ? -1 : 1) / fact(k), [-8, 8, -3, 3]],
      ['1/(1−x)', x => x < .97 ? 1 / (1 - x) : NaN, () => 1, [-2, 1.6, -3, 9]],
    ];
    let i = 0, d = 2; const g = el('<div></div>'), o = el('<div class="out" aria-live="polite"></div>');
    const draw = () => {
      const [name, f, c, b] = F[i], P = plane(...b), p = x => { let s = 0; for (let k = d; k >= 0; k--) s = s * x + c(k); return s; };
      g.innerHTML = P.svg(P.axes(b[1] > 5 ? [-6, -3, 3, 6] : [-2, -1, 1, 2].filter(t => t > b[0] && t < b[1])) + `<path class="f" d="${P.path(f)}"/><path class="h" d="${P.path(p)}"/>`, `الدالة ${name} وتقريبها من الدرجة ${d}`);
      const x = .8; o.innerHTML = `<span style="color:var(--link)">الدالة عند 0.8: <b>${n(f(x), 5)}</b></span><span style="color:var(--hot)">التقريب: <b>${n(p(x), 5)}</b></span>`;
    };
    shell(box, chips(F.map(f => `<bdi dir="ltr">${f[0]}</bdi>`.replace('e^x', 'e<sup>x</sup>')), k => { i = k; draw(); }), g, slider(v => `الدرجة ${v}`, 0, 12, 1, d, v => { d = v; draw(); }), o); draw();
  },
  family(box) {
    let C = 1; const P = plane(-3.5, 3.5, -6, 7), F = c => x => x ** 3 / 3 + c, g = el('<div></div>'), o = el('<div class="out" aria-live="polite"></div>');
    const draw = () => {
      const hit = Math.abs(F(C)(2) - 1) < .06;
      g.innerHTML = P.svg(P.axes([-2, 2], [-4, 4]) + [-4, -2, 0, 2, 4].map(c => `<path class="d" d="${P.path(F(c))}"/>`).join('') + `<path class="f" d="${P.path(F(C))}"/><circle class="p" cx="${P.X(2)}" cy="${P.Y(1)}" r="8"/><text class="big" x="${P.X(2) + 14}" y="${P.Y(1) + 22}">(2, 1)</text>`, 'منحنيات x تكعيب على 3 زائد C');
      o.innerHTML = hit ? '<b>صح، المنحنى مر بالنقطة، و<bdi dir="ltr">C = −5/3</bdi></b>' : `<span>عند <bdi dir="ltr">x = 2</bdi> المنحنى يساوي <b>${n(F(C)(2), 2)}</b> ونبيه 1</span>`;
    };
    shell(box, el('<p class="cap">حرّك C لين يمر المنحنى بالنقطة الحمراء.</p>'), g, slider(v => `<bdi dir="ltr">C = ${n(v, 2)}</bdi>`, -5, 5, .05, C, v => { C = v; draw(); }), o); draw();
  },
  triangle(box) {
    const T = [['√(a²−x²)', 'x', '√(a²−x²)', 'a', 'sin θ = x / a', 'x = a sin θ'], ['√(a²+x²)', 'x', 'a', '√(a²+x²)', 'tan θ = x / a', 'x = a tan θ'], ['√(x²−a²)', '√(x²−a²)', 'a', 'x', 'sec θ = x / a', 'x = a sec θ']];
    const g = el('<div></div>');
    const draw = i => { const t = T[i]; g.innerHTML = `<svg class="plot" viewBox="0 0 640 270" role="img" aria-label="مثلث قائم للتعويض ${t[5]}"><path d="M130 215H440V50Z" fill="var(--leaf)" stroke="var(--link)" stroke-width="3" stroke-linejoin="round"/><path d="M420 215V195H440" fill="none" stroke="var(--link)" stroke-width="2"/><path d="M185 215A55 55 0 0 0 178 189" fill="none" stroke="var(--hot)" stroke-width="3"/><text class="big" x="194" y="206">θ</text><text class="big" x="454" y="140">${t[1]}</text><text class="big" x="285" y="248" text-anchor="middle">${t[2]}</text><text class="big" x="262" y="112" text-anchor="end">${t[3]}</text><text class="big" x="20" y="34">${t[5]}</text></svg>`; };
    shell(box, el('<p class="cap">اختر شكل الجذر وشوف المثلث اللي ترجع منه لـ x.</p>'), chips(T.map(t => `<bdi dir="ltr">${t[0]}</bdi>`), draw), g); draw(0);
  },
  hyper(box) {
    const F = [['sinh x', Math.sinh, [[x => Math.exp(x) / 2], [x => -Math.exp(-x) / 2]]], ['cosh x', Math.cosh, [[x => Math.exp(x) / 2], [x => Math.exp(-x) / 2]]], ['tanh x', Math.tanh, [[() => 1], [() => -1]]], ['sech x', x => 1 / Math.cosh(x), []], ['csch x', x => Math.abs(x) < .03 ? NaN : 1 / Math.sinh(x), []], ['coth x', x => Math.abs(x) < .03 ? NaN : 1 / Math.tanh(x), [[() => 1], [() => -1]]]];
    let i = 0, x = 1; const P = plane(-3, 3, -5, 5), g = el('<div></div>'), o = el('<div class="out" aria-live="polite"></div>');
    const draw = () => { const [nm, f, h] = F[i], y = f(x); g.innerHTML = P.svg(P.axes([-2, -1, 1, 2], [-4, -2, 2, 4]) + h.map(q => `<path class="d" d="${P.path(q[0])}"/>`).join('') + `<path class="f" d="${P.path(f)}"/>` + (isFinite(y) && Math.abs(y) < 5 ? `<circle class="p" cx="${P.X(x)}" cy="${P.Y(y)}" r="8"/>` : ''), `رسم ${nm}`); o.innerHTML = `<span><bdi dir="ltr">${nm}</bdi> عند ${n(x, 1)} يساوي <b>${isFinite(y) ? n(y, 4) : 'غير معرّفة'}</b></span>`; };
    shell(box, chips(F.map(f => `<bdi dir="ltr">${f[0]}</bdi>`), k => { i = k; draw(); }), g, slider(v => `<bdi dir="ltr">x = ${n(v, 1)}</bdi>`, -3, 3, .1, x, v => { x = Math.abs(v) < 1e-9 ? 0 : v; draw(); }), o); draw();
  },
  between(box) {
    let b = 1; const P = plane(-3.4, 4.2, -1, 11), f = x => x + 6, h = x => x * x, A = x => x * x / 2 + 6 * x - x ** 3 / 3, g = el('<div></div>'), o = el('<div class="out" aria-live="polite"></div>');
    const draw = () => { g.innerHTML = P.svg(`<path class="area" d="${P.between(f, h, -2, b)}"/>` + P.axes([-2, 2, 3], [6]) + `<path class="f" d="${P.path(f)}"/><path class="h" d="${P.path(h)}"/><path d="M${P.X(b)} ${P.Y(f(b))}V${P.Y(h(b))}" stroke="var(--ink)" stroke-width="3"/><text class="big" x="${P.X(.25)}" y="${P.Y(9.2)}">y = x + 6</text><text class="big" x="${P.X(3.05) + 14}" y="${P.Y(4.5)}">y = x²</text>`, 'المساحة بين x زائد 6 و x تربيع'); o.innerHTML = `<span>طول الشريحة <b>${n(f(b) - h(b), 2)}</b></span><span>المساحة من −2 <b>${n(A(b) - A(-2), 2)}</b> من أصل ${n(125 / 6, 2)}</span>`; };
    shell(box, g, slider(v => `حتى <bdi dir="ltr">x = ${n(v, 1)}</bdi>`, -2, 3, .1, b, v => { b = v; draw(); }), o); draw();
  },
  pint(box) {
    let p = 2, e = 1; const P = plane(0, 10, -.16, 1.25), g = el('<div></div>'), o = el('<div class="out" aria-live="polite"></div>');
    const I = b => Math.abs(p - 1) < 1e-9 ? Math.log(b) : (1 - b ** (1 - p)) / (p - 1);
    const draw = () => { const b = 10 ** e, f = x => x ** -p, z = Math.min(b, 10); g.innerHTML = P.svg(`<path class="area" d="${P.between(f, () => 0, 1, z)}"/>` + P.axes([1, 3, 5, 7, 9]) + `<path class="f" d="${P.path(f, .8, 10)}"/><text class="big" x="420" y="70">y = 1 / x<tspan dy="-10" style="font-size:.7em">${p}</tspan></text>`, 'المساحة تحت 1 على x أس p'); o.innerHTML = `<span>المساحة من 1 إلى ${n(b, b < 10 ? 1 : 0)}: <b>${n(I(b))}</b></span><span>${p > 1 + 1e-9 ? `<b style="color:var(--link)">متقارب</b>، يوصل إلى ${n(1 / (p - 1))}` : '<b style="color:var(--hot)">متباعد</b>، يكبر بلا حد'}</span>`; };
    shell(box, el('<p class="cap">غيّر p وكبّر b، وشوف متى توقف المساحة عند رقم.</p>'), g, slider(v => `<bdi dir="ltr">p = ${n(v, 1)}</bdi>`, .5, 3, .1, p, v => { p = Math.round(v * 10) / 10; draw(); }), slider(v => `<bdi dir="ltr">b = ${n(10 ** v, v < 1 ? 1 : 0)}</bdi>`, .1, 6, .1, e, v => { e = v; draw(); }), o); draw();
  },
};
}
