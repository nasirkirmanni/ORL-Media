import gsap from 'gsap';

/* Section 2 — the replayed buyer conversation. The markup ships the FINISHED
   state; this timeline rewinds it via set() calls at t=0 and replays once per
   viewport entry. Reduced motion never builds it. */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.querySelector<HTMLElement>('[data-shift]');

const QUESTION = 'What are the best off-plan developments in Dubai Marina under AED 2M?';

function buildTimeline(section: HTMLElement): gsap.core.Timeline | null {
  const qText = section.querySelector<HTMLElement>('[data-q-text]');
  const caret = section.querySelector<HTMLElement>('[data-caret]');
  const aiMsg = section.querySelector<HTMLElement>('[data-ai-msg]');
  const streamEls = section.querySelectorAll<HTMLElement>('[data-stream]');
  const chips = section.querySelectorAll<HTMLElement>('[data-chip]');
  const verdict = section.querySelector<HTMLElement>('[data-verdict]');
  const scanline = section.querySelector<HTMLElement>('[data-scanline]');
  const receipt = section.querySelector<HTMLElement>('[data-receipt]');

  if (!qText || !aiMsg || !verdict) return null;

  const typed = { chars: 0 };
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });

  tl.set(section.querySelectorAll('[data-shift-item]'), { autoAlpha: 1, y: 0 })
    .set(aiMsg, { autoAlpha: 0 })
    .set(streamEls, { autoAlpha: 0, y: 4 })
    .set(verdict, { autoAlpha: 0, y: 10 })
    .set(scanline, { scaleX: 0 })
    .set(receipt, { autoAlpha: 0 })
    .set(caret, { opacity: 0 })
    .set(typed, { chars: 0 })
    .set(qText, { textContent: '' });

  tl.from(section.querySelectorAll('[data-shift-item]'), {
    autoAlpha: 0,
    y: 22,
    stagger: 0.1,
    duration: 0.8,
  });

  tl.to(caret, { opacity: 1, duration: 0.1 }, '+=0.15').to(
    typed,
    {
      chars: QUESTION.length,
      duration: QUESTION.length * 0.022,
      ease: 'none',
      onUpdate: () => {
        qText.textContent = QUESTION.slice(0, Math.round(typed.chars));
      },
    },
    '<',
  );

  tl.to(caret, { opacity: 0, duration: 0.2 }, '+=0.3')
    .to(aiMsg, { autoAlpha: 1, duration: 0.25 }, '<')
    .to(streamEls, { autoAlpha: 1, y: 0, duration: 0.22, stagger: 0.03 }, '<');

  tl.to(
    chips,
    { scale: 1.06, duration: 0.18, yoyo: true, repeat: 1, stagger: 0.3, ease: 'power2.inOut' },
    '+=0.2',
  );

  tl.to(scanline, { scaleX: 1, duration: 0.65, ease: 'power2.inOut' }, '+=0.4')
    .to(verdict, { autoAlpha: 1, y: 0, duration: 0.55 }, '-=0.3')
    .to(receipt, { autoAlpha: 1, duration: 0.45 }, '+=0.15');

  return tl;
}

/* The three points and the closing line sit below the conversation, so they
   ride their own scroll trigger rather than waiting out the ~8s replay. */
function revealOnScroll(trigger: Element, targets: gsap.TweenTarget, vars: gsap.TweenVars) {
  gsap.set(targets, { autoAlpha: 0, y: 16 });

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.disconnect();
        gsap.to(targets, { autoAlpha: 1, y: 0, ease: 'power3.out', ...vars });
      }
    },
    { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
  );
  observer.observe(trigger);
}

if (root && !reducedMotion) {
  const tl = buildTimeline(root);
  const win = root.querySelector<HTMLElement>('[data-chat]');

  const pointList = root.querySelector('[data-shift-points]');
  const closing = root.querySelector('[data-closing]');
  if (pointList) {
    const cards = pointList.querySelectorAll<HTMLElement>('[data-shift-point]');
    revealOnScroll(pointList, cards, { duration: 0.45, stagger: 0.07 });
  }
  if (closing) revealOnScroll(closing, closing, { duration: 0.55 });

  if (tl && win) {
    let armed = true;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
            if (armed) {
              armed = false;
              tl.restart();
            }
          } else if (!entry.isIntersecting && tl.progress() === 1) {
            armed = true;
          }
        }
      },
      { threshold: [0, 0.25] },
    );
    observer.observe(win);

    /* Switching assistant replays the same question against the new brand. */
    win.addEventListener('chat:model', () => {
      armed = false;
      tl.restart();
    });

    /* Pre-render the rewound state so nothing flashes finished. */
    tl.progress(0.0001).pause();
  }
}
