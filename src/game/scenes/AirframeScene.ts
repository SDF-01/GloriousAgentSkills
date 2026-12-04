import Phaser from "phaser";
import { music } from "../../audio/music.ts";
import { sfx } from "../../audio/sfx.ts";
import { airframesAt, baseById, isAirframePlayable } from "../../content/bases.ts";
import { sortieForAirframe } from "../../content/sorties/index.ts";
import type { Airframe } from "../../rules/types.ts";
import { bindKeys, directionOf, isBack, isConfirm } from "../keys.ts";
import { wrapText } from "../font.ts";
import { addBackButton, addBanner, addScanlines, focusGame, PixelBlock, textWidth } from "../pixel-text.ts";
import { blockInput, inputBlocked } from "../input-lock.ts";
import { reducedMotion } from "../preferences.ts";
import { selectionCardKey } from "../selection-cards.ts";
import { getAirframeId, getBase } from "../session.ts";
import { chooseTrainingAircraft } from "../training-flow.ts";
import { COLOR, VIEW } from "../theme.ts";
import { startTeaserOpener } from "./WelcomeScene.ts";

type Grid = {
  columns: number;
  cardW: number;
  cardH: number;
  x: number;
  y: number;
  gap: number;
};

type Slot = {
  x: number;
  y: number;
  w: number;
  h: number;
};

type CarouselCard = {
  image: Phaser.GameObjects.Image;
  frame: Phaser.GameObjects.Graphics;
  veil: Phaser.GameObjects.Graphics;
  stamp: PixelBlock;
  zone: Phaser.GameObjects.Zone;
};

export class AirframeScene extends Phaser.Scene {
  private jets: Airframe[] = [];
  private index = 0;
  private cards: Phaser.GameObjects.Graphics[] = [];
  private grid: Grid = { columns: 1, cardW: 100, cardH: 70, x: 0, y: 0, gap: 6 };
  private useCards = false;
  private carousel: CarouselCard[] = [];
  private hint?: PixelBlock;
  private turn = 0;

  constructor() {
    super("airframe");
  }

  preload(): void {
    const baseId = getBase(this.game.registry);
    for (const jet of airframesAt(baseId ?? "")) {
      const key = selectionCardKey(jet.id);
      if (!this.textures.exists(key)) this.load.image(key, `menu/cards/${jet.id}.jpg`);
    }
  }

  create(): void {
    this.cards = [];
    this.carousel = [];
    this.index = 0;
    this.turn = 0;
    this.hint = undefined;
    focusGame(this);
    const baseId = getBase(this.game.registry);
    const base = baseId ? baseById(baseId) : undefined;
    if (!base) {
      this.scene.start("base");
      return;
    }
    this.jets = airframesAt(base.id);
    const saved = getAirframeId(this.game.registry);
    const savedIndex = this.jets.findIndex((jet) => jet.id === saved && isAirframePlayable(jet.id));
    const playableIndex = this.jets.findIndex((jet) => isAirframePlayable(jet.id));
    this.index = savedIndex >= 0 ? savedIndex : Math.max(0, playableIndex);
    this.useCards = this.jets.length > 0 && this.jets.every((jet) => this.textures.exists(selectionCardKey(jet.id)));
    music.play("loading");
    this.add.rectangle(VIEW.width / 2, VIEW.height / 2, VIEW.width, VIEW.height, COLOR.bg);
    if (this.useCards) this.drawCards();
    else this.drawGrid(base.name);
    addBanner(this);
    addScanlines(this);
    bindKeys(this, (event) => this.onKey(event));
  }

  private drawCards(): void {
    addBackButton(this, 6, () => this.goBack());
    // Sits above the two-line banner at VIEW.height - 20; at 242 it touched the banner.
    this.hint = new PixelBlock(this, 0, 232);
    this.hint.centerHorizontally();
    this.hint.setDepth(8);
    this.jets.forEach((jet, index) => {
      const image = this.add.image(VIEW.width / 2, 140, selectionCardKey(jet.id)).setOrigin(0.5);
      const frame = this.add.graphics();
      const veil = this.add.graphics();
      const stamp = new PixelBlock(this, 0, 0);
      stamp.setDepth(8);
      const zone = this.add.zone(VIEW.width / 2, 140, 10, 10).setOrigin(0.5).setInteractive();
      zone.on("pointerdown", () => this.pickCard(index));
      this.carousel.push({ image, frame, veil, stamp, zone });
    });
    this.layoutCarousel(false);
  }

