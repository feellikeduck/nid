{
const R = String.raw, app = document.getElementById('app');
const { LESSONS, UNITS, TF, EX, CARDS, WIDGETS } = window;
const EN = { '1-1': 'Local linear & quadratic approximation', '1-2': 'Maclaurin polynomials', '1-3': 'Taylor polynomials', '1-4': 'The nth remainder', '2-1': 'Antiderivatives & integration formulas', '2-2': 'Properties of the indefinite integral', '2-3': 'Integral curves & initial-value problems', '3-1': 'Integration by substitution', '3-2': 'Integration by parts', '3-3': 'Integrating trigonometric functions', '3-4': 'Trigonometric substitution', '3-5': 'Partial fractions', '3-6': 'Integral tables & special substitutions', '4-1': 'Hyperbolic functions', '4-2': 'Hyperbolic identities & derivatives', '4-3': 'Inverse hyperbolic functions', '4-4': 'Hanging cables (catenary)', '5-1': 'Sigma notation', '5-2': 'Area as a limit', '5-3': 'The definite integral', '5-4': 'Fundamental Theorem of Calculus, Part 1', '5-5': 'Mean-Value Theorem for Integrals & FTC Part 2', '5-6': 'Definite integrals by substitution', '5-7': 'The natural logarithm as an integral', '5-8': 'Area between two curves', '5-9': 'Chapter 6 review', '6-1': 'Improper integrals: infinite intervals', '6-2': 'Improper integrals: infinite discontinuities', '6-3': 'Comparison theorem' };
const by = id => LESSONS.find(l => l.id === id);

/* تنسيق الرياضيات */
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tex = (s, block) => { if (!window.katex) return `<code class="m">${esc(s)}</code>`; return katex.renderToString((block ? R`\displaystyle ` : '') + s, { throwOnError: false, strict: false }); };
// كل جملة رياضية مستقلة تنزل سطر لحالها على الجوال بدل ما تنكسر من النص
const bal = s => { let d = 0; for (const c of s) { if (c === '{') d++; if (c === '}') d--; if (d < 0) return false; } return !d && (s.match(/\\left/g) || []).length === (s.match(/\\right(?!arrow)/g) || []).length; };
const eq = s => { if (!s) return ''; const p = s.includes('\\begin') ? [s] : s.split(/\\qquad|\\;,\\quad|\\;;\\quad/); return `<div class="eq">${p.length > 1 && p.every(bal) ? p.map(x => `<span class="pc">${tex(x.trim().replace(/,$/, ''), 1)}</span>`).join('') : tex(s, 1)}</div>`; };
const txt = s => s.split('$').map((p, i) => i % 2 ? `<span class="m${p.length < 34 ? ' nw' : ''}">${tex(p)}</span>` : p).join('');
const ansTex = a => a === 'div' ? '<p>متباعد <bdi dir="ltr">(diverges)</bdi></p>' : eq(a);

/* الحركة: قصيرة، ease-out، وتلغي الإزاحة إذا الجهاز مضبوط على تقليل الحركة */
const EASE = 'cubic-bezier(.23,1,.32,1)', calm = matchMedia('(prefers-reduced-motion:reduce)');
const enter = (els, { x = 0, y = 0, s = 1, gap = 0, ms = 240 } = {}) => [].concat(els).forEach((e, i) => e?.animate?.([{ opacity: 0, transform: calm.matches ? 'none' : `translate(${x}px,${y}px) scale(${s})` }, { opacity: 1, transform: 'none' }], { duration: ms, delay: Math.min(i, 8) * gap, easing: EASE, fill: 'backwards' }));
const shake = e => calm.matches || e.animate([0, -5, 5, -3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 260, easing: 'ease-out' });

/* أرقام الصفحات */
const { PG, rng, inFiles } = PAGES;
const pgTag = r => r ? `<span class="pg">ص ${rng(...r)}</span>` : '';
const unitPages = u => { const g = []; LESSONS.filter(l => l.u === u).flatMap(l => [PG[l.id].read, PG[l.id].pr]).filter(Boolean).map(r => [...r]).sort((a, b) => a[0] - b[0]).forEach(r => { const l = g[g.length - 1]; if (l && r[0] <= l[1] + 1) l[1] = Math.max(l[1], r[1]); else g.push(r); }); return g.map(r => rng(...r)).join('، و'); };

/* الحفظ */
const KEY = 'calc-study-v1'; let S = { done: [], last: '' };
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

const STAR = '<span class="tag">سؤال مهم</span>', PEN = '<span class="tag">معلّم بالقلم</span>';
const mark = s => s === 1 ? STAR : s === 2 ? PEN : '';
const rule = r => `<div class="rule"><div class="n"><span>${txt(r[0])}</span>${r[2] ? '<span class="tag">مهم</span>' : ''}${r[3] ? '<span class="tag">إضافة</span>' : ''}</div>${eq(r[1])}</div>`;

/* الجداول الجاهزة */
const INT = CARDS.slice(0, 13);
const tbl = (h, rows) => `<div class="tblw"><table><thead><tr>${h.map(x => `<th>${txt(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${txt(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const TABLES = {
  int: ['جدول التكامل الأساسي', () => `<p class="tag">سؤال مهم، احفظه كامل</p><div class="two">${[[R`\int dx`, 'x+C'], ...INT].map(p => `<div class="pair"><span>${tex(p[0], 1)}</span><span>${tex(p[1], 1)}</span></div>`).join('')}</div>`],
  liate: ['ترتيب LIATE لاختيار u', () => tbl(['الحرف', 'النوع', 'مثال'], [['L', 'لوغاريتم (Logarithmic)', R`$\ln x$`], ['I', 'مثلثية عكسية (Inverse trig)', R`$\tan^{-1}x$`], ['A', 'جبرية (Algebraic)', R`$x^2,\ 3x$`], ['T', 'مثلثية (Trigonometric)', R`$\sin x$`], ['E', 'أسية (Exponential)', R`$e^x$`]]) + '<p class="note">اللي يجي أول في القائمة هو u، والثاني dv.</p>'],
  trig: ['وش أسوي حسب الأس؟', () => `<p>لتكامل ${txt(R`$\int\sin^mx\cos^nx\,dx$`)}</p>` + tbl(['الحالة', 'الخطوة', 'التعويض'], [[R`$n$ فردي`, R`اسحب $\cos x$ وحوّل الباقي بـ $\cos^2x=1-\sin^2x$`, R`$u=\sin x$`], [R`$m$ فردي`, R`اسحب $\sin x$ وحوّل الباقي بـ $\sin^2x=1-\cos^2x$`, R`$u=\cos x$`], ['الاثنان زوجي', 'استخدم نصف الزاوية', '']]) + `<p class="note">لتكامل ${txt(R`$\int\tan^mx\sec^nx\,dx$`)}</p>` + tbl(['الحالة', 'الخطوة', 'التعويض'], [[R`$n$ زوجي`, R`اسحب $\sec^2x$ وحوّل الباقي بـ $\sec^2x=\tan^2x+1$`, R`$u=\tan x$`], [R`$m$ فردي`, R`اسحب $\sec x\tan x$ وحوّل الباقي بـ $\tan^2x=\sec^2x-1$`, R`$u=\sec x$`], [R`$m$ زوجي و$n$ فردي`, R`حوّل الكل إلى $\sec x$ واستخدم الاختزال`, '']])],
  sub: ['جدول التعويض المثلثي', () => '<p class="tag">سؤال مهم</p>' + tbl(['الشكل', 'التعويض', R`شرط $\theta$`, 'يصير'], [[R`$\sqrt{a^2-x^2}$`, R`$x=a\sin\theta$`, R`$-\frac\pi2\le\theta\le\frac\pi2$`, R`$a^2\cos^2\theta$`], [R`$\sqrt{a^2+x^2}$`, R`$x=a\tan\theta$`, R`$-\frac\pi2<\theta<\frac\pi2$`, R`$a^2\sec^2\theta$`], [R`$\sqrt{x^2-a^2}$`, R`$x=a\sec\theta$`, R`$0\le\theta<\frac\pi2$ إذا $x\ge a$، و$\frac\pi2<\theta\le\pi$ إذا $x\le-a$`, R`$a^2\tan^2\theta$`]])],
  hyp: ['المجال والمدى', () => tbl(['الدالة', 'المجال', 'المدى'], [[R`$\cosh x$`, R`$(-\infty,\infty)$`, R`$[1,\infty)$`], [R`$\sinh x$`, R`$(-\infty,\infty)$`, R`$(-\infty,\infty)$`], [R`$\tanh x$`, R`$(-\infty,\infty)$`, R`$(-1,1)$`], [R`$\coth x$`, R`$x\ne0$`, R`$(-\infty,-1)\cup(1,\infty)$`], [R`$\operatorname{sech}x$`, R`$(-\infty,\infty)$`, R`$(0,1]$`], [R`$\operatorname{csch}x$`, R`$x\ne0$`, R`$y\ne0$`]])],
};

/* مثال بخطوات */
const exPage = key => { const [id, k] = key.split(':'), p = PG[id].ex[k]; return p ? pgTag([p, p]) : ''; };
const exHTML = (e, key) => `<article class="ex" data-ex="${key}"><h3><span>${e.n}</span>${mark(e.s)}${exPage(key)}</h3><div class="q">${txt(e.q)}</div><ol class="steps"></ol><div class="acts"><button class="btn soft" type="button" data-next>ابدأ الحل</button><button class="btn plain" type="button" data-prev hidden>ارجع خطوة</button><button class="btn plain" type="button" data-all>الحل كامل</button></div></article>`;
const step = s => `<li>${s[0] ? `<p>${txt(s[0])}</p>` : ''}${eq(s[1])}</li>`;
app.addEventListener('click', ev => {
  const b = ev.target.closest('[data-next],[data-all],[data-prev]'); if (!b) return;
  const box = b.closest('.ex'), [id, i] = box.dataset.ex.split(':'), st = by(id).ex[i].st, ol = box.querySelector('.steps');
  const $ = k => box.querySelector(`[data-${k}]`), had = ol.children.length;
  if (b === $('prev')) ol.lastElementChild.remove();
  else if (b === $('next') && had === st.length) ol.replaceChildren();
  else { const to = b === $('all') ? st.length : had + 1; ol.insertAdjacentHTML('beforeend', st.slice(had, to).map(step).join('')); enter([...ol.children].slice(had), { y: 8, gap: 45 }); }
  const n = ol.children.length, end = n === st.length;
  $('next').textContent = !n ? 'ابدأ الحل' : end ? 'أخفِ الحل' : `الخطوة التالية (${n} من ${st.length})`;
  $('all').hidden = end; $('prev').hidden = !n;
  if (b.hidden) $('next').focus({ preventScroll: true });
});

/* سؤال يفتح جوابه */
let POOL = [];
const item = (no, q, a, hint, tag) => { POOL.push([a, hint]); return `<details class="item" data-i="${POOL.length - 1}"><summary>${no ? `<span class="no">${no}</span>` : ''}<span class="qq">${q}${tag ? ' ' + tag : ''}</span></summary></details>`; };
app.addEventListener('toggle', ev => { const d = ev.target; if (!d.matches?.('.item') || !d.open || d.children.length > 1) return; const [a, h] = POOL[d.dataset.i]; d.insertAdjacentHTML('beforeend', `<div class="ans">${h ? `<p class="hint">التعويض: <span class="m">${tex(h)}</span></p>` : ''}${typeof a === 'function' ? a() : ansTex(a)}</div>`); }, true);
const tfItem = t => item('', txt(t[2]), () => `<p><b>${t[3] ? 'صح' : 'خطأ'}.</b> ${txt(t[4])}</p>`);
const exItem = e => item(e[0], `<span class="m">${tex(e[1], 1)}</span>`, e[2], e[3]);
const STEP = 12;
const pageList = (host, items) => { let i = 0; const btn = document.createElement('button'); btn.className = 'btn soft'; btn.type = 'button'; const more = k => { btn.insertAdjacentHTML('beforebegin', items.slice(i, i + k).map(f => f()).join('')); i += k; btn.hidden = i >= items.length; btn.textContent = `اعرض الباقي (${items.length - i})`; }; btn.onclick = () => more(1e9); host.append(btn); more(STEP); };

/* الصفحات */
const ARR = { b: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>', f: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>' };
const pages = {
  home() {
    const nx = by(S.last) || LESSONS[0], total = LESSONS.length;
    app.innerHTML = `<section class="hero"><div class="wrap hero-in"><div><h1>مذاكرة التفاضل والتكامل</h1><p>${total} درسًا من ورقك. في كل درس: الفكرة، القانون، أمثلة محلولة خطوة خطوة، وتمارين بأجوبتها.</p><a class="btn on-field" href="#l-${nx.id}">${S.last ? 'كمّل: ' + nx.t : 'ابدأ أول درس'}</a></div><div data-w="riemann"></div></div></section>
    <div class="quick"><div class="wrap"><a href="#method">أي طريقة تكامل أستخدم؟</a><a href="#star">الأسئلة المعلّمة «مهم»</a><a href="#coverage">وش ناقص من الورق؟</a></div></div>
    <div class="wrap">${UNITS.map(u => { const ls = LESSONS.filter(l => l.u === u.n), d = ls.filter(l => S.done.includes(l.id)).length; return `<section class="unit" id="u${u.n}"><div><span class="g m">${tex(u.g)}</span><h2>${u.t}</h2><p class="d">${u.d}</p><p class="pgs">بالمذكرة: ص ${unitPages(u.n)}</p><p class="count">خلصت ${d} من ${ls.length}</p></div><ul class="rows">${ls.map(l => { const ok = S.done.includes(l.id), st = l.ex.some(e => e.s === 1) || l.rules.some(r => r[2]); return `<li><a href="#l-${l.id}"><span class="dot ${ok ? 'ok' : ''}" role="img" aria-label="${ok ? 'خلصته' : 'باقي'}"></span><span class="t">${l.t}<small>${PG[l.id].read ? 'ص ' + rng(...PG[l.id].read) : PG[l.id].pr ? 'تمارينه ص ' + rng(...PG[l.id].pr) : 'مو موجود بالمذكرة'}</small></span>${st ? '<span class="star">فيه مهم</span>' : l.add ? '<span class="star">إضافة</span>' : ''}</a></li>`; }).join('')}</ul></section>`; }).join('')}</div><div style="height:40px"></div>`;
  },
  lesson(id) {
    const l = by(id); if (!l) return pages.home();
    S.last = id; save();
    const i = LESSONS.indexOf(l), nx = LESSONS[i + 1], pv = LESSONS[i - 1], P = PG[id], tf = TF.filter(t => t[0] === id), T = TABLES[l.table];
    const pr = [...(l.man || []).map(m => () => item(m[0], txt(m[1]), m[2], '', m[3] === 2 ? PEN : '')), ...[].concat(l.set || []).flatMap(k => EX[k].map(e => () => exItem(e)))];
    app.innerHTML = `<header class="lhead"><div class="wrap narrow"><a href="#u${l.u}">الوحدة ${l.u}: ${UNITS[l.u - 1].t}</a><h1>${l.t}</h1><p class="en">${EN[id]}</p>
      <div class="where">${P.read ? `<p><b>الشرح بالمذكرة: ص ${rng(...P.read)}</b><span>${inFiles(...P.read)}</span></p>` : `<p><b>${P.pr ? 'صفحات الشرح ناقصة من المذكرة' : 'هذا الدرس مو موجود بالمذكرة'}</b></p>`}${P.pr ? `<p><b>التمارين: ص ${rng(...P.pr)}${P.also ? `، و<bdi>${P.also}</bdi>` : ''}</b><span>${inFiles(...P.pr)}${P.also ? '، و' + inFiles(P.also, P.also) : ''}</span></p>` : ''}</div></div></header>
    <nav class="lnav" aria-label="التنقل بين الدروس"><div class="wrap narrow">${pv ? `<a class="btn soft" href="#l-${pv.id}" aria-label="الدرس السابق: ${pv.t}">${ARR.b}<span>السابق</span></a>` : `<span class="btn soft off">${ARR.b}<span>السابق</span></span>`}<select id="jump" aria-label="انتقل إلى درس">${UNITS.map(u => `<optgroup label="الوحدة ${u.n}: ${u.t}">${LESSONS.filter(x => x.u === u.n).map(x => `<option value="${x.id}" ${x === l ? 'selected' : ''}>${LESSONS.indexOf(x) + 1}. ${x.t}</option>`).join('')}</optgroup>`).join('')}</select>${nx ? `<a class="btn soft" href="#l-${nx.id}" aria-label="الدرس التالي: ${nx.t}"><span>التالي</span>${ARR.f}</a>` : `<span class="btn soft off"><span>التالي</span>${ARR.f}</span>`}</div></nav>
    <div class="wrap narrow lbody">
      <div class="chips secs">${[['s-idea', 'الفكرة', 1], ['s-rules', 'القوانين', 1], ['s-ex', 'الأمثلة', l.ex.length], ['s-qc', 'تأكد', l.qc], ['practice', 'التمارين', pr.length]].filter(x => x[2]).map(x => `<button class="chip" type="button" data-to="${x[0]}">${x[1]}</button>`).join('')}</div>
      ${l.add ? `<p class="addnote"><b>إضافة.</b> ${txt(l.add)}</p>` : ''}
      <section class="sec" id="s-idea"><h2>الفكرة ${pgTag(P.read)}</h2><p class="idea">${txt(l.idea)}</p></section>
      ${l.w ? `<section class="sec"><h2>جرّب بنفسك</h2><div data-w="${l.w}"></div></section>` : ''}
      <section class="sec" id="s-rules"><h2>القوانين ${pgTag(P.read)}</h2>${l.rules.map(rule).join('')}</section>
      ${T ? `<section class="sec"><h2>${T[0]}</h2>${T[1]()}</section>` : ''}
      ${l.how ? `<section class="sec"><h2>كيف تحل</h2><ol class="how">${l.how.map(h => `<li>${txt(h)}</li>`).join('')}</ol></section>` : ''}
      ${l.note ? `<p class="note">${txt(l.note)}</p>` : ''}
      ${l.warn ? `<section class="warn"><h2>انتبه</h2><ul>${l.warn.map(h => `<li>${txt(h)}</li>`).join('')}</ul></section>` : ''}
      ${l.ex.length ? `<section class="sec" id="s-ex"><h2>أمثلة محلولة</h2><p>حاول قبل ما تفتح الخطوة.</p>${l.ex.map((e, k) => exHTML(e, id + ':' + k)).join('')}</section>` : ''}
      ${l.qc ? `<section class="sec" id="s-qc"><h2>تأكد إنك فهمت ${pgTag(P.qc)}</h2><p>جاوب بنفسك ثم اضغط السؤال.</p>${l.qc.map(q => item('', txt(q[0]), q[2] ? () => `<p>${q[1]}</p>` : q[1])).join('')}</section>` : ''}
      ${tf.length ? `<section class="sec"><h2>صح ولا خطأ؟</h2>${tf.map(tfItem).join('')}</section>` : ''}
      ${pr.length ? `<section class="sec" id="practice"><h2>تمارين الورق ${pgTag(P.pr)}</h2><p>اضغط التمرين يطلع لك الجواب${(l.set ? '، ومعه التعويض إذا احتاج' : '')}.</p></section>` : ''}
      <div class="end"><button class="btn" type="button" id="done"></button>${pv ? `<a class="btn soft" href="#l-${pv.id}">السابق: ${pv.t}</a>` : ''}${nx ? `<a class="btn soft" href="#l-${nx.id}">التالي: ${nx.t}</a>` : '<a class="btn soft" href="#quiz">اختبر نفسك</a>'}</div>
    </div>`;
    if (pr.length) pageList(document.getElementById('practice'), pr);
    const b = document.getElementById('done'), lab = () => { b.textContent = S.done.includes(id) ? 'خلصته، ألغِ العلامة' : 'خلصت الدرس'; b.classList.toggle('soft', S.done.includes(id)); }; lab();
    b.onclick = () => { S.done = S.done.includes(id) ? S.done.filter(x => x !== id) : [...S.done, id]; save(); lab(); enter(b, { s: .96, ms: 180 }); };
    document.getElementById('jump').onchange = ev => { location.hash = 'l-' + ev.target.value; };
    app.querySelectorAll('[data-to]').forEach(c => c.onclick = () => document.getElementById(c.dataset.to).scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }));
  },
  star() {
    const sec = s => UNITS.map(u => { const ls = LESSONS.filter(l => l.u === u.n).map(l => ({ l, r: s === 1 ? l.rules.filter(r => r[2]) : [], t: s === 1 && ['int', 'sub'].includes(l.table) ? TABLES[l.table] : null, e: l.ex.map((e, k) => [e, k]).filter(([e]) => e.s === s), m: s === 2 ? (l.man || []).filter(m => m[3] === 2) : [] })).filter(x => x.r.length + x.e.length + x.m.length); return ls.map(x => `<section class="sec"><h2><a href="#l-${x.l.id}">${x.l.t}</a></h2>${x.r.map(rule).join('')}${x.t ? x.t[1]() : ''}${x.e.map(([e, k]) => exHTML(e, x.l.id + ':' + k)).join('')}${x.m.map(m => item(m[0], txt(m[1]), m[2])).join('')}</section>`).join(''); }).join('');
    app.innerHTML = `<div class="wrap narrow"><div class="phead"><h1>المهم</h1><p>كل اللي معلّم في ورقك، مجموع في مكان واحد. تذكّر: مكتوب في الورق نفسه إن هذي مو كل المسائل المهمة، فلا تكتفِ فيها.</p><div id="sw" class="chips" style="margin-top:16px"><button class="chip" type="button" aria-pressed="true">سؤال مهم</button><button class="chip" type="button" aria-pressed="false">معلّم بالقلم</button></div></div><div id="sl"></div><div class="end"></div></div>`;
    const sl = document.getElementById('sl'), sw = [...document.getElementById('sw').children];
    sw.forEach((b, i) => b.onclick = () => { sw.forEach(x => x.setAttribute('aria-pressed', x === b)); sl.innerHTML = sec(i + 1); }); sl.innerHTML = sec(1);
  },
  formulas() {
    app.innerHTML = `<div class="wrap narrow"><div class="phead"><h1>كل القوانين</h1><p>ابحث باسم القانون أو الدرس، بالعربي أو الإنجليزي.</p><input class="search" type="search" placeholder="مثال: أجزاء، تايلور، sin" aria-label="ابحث في القوانين"></div><div id="fl"></div><p id="none" class="sec" hidden>ما لقيت شي بهذا الاسم. جرّب كلمة أقصر.</p><div class="end"></div></div>`;
    const norm = s => s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[$\\{}]/g, ' ').replace(/(^|\s)ال/g, '$1');
    const fl = document.getElementById('fl');
    fl.innerHTML = LESSONS.map(l => `<section class="sec" data-k="${esc(norm(l.t + ' ' + EN[l.id] + ' ' + (l.table ? TABLES[l.table][0] : '')))}"><h2><a href="#l-${l.id}">${l.t}</a></h2>${l.rules.map(r => rule(r).replace('class="rule"', `class="rule" data-k="${esc(norm(r[0] + ' ' + r[1]))}"`)).join('')}${l.table ? `<div class="rule" data-k="${esc(norm(TABLES[l.table][0]))}">${TABLES[l.table][1]()}</div>` : ''}</section>`).join('');
    app.querySelector('.search').oninput = ev => { const q = norm(ev.target.value.trim()); let any = false; for (const s of fl.children) { const whole = s.dataset.k.includes(q); let vis = false; for (const r of s.querySelectorAll('.rule')) { const v = whole || r.dataset.k.includes(q); r.hidden = !v; vis ||= v; } s.hidden = !vis; any ||= vis; } document.getElementById('none').hidden = any; };
  },
  cards() {
    let q = CARDS.map((_, i) => i).sort(() => Math.random() - .5), back = false, known = 0, past = []; const total = q.length;
    app.innerHTML = `<div class="wrap narrow"><div class="phead"><h1>بطاقات الحفظ</h1><p>قل الجواب في بالك، ثم اضغط البطاقة. اللي ما تعرفه يرجع لك بعد شوي.</p></div><div class="bar"><i></i></div><div id="cb"></div></div>`;
    const cb = document.getElementById('cb'), bar = app.querySelector('.bar i');
    const draw = () => {
      bar.style.transform = `scaleX(${known / total})`;
      if (!q.length) { cb.innerHTML = `<p class="big">خلصت كل البطاقات، ${total} قانون.</p><div class="end"><button class="btn" type="button">من جديد</button><a class="btn soft" href="#quiz">اختبر نفسك</a></div>`; cb.querySelector('button').onclick = pages.cards; return; }
      const c = CARDS[q[0]];
      cb.innerHTML = `<button class="card ${back ? 'back' : ''}" type="button"><span class="eq">${tex(c[back ? 1 : 0], 1)}</span>${back ? '' : '<span>اضغط تشوف الجواب</span>'}</button><div class="end">${back ? '<button class="btn" type="button" data-k>عرفتها</button><button class="btn soft" type="button" data-r>أعيدها</button>' : ''}${past.length ? '<button class="btn plain" type="button" data-b>البطاقة السابقة</button>' : ''}</div>`;
      const bk = cb.querySelector('[data-b]'); if (bk) bk.onclick = () => { ({ q, known } = past.pop()); back = false; draw(); enter(cb.querySelector('.card'), { x: 28 }); };
      cb.querySelector('.card').onclick = () => { back = !back; draw(); enter(cb.querySelector('.card').firstElementChild, { s: .95, ms: 180 }); cb.querySelector('.card').focus({ preventScroll: true }); };
      const mv = k => { past.push({ q: [...q], known }); const x = q.shift(); if (k) known++; else q.splice(Math.min(4, q.length), 0, x); back = false; draw(); enter(cb.querySelector('.card'), { x: -28 }); cb.querySelector('.card')?.focus({ preventScroll: true }); };
      if (back) { cb.querySelector('[data-k]').onclick = () => mv(1); cb.querySelector('[data-r]').onclick = () => mv(0); }
    }; draw();
  },
  quiz() {
    app.innerHTML = `<div class="wrap narrow"><div class="phead"><h1>اختبر نفسك</h1><p>10 أسئلة عشوائية كل مرة. اختر الوحدة.</p></div><ul class="rows" style="margin-top:12px">${UNITS.map(u => `<li><a href="#quiz-${u.n}"><span class="t">${u.t}</span></a></li>`).join('')}<li><a href="#quiz-0"><span class="t"><b>كل المادة</b></span></a></li></ul><div class="end"></div></div>`;
  },
  run(u) {
    const sh = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const ls = LESSONS.filter(l => !u || l.u === u);
    const varOf = s => (s.match(/d(\\theta|\\phi|[a-z])$/) || [])[1], mc = [];
    // الخيارات الغلط من نفس مجموعة التمارين ونفس المتغير حتى ما ينكشف الجواب
    const add = (arr, q, a, same, h) => arr.forEach(e => { const w = [...new Set(arr.filter(x => x !== e && a(x) !== a(e) && same(x, e)).map(a))]; if (w.length >= 3) mc.push(() => ({ q: q(e), a: a(e), o: sh([a(e), ...sh(w).slice(0, 3)]), h: h?.(e) })); });
    for (const l of ls) for (const k of [].concat(l.set || [])) add(EX[k], e => `<div class="eq">${tex(e[1], 1)}</div>`, e => e[2], (x, e) => varOf(x[1]) === varOf(e[1]) && x[1].startsWith('\\int_') === e[1].startsWith('\\int_'), e => e[3]);
    for (const id of ['4-2', '4-3']) { const l = by(id); if (ls.includes(l)) add(l.man.filter(m => m[1].startsWith('اشتق')), m => `<p>${txt(m[1])}</p>`, m => m[2], () => true); }
    if (!u || u === 1) {
      const p3 = [['e^x', R`1+x+\frac{x^2}2+\frac{x^3}6`], ['e^{-x}', R`1-x+\frac{x^2}2-\frac{x^3}6`], ['e^{2x}', R`1+2x+2x^2+\frac43x^3`], [R`\sin x`, R`x-\frac{x^3}6`], [R`\cos x`, R`1-\frac{x^2}2`], [R`\frac1{1-x}`, R`1+x+x^2+x^3`], [R`\frac1{1+x}`, R`1-x+x^2-x^3`], [R`\ln(1+x)`, R`x-\frac{x^2}2+\frac{x^3}3`], ['xe^x', R`x+x^2+\frac{x^3}2`]];
      const t2 = [[R`\ln x`, R`(x-1)-\tfrac12(x-1)^2`], [R`\frac1x`, R`1-(x-1)+(x-1)^2`], [R`\sqrt x`, R`1+\tfrac12(x-1)-\tfrac18(x-1)^2`], ['e^x', R`e+e(x-1)+\tfrac e2(x-1)^2`]];
      add(p3, m => `<p>كثيرة حدود ماكلورين ${txt('$p_3$')} للدالة ${txt(`$${m[0]}$`)}؟</p>`, m => m[1], () => true);
      add(t2, m => `<p>كثيرة حدود تايلور ${txt('$p_2$')} للدالة ${txt(`$${m[0]}$`)} عند ${txt('$x_0=1$')}؟</p>`, m => m[1], () => true);
    }
    const tf = TF.filter(t => ls.some(l => l.id === t[0])).map(t => () => ({ q: `<p>${txt(t[2])}</p>`, a: t[3] ? 'صح' : 'خطأ', o: ['صح', 'خطأ'], plain: 1, why: t[4] }));
    const nTf = Math.min(tf.length, 4), Q = sh([...sh(tf).slice(0, nTf), ...sh(mc).slice(0, 10 - nTf)]).map(f => f());
    let i = 0; const name = u ? UNITS[u - 1].t : 'كل المادة';
    const show = o => o === 'div' ? 'متباعد' : tex(o, 1);
    const go = d => { i += d; draw(); window.scrollTo(0, 0); enter(app.querySelector('.qbox'), { x: d > 0 ? -28 : 28 }); };
    const draw = () => {
      if (i === Q.length) { const ok = Q.filter(q => q.pick === q.a).length, skip = Q.filter(q => q.pick === undefined).length; app.innerHTML = `<div class="wrap narrow qbox"><div class="phead"><h1>${name}</h1></div><p class="score">${ok} من ${Q.length}</p><p>${skip ? `تركت ${skip} بدون جواب. ` : ''}${ok >= 8 ? 'ممتاز، انتقل للوحدة اللي بعدها.' : ok >= 5 ? 'جيد. راجع اللي غلطت فيه وأعد الاختبار.' : 'ارجع للدروس وحل الأمثلة خطوة خطوة، ثم أعد.'}</p><div class="end"><button class="btn" type="button" data-new>أسئلة جديدة</button><button class="btn soft" type="button" data-b>راجع إجاباتي</button><a class="btn soft" href="#${u ? 'u' + u : 'home'}">الدروس</a></div></div>`; app.querySelector('[data-new]').onclick = () => pages.run(u); app.querySelector('[data-b]').onclick = () => go(-Q.length); return; }
      const q = Q[i];
      app.innerHTML = `<div class="wrap narrow"><div class="phead"><h1>${name}</h1></div><div class="bar"><i style="transform:scaleX(${i / Q.length})"></i></div><p class="count" style="margin-top:12px">السؤال ${i + 1} من ${Q.length}</p><div class="qbox"><div class="big">${q.q}</div>${q.o.map(o => `<button class="opt" type="button" ${q.plain ? '' : 'dir="ltr"'}>${q.plain ? o : show(o)}</button>`).join('')}<div id="fb" aria-live="polite"></div></div><div class="end">${i ? '<button class="btn soft" type="button" data-b>السابق</button>' : ''}<button class="btn" type="button" data-f></button></div></div>`;
      const os = [...app.querySelectorAll('.opt')], f = app.querySelector('[data-f]'), last = i + 1 === Q.length;
      f.onclick = () => go(1); const b = app.querySelector('[data-b]'); if (b) b.onclick = () => go(-1);
      const mark = () => { const done = q.pick !== undefined, good = q.pick === q.a; f.textContent = last ? 'النتيجة' : done ? 'السؤال التالي' : 'تخطَّ السؤال'; f.classList.toggle('soft', !done); if (!done) return; os.forEach((x, k) => { x.disabled = true; x.classList.toggle('good', q.o[k] === q.a); x.classList.toggle('bad', !good && q.o[k] === q.pick); }); document.getElementById('fb').innerHTML = `<p class="big"><b>${good ? 'صح.' : 'غلط، الصحيح بالأخضر.'}</b> ${q.why ? txt(q.why) : q.h ? 'التعويض: <span class="m">' + tex(q.h) + '</span>' : ''}</p>`; };
      os.forEach((x, k) => x.onclick = () => { q.pick = q.o[k]; mark(); q.pick === q.a ? enter(x, { s: .97, ms: 200 }) : shake(x); enter(document.getElementById('fb'), { y: 6 }); f.focus({ preventScroll: true }); f.scrollIntoView({ block: 'nearest' }); });
      mark();
    }; draw();
  },
  method() {
    const M = [[R`شكل موجود في الجدول، أو يتبسط بالتوزيع أو القسمة`, R`\int\frac{t^2-2t^4}{t^4}dt`, 'كامل مباشرة', '2-2'], ['دالة ومشتقتها جنبها', R`\int2x(x^2+1)^{50}dx`, 'تعويض u', '3-1'], ['ضرب نوعين مختلفين، أو لوغاريتم أو دالة عكسية لحالها', R`\int x\cos x\,dx,\ \int\ln x\,dx`, 'الأجزاء', '3-2'], [R`قوى $\sin$ و$\cos$ أو $\tan$ و$\sec$`, R`\int\sin^4x\cos^5x\,dx`, 'شوف الأس الفردي', '3-3'], [R`جذر فيه $a^2$ و$x^2$`, R`\int\frac{dx}{x^2\sqrt{4-x^2}}`, 'تعويض مثلثي', '3-4'], [R`تربيعية كاملة $ax^2+bx+c$ ما تتحلل`, R`\int\frac x{x^2-4x+8}dx`, 'أكمل المربع', '3-4'], ['كثيرة حدود على كثيرة حدود', R`\int\frac{dx}{x^2+x-2}`, 'كسور جزئية (اقسم أول إذا درجة البسط أكبر أو تساوي)', '3-5'], [R`جذور برتب مختلفة`, R`\int\frac{\sqrt x}{1+\sqrt[3]x}dx`, R`$u=x^{1/n}$`, '3-6'], [R`كسر فيه $\sin x$ و$\cos x$ مع أرقام`, R`\int\frac{dx}{1-\sin x+\cos x}`, R`$u=\tan\frac x2$`, '3-6'], [R`فيه $\infty$، أو المقام يصير صفر داخل الفترة`, R`\int_1^{\infty}\frac{dx}{x^2}`, 'تكامل معتل، استخدم النهاية', '6-1']];
    app.innerHTML = `<div class="wrap narrow"><div class="phead"><h1>أي طريقة أستخدم؟</h1><p>امش على القائمة من فوق لتحت، ووقف عند أول وصف ينطبق على سؤالك.</p></div><div class="sec">${M.map(m => `<div class="rule"><p>${txt(m[0])}</p>${eq(m[1])}<a class="btn soft" href="#l-${m[3]}">${txt(m[2])}</a></div>`).join('')}</div><div class="end"></div></div>`;
  },
  coverage() {
    app.innerHTML = `<div class="wrap narrow"><div class="phead"><h1>وش ناقص من الورق؟</h1><p>قارنت أرقام الصفحات مع قائمة مواضيع المنهج اللي في ورقك، وهذا اللي لقيته.</p></div>
    <section class="sec"><h2>صفحات ناقصة وكمّلتها لك</h2><ul class="how"><li>الدوال الزائدية، صفحات 475 إلى 482: <a href="#l-4-2">المتطابقات والمشتقات</a> و<a href="#l-4-3">العكسية واللوغاريتم</a>.</li><li><a href="#l-5-7">اللوغاريتم الطبيعي كتكامل</a>: في الورق مقدمته بس.</li><li><a href="#l-6-3">اختبار المقارنة</a>: مذكور في المنهج ومو موجود في الورق.</li></ul><p class="note">هذي مكتوب عليها «إضافة». راجعها مع ملاحظات المحاضرة.</p></section>
    <section class="sec"><h2>أجوبة حليتها أنا</h2><p>الورق يعطي أجوبة أغلب أسئلة Quick Check فقط. أجوبة التمارين محلولة هنا، وتكاملات التمارين متحقق منها بالحساب العددي. ممكن شكل جوابك يختلف ويكون صحيح، لأن الفرق ثابت أو متطابقة.</p></section>
    <section class="sec"><h2>تمارين ما حطيتها</h2><ul class="how"><li>أسئلة «أثبت» و«اشرح بأسلوبك» (Writing) إلا المهم منها.</li><li>أسئلة تحتاج رسم بالآلة أو برنامج CAS.</li><li>الثلاثة تمارين اللي في أول صفحة عن المتسلسلات (54–56 من 9.6)، لأنها من درس قبل ومو في المنهج.</li></ul></section><div class="end"></div></div>`;
  },
};

/* التنقل */
let at = -1, keyed = false;
const route = () => {
  POOL = []; const h = location.hash.slice(1) || 'home'; let m, tab = 'home'; const was = at; at = LESSONS.findIndex(l => 'l-' + l.id === h);
  if (m = h.match(/^l-(\d-\d)$/)) pages.lesson(m[1]);
  else if (m = h.match(/^quiz-(\d)$/)) { pages.run(+m[1]); tab = 'quiz'; }
  else if (pages[h] && !['lesson', 'run'].includes(h)) { pages[h](); if (document.querySelector(`[data-tab="${h}"]`)) tab = h; else if (h === 'method' || h === 'coverage') tab = 'home'; }
  else pages.home();
  document.querySelectorAll('[data-tab]').forEach(a => a.dataset.tab === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  app.querySelectorAll('[data-w]').forEach(b => { WIDGETS[b.dataset.w](b, h === 'home' && !S.last && !calm.matches); });
  // الدرس التالي يدخل من اليسار والسابق من اليمين، وبدون حركة مع أسهم الكيبورد
  if (!keyed) { const b = app.querySelector('.lbody'); if (b) enter([app.querySelector('.lhead .wrap'), b], { x: was < 0 || at < 0 ? 0 : at > was ? -28 : 28, y: was < 0 ? 10 : 0 }); }
  keyed = false;
  const u = /^u\d$/.test(h) && document.getElementById(h); u ? u.scrollIntoView() : window.scrollTo(0, 0);
};
document.addEventListener('keydown', ev => {
  if (at < 0 || ev.altKey || ev.ctrlKey || ev.metaKey || ev.target.closest('input,select,textarea,.eq')) return;
  const to = LESSONS[at + (ev.key === 'ArrowLeft' ? 1 : ev.key === 'ArrowRight' ? -1 : NaN)]; if (to) { keyed = true; location.hash = 'l-' + to.id; }
});
window.addEventListener('hashchange', () => { route(); app.focus({ preventScroll: true }); });
route();
}
