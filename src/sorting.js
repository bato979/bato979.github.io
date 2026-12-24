// الأسماء موجودة في خانات الجدول من الأساس. الحركة تعيرها مكانًا مبعثرًا ثم ترجعها،
// فالنتيجة النهائية صحيحة دائمًا حتى لو توقفت الحركة.
const HOLD = 1300;
const FLIGHT = 1150;
const STAGGER = 95;

function random(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

const overlaps = (a, b, gap) =>
  a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.h + gap && a.y + a.h + gap > b.y;

function box(el, origin) {
  const r = el.getBoundingClientRect();
  return { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height };
}

function scatter(hero, names, seed) {
  const origin = hero.getBoundingClientRect();
  const fixed = [...hero.querySelectorAll('h1, .lead, .actions, .sheet caption, .sheet thead, .sheet tbody th')].map((el) => box(el, origin));
  const note = box(hero.querySelector('.sheet-note'), origin);
  const next = random(seed);
  const placed = [];
  const edge = 16;
  const top = 76;
  const bottom = note.y - 8;
  return names.map((el) => {
    const home = box(el, origin);
    // أحجام مختلفة تعطي عمقًا: القريب أكبر وأوضح
    const near = next();
    const scale = origin.width < 640 ? 0.95 + near * 0.35 : 1.05 + near * 0.85;
    const w = home.w * scale;
    const h = home.h * scale;
    let best = null;
    // الأولوية: لا يغطي اسم النصوص أو الأزرار أبدًا، ثم لا يتداخل مع اسم آخر
    for (let i = 0; i < 400; i++) {
      const spot = { x: edge + next() * (origin.width - w - edge * 2), y: top + next() * (bottom - top - h), w, h };
      if (fixed.some((c) => overlaps(spot, c, i < 250 ? 10 : 2))) continue;
      best ??= spot;
      const gap = i < 150 ? 18 : 2;
      if (placed.some((p) => overlaps(spot, p, gap))) continue;
      best = spot;
      break;
    }
    best ??= { x: home.x, y: home.y, w, h };
    placed.push(best);
    return {
      dx: best.x + best.w / 2 - (home.x + home.w / 2),
      dy: best.y + best.h / 2 - (home.y + home.h / 2),
      turn: (next() - 0.5) * 26,
      scale,
      glow: 0.5 + near * 0.4,
    };
  });
}

export function startSorting(hero, calm) {
  const names = [...hero.querySelectorAll('.name')];
  const replay = hero.querySelector('.replay');
  let running = [];
  let seed = 41;

  function settle() {
    running.forEach((a) => a.cancel());
    running = [];
    hero.classList.remove('scattered');
    hero.classList.add('lit');
  }

  function play() {
    settle();
    if (calm.matches) return;
    const spots = scatter(hero, names, (seed += 7));
    hero.classList.add('scattered');
    hero.classList.remove('lit');
    const order = names.map((_, i) => i).sort((a, b) => spots[b].dy - spots[a].dy);
    running = names.map((el, i) => {
      const { dx, dy, turn, scale, glow } = spots[i];
      const away = `translate(${dx}px, ${dy}px) rotate(${turn}deg) scale(${scale})`;
      const drift = `translate(${dx}px, ${dy + 10}px) rotate(${turn * 0.7}deg) scale(${scale})`;
      const delay = HOLD + order.indexOf(i) * STAGGER;
      const total = delay + FLIGHT;
      const at = delay / total;
      return el.animate([
        { transform: away, opacity: 0, color: '#A9C4C2', offset: 0 },
        { transform: away, opacity: glow, color: '#A9C4C2', offset: Math.min(0.25, at / 2) },
        { transform: drift, opacity: 1, color: '#FFC36B', offset: at, easing: 'cubic-bezier(.3, 0, .1, 1)' },
        { transform: 'none', opacity: 1, color: '#F3F7F4', offset: 1 },
      ], { duration: total, fill: 'backwards' });
    });
    const mine = running;
    setTimeout(() => { if (mine === running) hero.classList.add('lit'); }, HOLD * 0.55);
    Promise.allSettled(mine.map((a) => a.finished)).then(() => { if (mine === running) settle(); });
  }

  // تغيّر المقاس أثناء الحركة يفسد الأماكن المحسوبة، فنكمل للنهاية مباشرة
  let width = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth !== width) { width = innerWidth; if (running.length) settle(); }
  });
  const sync = () => { replay.hidden = calm.matches; if (calm.matches) settle(); };
  calm.addEventListener('change', sync);
  replay.addEventListener('click', play);
  sync();

  hero.classList.add(calm.matches ? 'lit' : 'scattered');
  const fonts = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
  fonts.then(play);
}
