import React from 'react';
import { createRoot } from 'react-dom/client';
import Speakers from './Speakers.jsx';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Speakers />
  </React.StrictMode>
);