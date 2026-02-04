# 1. Project identity

- **Finding:** This is a Vite + React + TypeScript SPA with a single entry HTML and a root React mount. Evidence: [`package.json`](package.json:1) and [`index.tsx`](index.tsx:1).
  **Why it matters:** Vite expects a build step for deployment; running the app locally is via the Vite dev server. This aligns with a student demo workflow but requires a build for GitHub Pages.  
  **Label:** Acceptable as-is.  
  **Evidence:** [`vite build`](package.json:6), [`index.html`](index.html:2), [`index.tsx`](index.tsx:1).

- **Finding:** Local run path is `npm install` then `npm run dev` (Vite dev server on port 3000).  
  **Why it matters:** This matches student expectations and allows quick local testing; for a demo, it’s simple.  
  **Label:** Acceptable as-is.  
  **Evidence:** [`package.json`](package.json:6), [`vite.config.ts`](vite.config.ts:8), [`README.md`](README.md:11).

- **Finding:** Build output is the default Vite `dist` folder (no custom output path configured).  
  **Why it matters:** GitHub Pages “main /docs” will not work unless build output is moved into `docs` or the Pages source changes.  
  **Label:** Fix now.  
  **Evidence:** [`package.json`](package.json:6), [`vite.config.ts`](vite.config.ts:5).

- **Finding:** Interaction model relies on keyboard (WASD) and mouse clicks for gameplay.  
  **Why it matters:** This is desktop/laptop-first. Tablets without keyboards will be limited to menus and non-core gameplay.  
  **Label:** Teaching moment.  
  **Evidence:** [`BattleArena`](components/BattleArena.tsx:231).

# 2. Runtime assumptions

- **Finding:** The app injects `GEMINI_API_KEY` at build time via `process.env` and expects it at runtime.  
  **Why it matters:** GitHub Pages is static hosting and cannot provide secrets at runtime; embedding a key in the bundle violates the BYOK requirement and risks leakage.  
  **Label:** Fix now.  
  **Evidence:** [`defineConfig()`](vite.config.ts:5), [`process.env.API_KEY`](vite.config.ts:13), [`GoogleGenAI`](services/gemini.ts:28).

- **Finding:** The AI flow assumes the presence of `window.aistudio` (AI Studio runtime).
  **Why it matters:** A standard browser on GitHub Pages does not provide `window.aistudio`, so AI features fail. The requirement explicitly forbids AI Studio usage.
  **Label:** Fix now.
  **Evidence:** [`ensureApiKey()`](services/gemini.ts:9), [`openSelectKey()`](App.tsx:33).

- **Finding:** The codebase is pure client-side (no server-side runtime).  
  **Why it matters:** This aligns with GitHub Pages and restricted environments. The key challenge is API key handling and asset paths.  
  **Label:** Acceptable as-is.  
  **Evidence:** [`index.html`](index.html:2), [`index.tsx`](index.tsx:1).

- **Finding:** External CDN usage is assumed (Tailwind, Google Fonts, esm.sh importmap).  
  **Why it matters:** CDNs are acceptable for this student context, but network access is required during runtime.  
  **Label:** Acceptable as-is.  
  **Evidence:** [`Tailwind CDN`](index.html:9), [`importmap`](index.html:49).

# 3. AI / API usage and value

## Provider inventory

- **Google Gemini via `@google/genai`.**  
  **Key sourcing:** build-time environment injection (`process.env.API_KEY`) and AI Studio runtime (`window.aistudio`).  
  **BYOK status:** Not compliant. No `localStorage`-based user key flow exists.  
  **Evidence:** [`GoogleGenAI`](services/gemini.ts:2), [`process.env.API_KEY`](services/gemini.ts:28), [`openSelectKey()`](components/BrawlerDetail.tsx:152).

## Gameplay value analysis

- **Brawler strategy generation** (`getBrawlerStrategy`).  
  **Gameplay impact:** Not required to play the core arena; it augments encyclopedia content.  
  **Value:** Optional enhancement (guidance/strategy flavor).  
  **Risk:** Currently depends on AI Studio and build-time keys; fails in standard browser.  
  **Classification:** Optional enhancement (currently net-negative due to key flow).  
  **Label:** Fix now.  
  **Evidence:** [`getBrawlerStrategy()`](services/gemini.ts:24).

- **Team synergy analysis** (`analyzeTeamComp`).  
  **Gameplay impact:** Not required to play the core arena; augments team builder.  
  **Value:** Optional enhancement (commentary/analysis).  
  **Risk:** Same key flow issues; no BYOK storage.  
  **Classification:** Optional enhancement (currently net-negative due to key flow).  
  **Label:** Fix now.  
  **Evidence:** [`analyzeTeamComp()`](services/gemini.ts:61).

