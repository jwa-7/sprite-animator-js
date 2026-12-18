import { defineConfig } from "rollup";

export default defineConfig([
  {
    input: "src/sprite-animator.js",
    output: {
      file: "dist/sprite-animator.js",
      format: "es",
      banner: "/* Generated from src/sprite-animator.js. Do not edit directly. */",
      sourcemap: true
    }
  },
  {
    input: "src/browser.js",
    output: {
      file: "dist/sprite-animator.browser.js",
      format: "iife",
      name: "SpriteAnimator",
      banner: "/* Generated from src/sprite-animator.js. Do not edit directly. */",
      exports: "default"
    }
  }
]);
