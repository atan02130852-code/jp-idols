// JP IDOLS - magazine flip navigation
const pages = [...document.querySelectorAll('.page')];
const dotsEl = document.getElementById('dots');
const pagenoEl = document.getElementById('pageno');
let cur = 0;
const spreadMQ = window.matchMedia('(orientation: landscape) and (min-width: 680px)');
function isSpread(){ return spreadMQ.matches; }
function base(i){ return isSpread() ? i - (i % 2) : i; }
function show(i, anim){
  cur = Math.max(0, Math.min(pages.length - 1, base(i)));
  pages.forEach((p, j) => {
    const on = isSpread() ? (j === cur || j === cur + 1) : (j === cur);
    p.classList.toggle('active', on);
    p.classList.toggle('spread-on', isSpread() && on);
    if (on && anim) { p.classList.remove('zoom-open'); void p.offsetWidth; p.classList.add('zoom-open'); }
  });
  pagenoEl.textContent = isSpread() && pages[cur + 1] ? (cur + 1) + '–' + (cur + 2) + ' / ' + pages.length : (cur + 1) + ' / ' + pages.length;
  [...dotsEl.children].forEach((d, j) => d.classList.toggle('on', isSpread() ? j === cur / 2 : j === cur));
}
function buildDots(){
  dotsEl.innerHTML = '';
  const n = isSpread() ? Math.ceil(pages.length / 2) : pages.length;
  for (let j = 0; j < n; j++) {
    const d = document.createElement('button');
    d.className = 'dot'; d.setAttribute('aria-label', 'page ' + (j + 1));
    d.addEventListener('click', () => show(isSpread() ? j * 2 : j));
    dotsEl.appendChild(d);
  }
}
function step(d){ show(cur + (isSpread() ? 2 * d : d)); }
document.getElementById('prev').addEventListener('click', () => step(-1));
document.getElementById('next').addEventListener('click', () => step(1));
document.getElementById('tocBtn').addEventListener('click', () => show(1));
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') step(1);
  if (e.key === 'ArrowLeft') step(-1);
});
let tx = null, ty = null;
document.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
document.addEventListener('touchend', e => {
  if (tx === null) return;
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
  tx = null;
}, { passive: true });
document.querySelectorAll('[data-goto]').forEach(a => {
  a.addEventListener('click', e => { e.preventDefault(); show(parseInt(a.dataset.goto, 10), true); });
});
spreadMQ.addEventListener('change', () => { buildDots(); show(cur); });
buildDots();
show(0);

// ---- opening animation ----
const openerEl = document.getElementById('opener');
const opFlipEl = document.getElementById('opFlip');
let flipping = false;
const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const canAnimate = !reduceMotion && typeof CSS !== 'undefined' && !!CSS.supports && CSS.supports('transform', 'rotateY(10deg)');
function playFlip(done){
  if (!opFlipEl || !canAnimate) { done && done(); return; }
  opFlipEl.hidden = false;
  opFlipEl.classList.remove('run');
  void opFlipEl.offsetWidth;
  opFlipEl.classList.add('run');
  setTimeout(() => { opFlipEl.hidden = true; opFlipEl.classList.remove('run'); done && done(); }, 1450);
}
const showOrig = show;
show = function(i, anim){
  const target = base(Math.max(0, Math.min(pages.length - 1, i)));
  const fromToc = isSpread() ? (cur === 0) : (cur === 1);
  if (!flipping && fromToc && target === 2 && canAnimate) {
    flipping = true;
    playFlip(() => { flipping = false; showOrig(i, anim); requestAnimationFrame(fitVisible); });
    return;
  }
  showOrig(i, anim);
  requestAnimationFrame(fitVisible);
};
function fitPage(p){
  const w = p.querySelector('.page-in');
  if (!w) return;
  w.style.transform = '';
  const avail = w.clientHeight, need = w.scrollHeight;
  if (need > avail && avail > 0) w.style.transform = 'scale(' + (avail / need) + ')';
}
function fitVisible(){
  document.querySelectorAll('.page.active').forEach(fitPage);
}
window.addEventListener('resize', () => requestAnimationFrame(fitVisible));
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitVisible());
if (spreadMQ.addEventListener) spreadMQ.addEventListener('change', () => requestAnimationFrame(fitVisible));
requestAnimationFrame(fitVisible);
if (openerEl && canAnimate) {
  openerEl.hidden = false;
  let finished = false, interacted = false;
  const finishOpen = (toCover) => {
    if (finished) return; finished = true;
    openerEl.hidden = true;
    if (toCover) showOrig(0); else showOrig(1, true);
    requestAnimationFrame(fitVisible);
  };
  const mag = document.getElementById('opMag');
  if (mag) mag.addEventListener('click', () => {
    interacted = true;
    openerEl.classList.add('zoom');
    setTimeout(() => openerEl.classList.add('open'), 650);
    setTimeout(() => finishOpen(false), 1180);
  });
  const skip = document.getElementById('opSkip');
  if (skip) skip.addEventListener('click', () => finishOpen(false));
  openerEl.addEventListener('click', e => { if (e.target === openerEl) finishOpen(false); });
  setTimeout(() => { if (!interacted) finishOpen(true); }, 8000);
}
