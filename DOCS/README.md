# SplitWord

SplitWord is a minimal, split-screen word display web app built with React, TypeScript, Vite, and Tailwind CSS. It runs entirely in the browser, persists words and layout preferences in `localStorage`, and builds as a static site ready for GitHub Pages.

## Features

- **1×2 and 2×2 Grids**: Switch between a two-pane split view (`1×2`) and a four-pane grid (`2×2`).
- **Orientation Toggle (1×2 mode)**: Flip between side-by-side (`horizontal`) and stacked (`vertical`) layouts. Defaults to stacked on viewports narrower than `768px`.
- **Single-Tap Highlight**: Tapping or clicking a panel plays a brief luminous warm flash (`#FEF08A`) that fades smoothly back to the panel's base color.
- **Double-Tap to Edit**: Double-tap (within `320ms`) any panel to edit its word inline. Keyboard users can press `Enter` or `Space` once on a focused panel to open the editor, `Enter` to save, or `Esc` to cancel and restore the previous value.
- **Dynamic Word Sizing**: Font sizes automatically scale with character length using CSS `clamp()` so both short words and longer phrases remain balanced inside each pane.
- **Swap & Clear Controls**: Swap left/right words (both rows in `2×2` mode), clear individual panes, or clear all visible panes at once.
- **Local Persistence**: All words, grid mode, and split orientation are automatically saved to `localStorage`.
- **Accessibility & Motion Preferences**: Visible focus outlines, semantic `aria-label` attributes (panel labels are preserved for screen readers while hidden visually), touch-manipulation support, and `prefers-reduced-motion` handling.

## Project Structure

```text
.
├── .github/workflows/deploy.yml   # GitHub Pages CI/CD workflow
├── DOCS/
│   ├── README.md                  # Project overview and usage guide
│   └── ARCHITECTURE.md            # Technical architecture overview
├── public/
│   ├── .nojekyll                  # Disables Jekyll processing on GitHub Pages
│   ├── apple-touch-icon.png       # 180×180 opaque iOS Home Screen icon
│   ├── favicon.ico                # Multi-size browser favicon (16/32/48px)
│   └── favicon.svg                # Scalable 2×2 browser favicon
├── src/
│   ├── components/
│   │   └── WordPane.tsx           # Interactive word panel with tap-flash & inline editor
│   ├── App.tsx                    # Root layout, top bar controls, state & localStorage sync
│   ├── index.css                  # Tailwind CSS v4 import, theme tokens & flash keyframes
│   └── main.tsx                   # React entry point
├── index.html                     # Document shell, iOS standalone meta tags & Google Fonts
├── package.json                   # Scripts and dependencies
├── tsconfig.json                  # TypeScript configuration
└── vite.config.ts                 # Vite configuration (`base: './'` for relative asset paths)
```

## Getting Started

### Prerequisites

- Node.js `22` (or `>=20.19.0`, per Vite 8 requirements)
- npm

### Installation & Development

```bash
npm install
npm run dev
```

The dev server starts on port `3000` (`http://localhost:3000`).

### Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server on port `3000` (`--host=0.0.0.0`). |
| `npm run build` | Builds the production static bundle into `dist/`. |
| `npm run preview` | Serves the production build from `dist/` locally. |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`). |
| `npm run clean` | Removes `dist/` and any `server.js` build output. |

## Deployment (GitHub Pages)

The repository includes `.github/workflows/deploy.yml`, which automatically deploys on pushes to `main` or `master` (and supports manual `workflow_dispatch`):

1. Checks out the repository and sets up Node.js `22`.
2. Installs dependencies (`npm ci --no-audit --no-fund` if `package-lock.json` exists, otherwise `npm install --no-audit --no-fund`).
3. Runs `npm run lint` for type checking.
4. Runs `npm run build` to produce static assets with relative paths (`base: './'` in `vite.config.ts`).
5. Uploads `./dist` (including `public/.nojekyll`, `public/apple-touch-icon.png`, `public/favicon.svg`, and `public/favicon.ico`) and deploys via `actions/deploy-pages@v4`.

For details on component boundaries, state flow, and design decisions, see [ARCHITECTURE.md](./ARCHITECTURE.md).
