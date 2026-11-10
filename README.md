# Benjamin Christy — Portfolio

Live at https://gamemaster007.github.io/.

The animated “Build. Break. Investigate.” portfolio includes a playable pixel runner (Bug Hunt) with double jump, shields, sound and project-themed stages, a 60-second summary card, project case studies, six hidden collectible chips, a level-map journey, tilting project panels, project filters, skills tabs, a local SHA-256 evidence lab, terminal navigator, FAQs, and motion controls. It is responsive and respects reduced-motion preferences.

## Hosting

GitHub Pages serves the pre-built files from the repository root. No backend, ChatGPT login, API key, or database is required. The source project is under `source/`.

## Editing and rebuilding

Use Node.js 22.13 or later:

```sh
cd source
npm ci
npm run check
npm test
SITE_URL=https://gamemaster007.github.io/ npm run build
```

Copy the contents of `source/out/` to the repository root, preserving `.nojekyll`, this README, and `source/`. Remove obsolete hashed files under the root `assets/` directory when publishing a replacement build. Do not copy `node_modules/`.

See `source/README.md` for the content structure and implementation details. The CV PDF is intentionally not published. CV links open an email request rather than downloading a file.

Contact: 513benchri@gmail.com · [LinkedIn](https://www.linkedin.com/in/benjamin-christy-919194186) · [GitHub](https://github.com/GameMaster007)
