import gsap from 'gsap';

/* The pinned bridge between the shift and the services: the words hold, then
   vaporise left-to-right into their own pixels as you scroll through the
   section, and the section releases once they are gone.

   Scroll position maps LINEARLY to dissolve progress — no timeline of its own,
   so it can be parked, reversed and scrubbed at any fraction. That rules out
   the original React component's model, which integrates velocity frame by
   frame and cannot be run backwards: here every particle is given a fixed
   direction and distance when it is sampled, and its offset is a pure
   function of progress.

   Registered after hero-motion's Lenis tick (see the import order in
   index.astro) so it reads the current frame's scroll, not the last one. */

const TEXT = 'WHAT WE DO';

/* Fractions of the pinned scroll: hold whole, dissolve, hold empty. */
const HOLD = 0.1;
const DISSOLVE = 0.8;
/* How much of the dissolve each particle gets once the wave reaches it —
   the rest is its head start, which is what makes the wave sweep. */
const BAND = 0.42;

/* Sampling grid, expressed as a divisor of the font size so the halftone reads
   the same at every breakpoint: ~36 dots across the cap height. The dots are
   drawn smaller than their cell, which is what makes the words a visible grain
   field at rest rather than solid type. */
const GRID_DIVISOR = 36;
const DOT_FILL = 0.62;

const ALPHA_STEPS = 24;

type Particle = {
  ox: number;
  oy: number;
  alpha: number;
  /* Fixed per particle at sample time, so the dissolve is reversible. */
  dx: number;
  dy: number;
  rise: number;
  head: number;
  phase: number;
  quick: boolean;
};

const clamp01 = gsap.utils.clamp(0, 1);

const root = document.querySelector<HTMLElement>('[data-vapor]');
const pin = root?.querySelector<HTMLElement>('[data-vapor-pin]');
const canvas = root?.querySelector<HTMLCanvasElement>('[data-vapor-canvas]');
const label = root?.querySelector<HTMLElement>('[data-vapor-text]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (root && pin && canvas && label && !reducedMotion) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  if (ctx) {
    const dpr = Math.min(2, (window.devicePixelRatio || 1) * 1.5);

    let particles: Particle[] = [];
    let rgb = '29, 29, 31';
    let lastRendered = -1;
    /* Particles are sampled every `sampleStep` device pixels, so each one must
       paint a cell that size — drawing them 1px wide stipples the glyphs and
       the word reads far lighter than the type it came from. */
    let sampleStep = 1;

    const build = () => {
      const rect = pin.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const cs = getComputedStyle(label);
      const fontPx = parseFloat(cs.fontSize);

      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);

      rgb = cs.color.match(/[\d.]+/g)?.slice(0, 3).join(', ') ?? rgb;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${cs.fontWeight} ${fontPx * dpr}px ${cs.fontFamily}`;
      if ('letterSpacing' in ctx) {
        (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
          `${parseFloat(cs.letterSpacing) * dpr || 0}px`;
      }
      ctx.fillStyle = cs.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(TEXT, canvas.width / 2, canvas.height / 2);

      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const step = Math.max(2, Math.round((fontPx * dpr) / GRID_DIVISOR));
      sampleStep = step;

      /* Sweep across the glyph raster, not the canvas: the wave should cross
         the word, and the canvas is now the whole viewport. */
      let minX = canvas.width;
      let maxX = 0;
      for (let y = 0; y < canvas.height; y += step) {
        for (let x = 0; x < canvas.width; x += step) {
          if (data[(y * canvas.width + x) * 4 + 3] > 0) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
          }
        }
      }
      if (maxX <= minX) return;
      const span = maxX - minX;
      const drift = fontPx * dpr;

      particles = [];
      for (let y = 0; y < canvas.height; y += step) {
        for (let x = 0; x < canvas.width; x += step) {
          const a = data[(y * canvas.width + x) * 4 + 3];
          if (a === 0) continue;
          /* The tail runs back along the sweep, so the pixels that went first
             are also the ones that have carried furthest — a comet, not a
             puff. Vertical spread stays a fraction of the horizontal reach. */
          const reach = (0.5 + Math.random() * Math.random() * 5.5) * drift;
          particles.push({
            ox: x,
            oy: y,
            alpha: a / 255,
            dx: -reach,
            dy: (Math.random() - 0.5) * drift * 1.5,
            rise: (Math.random() - 0.35) * drift * 0.5,
            head: ((x - minX) / span) * (1 - BAND),
            phase: Math.random() * Math.PI * 2,
            /* The original thins the cloud by making a share of the pixels
               wink out early rather than drift; density 5 → about a third. */
            quick: Math.random() > 0.65,
          });
        }
      }

      label.style.visibility = 'hidden';
      canvas.style.opacity = '1';
      lastRendered = -1;
    };

    /* One fillStyle per quantised opacity band, rather than one per particle. */
    const buckets: Particle[][] = Array.from({ length: ALPHA_STEPS + 1 }, () => []);

    const render = (p: number) => {
      if (Math.abs(p - lastRendered) < 0.0002) return;
      lastRendered = p;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!particles.length) return;

      const t = clamp01((p - HOLD) / DISSOLVE);
      for (const b of buckets) b.length = 0;

      for (const particle of particles) {
        const local = clamp01((t - particle.head) / BAND);
        /* The bulk holds its ink well into the drift and then goes — a linear
           fade reads as a sprinkle rather than something boiling off. */
        const falloff = particle.quick
          ? Math.max(0, 1 - local * 1.9)
          : 1 - local * local * local;
        const opacity = particle.alpha * falloff;
        if (opacity <= 0.02) continue;

        const bucket = buckets[Math.round(opacity * ALPHA_STEPS)];
        if (bucket) bucket.push(particle);
      }

      const cell = (sampleStep / dpr) * DOT_FILL;

      ctx.save();
      ctx.scale(dpr, dpr);
      for (let i = 1; i <= ALPHA_STEPS; i++) {
        const bucket = buckets[i];
        if (!bucket.length) continue;
        ctx.fillStyle = `rgba(${rgb}, ${i / ALPHA_STEPS})`;
        for (const particle of bucket) {
          const local = clamp01((t - particle.head) / BAND);
          /* Eased so the pixel barely stirs before it commits, then runs. */
          const e = local * local * (3 - 2 * local) * local;
          const wobble = Math.sin(local * 7 + particle.phase) * 7 * local;
          const x = particle.ox + particle.dx * e + wobble;
          const y = particle.oy + particle.dy * e - particle.rise * local * local;
          /* Grains break finer as they carry, so the tail thins out rather
             than staying a swarm of same-size blocks. */
          const size = cell * (1 - 0.4 * local);
          ctx.fillRect(x / dpr, y / dpr, size, size);
        }
      }
      ctx.restore();
    };

    /* Sampling before the webfont swaps in would rasterise the fallback face. */
    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      build();

      gsap.ticker.add(() => {
        const max = root.offsetHeight - window.innerHeight;
        render(max > 0 ? clamp01((window.scrollY - root.offsetTop) / max) : 0);
      });

      let timer = 0;
      let lastWidth = pin.clientWidth;
      window.addEventListener('resize', () => {
        const width = pin.clientWidth;
        if (width === lastWidth) return;
        lastWidth = width;
        clearTimeout(timer);
        timer = window.setTimeout(build, 150);
      });
    });
  }
}