  private goBack(): void {
    if (inputBlocked(this)) return;
    blockInput(this);
    this.scene.start("base");
  }

  private pickCard(index: number): void {
    if (inputBlocked(this)) return;
    if (index === this.index) {
      this.choose();
      return;
    }
    this.revolve(index - this.index);
    sfx.move();
  }

  private layoutCarousel(animate: boolean): void {
    const places = placesFor(this.jets.length, this.index);
    const focused = this.jets[this.index];
    const hint = focused && !isAirframePlayable(focused.id)
      ? "LOCKED SILHOUETTE    SELECT F-15EX    ESC BASE"
      : "STEP 2 / SELECT F-15EX    ENTER CONFIRMS    ESC BASE";
    this.hint?.setBlock([hint], COLOR.dim);
    const turn = animate ? ++this.turn : this.turn;
    this.carousel.forEach((card, index) => {
      const place = places[index];
      if (!place) return;
      const focusedCard = index === this.index;
      card.image.setDepth(focusedCard ? 6 : 3);
      card.frame.setDepth(focusedCard ? 7 : 4);
      card.veil.setDepth(focusedCard ? 7 : 4);
      card.stamp.setDepth(focusedCard ? 8 : 5);
      card.zone.setDepth(9);
      const paint = () => this.paintCarouselCard(card, index);
      if (!animate || reducedMotion()) {
        card.image.setPosition(place.x, place.y);
        card.image.setDisplaySize(place.w, place.h);
        paint();
        return;
      }
      this.tweens.killTweensOf(card.image);
      this.tweens.add({
        targets: card.image,
        x: place.x,
        y: place.y,
        displayWidth: place.w,
        displayHeight: place.h,
        duration: 280,
        ease: "Cubic.easeInOut",
        onUpdate: () => {
          if (turn !== this.turn) return;
          paint();
        },
        onComplete: () => {
          if (turn !== this.turn) return;
          paint();
        },
      });
    });
  }

  private paintCarouselCard(card: CarouselCard, index: number): void {
    const width = card.image.displayWidth;
    const height = card.image.displayHeight;
    const x = card.image.x;
    const y = card.image.y;
    const left = Math.round(x - width / 2);
    const top = Math.round(y - height / 2);
    const jet = this.jets[index];
    const locked = !jet || !isAirframePlayable(jet.id);
    card.frame.clear();
    card.veil.clear();
    if (index === this.index) {
      card.frame.lineStyle(1, locked ? COLOR.dim : COLOR.sodium, 1);
      card.frame.strokeRect(left - 3, top - 3, Math.round(width) + 6, Math.round(height) + 6);
    }
    if (locked) {
      // Smash Bros style: solid black silhouette, no readable markings.
      card.image.setTintFill(SILHOUETTE);
      card.image.setAlpha(1);
      card.veil.fillStyle(0x000000, 0.18);
      card.veil.fillRect(left, top, Math.round(width), Math.round(height));
      const label = "?";
      const stampX = Math.round(x - textWidth(label) / 2);
      const stampY = Math.round(y - 4);
      card.stamp.setPosition(stampX, stampY);
      card.stamp.setBlock([label], COLOR.dim);
      card.stamp.setVisible(true);
    } else {
      card.image.clearTint();
      card.image.setAlpha(1);
      card.stamp.setVisible(false);
    }
    card.zone.setPosition(x, y);
    card.zone.setSize(width, height, true);
  }

