import Lenis from '@studio-freight/lenis';

function initStoryM() { const items = document.querySelectorAll('#story-m .sm-steps li'); if (!items.length) return; if (!('IntersectionObserver' in window)) { items.forEach((i) => i.classList.add('in')); return; } const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' }); items.forEach((i) => io.observe(i)); }
export function initSite() {
  initStoryM();
(() => {
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav = document.querySelector('nav.top');
const bar = document.getElementById('bar');
const can = document.getElementById('can');
const story = document.getElementById('story');
const stage = document.getElementById('canstage');
const chapters = [...document.querySelectorAll('.chapter')];
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const lerp = (a, b, t) => a + (b - a) * t;

/* can poses per chapter: x in vw-ish fraction of stage width, scale, rotateZ deg, rotateY (sprite can only tilt) */
const poses = [
  { x: .2,   y: .02,  s: 1.15, rz: 8 },   // before: right, closer
  { x: -.16, y: 0,    s: 1.05, rz: -10 }, // control: left
  { x: -.16, y: 0,    s: 1.05, rz: -10 }, // buy: resolved at runtime to the product stage
  { x: -.16, y: 0,    s: 1.05, rz: -10 },
];
const phone = matchMedia('(max-width:900px)').matches, buyEl = document.getElementById('buy'), pinEl = document.querySelector('#canstage .pin');
if (phone) { // phone: text sits on top, can rides in the lower third
  poses[0] = { x: .2, y: .2, s: 1, rz: 8 };
  poses[1] = { x: -.2, y: .2, s: 1, rz: -10 };
}
const stageImg = document.querySelector('#buy .stage img'), canEl = document.getElementById('can');
function stagePose() { // where the can must sit to land on the product stage, in the stage's own frame
  const ir = stageImg.getBoundingClientRect(), pr = pinEl.getBoundingClientRect();
  const baseH = canEl.offsetHeight || (canEl.offsetWidth * 1200 / 461); // untransformed layout size
  const Hn = phone ? (pinEl.offsetHeight || H) : H;
  return { x: (ir.left + ir.width / 2 - (pr.left + pr.width / 2)) / W, y: (ir.top + ir.height / 2 - (pr.top + pr.height / 2)) / Hn, s: ir.height / baseH, rz: 0 };
}
let W = innerWidth, H = innerHeight;
function frame() {
  const r = story.getBoundingClientRect();
  let x, y, s, rz, p;
  if (phone) { // phone: same journey as desktop, but the pin ends when the product stage is centred; then the static stage can takes over
    const sr = stageImg.closest('.stage').getBoundingClientRect();
    const Hp = pinEl.offsetHeight || H; // the pinned frame is 100svh; innerHeight grows when the phone's address bar hides
    const total = Math.max(1, (sr.top - r.top) + sr.height / 2 - Hp / 2);
    p = clamp(-r.top / total, 0, 1);
    const stops = [0, .5, 1, 1.0001];
    if (p > stops[1]) poses[2] = stagePose();
    let i = 0; while (i < stops.length - 2 && p > stops[i + 1]) i++;
    const t = ease(clamp((p - stops[i]) / (stops[i + 1] - stops[i]), 0, 1));
    const a = poses[i], b = poses[i + 1];
    x = lerp(a.x, b.x, t) * W; y = lerp(a.y, b.y, t) * Hp; s = lerp(a.s, b.s, t); rz = lerp(a.rz, b.rz, t);
    const landed = -r.top >= total - 1;
    if (landed) { const sp = stagePose(); x = sp.x * W; y = sp.y * Hp; s = sp.s; rz = 0; }
    can.style.opacity = landed || r.top > H * .85 ? 0 : 1;
    stageImg.style.opacity = landed ? 1 : 0;
  } else { // desktop: land when the product stage is centred (the story keeps going below it), then hand over to the static stage can
    const sr = stageImg.closest('.stage').getBoundingClientRect();
    const total = Math.max(1, (sr.top - r.top) + sr.height / 2 - H / 2);
    p = clamp(-r.top / total, 0, 1);              // 0..1 through the pinned story
    const stops = [0, .5, 1, 1.0001];        // before → control → product stage
    if (p > stops[1]) poses[2] = stagePose();
    let i = 0; while (i < stops.length - 2 && p > stops[i + 1]) i++;
    const t = ease(clamp((p - stops[i]) / (stops[i + 1] - stops[i]), 0, 1));
    const a = poses[i], b = poses[i + 1];
    x = lerp(a.x, b.x, t) * W; y = lerp(a.y, b.y, t) * H; s = lerp(a.s, b.s, t); rz = lerp(a.rz, b.rz, t);
    const landed = -r.top >= total - 1;
    if (landed) { const sp = stagePose(); x = sp.x * W; y = sp.y * H; s = sp.s; rz = 0; }
    can.style.opacity = landed ? 0 : 1;
    stageImg.style.opacity = landed ? 1 : 0;
  }
  const tilt = reduce ? 0 : Math.sin(p * Math.PI * 2) * 3;
  can.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${rz + tilt}deg) scale(${s})`;
  stage.style.opacity = 1; story.classList.toggle('on', r.top < H * .85);
  nav.classList.toggle('solid', scrollY > 40);
  bar.style.transform = `scaleX(${clamp(scrollY / (document.documentElement.scrollHeight - H), 0, 1)})`;
  chapters.forEach(c => { const cr = c.getBoundingClientRect(); c.classList.toggle('on', phone ? cr.top <= H * .08 && cr.bottom > H * .3 : cr.top < H * .7 && cr.bottom > H * .3); });
}
let ticking = false;
let lenis = null;
if (!reduce && typeof Lenis === 'function' && matchMedia('(pointer:fine)').matches) {
  lenis = new Lenis({ lerp: .09, wheelMultiplier: .9, smoothTouch: false });
  const loop = t => { lenis.raf(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  lenis.on('scroll', frame);
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const el = document.querySelector(a.getAttribute('href')); if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: a.hash === '#top' ? 0 : -72, duration: 1.4 }); } }));
}
addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(() => { frame(); ticking = false; }); ticking = true; } }, { passive: true });
/* heading + row reveals */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
document.querySelectorAll('.rv:not(#hero h1), .ing article, footer, .banner').forEach(el => io.observe(el));
/* formula explorer */
const ftabs = [...document.querySelectorAll('#formula [role="tab"]')], fpans = [...document.querySelectorAll('#formula [role="tabpanel"]')], fbar = document.querySelector('#formula .bar i');
let fi = 0, ftimer = null, fauto = true;
function fshow(n) { fi = n; ftabs.forEach((t, i) => t.setAttribute('aria-selected', i === n)); fpans.forEach((p, i) => p.classList.toggle('on', i === n)); fbar.style.transition = 'none'; fbar.style.width = '0'; requestAnimationFrame(() => requestAnimationFrame(() => { fbar.style.transition = fauto ? 'width 4.5s linear' : 'none'; fbar.style.width = fauto ? '100%' : '0'; })); }
function fplay() { clearInterval(ftimer); if (fauto && !reduce) ftimer = setInterval(() => fshow((fi + 1) % ftabs.length), 4500); }
ftabs.forEach((t, i) => t.addEventListener('click', () => { fauto = false; clearInterval(ftimer); fshow(i); }));
const fio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fshow(fi); fplay(); } else clearInterval(ftimer); }), { threshold: .35 });
fio.observe(document.querySelector('#formula .fx'));
/* mobile menu */
const burger = document.querySelector('.burger'), menu = document.getElementById('menu');
const setMenu = o => { document.body.classList.toggle('menu-open', o); menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); if (lenis) o ? lenis.stop() : lenis.start(); };
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.querySelectorAll('.rv:not(#hero h1)').forEach(h => { if (!h.querySelector('.ln')) { const words = h.textContent.trim().split(/\s+/); h.innerHTML = '<span class="ln"><em>' + words.join(' ') + '</em></span>'; } });
document.querySelectorAll('.ing article').forEach((a, i) => a.style.transitionDelay = (i % 7) * 60 + 'ms');
/* philosophy parallax */
/* manifesto word fill */

document.querySelectorAll('#manifesto li').forEach((li, i) => { li.style.transitionDelay = (i % 4) * 90 + 'ms'; io.observe(li); });

function manifesto() {}
/* benefits scroll-spy */
const bl = [...document.querySelectorAll('#blist li')], bcur = document.getElementById('bcur');
function benefits() { let best = 0, bd = 1e9; bl.forEach((li, i) => { const r = li.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - H * .5); if (d < bd) { bd = d; best = i; } }); bl.forEach((li, i) => li.classList.toggle('on', i === best)); bcur.textContent = String(best + 1).padStart(2, '0'); }
document.querySelectorAll('#compare tbody tr').forEach((tr, i) => { tr.style.transitionDelay = i * 70 + 'ms'; io.observe(tr); });
const ph = document.getElementById('philosophy'), phImg = ph ? ph.querySelector('img') : null;
function parallax() { if (!ph || !phImg) return; const r = ph.getBoundingClientRect(); const t = clamp((H - r.top) / (H + r.height), 0, 1); phImg.style.transform = reduce ? 'none' : `scale(${lerp(1.12, 1.0, t)}) translateY(${lerp(-3, 3, t)}%)`; }
const bans = [...document.querySelectorAll('.banner')].map(b => ({ el: b, img: b.querySelector('img') }));
const pc = document.querySelector('#product .canwrap'), ps = document.getElementById('product');
function banners() {
  if (innerWidth <= 900) return;
  if (reduce) return;
  bans.forEach(({ el, img }) => { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return; const t = clamp((H - r.top) / (H + r.height), 0, 1); img.style.transform = `scale(1.04) translateY(${lerp(-1.5, 1.5, t)}%)`; });
  if (!ps || !pc) return;
  const r = ps.getBoundingClientRect(); if (r.bottom > 0 && r.top < H && innerWidth > 900) { const t = clamp((H - r.top) / (H + r.height), 0, 1); pc.style.transform = `translateY(calc(-50% + ${lerp(-40, 40, t)}px)) rotate(${lerp(18, 8, t)}deg)`; }
}
const extra = () => { parallax(); manifesto(); benefits(); banners(); };
addEventListener('scroll', extra, { passive: true }); if (lenis) lenis.on('scroll', extra); extra();
addEventListener('resize', () => { W = innerWidth; H = innerHeight; frame(); });
frame();
document.getElementById('hero').classList.add('on');
requestAnimationFrame(() => requestAnimationFrame(() => { document.body.classList.add('ready'); document.querySelector('#hero h1').classList.add('in'); }));

/* order panel (front-end only) */
// checkout is handled by the OrderPanel React component
(document.getElementById('pincheck')||{addEventListener(){}}).addEventListener('click', () => {
  const v = document.getElementById('pin').value.trim(), m = document.getElementById('pinmsg');
  if (!/^\d{6}$/.test(v)) { m.textContent = 'Enter a 6-digit PIN code.'; return; }
  m.textContent = /^38\d{4}$/.test(v) ? `Delivery is available to ${v}. Estimated delivery time is shown at checkout.` : `We don't deliver to ${v} yet. Ahmedabad PIN codes start with 38.`;
});
})();

