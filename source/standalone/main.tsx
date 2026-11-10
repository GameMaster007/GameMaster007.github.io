import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import Home from '../app/page';
import '@fontsource/silkscreen/latin-400.css';
import '@fontsource/silkscreen/latin-700.css';
import '@fontsource-variable/space-grotesk/wght.css';
import '../app/globals.css';
hydrateRoot(document.getElementById('root')!, <Home />);
