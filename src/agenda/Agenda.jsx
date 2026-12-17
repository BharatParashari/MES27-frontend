import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './agenda.css';

const AGENDA = [
  {
    elev: 0,
    name: 'Base camp',
    date: null,
    sessions: [
      { s: '09:30', e: '10:30', t: 'Opening ceremony', v: 'Venue TBA', type: 'ceremony' },
      { s: '11:00', e: '12:00', t: 'Keynote: session title TBA', v: 'Main stage', type: 'talk' },
      { s: '13:30', e: '15:30', t: 'Workshop: topic TBA', v: 'Room TBA', type: 'workshop' },
      { s: '16:00', e: '18:00', t: 'Pitch competition: preliminary round', v: 'Room TBA', type: 'competition' },
    ],
  },
  {
    elev: 1200,
    name: 'The ridge',
    date: null,
    sessions: [
      { s: '10:00', e: '11:00', t: 'Panel: topic TBA', v: 'Main stage', type: 'talk' },
      { s: '11:30', e: '13:00', t: 'Workshop: topic TBA', v: 'Room TBA', type: 'workshop' },
      { s: '14:30', e: '17:30', t: 'Build challenge', v: 'Room TBA', type: 'competition' },
      { s: '19:00', e: '21:00', t: 'Founders’ evening', v: 'Venue TBA', type: 'networking' },
    ],
  },
  {
    elev: 2027,
    name: 'The summit',
    date: null,
    sessions: [
      { s: '10:00', e: '11:00', t: 'Keynote: session title TBA', v: 'Main stage', type: 'talk' },
      { s: '11:30', e: '14:00', t: 'Pitch competition: finals', v: 'Main stage', type: 'competition' },
      { s: '15:00', e: '16:00', t: 'Startup showcase', v: 'Venue TBA', type: 'networking' },
      { s: '16:30', e: '17:30', t: 'Closing ceremony and awards', v: 'Main stage', type: 'ceremony' },
    ],
  },
];

const TYPES = {
  ceremony: 'Ceremony',
  talk: 'Talk',
  workshop: 'Workshop',
  competition: 'Competition',
  networking: 'Networking',
};

const PLURAL = {
  ceremony: 'Ceremonies',
  talk: 'Talks',
  workshop: 'Workshops',
  competition: 'Competitions',
  networking: 'Networking',
};

const PLACEHOLDER =
  'Full description, speakers and takeaways will be announced once this session is confirmed.';
const SUMMIT_ALT = 2027;
const FILTERS = ['all', ...Object.keys(TYPES)];

const fmtM = (value) => Math.round(value).toLocaleString('en-US');

