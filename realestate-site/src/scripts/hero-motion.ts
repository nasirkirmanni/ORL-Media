import gsap from 'gsap';
import Lenis from 'lenis';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Nav gains a glass background once content scrolls beneath it. */
function initNavBlur(): void {
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  if (!nav) return;
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* Smooth scrolling, without the drag: `wheelMultiplier: 1` keeps a notch
   travelling its natural distance (no slow-down), while the lerp supplies the
   glide. A higher lerp than before means it catches up faster, so the page
   reads smooth rather than heavy. */
function initSmoothScroll(): void {
  const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

function countUp(): gsap.core.Tween | null {
  const el = document.querySelector<HTMLElement>('[data-count]');
  if (!el) return null;
  const target = Number(el.dataset.target ?? '0');
  const state = { value: 0 };
  return gsap.to(state, {
    value: target,
    duration: 1.5,
    ease: 'power2.out',
    onUpdate: () => {
      el.textContent = `${Math.round(state.value)}%`;
    },
  });
}

function drawChart(): gsap.core.Timeline | null {
  const line = document.querySelector<SVGPolylineElement>('[data-chart-line]');
  if (!line) return null;
  const dots = document.querySelectorAll('[data-chart-dot]');
  const length = line.getTotalLength();
  gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
  const tl = gsap.timeline();
  tl.to(line, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }).from(
    dots,
    { scale: 0, transformOrigin: '50% 50%', stagger: 0.05, duration: 0.3, ease: 'back.out(2)' },
    0.35,
  );
  return tl;
}

/* Everything uses from() tweens: with JS off (or reduced motion) the markup
   already shows the finished state — animation is purely additive. */
function entrance(): void {
  /* Paused: the statement section now sits below the showreel, so this plays
     when the visitor actually reaches it rather than invisibly at load. */
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out', duration: 0.9 } });

  /* The nav is deliberately absent here: the showreel hides it via the
     `is-showreel` class, and a GSAP tween would write an inline opacity that
     outranks that rule — the two would fight over the same property. CSS
     alone owns nav visibility. */
  tl.from('[data-eyebrow]', { autoAlpha: 0, duration: 0.55 })
    .from(
      '[data-line-inner]',
      { yPercent: 112, stagger: 0.14, duration: 1.05, ease: 'power4.out' },
      '-=0.35',
    )
    .from('[data-hero-copy]', { autoAlpha: 0, y: 18 }, '-=0.55')
    .from(
      '[data-cta]',
      { autoAlpha: 0, scale: 0.95, stagger: 0.08, duration: 0.55, ease: 'back.out(1.4)' },
      '-=0.5',
    )
    .from('[data-trust]', { autoAlpha: 0, y: 10, duration: 0.5 }, '-=0.35');

  /* Scoped to the statement section: a bare `[data-card]` selector also
     matched the card wall further down the page, and autoAlpha's
     `visibility: hidden` left those cards invisible. */
  tl.from('#statement [data-card]', { autoAlpha: 0, y: 60, scale: 0.96, duration: 1.1 }, 0.55)
    .from('[data-row]', { autoAlpha: 0, y: 14, stagger: 0.09, duration: 0.5 }, 1.05)
    .from(
      '.vx-check',
      { scale: 0.3, transformOrigin: '50% 50%', stagger: 0.09, duration: 0.5, ease: 'back.out(2.6)' },
      1.12,
    )
    .from('[data-yield]', { autoAlpha: 0, y: 12, duration: 0.6 }, 1.55);

  const counter = countUp();
  if (counter) tl.add(counter, 1.65);
  const chart = drawChart();
  if (chart) tl.add(chart, 1.65);

  /* The honesty bar owns its own scroll-triggered entrance (see
     HonestyBar.astro) — animating it from here fought that timeline and, since
     it sits below the fold, had always finished before it was seen. */
  tl.from('[data-brands]', { autoAlpha: 0, duration: 0.6 }, 1.25)
    .from('[data-brand]', { autoAlpha: 0, y: 8, stagger: 0.07, duration: 0.45 }, 1.35);

  const section = document.querySelector<HTMLElement>('#statement');
  if (!section) {
    tl.play();
    return;
  }

  tl.progress(0.0001).pause();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          tl.play();
          observer.disconnect();
        }
      }
    },
    { threshold: 0.2 },
  );
  observer.observe(section);
}

/* Slow idle drift, only after the entrance has settled. */
function initFloat(): void {
  gsap.to('[data-float]', {
    y: -4,
    duration: 4.6,
    ease: 'sine.inOut',
    yoyo: true,
    repeat: -1,
    delay: 3,
  });
}

/* Very subtle cursor tilt — max ~3deg, springs back on leave. */
function initTilt(): void {
  if (!window.matchMedia('(pointer: fine)').matches) return;
  const wrap = document.querySelector<HTMLElement>('[data-tilt]');
  const card = wrap?.querySelector<HTMLElement>('[data-card]');
  if (!wrap || !card) return;

  gsap.set(card, { transformPerspective: 1000 });
  const toRotX = gsap.quickTo(card, 'rotationX', { duration: 0.65, ease: 'power3.out' });
  const toRotY = gsap.quickTo(card, 'rotationY', { duration: 0.65, ease: 'power3.out' });

  wrap.addEventListener('pointermove', (e) => {
    const rect = wrap.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    toRotY(px * 4);
    toRotX(py * -3);
  });

  wrap.addEventListener('pointerleave', () => {
    toRotX(0);
    toRotY(0);
  });
}

initNavBlur();

if (!reducedMotion) {
  initSmoothScroll();
  entrance();
  initFloat();
  initTilt();
}
