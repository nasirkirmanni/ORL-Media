import gsap from 'gsap';

/* Section 4 — entrance plus the month-13 toggle. Markup ships the finished,
   toggle-ON state; the toggle retracts/extends the post-M12 chart segments.
   Reduced motion skips the entrance and switches states instantly. */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const section = document.querySelector<HTMLElement>('#why');

function setupCharts(root: HTMLElement) {
  const posts = Array.from(root.querySelectorAll<SVGPathElement>('[data-post]'));
  const lengths = posts.map((path) => path.getTotalLength());
  posts.forEach((path, i) => {
    path.style.strokeDasharray = `${lengths[i]}`;
  });
  return { posts, lengths };
}

if (section) {
  const { posts, lengths } = setupCharts(section);
  const pills = section.querySelectorAll<HTMLElement>('[data-pill]');
  const ends = section.querySelectorAll<SVGCircleElement>('[data-end]');
  const toggle = section.querySelector<HTMLButtonElement>('[data-toggle]');
  let on = true;

  const applyState = (next: boolean, animate: boolean) => {
    on = next;
    toggle?.classList.toggle('is-on', on);
    toggle?.setAttribute('aria-checked', String(on));
    posts.forEach((path, i) => {
      gsap.to(path, {
        strokeDashoffset: on ? 0 : lengths[i],
        duration: animate ? 0.8 : 0,
        ease: 'power2.inOut',
      });
    });
    gsap.to(ends, {
      scale: on ? 1 : 0,
      transformOrigin: '50% 50%',
      duration: animate ? 0.35 : 0,
      delay: animate && on ? 0.6 : 0,
      ease: 'back.out(2)',
    });
    gsap.to(pills, { autoAlpha: on ? 1 : 0.25, duration: animate ? 0.4 : 0, delay: animate && on ? 0.35 : 0 });
  };

  toggle?.addEventListener('click', () => applyState(!on, !reducedMotion));

  if (!reducedMotion) {
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
    const pres = section.querySelectorAll<SVGPathElement>('[data-pre]');

    tl.from(section.querySelectorAll('[data-wy-item]'), { y: 18, autoAlpha: 0, stagger: 0.09, duration: 0.7 }, 0)
      .from(section.querySelectorAll('[data-stat]'), { y: 14, autoAlpha: 0, stagger: 0.08, duration: 0.5 }, 0.35)
      .from(section.querySelector('[data-wy-card]'), { y: 40, autoAlpha: 0, duration: 0.9 }, 0.45);

    pres.forEach((path) => {
      const len = path.getTotalLength();
      tl.fromTo(
        path,
        { strokeDasharray: len, strokeDashoffset: len },
        { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' },
        0.9,
      );
    });

    posts.forEach((path, i) => {
      tl.fromTo(path, { strokeDashoffset: lengths[i] }, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut' }, 1.55);
    });

    tl.from(
      ends,
      { scale: 0, transformOrigin: '50% 50%', stagger: 0.1, duration: 0.4, ease: 'back.out(2.4)' },
      2.15,
    ).from(pills, { autoAlpha: 0, y: 8, stagger: 0.12, duration: 0.45 }, 1.9);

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
}
