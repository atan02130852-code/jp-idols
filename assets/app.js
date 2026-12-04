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
function playFlip(done){
  if (!opFlipEl) { done && done(); return; }
  opFlipEl.hidden = false;
  setTimeout(() => { opFlipEl.hidden = true; done && done(); }, 920);
}
const showOrig = show;
show = function(i, anim){
  const target = base(Math.max(0, Math.min(pages.length - 1, i)));
  if (!flipping && cur === 1 && target === 2) {
    flipping = true;
    playFlip(() => { flipping = false; showOrig(i, anim); });
    return;
  }
  showOrig(i, anim);
};
if (openerEl) {
  let seen = false;
  try { seen = !!localStorage.getItem('jp-idols-opened'); } catch (e) {}
  if (!seen) {
    openerEl.hidden = false;
    const finishOpen = () => {
      try { localStorage.setItem('jp-idols-opened', '1'); } catch (e) {}
      openerEl.hidden = true;
      showOrig(1, true);
    };
    document.getElementById('opMag').addEventListener('click', () => {
      openerEl.classList.add('zoom');
      setTimeout(() => openerEl.classList.add('open'), 650);
      setTimeout(finishOpen, 1180);
    });
    document.getElementById('opSkip').addEventListener('click', finishOpen);
    openerEl.addEventListener('click', e => { if (e.target === openerEl) finishOpen(); });
  }
}