(() => {
const nav = document.querySelector('nav.top.sn');
const lightSecs = () => [...document.querySelectorAll('#session, #anyhour, #distribute, .pdp-page #buy, #site-footer')];
function tone() { const y = scrollY + 40; let light = false; lightSecs().forEach(s => { if (y >= s.offsetTop && y < s.offsetTop + s.offsetHeight) light = true; }); nav.classList.toggle('light', light); }
addEventListener('scroll', tone, { passive: true }); addEventListener('resize', tone); tone();
})();

(() => {
const track = document.getElementById('track'); if (!track) return;
let drag = false, sx = 0, sl = 0, moved = 0;
track.addEventListener('pointerdown', e => { drag = true; moved = 0; sx = e.clientX; sl = track.scrollLeft; track.classList.add('drag'); });
track.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); track.scrollLeft = sl - dx; });
['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => track.addEventListener(ev, () => { drag = false; track.classList.remove('drag'); }));
track.addEventListener('click', e => { if (moved > 6) e.preventDefault(); }, true);
const w = () => track.querySelector('.card').getBoundingClientRect().width + 16;
document.getElementById('anext').addEventListener('click', () => track.scrollBy({ left: w(), behavior: 'smooth' }));
document.getElementById('aprev').addEventListener('click', () => track.scrollBy({ left: -w(), behavior: 'smooth' }));
})();

