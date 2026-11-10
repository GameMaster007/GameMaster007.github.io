# Benjamin Christy — Portfolio

An animated, responsive portfolio with a browser-only evidence lab and terminal navigator.

## Publish the ready-built site

Upload the contents of the sibling `site/` folder to a static website host. `index.html` must sit at the document root (or at the root of your chosen subfolder). Preserve `assets/`, the favicon and image files alongside it. There is no backend, login, database, or API configuration.

Use HTTPS. The copy-email button needs a secure browser context; if clipboard permission is unavailable, it shows manual-copy guidance. Contact links and the topic selector open a visitor's configured email app; they do not send or store messages themselves.

## Run and edit the source

Node.js 22.13 or later is required for this project.

```sh
npm install
npm run dev
```

Open the local address printed by Vite. Do not double-click `index.html` to test the JavaScript build using `file://`.

```sh
npm run check
npm test
npm run build
npm run preview
```

`npm run build` writes the production site to `out/`. Upload the **contents** of `out/`. No Node.js process is required on the host. The build pre-renders the portfolio text into HTML and hydrates the interactive controls in the browser. JavaScript is required for the demos, filters, tabs, and project panels.

## Where to edit

| File | Purpose |
| --- | --- |
| `app/page.tsx` | Profile, projects, skills, experience, links, animation, main structure |
| `components/bughunt.tsx` | The Bug Hunt mini-game |
| `components/arcade.tsx` | Collectible chips, header HUD, progress runner, journey rail, summary card, reward screen |
| `lib/sprites.ts` | Original pixel art (the runner, bug and chip) as editable character grids |
| `components/portfolio-extras.tsx` | Evidence lab, terminal commands, FAQ, email-topic selector |
| `app/globals.css` | Colours, spacing, responsive layouts, animation, print styles |
| `lib/sha256.ts` | SHA-256 calculation used by the educational demo |
| `public/social-card.png` | 1200 × 630 social sharing image |
| `index.html` | Page title, description, basic social metadata |
| `standalone/build.mjs` | Static build, pre-rendering, optional domain metadata |

The `projects`, `bonus`, `toolkits` and `journey` arrays near the top of `app/page.tsx` hold the main content. Keep experience and project claims factual. Auto Forensics and pcaplens link to their existing public GitHub repositories. OSINT Insight retains an email invitation because no public repository was verified.

The terminal runs an allowlisted set of portfolio commands: `help`, `whoami`, `projects`, `skills`, `education`, `contact`, `cv`, and `clear`. It never executes shell commands. Ctrl/Cmd+K opens the terminal section. Input and terminal history remain in memory for the current visit.

Motion can be paused from the footer and follows the operating system's reduced-motion preference. The chosen motion preference is stored locally in the visitor's browser. Fonts (Silkscreen, Space Grotesk) are bundled with the site. There are no analytics, remote fonts, trackers, or third-party API requests in this implementation. Your hosting provider may maintain its own access logs.

## Set your own domain for search and sharing

The ready-built site is portable and deliberately has no canonical domain assigned. Once you know your website address, rebuild with `SITE_URL`. Include a trailing slash, and include the subfolder if applicable.

macOS/Linux:

```sh
SITE_URL=https://your-domain.example/ npm run build
```

PowerShell:

```powershell
$env:SITE_URL = 'https://your-domain.example/'
npm run build
```

This adds an absolute canonical URL, social-image URL, `sitemap.xml`, and a sitemap reference in `robots.txt`. The value is a public address, not a secret. Replace the example with your real domain; the build does not buy or configure a domain.

If your host builds from Git, use `npm install` and `npm run build`, publish `out`, and set `SITE_URL` in its build environment. A host that accepts static uploads only needs the pre-built files.

## Evidence lab

The original sample and edited sample are hashed as UTF-8 with SHA-256. The UI compares their fingerprints and highlights changed hexadecimal characters. It is an educational demonstration, not a forensic acquisition tool. A matching hash against a trusted reference can support integrity checks; it does not establish provenance, truth, or a full chain of custody. No sample content leaves the browser.

`npm test` compares the implementation against Node's cryptographic implementation, including empty input, Unicode and block-boundary sizes.

## Before sharing publicly

Confirm the contact details, dates, availability, and CV remain current. The original CV PDF is not published. CV links open an email request instead, and no telephone number is included. The standalone export itself has no access gate; privacy and access controls are determined by your hosting setup.

## Dependencies

React, React DOM, Lucide icons, Vite, and Tailwind CSS power the implementation. Direct package versions are pinned in `package.json`; `npm install` will create a lockfile that you should retain with your own repository. Included license files preserve the notices for the main bundled libraries.
