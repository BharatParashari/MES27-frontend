import speakers from './speakersData.js';
import './speakers.css';

export default function Speakers() {
  return (
    <section className="speaker-section" aria-labelledby="speaker-title">
      <div className="speaker-wrap">
        <header className="speaker-heading">
          <span className="speaker-kicker">III · Senatus</span>
          <h2 id="speaker-title">New voices are<br />on the way.</h2>
<p>
  Meet speakers from our last edition while we get ready to announce the MES 2027 line-up.
</p>
        </header>

        <div className="speakers">
          {speakers.map(speaker => (
            <article className="speaker" key={speaker.name}>
              <span className="speaker-frame">
                <span className="speaker-initials" aria-hidden="true">
                  {speaker.name.split(' ').map(word => word[0]).join('')}
                </span>
                <img
                  src={speaker.img}
                  alt={`Portrait of ${speaker.name}`}
                  loading="lazy"
                  onError={event => {
                    event.currentTarget.style.display = 'none';
                  }}
                />
              </span>
              <h3>{speaker.name}</h3>
              <p>{speaker.role}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}