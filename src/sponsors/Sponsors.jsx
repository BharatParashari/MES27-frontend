import { useEffect, useMemo, useState } from 'react';
import InfiniteSpiral from './InfiniteSpiral.jsx';
import ScrollExpand from './ScrollExpand.jsx';
import community from './assets/mes-community.webp';
import sponsorsData from './sponsorsData.js';
import './sponsors.css';

const seal = (
  <svg className="mes-seal" viewBox="0 0 120 120" aria-hidden="true">
    <defs>
      <path id="mes-seal-path" d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1 -90 0" />
    </defs>
    <g fill="none" stroke="currentColor">
      <circle cx="60" cy="60" r="57" strokeWidth="2" />
      <circle cx="60" cy="60" r="40" />
      <path strokeWidth="1.5" d="M27 81H93M30 78H90M32 75V46H88V75M30 46H90V42H30Z
        M34 42V35H86V42M32 34H88M49 75V60A11 11 0 0 1 71 60V75M52 75V60A8 8 0 0 1 68 60V75
        M37 75V64A3 3 0 0 1 43 64V75M77 75V64A3 3 0 0 1 83 64V75M46 46V75M74 46V75
        M29 75H51M69 75H91M49 35V42M71 35V42M60 35V27" />
      <circle cx="40" cy="54" r="2.5" />
      <circle cx="80" cy="54" r="2.5" />
    </g>
    <text fill="currentColor" fontSize="9.5" fontWeight="700">
      <textPath href="#mes-seal-path" textLength="282">MANIPAL ENTREPRENEURSHIP SUMMIT · MES · </textPath>
    </text>
  </svg>
);

function SponsorStage({ data, items }) {
  const [center, setCenter] = useState(0);
  const [pointer, setPointer] = useState(null);
  const [focus, setFocus] = useState(null);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const active = items[center] ?? items[0];
  const selected = focus ?? pointer;

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setPaused(motion.matches);
    motion.addEventListener('change', change);
    return () => motion.removeEventListener('change', change);
  }, []);

  return (
    <section id="sponsors" className="mes-sponsors" aria-labelledby="mes-sponsors-title">
      <ScrollExpand
        src={community}
        alt=""
        useWindowScroll
        startWidth={42} startHeight={58} startRadius={24} endRadius={0}
        mediaZoom={1.35} scrollDistance={1.2} holdDistance={0.35}
        smoothing={0.1} overlayScrim={0.45}
        title={
          <>
            <div className="mes-title-block">
              <p className="mes-edition">{data.edition} · Sponsors</p>
              <h2 id="mes-sponsors-title">{data.heading}<span aria-hidden="true">.</span></h2>
              {seal}
            </div>
            {data.introduction && <p className="mes-introduction">{data.introduction}</p>}
          </>
        }
        scrollHint="Explore sponsors"
        foreground={
          <div className="mes-orbit">
            <InfiniteSpiral
              items={items} animationMode={paused ? 'paused' : 'auto'}
              speed={0.55} radius={170} cardWidth={100} cardHeight={100}
              verticalSpacing={60} perspective={1000} cardRadius={10} centerScale={1.2}
              edgeBlur={6} cardsPerTurn={7} pauseOnHover direction="up"
              rotation={0} cardTilt={0} edgeFade={0.3} imageFit="cover" grayscale={1}
              focusIndex={selected} onCenterChange={setCenter}
            />
            <div className="mes-orbit-caption">
              <span className="mes-count">{String(center + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
              <span className="mes-current">
                <small>{active.role}</small>
                <span translate="no">{active.alt}</span>
              </span>
              {items.length > 1 && (
                <button type="button" className="mes-playback" onClick={() => setPaused(!paused)}
                  aria-label={paused ? 'Play sponsor spiral' : 'Pause sponsor spiral'}>
                  <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="currentColor">
                    <path d={paused ? 'M5 3L17 10L5 17Z' : 'M5 3H8V17H5ZM12 3H15V17H12Z'} />
                  </svg>
                </button>
              )}
            </div>
          </div>
        }
      >
        <div className="mes-directory">
          <p className="mes-edition">{data.edition} · Sponsors</p>
          <h3>{data.heading}<span>.</span></h3>
          {data.introduction && <p className="mes-introduction">{data.introduction}</p>}
          <ul onPointerLeave={() => setPointer(null)}>
            {items.map((item, index) => {
              const Row = item.href ? 'a' : 'div';
              return (
                <li key={item.alt} className={index === center ? 'is-current' : undefined}>
                  <Row href={item.href} onPointerEnter={e => {
                    if (e.pointerType === 'mouse') setPointer(index);
                  }} onFocus={() => setFocus(index)} onBlur={() => setFocus(null)}>
                    <span>
                      <small>{item.role}</small>
                      <strong translate="no">{item.alt}</strong>
                    </span>
                    {item.href && <span className="mes-external" aria-hidden="true">↗</span>}
                  </Row>
                </li>
              );
            })}
          </ul>
        </div>
      </ScrollExpand>
    </section>
  );
}

export default function Sponsors({ data = sponsorsData }) {
  const items = useMemo(() => {
    const { featured, groups = [] } = data;
    const sponsors = groups.flatMap(group =>
      group.sponsors.map(sponsor => ({ ...sponsor, role: group.role }))
    );
    if (featured) sponsors.unshift({ ...featured, surface: 'pine' });
    return sponsors.map(({ name, logo, ...rest }) => ({ ...rest, src: logo, alt: name }));
  }, [data]);

  return items.length ? <SponsorStage data={data} items={items} /> : null;
}
