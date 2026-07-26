import gsap from 'gsap';

/* Generic scroll entrance for sections that don't need bespoke choreography.
   Markup ships finished; each section's items are rewound with a from() tween
   and played once when the section comes into view. Reduced motion never
   builds it, so the content simply stays visible. */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reducedMotion) {
  const sections = new Set<HTMLElement>();
  for (const item of document.querySelectorAll<HTMLElement>('[data-reveal]')) {
    const section = item.closest<HTMLElement>('section');
    if (section) sections.add(section);
  }

  for (const section of sections) {
    const items = section.querySelectorAll<HTMLElement>('[data-reveal]');
    if (!items.length) continue;

    const tl = gsap.timeline({ paused: true });
    tl.from(items, {
      autoAlpha: 0,
      y: 18,
      duration: 0.55,
      stagger: 0.06,
      ease: 'power3.out',
      /* Clear the inline transform afterwards: the FAQ answers animate on
         open, and a leftover transform would fight that. */
      clearProps: 'transform',
    });
    tl.progress(0.0001).pause();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.disconnect();
          tl.play();
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    );
    observer.observe(section);
  }
}
