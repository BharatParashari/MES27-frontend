import { useEffect, useRef } from 'react';

/*
 * The arch, signed off (from mes-roman1's footer): a line elevation of a triumphal arch that
 * draws itself stroke by stroke as the footer scrolls into view and un-draws on the way back up.
 * Each stroke has pathLength="1" and is posed from one scroll progress value (0..1).
 */
const COLS = [86, 142, 258, 314];
const LINES = [
  // ground and steps
  'M10 186H390', 'M40 180H360', 'M50 174H350',
  // pedestals
  ...COLS.map((c) => `M${c - 12} 174V156H${c + 12}V174`),
  // columns
  ...COLS.map((c) => `M${c - 8} 156V82M${c + 8} 156V82M${c - 4} 152V86M${c} 152V86M${c + 4} 152V86`),
  // capitals
  ...COLS.map((c) => `M${c - 12} 82H${c + 12}M${c - 9} 82L${c - 11} 74H${c + 11}L${c + 9} 82`),
  // piers and openings
  'M68 174V74H332V174',
  'M174 174V112A26 26 0 0 1 226 112V174',
  'M102 174V138A12 12 0 0 1 126 138V174',
  'M274 174V138A12 12 0 0 1 298 138V174',
  // archivolt
  'M168 112A32 32 0 0 1 232 112',
  // roundels
  'M114 108m-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0', 'M286 108m-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0',
  // entablature
  'M62 74H338', 'M62 64H338V74', 'M58 56H342V64H58Z',
  // attic
  'M76 56V22H324V56', 'M160 26H240V52H160Z', 'M70 22H330V16H70Z',
  // standard
  'M200 16V2',
];

export default function FooterArch({ homeHref = '#/' }) {
  const plan = useRef(null);

  useEffect(() => {
    const el = plan.current;
    if (!el) return undefined;
    const paths = Array.from(el.querySelectorAll('.arch-line'));
    const key = el.querySelector('.arch-key');
    const words = el.querySelector('.arch-words');
    const n = paths.length;
    const pose = (p) => {
      paths.forEach((path, i) => {
        const start = (i / n) * 0.7; // each line starts a little after the one before
        const k = Math.min(1, Math.max(0, (p - start) / 0.3));
        path.style.strokeDashoffset = (1 - k).toFixed(3);
      });
      const end = Math.min(1, Math.max(0, (p - 0.85) / 0.15));
      if (key) key.style.opacity = end.toFixed(2);
      if (words) words.style.opacity = Math.min(1, Math.max(0, (p - 0.6) / 0.35)).toFixed(2);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { pose(1); return undefined; }
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the drawing's top meets the bottom of the screen, 1 when it is 60% of the way up,
      // and always finished by the very bottom of the page
      const byPosition = (vh - r.top) / (vh * 0.6);
      const remaining = document.documentElement.scrollHeight - window.scrollY - vh;
      const byEnd = 1 - remaining / (vh * 0.35);
      pose(Math.min(1, Math.max(0, byPosition, byEnd)));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    const ro = new ResizeObserver(onScroll);
    ro.observe(document.body);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <a ref={plan} className="footer-arch" href={homeHref} aria-label="Back to the top of the page">
      <svg viewBox="0 0 400 192" fill="none" aria-hidden="true">
        {LINES.map((d, i) => <path key={i} className="arch-line" pathLength="1" d={d} />)}
        <path className="arch-key" d="M193 76H207L204 88H196Z" />
      </svg>
      <span className="arch-words">An idea becomes a venture.<br />A venture becomes an institution.</span>
    </a>
  );
}
