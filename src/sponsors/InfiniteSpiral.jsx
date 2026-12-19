// Adapted from React Bits InfiniteSpiral by David Haz. See React-Bits-LICENSE.md.
import { useEffect, useMemo, useRef, useState } from 'react';

const modulo = (n, length) => ((n % length) + length) % length;
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const smoothstep = (start, end, value) => {
  const x = clamp((value - start) / (end - start), 0, 1);
  return x * x * (3 - 2 * x);
};

function SpiralCard({ item, grayscale, imageFit }) {
  const [failed, setFailed] = useState(false);
  const Card = item.href ? 'a' : 'div';
  // Only the directory has keyboard stops. The rotating copies are visual shortcuts.
  return (
    <Card href={item.href} tabIndex={item.href ? -1 : undefined}
      className="infinite-spiral__item" data-surface={item.surface}>
      {item.src && !failed ? (
        <img src={item.src} alt={item.alt} width={item.width} height={item.height}
          draggable="false" onError={() => setFailed(true)}
          style={{ objectFit: imageFit, '--mono': grayscale }} />
      ) : <span>{item.alt}</span>}
    </Card>
  );
}

export default function InfiniteSpiral({
  items, speed = 0.55, direction = 'up', animationMode = 'auto',
  radius = 170, cardWidth = 100, cardHeight = 100, verticalSpacing = 60,
  perspective = 1000, cardsPerTurn = 7, rotation = 0, cardTilt = 0, cardRadius = 10,
  centerScale = 1.2, edgeFade = 0.3, edgeBlur = 6, pauseOnHover = true,
  imageFit = 'cover', grayscale = 0, focusIndex, onCenterChange,
}) {
  const stage = useRef(null);
  const phase = useRef(0);
  const [hovered, setHovered] = useState(false);
  // A short sponsor list still needs enough cards to complete a full turn.
  const cards = useMemo(() => {
    if (items.length < 2) return items;
    const copies = Math.ceil((cardsPerTurn + 2) / items.length);
    return Array.from({ length: copies }, () => items).flat();
  }, [items, cardsPerTurn]);

  useEffect(() => {
    const root = stage.current;
    const count = cards.length;
    if (!count) return;
    const nodes = Array.from(root.children);
    const half = count / 2;
    const turn = Math.max(cardsPerTurn, 1);
    let fit = 1;
    let visible = false;
    let frame = 0;
    let lastTime = 0;
    let lastIndex = -1;
    const autoplay = count > 1 && animationMode === 'auto' && !(pauseOnHover && hovered);
    const selected = focusIndex != null;
    const target = selected ? phase.current + modulo(
      focusIndex - phase.current + items.length / 2, items.length
    ) - items.length / 2 : phase.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const paint = () => {
      const index = modulo(Math.round(phase.current), items.length);
      if (lastIndex !== index) {
        onCenterChange?.(index);
        lastIndex = index;
      }
      nodes.forEach((card, i) => {
        const offset = modulo(i - phase.current + half, count) - half;
        const edge = Math.abs(offset) / half;
        const opacity = 1 - smoothstep(1 - edgeFade, 1, edge);
        const focus = Math.max(0, 1 - Math.abs(offset) / (turn * 0.65));
        const angle = (offset * 360 / turn + rotation) * Math.PI / 180;
        const x = Math.sin(angle) * radius;
        const z = Math.cos(angle) * radius;
        const depth = clamp(perspective / Math.max(perspective - z, 1), 0.72, 1.45);
        // Paint the artwork at double density so foreground cards stay sharp as they grow.
        const scale = (1 + (centerScale - 1) * focus) * depth * fit / 2;
        const blur = 2 * edgeBlur * smoothstep(0.35, 1, edge);
        card.style.transform = `translate(-50%, -50%) translate3d(${x * fit}px, ${offset * verticalSpacing * fit}px, 0) rotate(${cardTilt}deg) scale(${scale})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.filter = blur > 0.01 ? `blur(${blur.toFixed(2)}px)` : 'none';
        card.style.zIndex = Math.round(z * 100) + 20000;
        card.style.pointerEvents = opacity > 0.4 ? 'auto' : 'none';
        card.classList.toggle('is-selected', selected && Math.abs(offset) < 0.5);
      });
    };

    const tick = time => {
      frame = 0;
      if (!visible) return;
      const dt = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;
      if (selected) {
        phase.current += (target - phase.current) * (1 - Math.exp(-dt * 9));
        if (reduced.matches || Math.abs(target - phase.current) < 0.001) phase.current = target;
      } else if (autoplay) {
        phase.current += speed * dt * (direction === 'up' ? 1 : -1);
      }
      paint();
      if (selected ? phase.current !== target : autoplay) frame = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      fit = Math.min(1.35, width / (radius * 2 + cardWidth * 1.35), height / (cardHeight * 4.9));
      paint();
    });
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) {
        lastTime = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    resize.observe(root);
    visibility.observe(root);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
    };
  }, [cards, items.length, animationMode, speed, direction, radius, cardWidth, cardHeight,
    verticalSpacing, perspective, cardsPerTurn, rotation, cardTilt, centerScale, edgeFade,
    edgeBlur, pauseOnHover, hovered, focusIndex, onCenterChange]);

  return (
    <div ref={stage} className="infinite-spiral" aria-hidden="true"
      onPointerOver={event => {
        if (event.pointerType === 'mouse') setHovered(event.target !== event.currentTarget);
      }}
      onPointerLeave={() => setHovered(false)}
      style={{ '--card-width': cardWidth * 2 + 'px', '--card-height': cardHeight * 2 + 'px',
        '--card-radius': cardRadius * 2 + 'px' }}>
      {cards.map((item, index) => (
        <SpiralCard key={`${item.src || item.alt}-${index}`} item={item} imageFit={imageFit} grayscale={grayscale} />
      ))}
    </div>
  );
}