  private drawGrid(baseName: string): void {
    this.grid = gridFor(this.jets.length);
    const title = new PixelBlock(this, 0, 2);
    title.centerHorizontally();
    title.setBlock([`${baseName} AIRCRAFT`], COLOR.sodium);
    const hint = new PixelBlock(this, 0, 12);
    hint.centerHorizontally();
    hint.setBlock(["PLAYABLE NOW: F-15EX ONLY. NEXT: TEASER, THEN HANGAR."], COLOR.dim);
    addBackButton(this, 2, () => this.goBack());
    this.jets.forEach((jet, index) => {
      const { x, y } = cell(index, this.grid);
      const card = this.add.graphics();
      this.cards.push(card);
      const locked = !isAirframePlayable(jet.id);
      const artW = Math.max(40, Math.min(96, this.grid.cardW - 12 * 6 - 24));
      const artH = this.grid.cardH - 8;
      const picture = this.add.image(x + 6, y, jet.id).setOrigin(0, 0);
      const scale = Math.min(artW / picture.width, artH / picture.height);
      const drawnW = picture.width * scale;
      const drawnH = picture.height * scale;
      picture.setPosition(x + 6, y + Math.round((this.grid.cardH - drawnH) / 2));
      picture.setScale(scale);
      if (locked) {
        picture.setTintFill(SILHOUETTE);
        picture.setAlpha(1);
      }
      const textX = x + 6 + Math.round(drawnW) + 6;
      const nameCols = Math.max(8, Math.floor((this.grid.cardW - (textX - x) - 6) / 6));
      const label = new PixelBlock(this, textX, y + 8);
      const sortie = sortieForAirframe(jet.id);
      label.setBlock(
        locked ? ["???", "COMING SOON"] : [jet.mds, ...wrapText(jet.name, nameCols).slice(0, 2)],
        locked ? COLOR.dim : COLOR.text,
      );
      const meta = new PixelBlock(this, textX, y + this.grid.cardH - 24);
      meta.setBlock([locked ? "LOCKED" : jet.tail], COLOR.dim);
      if (!locked) {
        const pips = this.add.graphics();
        const difficulty = sortie?.difficulty ?? 1;
        for (let pip = 0; pip < 3; pip += 1) {
          pips.fillStyle(pip < difficulty ? COLOR.sodium : COLOR.line, 1);
          pips.fillRect(textX + pip * 8, y + this.grid.cardH - 12, 5, 5);
        }
      }
      const zone = this.add.zone(x, y, this.grid.cardW, this.grid.cardH).setOrigin(0, 0).setInteractive();
      zone.on("pointerdown", () => {
        this.index = index;
        this.paint();
        this.choose();
      });
    });
    this.paint();
  }

  private paint(): void {
    if (this.useCards) {
      this.layoutCarousel(false);
      return;
    }
    this.cards.forEach((card, index) => {
      const { x, y } = cell(index, this.grid);
      const selected = index === this.index;
      const locked = !isAirframePlayable(this.jets[index]?.id ?? "");
      card.clear();
      card.fillStyle(selected ? (locked ? 0x2a2228 : 0x3a2a16) : COLOR.panel, 1);
      card.fillRect(x, y, this.grid.cardW, this.grid.cardH);
      card.lineStyle(1, selected ? (locked ? COLOR.dim : COLOR.sodium) : COLOR.line, 1);
      card.strokeRect(x + 0.5, y + 0.5, this.grid.cardW - 1, this.grid.cardH - 1);
    });
  }

  private onKey(event: KeyboardEvent): void {
    if (event.repeat || inputBlocked(this)) return;
    if (isBack(event)) {
      this.goBack();
      return;
    }
    const slot = slotOf(event);
    if (slot !== null && slot < this.jets.length) {
      this.index = slot;
      this.paint();
      this.choose();
      return;
    }
    const direction = directionOf(event);
    if (this.useCards) {
      if (direction === "right" || direction === "down") this.move(1);
      if (direction === "left" || direction === "up") this.move(-1);
    } else {
      if (direction === "right") this.move(1);
      if (direction === "left") this.move(-1);
      if (direction === "down") this.move(this.grid.columns);
      if (direction === "up") this.move(-this.grid.columns);
    }
    if (isConfirm(event)) this.choose();
  }

