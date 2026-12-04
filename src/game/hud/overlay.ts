import { drawHud } from "./draw.ts";
import { layoutHud } from "./layout.ts";
import { reducedMotion } from "../preferences.ts";
import { hudOptions, type HudOptions } from "./options.ts";
import type { HudIcons, HudSnapshot } from "./types.ts";

/**
 * Canvas overlay for the flight HUD. FlightScene calls resize() and draw() every frame;
 * both used to do expensive work every frame (resetting the canvas backing store and
 * styles, and reading + parsing localStorage). Options are now read once per overlay
 * and resize() only touches the DOM when the target rectangle actually changed.
 */
export class HudOverlay {
  readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly options: HudOptions;
  private width = 1;
  private height = 1;
  private sizedFor = "";
  private icons: HudIcons = {};

  constructor(parent: HTMLElement) {
    this.canvas = document.createElement("canvas");
    this.canvas.className = "hud-overlay";
    parent.appendChild(this.canvas);
    const ctx = this.canvas.getContext("2d");
    if (!ctx) throw new Error("HUD canvas is unavailable");
    this.ctx = ctx;
    // Canvas text falls back to a system font until the bundled face has loaded.
    void document.fonts?.load('10px "IBM Plex Mono"').catch(() => undefined);
    const options = hudOptions();
    // Reduced motion also stops the warning lights flashing.
    this.options = { ...options, flash: options.flash && !reducedMotion() };
  }

  setIcons(icons: HudIcons): void {
    this.icons = icons;
  }

  /**
   * Size and pin the overlay to the letterboxed Phaser canvas rect
   * so instruments line up with the playfield.
   */
  resize(box: DOMRect): void {
    const parent = this.canvas.parentElement;
    const parentBox = parent?.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const left = parentBox ? box.left - parentBox.left : 0;
    const top = parentBox ? box.top - parentBox.top : 0;
    const key = [left, top, box.width, box.height, dpr].join(",");
    if (key === this.sizedFor) return;
    this.sizedFor = key;
    this.width = Math.max(2, box.width);
    this.height = Math.max(2, box.height);
    this.canvas.style.left = `${Math.round(left)}px`;
    this.canvas.style.top = `${Math.round(top)}px`;
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  draw(hud: HudSnapshot, now: number): void {
    const { scale, flash } = this.options;
    drawHud(this.ctx, layoutHud(this.width, this.height, scale), hud, now, flash, this.icons);
  }

  dispose(): void {
    this.canvas.remove();
  }
}
