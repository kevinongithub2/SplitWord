# Architecture Overview

## Summary

SplitWord is a client-side single-page application (SPA) built with React 19, TypeScript, Vite 8, and Tailwind CSS v4. It has no runtime backend, no database, and no external API calls—all state lives in React hooks and persists in the browser via `localStorage`.

```text
index.html
  └── src/main.tsx
        ├── src/index.css         (Tailwind v4, font tokens, pane-flash keyframes, reduced-motion)
        └── src/App.tsx           (Layout shell, header controls, state & localStorage persistence)
              └── src/components/WordPane.tsx   (2 instances in 1×2 mode, 4 instances in 2×2 mode)
```

## Core Modules

### `src/App.tsx`

Acts as the application controller and layout shell (`h-dvh flex flex-col overflow-hidden`):

- **State**:
  - `leftWord`, `rightWord`, `bottomLeftWord`, `bottomRightWord` (`string`): Text content for each panel.
  - `gridMode` (`'1x2' | '2x2'`): Controls whether 2 or 4 panels are rendered.
  - `orientation` (`'horizontal' | 'vertical'`): Controls side-by-side vs. stacked layout when in `1×2` mode. Defaults to `'vertical'` when `window.innerWidth < 768`, otherwise `'horizontal'`.
- **Persistence**:
  - Hydrates each state slice lazily from `localStorage` via `readStoredValue()` with `try/catch` guards so storage restrictions (e.g., private browsing) fail gracefully.
  - Mirrors each slice back to `localStorage` through dedicated `useEffect` hooks:
    - `splitword:left`
    - `splitword:right`
    - `splitword:bottom-left`
    - `splitword:bottom-right`
    - `splitword:orientation`
    - `splitword:grid-mode`
- **Toolbar Actions**:
  - `handleToggleGridMode`: Toggles between `1×2` and `2×2` (resetting `orientation` to `'horizontal'` when returning to `1×2`). Note that `bottomLeftWord` and `bottomRightWord` remain persisted even when hidden in `1×2` mode.
  - `handleToggleOrientation`: Flips between `'horizontal'` and `'vertical'` in `1×2` mode (hidden in `2×2` mode).
  - `handleSwap`: Swaps `leftWord` ↔ `rightWord`, and in `2×2` mode also swaps `bottomLeftWord` ↔ `bottomRightWord`.
  - `handleClearAll`: Clears visible panes (`leftWord` and `rightWord` in `1×2`; all four in `2×2`).
- **Grid Rendering**:
  - Uses CSS Grid with `gap-px bg-zinc-200` to render hairline dividers between alternating warm neutral surfaces (`#FAFAF9` and `#F2F1EC`).
  - Checkerboard alternation in `2×2` mode keeps adjacent panels visually distinct without heavy borders or position labels.

### `src/components/WordPane.tsx`

Encapsulates the interaction, animation, editing, and responsive typography for a single square/pane.

- **Props**:
  - `side`: Unique identifier (`'left' | 'right' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'`) used for the input element `id`.
  - `label`: Accessibility-only name used in `aria-label` attributes; no visible corner position label is rendered.
  - `word`: Current word text.
  - `surfaceClassName`: Base background utility class (`bg-[#FAFAF9]` or `bg-[#F2F1EC]`).
  - `compact`: Optional flag enabling tighter padding and viewport-aware font sizing for `2×2` mode.
  - `onChangeWord` / `onClear`: State callbacks lifted to `App`.