(()=>{const t=document.getElementById('ftime');if(!t)return;const f=()=>{t.textContent=new Intl.DateTimeFormat('en-IN',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Kolkata'}).format(new Date());};f();setInterval(f,30000);})();
}

/** Inner pages: menu, nav tone over the page hero, scroll bar, footer clock. No can/story/formula. */
export function initCommon() {
  const nav = document.querySelector('nav.top.sn');
  const bar = document.getElementById('bar');
  const burger = document.querySelector('.burger'), menu = document.getElementById('menu');
  const setMenu = (o) => { document.body.classList.toggle('menu-open', o); menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
  if (burger && menu) {
    burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  }
  const darkSecs = () => [...document.querySelectorAll('.phero, .auth, #site-footer')];
  const tone = () => {
    const y = scrollY + 40; let light = false;
    darkSecs().forEach((s) => { if (y >= s.offsetTop && y < s.offsetTop + s.offsetHeight) light = true; });
    nav.classList.toggle('light', light);
    nav.classList.toggle('solid', scrollY > 40);
    if (bar) bar.style.transform = `scaleX(${Math.min(Math.max(scrollY / (document.documentElement.scrollHeight - innerHeight), 0), 1)})`;
  };
  addEventListener('scroll', tone, { passive: true }); addEventListener('resize', tone); tone();
  const t = document.getElementById('ftime');
  if (t) { const f = () => { t.textContent = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date()); }; f(); setInterval(f, 30000); }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('footer, .rv').forEach((el) => io.observe(el));
  document.querySelectorAll('.rv').forEach((h) => { if (!h.querySelector('.ln')) { h.innerHTML = '<span class="ln"><em>' + h.textContent.trim() + '</em></span>'; } });
}
