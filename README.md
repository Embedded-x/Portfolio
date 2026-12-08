# Tarun Kumar Garg — Portfolio

Single-page personal portfolio designed as a developer's live workspace, built with React, Vite, Tailwind CSS, Framer Motion, and `lucide-react`.

## Local Development

```bash
npm install
npm run dev
```

Build and preview the production bundle locally:

```bash
npm run build
npm run preview
```

## Key Interactive Features

- **Layered Interactive Background**: Lightweight `<canvas>` dot grid (`28px` spacing, capped at `2x` DPR, stops when idle, pauses on tab hide), 3 slow-drifting parallax gradient orbs, subtle grain overlay, and soft section fade dividers.
- **Hero Live Workspace Panel**: Code-editor telemetry card showing live/snapshot LeetCode counts, a 3-month mini heatmap, editable `hero.currently` focus line, and live public GitHub stats (`sessionStorage`-cached for 10 minutes), with desktop-only 3D tilt, glare, and floating parallax chips.
- **Session Intro & Custom Cursor**: Short `1.1s` SVG stroke `"TG"` intro once per session (skippable) and a desktop-only custom cursor with contextual labels (`View`, `Open`, `Copy`) that yields to text inputs.
- **Pinned Projects Showcase**: Desktop sticky browser-frame scroll stage (`01 / 03`) with live deployment status pings (`Online` / `Waking up`), stacked mobile fallback, and cursor-following border glow.
- **Command Palette & Terminal Mode**: Press `Ctrl+K` / `Cmd+K` for quick navigation and actions, or press `` ` `` (backtick) to open the interactive terminal (`help`, `whoami`, `projects`, `skills`, `leetcode`, `github`, `contact`, `resume`, `theme`, `clear`).

## Disabling Visual Effects (`effects` Config)

You can toggle any visual or interactive effect independently from a single object at the top of `src/data/portfolio.js`:

```js
effects: {
  background: true, // Canvas dot grid + parallax orbs
  cursor: true,     // Desktop custom cursor & contextual labels
  intro: true,      // Once-per-session "TG" SVG stroke intro
  tilt: true,       // Desktop 3D tilt on Hero panel & project mockups
  terminal: true,   // Backtick (`) interactive terminal overlay
}
```

All motion, canvas interaction, tilt, spotlight, marquee, and cursor effects are also automatically disabled when `prefers-reduced-motion: reduce` is enabled (and pointer-only effects are disabled on touch devices).

## Editing Content

All copy, navigation links, project details, experience entries, skills, certifications, and configuration live in:

- `src/data/portfolio.js`

No LeetCode or GitHub counts are hardcoded in components or data files.

### Contact Form (Formspree)

1. Create a form on [Formspree](https://formspree.io/).
2. Replace `contact.formspreeEndpoint` in `src/data/portfolio.js` with your endpoint URL (for example, `https://formspree.io/f/your_form_id`).

### Replacing Screenshots and Resume

- **Project screenshots**: Place screenshots in `public/images/` matching the paths in `src/data/portfolio.js`:
  - `public/images/shopsphere.png`
  - `public/images/quizgen.png`
  - `public/images/musicplayer.png`
  If any image is missing, a designed gradient-grid placeholder frame renders instead of a broken image.
- **Resume PDF**: Replace `public/My Resume.pdf` (or update `meta.resumeUrl` in `src/data/portfolio.js`).

## How LeetCode Stats Update

1. **Layer 1 — Daily GitHub Action snapshot (`public/leetcode.json`)**
   - `.github/workflows/leetcode-stats.yml` runs daily (`0 2 * * *` UTC) and on manual dispatch.
   - It executes `scripts/fetch-leetcode.mjs` (zero-dependency Node script) against `https://leetcode.com/graphql` and preserves the previous JSON if a fetch fails.
   - If the stats changed, it commits `public/leetcode.json` and triggers `.github/workflows/deploy.yml`.
2. **Layer 2 — Live browser fetch on page load**
   - `src/hooks/useLeetCodeStats.js` queries `https://alfa-leetcode-api.onrender.com/Tarun_garg08/solved` (with `https://leetcode-stats-api.herokuapp.com/Tarun_garg08` as fallback) using a 4-second timeout, falling back to `public/leetcode.json` (`Updated <date>`).
   - If neither source loads, only the **View LeetCode Profile** link is displayed without numbers.

### Required GitHub Actions Permissions

1. Open your GitHub repository **Settings** -> **Actions** -> **General**.
2. Under **Workflow permissions**, select **Read and write permissions** and click **Save**.

### Triggering the LeetCode Workflow Manually

1. Open the **Actions** tab in your GitHub repository.
2. Select **Update LeetCode Stats** -> **Run workflow**.

## Deploying to GitHub Pages

1. **Set `BASE_PATH`** in `vite.config.js` (`'/<repo-name>/'` for a project repo, `'/'` for `<username>.github.io`).
2. **Set Pages source to GitHub Actions** under **Settings** -> **Pages** -> **Build and deployment**.
3. **Push to `main`**: `.github/workflows/deploy.yml` runs `npm ci && npm run build` and deploys `dist/`.
