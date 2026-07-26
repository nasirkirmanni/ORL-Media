import gsap from 'gsap';

/* Section 3 — per-row scroll entrances. Markup ships finished; each row's
   timeline rewinds itself (from() tweens) and plays once when ~25% visible.
   Reduced motion never builds any of it. */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reducedMotion) {
  document.querySelectorAll<HTMLElement>('[data-svc-row]').forEach((row) => {
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });

    const items = row.querySelectorAll('[data-svc-item]');
    if (items.length) tl.from(items, { y: 18, autoAlpha: 0, stagger: 0.09, duration: 0.7 }, 0);

    const ghost = row.querySelector('[data-ghost]');
    if (ghost) tl.from(ghost, { autoAlpha: 0, y: 26, duration: 0.9 }, 0.12);

    const card = row.querySelector('[data-mock-card]');
    if (card) tl.from(card, { autoAlpha: 0, y: 44, duration: 0.95 }, 0.18);

    /* Structured data types itself out, key then value, line after line, with
       the caret riding the line currently being written. */
    const typed = row.querySelectorAll<HTMLElement>('[data-type]');
    if (typed.length) {
      const caret = row.querySelector<HTMLElement>('[data-code-caret]');
      const lines = row.querySelectorAll('[data-code]');

      tl.set(lines, { autoAlpha: 1 }, 0);
      if (caret) tl.set(caret, { opacity: 1 }, 0.5);

      let at = 0.5;
      typed.forEach((segment) => {
        /* Markup ships finished, so the text is readable now — capture it
           before the first rewind blanks the span. */
        const full = segment.textContent ?? '';
        const state = { n: 0 };

        tl.set(segment, { textContent: '' }, 0);
        tl.to(
          state,
          {
            n: full.length,
            duration: Math.max(0.12, full.length * 0.024),
            ease: 'none',
            onStart: () => {
              if (caret) segment.parentElement?.appendChild(caret);
            },
            onUpdate: () => {
              segment.textContent = full.slice(0, Math.round(state.n));
            },
          },
          at,
        );
        at += Math.max(0.12, full.length * 0.024) + 0.03;
      });

      if (caret) tl.to(caret, { opacity: 0, duration: 0.25 }, at + 0.15);
    }

    /* Rows land one at a time, so each card reads as it is being filled in. */
    const rows = row.querySelectorAll('[data-mock-row]');
    if (rows.length)
      tl.from(rows, { autoAlpha: 0, x: -10, stagger: 0.09, duration: 0.45 }, 0.5);

    const checks = row.querySelectorAll<SVGPathElement>('[data-draw-check]');
    checks.forEach((check, i) => {
      const length = check.getTotalLength();
      tl.fromTo(
        check,
        { strokeDasharray: length, strokeDashoffset: length },
        { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out' },
        1.5 + i * 0.14,
      );
    });

    /* Figures count up to their value rather than arriving finished. */
    row.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
      const to = Number(el.dataset.count);
      if (!Number.isFinite(to)) return;
      const prefix = el.dataset.prefix ?? '';
      const suffix = el.dataset.suffix ?? '';
      const state = { v: 0 };

      tl.to(
        state,
        {
          v: to,
          duration: 0.9,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = `${prefix}${Math.round(state.v)}${suffix}`;
          },
        },
        0.85,
      );
    });

    const pops = row.querySelectorAll('[data-pop]');
    if (pops.length)
      tl.from(
        pops,
        { scale: 0.4, autoAlpha: 0, transformOrigin: '50% 50%', stagger: 0.12, duration: 0.45, ease: 'back.out(2)' },
        0.6,
      );

    /* All fills, not the first — the competitor map has one bar per rival. */
    const fills = row.querySelectorAll('[data-fill]');
    if (fills.length)
      tl.from(
        fills,
        { scaleX: 0, transformOrigin: 'left center', stagger: 0.12, duration: 0.8, ease: 'power2.inOut' },
        0.75,
      );

    const line = row.querySelector<SVGPolylineElement>('[data-draw]');
    if (line) {
      const length = line.getTotalLength();
      tl.fromTo(
        line,
        { strokeDasharray: length, strokeDashoffset: length },
        { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' },
        0.5,
      );
    }

    const dots = row.querySelectorAll('[data-dot]');
    if (dots.length)
      tl.from(dots, { scale: 0, transformOrigin: '50% 50%', stagger: 0.05, duration: 0.3, ease: 'back.out(2)' }, 0.8);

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
      { threshold: 0.25 },
    );
    observer.observe(row);
  });
}
