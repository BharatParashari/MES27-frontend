// Adapted from React Bits ScrollExpand by David Haz. See React-Bits-LICENSE.md.
import { useEffect, useRef } from 'react';

const clamp = value => Math.max(0, Math.min(1, value));
const smoothstep = (from, to, value) => {
  const x = clamp((value - from) / (to - from));
  return x * x * (3 - 2 * x);
};

export default function ScrollExpand({
  src, alt = '', title, scrollHint, children, foreground,
  startWidth = 42, startHeight = 58, startRadius = 24, endRadius = 0,
  mediaZoom = 1.35, scrollDistance = 1.2, holdDistance = 0.35,
  smoothing = 0.1, overlayScrim = 0.45, useWindowScroll = false, enabled = true,
}) {
  const root = useRef(null);
  const stage = useRef(null);
  const intro = useRef(null);
  const overlay = useRef(null);
  const hint = useRef(null);

  useEffect(() => {
    const container = root.current;
    const view = stage.current;
    const scroller = useWindowScroll ? window : container;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let current = 0;
    let target = 0;
    let raf = 0;
    let lastTime;
    let compact;
    let span;

    const paint = p => {
      const e = smoothstep(0, 1, p);
      const radius = startRadius + (endRadius - startRadius) * e;
      view.style.setProperty('--radius', radius + 'px');
      view.style.setProperty('--open', e);
      view.style.setProperty('--zoom', mediaZoom + (1 - mediaZoom) * e);
      view.style.setProperty('--scrim', overlayScrim * e);
      const out = compact ? smoothstep(0.08, 0.38, p) : smoothstep(0.48, 0.68, p);
      const reveal = compact ? smoothstep(0.42, 0.89, p) : smoothstep(0.64, 0.94, p);
      const hideHint = smoothstep(0, 0.15, p);
      hint.current.style.opacity = 1 - hideHint;
      hint.current.inert = hideHint > 0.5;
      intro.current.style.opacity = 1 - out;
      intro.current.style.transform = `translateY(${-28 * out}px)`;
      overlay.current.style.opacity = reveal;
      overlay.current.style.transform = `translateY(${18 * (1 - reveal)}px)`;
      overlay.current.inert = reveal < 0.5;
      if (reveal === 1 && view.hasAttribute('data-focus-directory')) {
        view.removeAttribute('data-focus-directory');
        overlay.current.querySelector('a')?.focus({ preventScroll: true });
      }
    };

    const tick = time => {
      const dt = Math.min(64, time - lastTime) / 1000;
      lastTime = time;
      const k = smoothing > 0 ? 1 - Math.exp(-dt / smoothing) : 1;
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.0004) current = target;
      paint(current);
      raf = current === target ? 0 : requestAnimationFrame(tick);
    };

    const progress = () => {
      if (!span) return 1;
      const distance = useWindowScroll ? -container.getBoundingClientRect().top : container.scrollTop;
      return clamp(distance / span);
    };

    const onScroll = () => {
      target = progress();
      if (!raf && target !== current) {
        lastTime = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const measure = () => {
      compact = view.clientWidth <= 760 && (view.clientHeight > 560 || view.clientHeight >= view.clientWidth);
      view.style.setProperty('--start-width', startWidth + '%');
      view.style.setProperty('--start-height', startHeight + '%');
      span = reduce.matches || !enabled ? 0 : view.clientHeight * scrollDistance;
      view.parentElement.style.height = view.clientHeight * (span ? 1 + scrollDistance + holdDistance : 1) + 'px';
      current = target = progress();
      paint(current);
    };

    const expand = event => {
      // Keyboard activation should move focus. A pointer click should leave autoplay running.
      view.toggleAttribute('data-focus-directory', event.detail === 0);
      const top = useWindowScroll ? container.getBoundingClientRect().top + window.scrollY : 0;
      scroller.scrollTo({ top: top + span, behavior: reduce.matches ? 'instant' : 'smooth' });
    };

    const button = hint.current;
    const observer = new ResizeObserver(measure);
    observer.observe(view);
    measure();
    button.addEventListener('click', expand);
    scroller.addEventListener('scroll', onScroll, { passive: true });
    reduce.addEventListener('change', measure);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      button.removeEventListener('click', expand);
      scroller.removeEventListener('scroll', onScroll);
      reduce.removeEventListener('change', measure);
    };
  }, [enabled, useWindowScroll, scrollDistance, holdDistance, smoothing, overlayScrim,
    startWidth, startHeight, startRadius, endRadius, mediaZoom]);

  return (
    <div className={useWindowScroll ? 'scroll-expand' : 'scroll-expand scroll-expand--local'} ref={root}>
      <div className="scroll-expand__track">
        <div ref={stage} className="scroll-expand__stage">
          <div className="scroll-expand__frame">
            <img className="scroll-expand__media" src={src} alt={alt} draggable="false" loading="lazy" />
            <div className="scroll-expand__scrim" />
          </div>
          <div className="scroll-expand__intro" ref={intro}>
            {title}
            <button className="scroll-expand__hint" ref={hint} type="button">
              <span aria-hidden="true">↓</span>{scrollHint}
            </button>
          </div>
          <div className="scroll-expand__overlay" ref={overlay}>
            {children}
          </div>
          {foreground}
        </div>
      </div>
    </div>
  );
}