- **Single-Tap Highlight vs. Double-Tap Edit**:
  - Uses a `DOUBLE_TAP_THRESHOLD_MS` (`320ms`) ref timestamp (`lastTapRef`) instead of relying solely on browser `dblclick`, ensuring reliable double-tap detection across desktop and touch devices.
  - Paired with `touch-manipulation` on the full-pane `<button>` (`absolute inset-0 z-0`) to prevent accidental double-tap zoom and text selection.
  - **Single tap**: Updates `flashId` and sets `isFlashing = true`, mounting an overlay `<div key={flashId} className="pointer-events-none absolute inset-0 bg-[#FEF08A] animate-pane-flash" />`. Keying by `flashId` forces rapid successive taps to restart the CSS animation cleanly; `onAnimationEnd` unmounts the overlay afterward.
  - **Double tap**: Cancels any active flash, snapshots the current `word` into `snapshotRef`, and enters inline edit mode (`isEditing = true`).
  - **Keyboard activation**: When `onClick` fires with `e.detail === 0` (Enter/Space on the focused button), edit mode opens immediately without requiring a double press.
- **Inline Edit Mode**:
  - Focuses the `<input>` via `useEffect` and places the caret at the end of the text.
  - `Enter` or blur commits the current value; `Escape` restores `snapshotRef.current` and exits edit mode.
  - The `Clear` button sits in a `z-10` header row with `onMouseDown={(e) => e.preventDefault()}` so clicking it while editing clears the word without prematurely blurring the input.
- **Dynamic Typography (`getWordSizeClass`)**:
  - Maps trimmed string length buckets (`<= 4`, `<= 8`, `<= 13`, `<= 20`, `> 20`) to fluid `clamp()` font sizes and tight line heights.
  - In `compact` (`2×2`) mode, `clamp()` uses `min(vw, dvh)` so text scales down on both narrow and short viewports without overflowing the pane (`overflow-hidden` + `min-h-0 min-w-0` grid track containment).

### `src/index.css`

- Imports Tailwind CSS v4 via `@import "tailwindcss";`.
- Defines `@theme` font tokens:
  - `--font-display`: `Bricolage Grotesque` (loaded from Google Fonts in `index.html`)
  - `--font-sans`: `DM Sans`
- Defines `@keyframes pane-flash` and `.animate-pane-flash` animating **only `opacity`** (`0 -> 1` at `12%` -> `0` at `100%` over `650ms` with `cubic-bezier(0.16, 1, 0.3, 1)`), keeping the animation compositor-only.
- Includes a global `@media (prefers-reduced-motion: reduce)` rule collapsing animation and transition durations.

## Build & Deployment Architecture

- **Bundler (`vite.config.ts`)**:
  - Sets `base: './'` so built script, stylesheet, and favicon references work under any GitHub Pages subpath (`https://<user>.github.io/<repo>/`).
  - Uses `import.meta.dirname` for Vite 8 native config loader compatibility.
  - Deduplicates `react`/`react-dom` and pre-bundles core dependencies via `optimizeDeps.include`.
- **Static Assets & iOS Home Screen Support (`public/`, `index.html`)**:
  - `.nojekyll` bypasses Jekyll so dotfiles and Vite asset folders are served verbatim.
  - `apple-touch-icon.png` (`180×180`, opaque full-bleed 2×2 warm checkerboard with crisp `#D4D4D8` dividers) is linked via `./apple-touch-icon.png` for iOS Safari Home Screen installation.
  - `favicon.svg` (linked via `./favicon.svg`) and multi-size `favicon.ico` (`16/32/48px`, linked via `./favicon.ico`) mirror the 2×2 layout with a thin `#18181B` rounded outline for contrast on light browser tab bars.
  - `index.html` includes iOS standalone tags (`mobile-web-app-capable`, `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style="default"`, `apple-mobile-web-app-title="SplitWord"`, and `theme-color="#FAFAF9"`).
- **CI/CD (`.github/workflows/deploy.yml`)**:
  - Runs on pushes to `main`/`master` and manual `workflow_dispatch`.
  - Uses Node.js `22`, runs `npm run lint` (`tsc --noEmit`) before `npm run build`, uploads `./dist`, and deploys via `actions/deploy-pages@v4`.
- **Unused Template Dependencies**:
  - `package.json` includes template dependencies (`@google/genai`, `express`, `dotenv`) that are not imported by the client bundle; Vite tree-shakes the production output to static HTML, CSS, and JS only.
