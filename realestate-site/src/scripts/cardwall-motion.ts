import gsap from 'gsap';

/* Pinned card wall. The ORL MEDIA wordmark is held centred and blends with
   `mix-blend-mode: difference`, so it inverts only where a card passes behind
   it. Scroll progress sweeps the cards vertically across the letters and
   fades the wordmark in before they arrive / out after they leave.

   Per frame we write only `transform` and `opacity`, straight to style. The
   one-shot entrance is folded INTO the same render pass rather than run as a
   separate tween: a GSAP tween writing `transform` would be overwritten by
   the scrub every frame. One writer per property. */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.querySelector<HTMLElement>('[data-cw]');

if (root && !reducedMotion) {
  const mark = root.querySelector<HTMLElement>('[data-cw-mark]');
  const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-wall-card]'));
  const depths = cards.map((c) => Number(c.dataset.depth ?? '0.6'));
  const clamp01 = gsap.utils.clamp(0, 1);
  const easeOut = gsap.parseEase('power3.out');

  /* The wordmark does the travelling; the cards only drift, so the letters
     read as rising THROUGH a settled field rather than two things sliding
     past each other. */
  const SWEEP = 12;
  const INTRO_MS = 900;
  const STAGGER_MS = 55;

  /* Depth is per-card `perspective()` inside the transform, not a perspective
     on the canvas — that would isolate the cards in their own stacking context
     and the wordmark could no longer blend against them (see CardWall.astro).
     The tilt arranges the wall convex: cards turn their outer edge away, as if
     wrapped around the viewer. */
  const PERSPECTIVE = 1250;
  const TILT_X = 7; // deg at the top/bottom of the canvas
  const TILT_Y = 10; // deg at the left/right edge
  const DEPTH_Z = 175; // px between the nearest and furthest card

  const canvas = root.querySelector<HTMLElement>('.cw__canvas');

  /* Layout metrics only — offsetLeft/Top are unaffected by the transforms we
     write each frame, so this stays stable once measured. */
  type Geometry = { nx: number; ny: number; rz: number };
  let geometry: Geometry[] = [];

  const measure = () => {
    const w = canvas?.offsetWidth ?? 1;
    const h = canvas?.offsetHeight ?? 1;
    geometry = cards.map((card) => ({
      nx: (card.offsetLeft + card.offsetWidth / 2 - w / 2) / (w / 2),
      ny: (card.offsetTop + card.offsetHeight / 2 - h / 2) / (h / 2),
      rz: parseFloat(getComputedStyle(card).getPropertyValue('--r')) || 0,
    }));
  };

  measure();

  let introStart = 0; // 0 until the section is first seen
  let lastP = -1;
  let introDone = false;

  const render = (p: number, now: number) => {
    const introRunning = introStart > 0 && !introDone;
    if (!introRunning && Math.abs(p - lastP) < 0.0002) return;
    lastP = p;

    /* Wordmark rises the full height of the pinned run: fully below the fold
       at p=0, fully clear of the top at p=1. Travel is sized so neither end
       leaves it partially parked on screen, so no fade is needed — it is
       simply off-screen at both ends. */
    if (mark) {
      mark.style.transform = `translate3d(-50%,${68 - p * 152}vh,0)`;
      mark.style.opacity = '1';
    }

    let allIn = true;
    for (let i = 0; i < cards.length; i++) {
      const d = depths[i];

      /* Entrance progress for this card (staggered from the centre outward). */
      let intro = 0;
      if (introStart > 0) {
        const order = Math.abs(i - (cards.length - 1) / 2);
        intro = easeOut(clamp01((now - introStart - order * STAGGER_MS) / INTRO_MS));
      }
      if (intro < 1) allIn = false;

      /* The sweep: cards ride up across the held wordmark. Nearer cards
         travel further, which reads as depth without a perspective context. */
      const sweep = (0.5 - p) * SWEEP * (0.55 + d * 0.75);
      const lift = (1 - intro) * 3.2; // vh
      const scale = (0.985 + d * 0.015) * (0.97 + intro * 0.03);

      const g = geometry[i] ?? { nx: 0, ny: 0, rz: 0 };
      /* Depth pushes near cards toward the camera and far ones back, so the
         size difference comes from real perspective rather than scale alone. */
      const z = (d - 0.7) * DEPTH_Z;
      /* The wall relaxes slightly as it travels, so the tilt reads as a live
         parallax rather than a fixed distortion. Cards rotate up into place
         on entry. */
      const tilt = 1 - p * 0.35;
      const rx = -g.ny * TILT_X * tilt + (1 - intro) * 10;
      const ry = g.nx * TILT_Y * tilt;

      cards[i].style.transform =
        `perspective(${PERSPECTIVE}px) translate3d(0,${sweep + lift}vh,${z}px) ` +
        `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${g.rz}deg) scale(${scale})`;
      cards[i].style.opacity = `${intro}`;
    }

    if (introStart > 0 && allIn) introDone = true;
  };

  gsap.ticker.add(() => {
    const max = root.offsetHeight - window.innerHeight;
    render(max > 0 ? clamp01((window.scrollY - root.offsetTop) / max) : 0, performance.now());
  });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      measure();
      lastP = -1; // force the next frame to re-render against the new geometry
    }, 150);
  });

  render(0, performance.now());

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && introStart === 0) {
          introStart = performance.now();
          observer.disconnect();
        }
      }
    },
    { threshold: 0.15 },
  );
  observer.observe(root);
}