export default function Agenda() {
  const [filter, setFilter] = useState('all');
  const [openSessions, setOpenSessions] = useState({});
  const [geometry, setGeometry] = useState(null);
  const [drawnLength, setDrawnLength] = useState(0);
  const [pathLength, setPathLength] = useState(0);

  const mainRef = useRef(null);
  const baseRef = useRef(null);
  const progressRef = useRef(null);
  const headRef = useRef(null);
  const haloRef = useRef(null);
  const altValueRef = useRef(null);
  const altMarkRef = useRef(null);

  const total = AGENDA.reduce((count, day) => count + day.sessions.length, 0);

  const visibleDays = AGENDA.map((day, dayIndex) => ({
    ...day,
    dayIndex,
    sessions: day.sessions
      .map((session, sessionIndex) => ({ ...session, sessionIndex }))
      .filter((session) => filter === 'all' || session.type === filter),
  })).filter((day) => day.sessions.length > 0);

  const visibleSessionCount = visibleDays.reduce(
    (count, day) => count + day.sessions.length,
    0,
  );

  const countLabel =
    filter === 'all'
      ? `${total} sessions`
      : `${visibleSessionCount} of ${total} sessions`;

  const subheading =
    filter === 'all' ? 'Full schedule' : PLURAL[filter];

  const subCount =
    filter === 'all'
      ? `${total} sessions across ${visibleDays.length} days`
      : `${visibleSessionCount} ${
          visibleSessionCount === 1 ? 'session' : 'sessions'
        } across ${visibleDays.length} ${
          visibleDays.length === 1 ? 'day' : 'days'
        }`;

  // Measure session dots and draw one smooth route through them.
  useLayoutEffect(() => {
    const main = mainRef.current;
    if (!main) return undefined;

    const measure = () => {
      const bounds = main.getBoundingClientRect();
      const nodes = [...main.querySelectorAll('.node')];

      const points = nodes.map((node) => {
        const rect = node.getBoundingClientRect();

        return {
          x: rect.left + rect.width / 2 - bounds.left,
          y: rect.top + rect.height / 2 - bounds.top,
          day: Number(node.dataset.day),
          session: node.closest('.session'),
        };
      });

      if (!points.length) {
        setGeometry(null);
        setDrawnLength(0);
        return;
      }

      let pathData = `M ${points[0].x} ${points[0].y}`;

      points.slice(1).forEach((point, index) => {
        const previous = points[index];

        if (previous.day === point.day) {
          pathData += ` L ${point.x} ${point.y}`;
        } else {
          const curve = (point.y - previous.y) * 0.56;
          pathData += ` C ${previous.x} ${previous.y + curve},`;
          pathData += ` ${point.x} ${point.y - curve},`;
          pathData += ` ${point.x} ${point.y}`;
        }
      });

      const lastPoint = points[points.length - 1];
      const endY = main.scrollHeight;

      if (endY > lastPoint.y + 10) {
        pathData += ` L ${lastPoint.x} ${endY}`;
      }

      const starts = [...new Set(points.map((point) => point.day))].map((day) => ({
        y: points.find((point) => point.day === day).y,
        elevation: AGENDA[day].elev,
      }));

      setGeometry({
        pathData,
        width: Math.max(1, main.clientWidth),
        height: Math.max(1, main.scrollHeight),
        points,
        starts,
        endY: Math.max(endY, lastPoint.y),
      });
      setDrawnLength(0);
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(main);

    return () => observer.disconnect();
  }, [filter, openSessions]);

  // Set the SVG to the measured route and update it as the page scrolls.
  useEffect(() => {
    const main = mainRef.current;
    const path = progressRef.current;

    if (!main || !path || !geometry) return undefined;

    const length = path.getTotalLength();
    setPathLength(length);
    if (!length) return undefined;

    const lengthAtY = (targetY) => {
      if (targetY <= geometry.points[0].y) return 0;
      if (targetY >= geometry.endY) return length;

      let low = 0;
      let high = length;

      for (let step = 0; step < 24; step += 1) {
        const middle = (low + high) / 2;

        if (path.getPointAtLength(middle).y < targetY) {
          low = middle;
        } else {
          high = middle;
        }
      }

      return (low + high) / 2;
    };

    const elevationAtY = (targetY) => {
      const starts = geometry.starts;

      if (targetY <= starts[0].y) return starts[0].elevation;

      for (let index = 1; index < starts.length; index += 1) {
        if (targetY <= starts[index].y) {
          const previous = starts[index - 1];
          const current = starts[index];
          const distance = current.y - previous.y;
          const amount = distance ? (targetY - previous.y) / distance : 1;

          return previous.elevation +
            (current.elevation - previous.elevation) * amount;
        }
      }

      return starts[starts.length - 1].elevation;
    };

    let frame = 0;

    const update = () => {
      frame = 0;

      const bounds = main.getBoundingClientRect();
      const remaining =
        document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      const viewportPosition =
        0.55 +
        0.45 *
          (1 - Math.min(1, Math.max(0, remaining / (window.innerHeight * 0.8))));
      const readingY = window.innerHeight * viewportPosition - bounds.top;
      const routeLength = lengthAtY(readingY);
      const altitude = elevationAtY(readingY);
      const altitudePercent = Math.min(
        100,
        Math.max(0, (altitude / SUMMIT_ALT) * 100),
      );

      setDrawnLength(routeLength);

      if (routeLength > 0) {
        const point = path.getPointAtLength(routeLength);

        if (headRef.current && haloRef.current) {
          headRef.current.setAttribute('cx', point.x);
          headRef.current.setAttribute('cy', point.y);
          haloRef.current.setAttribute('cx', point.x);
          haloRef.current.setAttribute('cy', point.y);
          headRef.current.style.opacity = '1';
          haloRef.current.style.opacity = '.18';
        }
      } else if (headRef.current && haloRef.current) {
        headRef.current.style.opacity = '0';
        haloRef.current.style.opacity = '0';
      }

      geometry.points.forEach((point) => {
        point.session?.classList.toggle('reached', point.y <= readingY);
      });

      if (altValueRef.current) {
        altValueRef.current.textContent = `${fmtM(altitude)} m`;
      }

      if (altMarkRef.current) {
        altMarkRef.current.style.bottom = `${altitudePercent}%`;
      }
    };

    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);

    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [geometry]);

  // Reveal day headings as they enter the viewport.
  useEffect(() => {
    const days = [...(mainRef.current?.querySelectorAll('.day') ?? [])];

    if (!('IntersectionObserver' in window)) {
      days.forEach((day) => day.classList.add('in'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );

    days.forEach((day) => observer.observe(day));

    return () => observer.disconnect();
  }, [filter]);

  const toggleSession = (key) => {
    setOpenSessions((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  return (
    <>
      <nav className="mock-nav">
        <a className="mock-logo" href="#" aria-label="MES X 2027 home">
          <img src="/src/agenda/assets/mesx-logo.png" alt="MES X" />
        </a>

        <div className="mock-links">
          <a href="#">About</a>
          <a href="#">Experience</a>
          <a href="#">Speakers</a>
          <a href="#agenda" className="on">Agenda</a>
          <a href="#">Partners</a>
          <a href="#" className="reg">Register</a>
        </div>
      </nav>

      <section className="agenda" id="agenda" aria-labelledby="ag-title">
        <header className="ag-head">
          <div>
            <p className="eyebrow">04 · Agenda</p>
            <h2 className="ag-title" id="ag-title">
              The Ascent<br />Route.
            </h2>
            <p className="ag-lede">
              Three days, base camp to summit. Every summit is <b>built</b>, one
              session at a time. Session names, rooms and dates are placeholders
              until the schedule is confirmed.
            </p>
          </div>
        </header>

        <div className="filters" role="group" aria-label="Filter sessions by type">
          <span className="filters-label">Filter</span>

          {FILTERS.map((type) => (
            <button
              className="fbtn"
              key={type}
              type="button"
              aria-pressed={filter === type}
              onClick={() => setFilter(type)}
            >
              {type === 'all' ? 'All' : TYPES[type]}
            </button>
          ))}

          <span className="filters-count" aria-live="polite">
            {countLabel}
          </span>
        </div>

        <div className="f-sub" aria-live="polite">
          <h3 className="f-sub-t">{subheading}</h3>
          <span className="f-sub-n">{subCount}</span>
        </div>

        <div className="route">
          <div className="route-main" id="routeMain" ref={mainRef}>
            {geometry && (
              <svg
                className="route-svg"
                viewBox={`0 0 ${geometry.width} ${geometry.height}`}
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  className="r-base"
                  ref={baseRef}
                  d={geometry.pathData}
                />
                <path
                  className="r-prog"
                  ref={progressRef}
                  d={geometry.pathData}
                  style={{
                    strokeDasharray: `${pathLength || 1} ${pathLength || 1}`,
                    strokeDashoffset: (pathLength || 1) - drawnLength,
                    strokeWidth: 2 + 2 * (pathLength ? drawnLength / pathLength : 0),
                  }}
                />
                <circle
                  className="r-halo"
                  ref={haloRef}
                  r="11"
                  style={{ opacity: 0 }}
                />
                <circle
                  className="r-head"
                  ref={headRef}
                  r="4.5"
                  style={{ opacity: 0 }}
                />
              </svg>
            )}

            {visibleDays.map((day) => (
              <article
                className="day"
                key={day.name}
                style={{ '--n': day.dayIndex }}
                data-day={day.dayIndex}
              >
                <div className="day-meta">
                  <p className="elev">
                    Elevation {fmtM(day.elev)} m
                  </p>
                  <h3 className="day-no">
                    Day 0{day.dayIndex + 1}
                  </h3>
                  <p className="day-sub">{day.name}</p>
                  <p className="day-date">Date to be announced</p>
                </div>

                <ol className="sessions">
                  {day.sessions.map((session) => {
                    const key = `${day.dayIndex}-${session.sessionIndex}`;
                    const isOpen = Boolean(openSessions[key]);

                    return (
                      <li
                        className={`session${isOpen ? ' open' : ''}`}
                        data-type={session.type}
                        key={key}
                      >
                        <span className="node" data-day={day.dayIndex} />

                        <button
                          className="row"
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`detail-${key}`}
                          onClick={() => toggleSession(key)}
                        >
                          <span className="time">
                            {session.s}–{session.e}
                          </span>
                          <span>
                            <span className="s-title">{session.t}</span>
                            <span className="s-venue">{session.v}</span>
                          </span>
                          <span className="chip" data-t={session.type}>
                            {TYPES[session.type]}
                          </span>
                        </button>

                        <div className="detail" id={`detail-${key}`}>
                          <div>
                            <p>{PLACEHOLDER}</p>
                            <small>Speaker: to be announced</small>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </article>
            ))}
          </div>

          <aside className="altimeter" aria-label="Agenda altitude">
            <div className="alt-in">
              <div className="alt-text">
                <span className="alt-val" ref={altValueRef}>0 m</span>
                <span className="alt-lab">Altitude</span>
              </div>
              <div className="alt-track">
                <span className="alt-mark" ref={altMarkRef} />
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}