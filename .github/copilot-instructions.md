# Copilot instructions

## Project shape

This is a small browser library with no runtime dependencies. The canonical
implementation is the ESM source in `src/sprite-animator.js`; Rollup generates
the npm ESM entry and the classic browser global entry in `dist/`. Generated
files are not parallel source files and must remain usable when loaded directly
with a `<script>` tag or imported as an ES module.

The animator creates a child DOM element and renders frames with CSS `background-position`. Each instance normally plays one grid-based sequence and owns its requestAnimationFrame loop and state (`frame`, pause/done state); callers control it with `play`, `pause`, `resume`, `stop`, `reset`, `step`, and `seek`. Grid sheets are read left-to-right, then top-to-bottom. Optional `animations` definitions select named row sequences explicitly without changing the default grid behavior.

`examples/example.html` is the fixed-size DOM reference and
`examples/responsive-example.html` demonstrates responsive scaling. Stage
sizing and visual styling belong in the page's CSS, not in the renderer.
`README.md` contains the public API; update it when options or methods change.

## Commands

There is no lint configuration or automated test runner. The package uses npm
and Rollup only for building its ESM and classic browser entries.

- Check JavaScript syntax: `node --check dist/sprite-animator.browser.js`
- Build package and browser entries: `npm run build`
- Run the Rollup watcher and live-reload example server: `npm run dev`
- Run the browser demo from the repository root: `python3 -m http.server 8000`
- Open `http://localhost:8000/examples/example.html` or `http://localhost:8000/examples/responsive-example.html` in a browser to verify animation and asset loading.

There is no single-test command because no test framework is configured. For focused changes, use the syntax check and the browser demo.

## Repository conventions

- Preserve `src/sprite-animator.js` as the single implementation source; do not hand-edit `dist/`.
- Keep the runtime dependency-free and directly loadable from a script tag.
- Keep the generated element minimally styled: layout/background positioning is implementation detail, while stage dimensions, colors, pixelation, and other visual styling remain external CSS.
- Preserve chainability for control methods (`play`, `pause`, `resume`, `toggle`, `stop`, `reset`, `step`, `seek`, and `set`).
- Keep grid metadata consistent across `dist/` usage, `examples/`, and `README.md`; the checked-in demo asset uses four horizontal 256x384 frames.
