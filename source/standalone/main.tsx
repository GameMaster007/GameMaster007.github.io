import React, { startTransition } from 'react';
import { hydrateRoot } from 'react-dom/client';
import Home from '../app/page';
import '@fontsource/silkscreen/latin-400.css';
import '@fontsource/silkscreen/latin-700.css';
import '@fontsource-variable/space-grotesk/wght.css';
import '../app/globals.css';
// Hydrating inside a transition lets React yield to the browser, so the page stays responsive while it starts up.
startTransition(() => { hydrateRoot(document.getElementById('root')!, <Home />); });
