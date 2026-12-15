import { EVENT, NAV } from './footerData.js';
import FooterArch from './FooterArch.jsx';
import './footer.css';

// linkFor can be supplied by the host site when its route structure differs.
export default function Footer({ linkFor = (path) => path.startsWith('#') ? path : `#${path}` }) {
  return (
    <footer className="nirman-footer footer" data-tone="pine">
      <FooterArch homeHref={linkFor('/')} />
      <div className="wrap footer-grid">
        <div>
          <div className="footer-brand">
            <p className="footer-logo">NIRMAN</p>
            <span className="seal" title="Senatus Populusque Manipalensis"><b>S·P·Q·M</b><small>MMXXVII</small></span>
          </div>
          <p>{EVENT.name} · the 10th {EVENT.long}, by {EVENT.by}.</p>
          <a className="btn btn-red" href={linkFor(EVENT.passUrl)}>Explore passes ↗</a>
        </div>
        <div>
          <p className="footer-h">Explore</p>
          {NAV.map((l) => <a key={l.to} href={linkFor(l.to)}>{l.label}</a>)}
          <a href={linkFor('/pass')}>Pass info</a>
        </div>
        <div>
          <p className="footer-h">Venue</p>
          <p>{EVENT.address}</p>
          <p className="footer-h">Help</p>
          <a href={`mailto:${EVENT.mail}`}>{EVENT.mail}</a>
        </div>
      </div>
      <p className="footer-motto">S·P·Q·M · Senatus Populusque Manipalensis · Ab uno lapide</p>
    </footer>
  );
}