  private move(delta: number): void {
    if (this.jets.length === 0) return;
    if (this.useCards) this.revolve(delta);
    else {
      this.index = Math.min(this.jets.length - 1, Math.max(0, this.index + delta));
      this.paint();
    }
    sfx.move();
  }

  private revolve(delta: number): void {
    const count = this.jets.length;
    if (count === 0) return;
    this.index = (this.index + delta + count) % count;
    this.layoutCarousel(true);
  }

  private choose(): void {
    if (inputBlocked(this)) return;
    const jet = this.jets[this.index];
    if (!jet) throw new Error("No aircraft selected");
    if (!isAirframePlayable(jet.id)) {
      sfx.blocked();
      this.hint?.setBlock(["LOCKED. SELECT THE F-15EX."], COLOR.red);
      return;
    }
    blockInput(this);
    sfx.confirm();
    chooseTrainingAircraft(this.game.registry, jet.id);
    // Mackey opener: teaser flight first. Hangar tutorial comes after recover.
    startTeaserOpener(this);
  }
}

/** Near-black fill for locked picker art (Smash Bros unlock silhouette). */
const SILHOUETTE = 0x05070c;

function placesFor(count: number, focus: number): Slot[] {
  const gap = 8;
  const margin = 8;
  const mid = Math.floor((count - 1) / 2);
  const inner = VIEW.width - margin * 2 - gap * Math.max(0, count - 1);
  const weights = Array.from({ length: count }, (_, slot) => {
    const distance = Math.abs(slot - mid);
    return distance === 0 ? 1.5 : Math.max(0.85, 1.2 - distance * 0.2);
  });
  const sum = weights.reduce((total, weight) => total + weight, 0);
  let widths = weights.map((weight) => (inner * weight) / sum);
  let heights = widths.map((width) => width / 2);
  const tallest = Math.max(...heights, 1);
  const maxH = 188;
  if (tallest > maxH) {
    const fit = maxH / tallest;
    widths = widths.map((width) => width * fit);
    heights = heights.map((height) => height * fit);
  }
  const row = widths.reduce((total, width) => total + width, 0) + gap * Math.max(0, count - 1);
  let cursor = (VIEW.width - row) / 2;
  const bottom = Math.min(234, (6 + 236) / 2 + Math.max(...heights, 1) / 2);
  const slots = widths.map((width, slot) => {
    const height = heights[slot] ?? width / 2;
    const place = { x: cursor + width / 2, y: bottom - height / 2, w: width, h: height };
    cursor += width + gap;
    return place;
  });
  const order = Array.from({ length: count }, (_, slot) => (focus - mid + slot + count) % count);
  const placed: Slot[] = [];
  order.forEach((jetIndex, slot) => {
    const place = slots[slot];
    if (place) placed[jetIndex] = place;
  });
  return placed;
}

function slotOf(event: KeyboardEvent): number | null {
  switch (event.key) {
    case "1":
      return 0;
    case "2":
      return 1;
    case "3":
      return 2;
    case "4":
      return 3;
    default:
      return null;
  }
}

function gridFor(count: number): Grid {
  const columns = count >= 6 ? 3 : count === 4 ? 2 : Math.max(1, count);
  const rows = Math.ceil(count / columns);
  const gap = 6;
  const innerW = VIEW.width - 16;
  const cardW = Math.floor((innerW - (columns - 1) * gap) / columns);
  const cardH = rows > 2 ? 68 : 90;
  const gridW = columns * cardW + (columns - 1) * gap;
  const gridH = rows * cardH + (rows - 1) * gap;
  return {
    columns,
    cardW,
    cardH,
    gap,
    x: Math.round((VIEW.width - gridW) / 2),
    y: 20 + Math.round((228 - gridH) / 2),
  };
}

function cell(index: number, grid: Grid): { x: number; y: number } {
  const column = index % grid.columns;
  const row = Math.floor(index / grid.columns);
  return {
    x: grid.x + column * (grid.cardW + grid.gap),
    y: grid.y + row * (grid.cardH + grid.gap),
  };
}
