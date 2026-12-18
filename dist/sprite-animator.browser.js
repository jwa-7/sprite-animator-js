/* Generated from src/sprite-animator.js. Do not edit directly. */
var SpriteAnimator = (function () {
  'use strict';

  /**
   * @typedef {Object} SpriteAnimatorOptions
   * @property {string} src Sprite-sheet URL.
   * @property {number} frameWidth Width of one frame in pixels.
   * @property {number} frameHeight Height of one frame in pixels.
   * @property {number} [columns] Frames per row.
   * @property {number} [frameCount] Number of frames to play.
   * @property {Object<string, Object>} [animations] Named row animations.
   * @property {string} [animation] Initial named animation.
   * @property {number} [fps=12] Frames per second.
   * @property {boolean} [loop=true] Whether playback wraps.
   * @property {number} [row=0] Grid row offset.
   * @property {number} [start=0] Starting frame offset.
   * @property {'auto'|'fit'|number} [scale='auto'] Render scale.
   * @property {number} [maxScale=Infinity] Maximum automatic scale.
   * @property {string} [align='center'] Stage alignment, such as 'center' or 'bottom right'.
   * @property {number} [speed=1] Playback multiplier; negative values play backwards.
   * @property {number} [rotation=0] Rotation in degrees.
   * @property {boolean} [flipX=false] Mirror horizontally.
   * @property {boolean} [flipY=false] Mirror vertically.
   * @property {boolean} [autoplay=true] Start playback when the image is ready.
   * @property {string} [className='sprite-animator'] Class for the generated sprite element.
   * @property {function} [onFrame] Called as `(frame, count)`.
   * @property {function} [onEnd] Called when a non-looping sequence ends.
   * @property {function} [onReady] Called as `(animator)` after the image loads.
   * @property {function} [onLayout] Called as `(animator)` after layout changes.
   */

  /**
   * Animate a sprite sheet on a DOM element using CSS backgrounds.
   *
   * The stage should be sized and styled by the caller. The generated child
   * receives the configured class and only the positioning needed for playback.
   *
   * @class
   * @param {HTMLElement} stage Container element.
   * @param {SpriteAnimatorOptions} options Sprite source and playback settings.
   */
  function SpriteAnimator(stage, options) {
    options = options || {};

    if (!stage) {
      throw new Error("SpriteAnimator requires a stage element.");
    }
    if (!options.src) {
      throw new Error("SpriteAnimator requires a sprite-sheet src.");
    }
    if (!options.frameWidth || !options.frameHeight) {
      throw new Error("SpriteAnimator requires frameWidth and frameHeight.");
    }

    this.stage = stage;
    this.src = options.src;
    this.frameWidth = options.frameWidth || options.fw;
    this.frameHeight = options.frameHeight || options.fh;
    this.columns = options.columns || options.cols || 0;
    this.animations = options.animations || null;
    this.animationName = null;
    this.baseRow = options.row || 0;
    this.baseStart = options.start || 0;
    this.baseFrameCount = options.frameCount;
    this.baseFps = options.fps || 12;
    this.baseLoop = options.loop !== false;
    this.frameCount = options.frameCount;
    this.totalFrames = 0;
    this.fps = this.baseFps;
    this.loop = this.baseLoop;
    this.row = this.baseRow;
    this.start = this.baseStart;
    this.scale = options.scale === undefined ? "auto" : options.scale;
    this.maxScale = options.maxScale === undefined ? Infinity : options.maxScale;
    this.align = options.align || "center";
    this.speed = options.speed === undefined ? 1 : options.speed;
    this.rotation = options.rotation === undefined ? (options.rot || 0) : options.rotation;
    this.flipX = options.flipX === true || options.fx === true;
    this.flipY = options.flipY === true || options.fy === true;
    this.autoplay = options.autoplay !== false;
    this.onFrame = options.onFrame;
    this.onEnd = options.onEnd;
    this.onReady = options.onReady;
    this.onLayout = options.onLayout;
    this.frame = 0;
    this.paused = true;
    this.done = false;
    this.ready = false;
    this.raf = 0;

    this.element = stage.appendChild(document.createElement("div"));
    this.element.className = options.className || "sprite-animator";
    this.element.style.position = "absolute";
    this.element.style.left = "0";
    this.element.style.top = "0";
    this.element.style.backgroundRepeat = "no-repeat";

    this.resizeObserver = typeof globalThis.ResizeObserver === "function"
      ? new globalThis.ResizeObserver(this.layout.bind(this))
      : null;
    if (this.resizeObserver) {
      this.resizeObserver.observe(stage);
    }

    this.layout();
    this.image = new Image();
    this.image.onload = this.handleImageReady.bind(this);
    this.image.onerror = function () {
      throw new Error("Unable to load sprite sheet: " + this.src);
    }.bind(this);
    this.image.src = this.src;

    if (options.animation !== undefined) {
      this.setAnimation(options.animation);
    }
  }

  SpriteAnimator.prototype.handleImageReady = function () {
    if (!this.columns) {
      this.columns = Math.floor(this.image.naturalWidth / this.frameWidth);
    }
    var count = this.columns * Math.floor(this.image.naturalHeight / this.frameHeight);
    this.totalFrames = count;
    this.frameCount = Math.max(1, Math.min(this.frameCount || count, count));
    this.ready = true;
    this.layout();
    this.play(!this.autoplay);
    if (this.onReady) {
      this.onReady(this);
    }
  };

  SpriteAnimator.prototype.play = function (nameOrHold) {
    var hold = typeof nameOrHold === "boolean" ? nameOrHold : false;
    if (typeof nameOrHold === "string") {
      this.setAnimation(nameOrHold);
    }
    if (!this.ready) {
      return this;
    }
    this.frame = this.speed < 0 ? this.frameCount - 1 : 0;
    this.done = false;
    this.paused = !!hold;
    this.draw();
    this.run();
    return this;
  };

  /**
   * Select a named animation from the sprite sheet.
   * @param {string|null} name Animation name, or null to restore grid settings.
   * @returns {SpriteAnimator} This animator.
   */
  SpriteAnimator.prototype.setAnimation = function (name) {
    if (name === null || name === undefined) {
      this.animationName = null;
      this.row = this.baseRow;
      this.start = this.baseStart;
      this.frameCount = this.baseFrameCount;
      this.fps = this.baseFps;
      this.loop = this.baseLoop;
    } else {
      if (!this.animations || !this.animations[name]) {
        throw new Error("Unknown sprite animation: " + name);
      }
      var definition = this.animations[name];
      this.animationName = name;
      this.row = definition.row || 0;
      this.start = definition.start || 0;
      this.frameCount = definition.frameCount;
      this.fps = definition.fps === undefined ? this.baseFps : definition.fps;
      this.loop = definition.loop === undefined ? this.baseLoop : definition.loop;
    }

    this.done = false;
    this.frame = 0;
    if (this.ready) {
      this.frameCount = Math.max(
        1,
        Math.min(this.frameCount || this.totalFrames, this.totalFrames)
      );
      this.layout();
      this.draw();
    }
    return this;
  };

  /**
   * Pause without changing the current frame.
   * @returns {SpriteAnimator} This animator.
   */
  SpriteAnimator.prototype.pause = function () {
    this.paused = true;
    this.cancel();
    return this;
  };

  /**
   * Resume from the current frame.
   * @returns {SpriteAnimator} This animator.
   */
  SpriteAnimator.prototype.resume = function () {
    if (this.done) {
      return this.play();
    }
    this.paused = false;
    this.run();
    return this;
  };

  /**
   * Toggle between paused and playing states.
   * @returns {SpriteAnimator} This animator.
   */
  SpriteAnimator.prototype.toggle = function () {
    return this.paused ? this.resume() : this.pause();
  };

  /**
   * Stop and reset to the first frame.
   * @returns {SpriteAnimator} This animator.
   */
  SpriteAnimator.prototype.stop = function () {
    this.pause();
    this.frame = this.speed < 0 ? this.frameCount - 1 : 0;
    this.done = false;
    if (this.ready) {
      this.draw();
    }
    return this;
  };

  /**
   * Reset playback without changing the current sequence.
   * @returns {SpriteAnimator} This animator.
   */
  SpriteAnimator.prototype.reset = function () {
    return this.stop();
  };

  /**
   * Advance by a number of frames while paused.
   * @param {number} [amount=1] Frames to advance; negative steps backwards.
   * @returns {SpriteAnimator} This animator.
   */
  SpriteAnimator.prototype.step = function (amount) {
    this.pause();
    if (this.ready) {
      this.advance(amount === undefined ? 1 : amount, true);
    }
    return this;
  };

  /**
   * Select a frame in the current sequence.
   * @param {number} frame Zero-based frame index.
   * @returns {SpriteAnimator} This animator.
   */
  SpriteAnimator.prototype.seek = function (frame) {
    if (this.ready) {
      this.frame = Math.max(0, Math.min(this.frameCount - 1, frame | 0));
      this.draw();
    }
    return this;
  };

  /**
   * Update options and relayout the sprite.
   * @param {Object} options Options to merge.
   * @returns {SpriteAnimator} This animator.
   */
  SpriteAnimator.prototype.set = function (options) {
    Object.assign(this, options);
    if (!this.animationName) {
      if (options.row !== undefined) this.baseRow = options.row;
      if (options.start !== undefined) this.baseStart = options.start;
      if (options.frameCount !== undefined) this.baseFrameCount = options.frameCount;
      if (options.fps !== undefined) this.baseFps = options.fps;
      if (options.loop !== undefined) this.baseLoop = options.loop;
    }
    if (Object.prototype.hasOwnProperty.call(options, "className")) {
      this.element.className = options.className;
    }
    if (options.frameCount !== undefined) {
      this.frameCount = Math.max(1, Math.min(options.frameCount, this.totalFrames || options.frameCount));
      this.frame = Math.min(this.frame, this.frameCount - 1);
    }
    this.layout();
    this.draw();
    return this;
  };

  SpriteAnimator.prototype.run = function () {
    if (!this.ready || this.raf || this.paused) {
      return;
    }

    var last = performance.now();
    var accumulated = 0;
    var tick = function (now) {
      this.raf = 0;
      if (this.paused) {
        return;
      }
      accumulated += Math.min(now - last, 250) / 1000 * this.speed;
      last = now;
      var frameDuration = 1 / this.fps;

      while (Math.abs(accumulated) >= frameDuration) {
        var direction = accumulated < 0 ? -1 : 1;
        accumulated -= direction * frameDuration;
        if (!this.advance(direction)) {
          return;
        }
      }
      this.raf = requestAnimationFrame(tick);
    }.bind(this);

    this.raf = requestAnimationFrame(tick);
  };

  SpriteAnimator.prototype.cancel = function () {
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  };

  SpriteAnimator.prototype.advance = function (direction, forceWrap) {
    var count = this.frameCount;
    var next = this.frame + direction;

    if (next >= 0 && next < count) {
      this.frame = next;
    } else if (forceWrap || this.loop) {
      this.frame = (next + count) % count;
    } else {
      this.frame = direction < 0 ? 0 : count - 1;
      this.done = true;
      this.paused = true;
      this.cancel();
      if (this.onEnd) {
        this.onEnd();
      }
      return false;
    }

    this.draw();
    return true;
  };

  SpriteAnimator.prototype.draw = function () {
    if (!this.ready) {
      return;
    }

    var index = this.start + this.frame;
    var frame = {
      x: (index % this.columns) * this.frameWidth,
      y: (Math.floor(index / this.columns) + this.row) * this.frameHeight,
      w: this.frameWidth,
      h: this.frameHeight
    };

    this.element.style.width = frame.w + "px";
    this.element.style.height = frame.h + "px";
    this.element.style.backgroundImage = 'url("' + this.src + '")';
    this.element.style.backgroundPosition = -frame.x + "px " + -frame.y + "px";
    this.onFrame && this.onFrame(this.frame, this.frameCount);
  };

  SpriteAnimator.prototype.layout = function () {
    if (!this.frameWidth || !this.frameHeight) {
      return;
    }

    var dpr = globalThis.devicePixelRatio || 1;
    var width = this.frameWidth;
    var height = this.frameHeight;
    var radians = this.rotation * Math.PI / 180;
    var rotatedWidth = Math.abs(width * Math.cos(radians)) + Math.abs(height * Math.sin(radians));
    var rotatedHeight = Math.abs(width * Math.sin(radians)) + Math.abs(height * Math.cos(radians));
    var stageWidth = this.stage.clientWidth;
    var stageHeight = this.stage.clientHeight;
    var scale = this.scale;

    if (typeof scale !== "number") {
      var fit = Math.min(stageWidth / rotatedWidth, stageHeight / rotatedHeight);
      scale = scale === "fit" ? fit : Math.max(1, Math.floor(fit * dpr)) / dpr;
      scale = Math.min(scale, this.maxScale);
    }

    var horizontal = /left/.test(this.align) ? 0 : /right/.test(this.align) ? 1 : 0.5;
    var vertical = /top/.test(this.align) ? 0 : /bottom/.test(this.align) ? 1 : 0.5;
    var x = horizontal * (stageWidth - rotatedWidth * scale) + rotatedWidth * scale / 2 - width / 2;
    var y = vertical * (stageHeight - rotatedHeight * scale) + rotatedHeight * scale / 2 - height / 2;

    this.element.style.transform =
      "translate(" + x + "px, " + y + "px) scale(" + scale + ") " +
      "scale(" + (this.flipX ? -1 : 1) + ", " + (this.flipY ? -1 : 1) + ") rotate(" + this.rotation + "deg)";
    this.currentScale = scale;
    this.onLayout && this.onLayout(this);
  };

  /**
   * Destroy the generated element and observers.
   * @returns {void}
   */
  SpriteAnimator.prototype.destroy = function () {
    this.pause();
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    this.element.remove();
  };

  return SpriteAnimator;

})();
