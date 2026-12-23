# Sprite Animator

Sprite Animator is a small JavaScript library for playing sprite sheets in the
browser. It has no runtime dependencies.

It uses a normal DOM element and CSS `background-position`. You can style the
stage and the sprite with your own CSS.

The package provides an ES module for npm and a classic browser build for plain
`<script>` tags.

## Run the examples

```bash
npm install
npm run dev
```

The dev script watches the source, rebuilds the generated bundles, starts the
live-reload server, and opens the responsive example automatically. Open one
of these pages if the browser does not open:

- [Basic example](http://localhost:8765/examples/example.html)
- [Responsive example](http://localhost:8765/examples/responsive-example.html)

To serve the pages without live reload, use:

```bash
python3 -m http.server 8000
```

Then open the same paths on port `8000`.

`npm run dev` uses Rollup watch, `live-server`, and `concurrently` to run the
build watcher and web server together.

Each example has a sprite selector for the Forest Druid, Crimson Robe, Washer,
Dryer, and Hero sprites. The generated Dryer sheet has two rows: idle with the
door open, and closed-door running with moving clothes.

Each example also has an **API options** card. Change a value to see its effect
immediately. The frame size and grid values are shown from the selected sprite;
the other values can be changed live.

The selected sprite supplies the image and frame geometry. The options card
overrides playback and rendering values.

## Project structure

- `src/` — the single source of truth for the library.
- `dist/` — generated ESM and classic browser builds. Do not edit directly.
- `examples/` — the fixed-size and responsive browser demos.
- `sprites/` — sprite sheets and their local licenses.
- `package.json` — npm metadata, build, and development scripts.

## Basic use

### Plain HTML

```html
<div id="stage" class="sprite-stage"></div>
<script src="./dist/sprite-animator.browser.js"></script>
<script>
  var animation = new SpriteAnimator(document.getElementById("stage"), {
    src: "./sprites/forest-druid/forest-druid-walk.png",
    frameWidth: 384,
    frameHeight: 384,
    columns: 5,
    frameCount: 24,
    fps: 12,
    loop: true,
    scale: 0.5
  });
</script>
```

### npm or an ES module

```bash
npm install sprite-animator-js
```

```js
import SpriteAnimator from "sprite-animator-js";

var animation = new SpriteAnimator(document.getElementById("stage"), {
  src: "./sprites/forest-druid/forest-druid-walk.png",
  frameWidth: 384,
  frameHeight: 384,
  columns: 5,
  frameCount: 24,
  fps: 12,
  scale: 0.5
});
```

The npm entry is an ES module. It can be imported by Node or a bundler, but
creating `SpriteAnimator` still needs browser DOM APIs such as `document`,
`Image`, and `requestAnimationFrame`. This package does not provide
server-side rendering.

The stage should have these basic CSS rules:

```css
.sprite-stage {
  position: relative;
  overflow: hidden;
}
```

## Named animations in one sprite sheet

The normal grid mode uses one sequence from the sprite sheet. To define
different animations in separate rows, add an `animations` object:

```js
var animation = new SpriteAnimator(stage, {
  src: "./hero/hero.png",
  frameWidth: 32,
  frameHeight: 32,
  columns: 8,
  animations: {
    idle: { row: 0, frameCount: 4, fps: 6 },
    run: { row: 1, frameCount: 8, fps: 12 },
    hit: { row: 2, frameCount: 3, fps: 10, loop: false }
  }
});

animation.play("run");
```

`row` is zero-based. `frameCount` is the number of frames in that row, and
`fps` is the speed for that animation. `loop: false` plays the animation once
and stops on its last frame.

Named animations are selected explicitly with `play("name")` or
`setAnimation("name")`. If no name is selected, the normal grid settings are
used. This keeps existing sprite sheets compatible. The examples show a
separate animation dropdown only for sprite sheets that define named
animations.

## Options

- `src` — **string**, a URL or path. Required. Example:
  `src: "./sprites/crimson-robe/crimson-robe.png"`.
- `frameWidth` — **number**, source pixels (`px`) for one frame. Example:
  `frameWidth: 256`.
- `frameHeight` — **number**, source pixels (`px`) for one frame. Example:
  `frameHeight: 256`.
- `columns` — **number**, a frame count, not pixels. Example:
  `columns: 4`.
- `frameCount` — **number**, a frame count. Use it to skip unwanted frames.
  Example: `frameCount: 15`.
- `animations` — **object**, named animations stored in different rows. Each
  value uses `row`, `frameCount`, `fps`, and optional `loop` and `start`.
  Example: `animations: { idle: { row: 0, frameCount: 4, fps: 6 } }`.
- `animation` — **string**, an optional initial animation name. Example:
  `animation: "idle"`.
- `fps` — **number**, frames per second. Example: `fps: 12`.
- `loop` — **boolean**, restart after the last frame. Example: `loop: true`.
- `scale` — **string or number**, with no unit:
  - `"auto"` uses whole-pixel scaling where possible. This is best for
    pixel-art because it keeps the image sharper.
  - `"fit"` fits the sprite inside the stage. It can use fractional scaling,
    so the image may look softer.
  - `0.5`, `1`, or `2` uses a fixed scale multiplier. Example:
    `scale: 0.5`.
- `maxScale` — **number**, a scale multiplier with no unit. Example:
  `maxScale: 3`.
- `align` — **string**, a position name, not pixels. Examples:
  `align: "center"`, `align: "top left"`, `align: "bottom right"`.
- `speed` — **number**, a playback multiplier with no unit. Example:
  `speed: 1.5`. Use `speed: -1` to play backwards.
- `rotation` — **number**, degrees. Example: `rotation: 90`.
- `flipX` and `flipY` — **boolean**, mirror the sprite. Example:
  `flipX: true`.
- `autoplay` — **boolean**, start when the image is ready. Example:
  `autoplay: false`.
- `className` — **string**, a CSS class name. Example:
  `className: "hero-sprite"`.
- `onFrame` — **function**, called with `(frame, count)`. Example:
  `onFrame: function (frame) { console.log(frame); }`.
- `onEnd` — **function**, called when a non-looping sequence ends. Example:
  `onEnd: function () { console.log("done"); }`.
- `onReady` — **function**, called with the animator after the image loads.
  Example: `onReady: function (sprite) { sprite.play(); }`.
- `onLayout` — **function**, called with the animator after layout changes.
  Example: `onLayout: function (sprite) { console.log(sprite.currentScale); }`.

## Controls

All control methods return the animator, so calls can be chained:

```js
animation.play();
animation.pause();
animation.resume();
animation.toggle();
animation.stop();
animation.reset();
animation.step(1);
animation.seek(2);
animation.play("idle");
animation.setAnimation("run");
animation.set({ scale: "fit", align: "bottom" });
animation.destroy();
```

- `pause()` keeps the current frame.
- `resume()` continues from the current frame.
- `stop()` pauses and returns to the first frame.
- `reset()` returns to the first frame.
- `step(1)` moves one frame while paused.
- `seek(2)` selects a frame while paused.
- `play("name")` selects and starts a named animation.
- `setAnimation("name")` selects a named animation without starting playback.
- `destroy()` removes the generated DOM element and stops playback.

## Scaling and styling

There are two simple ways to size the sprite.

### Fixed library scaling

Use a number when the sprite should always have the same size:

```js
new SpriteAnimator(stage, {
  src: "./sprites/crimson-robe/crimson-robe.png",
  frameWidth: 256,
  frameHeight: 256,
  columns: 4,
  scale: 1
});
```

This is useful for games with a fixed pixel size.

### Responsive stage scaling

Use `scale: "fit"` and let CSS control the stage size:

```css
.responsive-stage {
  position: relative;
  width: 100%;
  height: clamp(240px, 60vw, 640px);
  overflow: hidden;
}
```

```js
new SpriteAnimator(stage, {
  src: "./sprites/forest-druid/forest-druid-walk.png",
  frameWidth: 384,
  frameHeight: 384,
  columns: 5,
  frameCount: 24,
  scale: "fit"
});
```

For pixel-art, integer scaling is usually preferable because it avoids
interpolation blur. Use `scale: "auto"` when sharp pixels are more important
than filling every part of the stage. The library chooses the largest
whole-pixel scale that fits; on high-DPI screens it can use device-pixel steps,
such as `1.5` on a 2x display. This can leave some empty space.

Use `scale: "fit"` when the sprite should fill the available stage exactly.
This may use fractional values and can look softer, but it makes better use of
the available space. The responsive example uses `"fit"` to demonstrate this
trade-off. Add `image-rendering: pixelated` in your CSS when you want the
browser to preserve a pixel-art look.

The library changes the sprite scale when the stage size changes. The
`examples/responsive-example.html` page shows this approach.

## Development and build

The single source of truth is `src/sprite-animator.js`. The files in `dist/`
are generated outputs for npm imports and classic script tags. Do not edit
those generated files directly. Run the build to refresh them:

```bash
npm install
npm run build
```

For development, run the watcher and live-reload server:

```bash
npm run dev
```

This watches `src/`, rebuilds the generated files, serves the repository root,
and opens the responsive example at
`http://localhost:8765/examples/responsive-example.html`.

The examples are in `examples/` and load
`../dist/sprite-animator.browser.js` with a normal script tag. Each page labels
this loading method visibly.

## Sprite examples and licenses

The example sprites are from [AutoSprite](https://www.autosprite.io/):

- [Forest Druid page](https://www.autosprite.io/free-sprite-sheets/forest-druid)
  - License: [CC0 1.0](sprites/forest-druid/LICENSE.txt)
- [Crimson Robe](https://www.autosprite.io/free-sprites/crimson-robe)
  - License: [CC0 1.0](sprites/crimson-robe/LICENSE.txt)

The local license files are included with each sprite folder. CC0 allows use,
modification, and redistribution, including commercial use.

The Dryer sprite is a generated demo asset included in
`sprites/dryer/dryer.png`; its two rows demonstrate idle with the door open and
closed-door running with moving clothes.

## AI disclosure

The library code, examples, and this documentation were created and edited
with help from AI. The sprite assets were made available through AutoSprite;
their local license files are the source of the asset license information.

> The Washer and Dryer demo sprites are AI-generated because suitable resources were not available. They are demonstration assets only. For production or commercial use, please source, purchase, or commission artwork from a professional artist.
