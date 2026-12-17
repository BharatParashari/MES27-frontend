import { createRoot } from 'react-dom/client';
import Agenda from './Agenda.jsx';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Could not find the #root element for the agenda preview.');
}

createRoot(rootElement).render(<Agenda />);