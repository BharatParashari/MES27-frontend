import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import Footer from './Footer.jsx';

function Preview() {
  useEffect(() => {
    const align = requestAnimationFrame(() => {
      const runup = document.querySelector('.footer-runup');
      window.scrollTo({ top: Math.max(0, runup.offsetHeight - window.innerHeight * 0.5), behavior: 'instant' });
    });
    return () => cancelAnimationFrame(align);
  }, []);
  return <main className="nirman-footer-preview"><div className="footer-runup" aria-hidden="true" /><Footer /></main>;
}

ReactDOM.createRoot(document.getElementById('root')).render(<Preview />);
