import gsap from 'gsap';

/* The showreel hero scrub — pure scroll-scrubbing, no snapping.
   Scroll position maps LINEARLY to wipe progress: the hero never advances on
   its own, and it can be parked at any fraction of any transition.

   Sensitivity is governed entirely by the section's height (see BCHero.astro):
   each transition spans two viewports of scroll while a panel travels one
   viewport, so the panel moves at HALF the speed of the scroll. Dragging, not
   triggering.

   Everything per-frame writes `transform`/`opacity` straight to style: no
   gsap.set property parsing in the hot path, and every animated element is
   promoted to its own compositor layer in CSS. */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.querySelector<HTMLElement>('[data-bch]');

if (root && !reducedMotion) {
  const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-panel]'));
  const titles = Array.from(root.querySelectorAll<HTMLElement>('[data-title]'));
  const videos = Array.from(root.querySelectorAll<HTMLVideoElement>('[data-video]'));
  const queue = root.querySelector<HTMLElement>('[data-queue]');
  const queueItems = Array.from(root.querySelectorAll<HTMLElement>('[data-queue-item]'));
  const transitions = panels.length - 1;

  const clamp01 = gsap.utils.clamp(0, 1);

  /* Measured once — the rollers need item heights. */
  const itemHeights = queueItems.map((el) => el.offsetHeight);
  let slot = titles[0]?.offsetHeight || 160;
  let lastRendered = -1;

  window.addEventListener('resize', () => {
    slot = titles[0]?.offsetHeight || slot;
    lastRendered = -1;
  });

  const playAll = () => videos.forEach((video) => void video.play().catch(() => {}));
  const pauseAll = () => videos.forEach((video) => video.pause());

  const render = (p: number) => {
    /* Skip only sub-pixel changes; anything visible still renders. */
    if (Math.abs(p - lastRendered) < 0.00004) return;
    lastRendered = p;

    /* Wipe progress per transition — a straight 1:1 slice of scroll
       progress, with no dead zone at either end. */
    const wipes: number[] = [1];
    for (let t = 1; t <= transitions; t++) {
      wipes[t] = clamp01(p - (t - 1));
    }

    for (let j = 0; j < panels.length; j++) {
      const wIn = j === 0 ? 1 : wipes[j];
      const wOut = j < transitions ? wipes[j + 1] : 0;

      /* Incoming panel rides up; once covered it keeps drifting under the
         new one — the depth push that sells the wipe. */
      panels[j].style.transform = `translate3d(0,${(1 - wIn) * 100 - 14 * wOut}%,0)`;
    }

    /* Title roller. `d` is a slide's distance from being the current one:
       0 = centred, +1 = just lifted away, -1 = waiting below. The incoming
       title grows from half size as it rises into place while the outgoing
       one holds its size and fades out. */
    for (let j = 0; j < titles.length; j++) {
      const d = p - j;
      const scale = d >= 0 ? 1 : Math.max(0.5, 1 + d * 0.5);
      const opacity = d >= 0 ? clamp01(1 - d) : clamp01(1 + d);
      titles[j].style.transform = `translate3d(0,${-d * slot}px,0) scale(${scale})`;
      titles[j].style.opacity = `${opacity}`;
    }

    /* Queue roller: consumed titles fade and lift out, and the stack rides
       up so the next ones climb into view. */
    if (queue) {
      let shift = 0;
      for (let qi = 0; qi < queueItems.length; qi++) {
        const rel = clamp01(qi + 1 - p);
        shift += (1 - rel) * itemHeights[qi];
        queueItems[qi].style.opacity = `${rel}`;
        queueItems[qi].style.transform = `scale(${0.92 + 0.08 * rel})`;
      }
      queue.style.transform = `translate3d(0,${-shift}px,0)`;
    }
  };

  const nav = document.querySelector<HTMLElement>('[data-nav]');
  let navShowreel: boolean | null = null;

  /* Registered after hero-motion's Lenis tick (see index.astro import order),
     so this reads the scroll position of the current frame, not the last. */
  gsap.ticker.add(() => {
    const max = root.offsetHeight - window.innerHeight;
    render(max > 0 ? clamp01((window.scrollY - root.offsetTop) / max) * transitions : 0);

    const showreel = window.scrollY < max + window.innerHeight * 0.35;
    if (showreel !== navShowreel) {
      navShowreel = showreel;
      nav?.classList.toggle('is-showreel', showreel);
    }
  });

  render(0);
  /* All videos run continuously while the hero is on screen — including the
     two that share the frame mid-wipe — and only rest once it is passed. */
  playAll();

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) playAll();
        else pauseAll();
      }
    },
    { threshold: 0 },
  );
  observer.observe(root);
}