# 4. Deployment readiness (GitHub Pages)

- **Finding:** Build output is `dist`, but Pages target is `main /docs` and there is no `docs` output.  
  **Why it matters:** Manual deployment to GitHub Pages will fail unless `dist` is copied to `docs` or Pages is reconfigured.  
  **Label:** Fix now.  
  **Evidence:** [`package.json`](package.json:6).

- **Finding:** Asset paths are absolute in HTML (`/index.css`, `/index.tsx`).  
  **Why it matters:** On a project subpath (e.g., `https://user.github.io/repo/`), absolute paths will 404.  
  **Label:** Fix now.  
  **Evidence:** [`index.html`](index.html:59).

- **Finding:** The HTML includes duplicate script tags for the app entry (`./index.tsx` and `/index.tsx`).  
  **Why it matters:** This can cause double mounting or 404s depending on hosting path.  
  **Label:** Fix now.  
  **Evidence:** [`index.html`](index.html:63).

- **Finding:** `index.css` is referenced but not present in the repo.  
  **Why it matters:** Missing stylesheet can cause inconsistent styling and adds noise to deployment readiness.  
  **Label:** Fix now.  
  **Evidence:** [`index.html`](index.html:59), [`index.css`](index.css).

- **Finding:** The deployment notes are inconsistent with the actual build system (mentions `esm.sh`-only and `homepage` field that is not present).  
  **Why it matters:** A student following the notes may deploy incorrectly.  
  **Label:** Teaching moment.  
  **Evidence:** [`DEPLOYMENT_NOTES.md`](DEPLOYMENT_NOTES.md:8), [`package.json`](package.json:1).

# 5. Security and leakage (pragmatic)

- **Finding:** `.env.local` encourages placing a real Gemini key in a build-time env, which would be bundled into static assets by Vite.  
  **Why it matters:** This risks key leakage and violates BYOK-only expectations.  
  **Label:** Fix now.  
  **Evidence:** [`.env.local`](.env.local:1), [`defineConfig()`](vite.config.ts:5).

- **Finding:** Documentation implies “AI Studio” key selection and environment injection rather than user-provided BYOK stored in `localStorage`.  
  **Why it matters:** Misleads students on safe key handling.  
  **Label:** Fix now.  
  **Evidence:** [`DEPLOYMENT_NOTES.md`](DEPLOYMENT_NOTES.md:19), [`README.md`](README.md:16).

# 6. Code health (high level)

- **Finding:** Mixed hosting model signals (Vite bundle workflow + importmap CDN workflow).  
  **Why it matters:** Confuses deployment and makes it unclear whether this is a bundler-built app or a static HTML app.  
  **Label:** Teaching moment.  
  **Evidence:** [`importmap`](index.html:49), [`vite build`](package.json:6).

- **Finding:** AI Studio coupling is pervasive in UI and services.  
  **Why it matters:** This blocks standard browser operation and conflicts with the BYOK-only requirement.  
  **Label:** Fix now.  
  **Evidence:** [`openSelectKey()`](components/TeamBuilder.tsx:40), [`openSelectKey()`](components/BrawlerDetail.tsx:152), [`openSelectKey()`](App.tsx:33).

- **Finding:** Core gameplay (`BattleArena`) is large and monolithic.  
  **Why it matters:** It works for a demo but will be hard for students to extend or debug.  
  **Label:** Teaching moment.  
  **Evidence:** [`BattleArena`](components/BattleArena.tsx:24).

# 7. Teaching implications

- **What will confuse a student next:** The mismatch between “static CDN app” guidance and the actual Vite build flow.  
  **Why it matters:** Students may try to upload source files directly and face blank pages.  
  **Label:** Teaching moment.  
  **Evidence:** [`DEPLOYMENT_NOTES.md`](DEPLOYMENT_NOTES.md:14), [`index.html`](index.html:2).

- **What will block sharing or presenting:** The hard dependency on `window.aistudio` and build-time API keys.  
  **Why it matters:** Demo environments (GitHub Pages, classroom laptops) will not have AI Studio, and keys should not be embedded.  
  **Label:** Fix now.  
  **Evidence:** [`ensureApiKey()`](services/gemini.ts:9), [`process.env.API_KEY`](services/gemini.ts:28).

- **What should be fixed now vs used as teaching moment:**  
  **Fix now:** Remove AI Studio coupling, implement BYOK localStorage flow, fix absolute paths and `docs` deployment, remove duplicate entry script, and resolve missing stylesheet.  
  **Teaching moment:** Explain why bundler vs CDN-only approaches differ and how subpath hosting affects asset paths.  
  **Label:** Fix now.  
  **Evidence:** [`index.html`](index.html:59), [`vite.config.ts`](vite.config.ts:5).
