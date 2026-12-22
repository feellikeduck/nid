// شفق متحرك: يرسم على لوحة صغيرة جدًا وتتمدد على الشاشة، فيطلع ناعم وخفيف على البطارية
{
const c = document.getElementById('aurora'), g = c.getContext('2d'), W = 180, H = 110;
c.width = W; c.height = H;
// شريط لون عمودي لكل ستارة: خفيف فوق، مضيء تحت، ثم يختفي
const strip = stops => { const s = document.createElement('canvas'); s.width = 1; s.height = 64; const q = s.getContext('2d'), l = q.createLinearGradient(0, 0, 0, 64); stops.forEach(([at, col]) => l.addColorStop(at, col)); q.fillStyle = l; q.fillRect(0, 0, 1, 64); return s; };
const CURTAINS = [
  { s: strip([[0, 'rgba(150,70,255,0)'], [.4, 'rgba(150,70,255,.55)'], [.75, 'rgba(255,70,170,.6)'], [1, 'rgba(255,70,170,0)']]), y: 40, h: 58, sp: .11, ph: 4 },
  { s: strip([[0, 'rgba(40,120,255,0)'], [.45, 'rgba(30,140,255,.55)'], [.8, 'rgba(0,220,220,.7)'], [1, 'rgba(0,220,220,0)']]), y: 58, h: 62, sp: .16, ph: 2 },
  { s: strip([[0, 'rgba(0,200,150,0)'], [.5, 'rgba(0,210,140,.6)'], [.85, 'rgba(70,255,150,.85)'], [1, 'rgba(70,255,150,0)']]), y: 72, h: 60, sp: .13, ph: 0 },
];
const draw = t => {
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  for (const k of CURTAINS) for (let x = 0; x < W; x++) {
    const u = x / W * 6.3, a = t * k.sp + k.ph;
    const y = k.y + 13 * Math.sin(u * .9 + a) + 6 * Math.sin(u * 2.3 - a * 1.4), rays = .62 + .24 * Math.sin(u * 7 + a * 2.2) + .14 * Math.sin(u * 17 - a * 3);
    g.globalAlpha = Math.max(0, rays * (.6 + .4 * Math.sin(u * .7 - a * .8)));
    const h = k.h * (.8 + .3 * Math.sin(u * 3.1 + a)); g.drawImage(k.s, x, y - h, 1, h);
  }
};
const calm = matchMedia('(prefers-reduced-motion:reduce)'); let last = 0;
const loop = now => { requestAnimationFrame(loop); if (calm.matches || document.hidden || now - last < 40 || scrollY > innerHeight * 1.5) return; last = now; draw(now / 1000 + 20); };
draw(20); requestAnimationFrame(loop);
// يهدأ كل ما نزلت حتى يبقى النص واضح
const dim = () => { c.style.opacity = Math.max(.3, 1 - scrollY / innerHeight * .9); };
addEventListener('scroll', dim, { passive: true }); dim();
}
