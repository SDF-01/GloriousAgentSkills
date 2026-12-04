import Phaser from "phaser";
import { COLOR, VIEW } from "../theme.ts";
import { focusGame } from "../pixel-text.ts";

const GAMES = [
  { name: "OPEN PANEL", family: "access" },
  { name: "WIRE CONNECT", family: "avionics" },
  { name: "GAUGE ALIGN", family: "propulsion" },
  { name: "SAFETY SEQ", family: "egress" },
  { name: "SWIPE PUMP", family: "fuels" },
  { name: "FIND LEAK", family: "hydraulics" },
  { name: "CLOSE CIRCUIT", family: "electrical" },
  { name: "SPOT DEFECT", family: "ndi" },
  { name: "PATCH PANEL", family: "structures" },
  { name: "METER READ", family: "backshop" },
  { name: "CYCLE STATION", family: "armament" },
  { name: "COUNT CONFIRM", family: "munitions" },
];

export class MinigamePrototypeScene extends Phaser.Scene {
  private current = 0;
  private timer = 0;
  private timerMax = 0;
  private running = false;
  private done = false;
  private state: any = {};
  private drag: any = null;
  private titleText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private resultText!: Phaser.GameObjects.Text;
  private g!: Phaser.GameObjects.Graphics;

  constructor() { super("minigame-prototype"); }

  create(): void {
    focusGame(this);
    this.add.rectangle(VIEW.width / 2, VIEW.height / 2, VIEW.width, VIEW.height, COLOR.bg);
    this.g = this.add.graphics();
    this.titleText = this.add.text(VIEW.width / 2, 20, "", { fontSize: "14px", color: "#e39b3a", fontFamily: "monospace" }).setOrigin(0.5);
    this.timerText = this.add.text(VIEW.width / 2, 40, "", { fontSize: "11px", color: "#93a9c6", fontFamily: "monospace" }).setOrigin(0.5);
    this.resultText = this.add.text(VIEW.width / 2, VIEW.height - 40, "", { fontSize: "14px", color: "#39ff7a", fontFamily: "monospace" }).setOrigin(0.5);

    // nav buttons
    const prev = this.add.text(40, VIEW.height - 30, "◀ PREV", { fontSize: "10px", color: "#93a9c6", fontFamily: "monospace" }).setInteractive();
    const next = this.add.text(VIEW.width - 80, VIEW.height - 30, "NEXT ▶", { fontSize: "10px", color: "#93a9c6", fontFamily: "monospace" }).setInteractive();
    const restart = this.add.text(VIEW.width / 2 - 30, VIEW.height - 30, "RESTART", { fontSize: "10px", color: "#93a9c6", fontFamily: "monospace" }).setInteractive();
    prev.on("pointerdown", () => { this.current = (this.current - 1 + GAMES.length) % GAMES.length; this.init(); });
    next.on("pointerdown", () => { this.current = (this.current + 1) % GAMES.length; this.init(); });
    restart.on("pointerdown", () => { this.init(); });

    this.input.on("pointerdown", (p: Phaser.Input.Pointer) => this.onDown(p));
    this.input.on("pointermove", (p: Phaser.Input.Pointer) => this.onMove(p));
    this.input.on("pointerup", () => this.onUp());

    this.init();
  }

  private init(): void {
    const g = GAMES[this.current];
    this.titleText.setText(g.name);
    this.state = {};
    this.done = false; this.success = false; this.running = true;
    this.timerMax = 0; this.timer = 0;
    this.drag = null;
    this.setup(g.family);
  }

  private setup(family: string): void {
    switch (family) {
      case "access":
        this.state = { panels: [{x:200,y:200,w:120,h:80},{x:400,y:200,w:120,h:80},{x:600,y:200,w:120,h:80}], correct: 1 };
        this.timerMax = 3; break;
      case "hydraulics":
        this.state = { points: [{x:200,y:200},{x:400,y:280},{x:600,y:220},{x:250,y:400},{x:500,y:380},{x:700,y:300}], drip: 1 };
        this.timerMax = 5; break;
      case "egress":
        this.state = { progress: 0, buttons: [{label:"PIN",x:200,y:200},{label:"HANDLE",x:400,y:200},{label:"STRAP",x:600,y:200},{label:"CANOPY",x:400,y:350}] };
        this.timerMax = 5; break;
      case "electrical":
        this.state = { switchX: 400, closed: false };
        this.timerMax = 3; break;
      case "ndi":
        this.state = { defect: {x:700,y:280,r:15}, found: false };
        this.timerMax = 5; break;
      case "backshop":
        this.state = { value: 12.4, min: 10, max: 15 };
        this.timerMax = 3; break;
      case "armament":
        this.state = { stationState: 0, target: 2, taps: 0 };
        this.timerMax = 4; break;
      case "munitions":
        this.state = { count: 7, options: [5,7,9] };
        this.timerMax = 3; break;
      case "fuels":
        this.state = { level: 0, target: 0.7, dragging: false };
        this.timerMax = 4; break;
      case "propulsion":
        this.state = { needle: 90, target: 45, holding: 0 };
        this.timerMax = 4; break;
      case "avionics":
        this.state = { wires: [{color:0xFF6B9D},{color:0x22D3EE},{color:0xF5A524}] };
        this.timerMax = 5; break;
      case "structures":
        this.state = { patches: [{x:150,y:150,c:0x7C5CFF},{x:300,y:150,c:0x22D3EE},{x:450,y:150,c:0xF5A524}], target: {x:400,y:350}, dragging: null, placed: false };
        this.timerMax = 5; break;
    }
    this.timer = this.timerMax;
  }

  private succeed(): void {
    if (this.done) return;
    this.done = true; this.success = true; this.running = false;
    this.resultText.setText("TASK COMPLETE").setColor("#39ff7a");
  }

  private fail(): void {
    if (this.done) return;
    this.done = true; this.success = false; this.running = false;
    this.resultText.setText("RETRY").setColor("#e23d3d");
  }

  update(_time: number, delta: number): void {
    if (!this.running || this.done) return;
    this.timer -= delta / 1000;
    if (this.timer <= 0) { this.timer = 0; this.fail(); return; }
    if (GAMES[this.current].family === "propulsion" && this.state.holding >= 1) this.succeed();
    this.timerText.setText("TIME: " + this.timer.toFixed(1) + "s  |  " + GAMES[this.current].name);
    this.draw();
  }

  private draw(): void {
    this.g.clear();
    const f = GAMES[this.current].family;
    // background panel
    this.g.fillStyle(COLOR.panel, 1);
    this.g.fillRect(100, 80, VIEW.width - 200, VIEW.height - 160);
    this.g.lineStyle(2, COLOR.line, 1);
    this.g.strokeRect(100, 80, VIEW.width - 200, VIEW.height - 160);

    switch (f) {
      case "access":
        this.state.panels.forEach((p: any, i: number) => {
          this.g.fillStyle(i === this.state.correct ? COLOR.sodium : COLOR.dim, 1);
          this.g.fillRect(p.x, p.y, p.w, p.h);
        });
        break;
      case "hydraulics":
        this.state.points.forEach((p: any, i: number) => {
          this.g.fillStyle(i === this.state.drip ? COLOR.red : COLOR.dim, 1);
          this.g.fillCircle(p.x, p.y, 15);
          if (i === this.state.drip) {
            this.g.fillStyle(COLOR.red, 1);
            this.g.fillCircle(p.x, p.y + 25, 5);
          }
        });
        break;
      case "egress":
        this.state.buttons.forEach((b: any, i: number) => {
          const done = i < this.state.progress;
          this.g.fillStyle(done ? COLOR.green : COLOR.dim, 1);
          this.g.fillRect(b.x, b.y, 100, 50);
          this.g.lineStyle(1, COLOR.text, 1);
          this.g.strokeRect(b.x, b.y, 100, 50);
        });
        break;
      case "electrical":
        // circuit
        this.g.lineStyle(3, COLOR.dim, 1);
        this.g.beginPath();
        this.g.moveTo(200, 300); this.g.lineTo(350, 300); this.g.lineTo(350, 200);
        this.g.lineTo(500, 200); this.g.lineTo(500, 300); this.g.lineTo(700, 300);
        this.g.strokePath();
        this.g.fillStyle(this.state.closed ? COLOR.green : COLOR.red, 1);
        this.g.fillRect(this.state.switchX - 10, 280, 20, 40);
        this.g.fillStyle(this.state.closed ? COLOR.sodium : COLOR.bg, 1);
        this.g.fillCircle(700, 300, 20);
        break;
      case "ndi":
        this.g.fillStyle(COLOR.dim, 1);
        this.g.fillRect(200, 150, 200, 200);
        this.g.fillStyle(COLOR.bg, 1);
        this.g.fillRect(220, 170, 160, 160);
        if (!this.state.found) {
          this.g.fillStyle(COLOR.red, 1);
          this.g.fillCircle(this.state.defect.x, this.state.defect.y, this.state.defect.r);
        } else {
          this.g.lineStyle(3, COLOR.green, 1);
          this.g.strokeCircle(this.state.defect.x, this.state.defect.y, this.state.defect.r + 8);
        }
        break;
      case "backshop":
        this.g.fillStyle(COLOR.panel, 1);
        this.g.fillRect(350, 150, 250, 120);
        // PASS button
        this.g.fillStyle(COLOR.green, 1);
        this.g.fillRect(250, 350, 140, 50);
        // FAIL button
        this.g.fillStyle(COLOR.red, 1);
        this.g.fillRect(500, 350, 140, 50);
        break;
      case "armament":
        const colors = [COLOR.green, COLOR.red, COLOR.sodium];
        this.g.fillStyle(colors[this.state.stationState], 1);
        this.g.fillRect(350, 150, 200, 120);
        break;
      case "munitions":
        for (let i = 0; i < this.state.count; i++) {
          this.g.fillStyle(COLOR.dim, 1);
          this.g.fillRect(200 + (i % 5) * 80, 150 + Math.floor(i / 5) * 50, 60, 40);
        }
        this.state.options.forEach((n: number, i: number) => {
          this.g.fillStyle(COLOR.panel, 1);
          this.g.fillRect(250 + i * 150, 380, 100, 45);
        });
        break;
      case "fuels":
        this.g.fillStyle(COLOR.panel, 1);
        this.g.fillRect(380, 100, 140, 220);
        this.g.fillStyle(COLOR.line, 1);
        this.g.fillRect(382, 100 + (1 - this.state.level) * 216, 136, this.state.level * 216);
        // target line
        const ty = 100 + (1 - this.state.target) * 216;
        this.g.lineStyle(2, COLOR.sodium, 1);
        this.g.beginPath();
        this.g.moveTo(380, ty); this.g.lineTo(520, ty);
        this.g.strokePath();
        break;
      case "propulsion":
        this.g.lineStyle(2, COLOR.dim, 1);
        this.g.strokeCircle(450, 250, 80);
        // target zone
        this.g.fillStyle(COLOR.line, 0.3);
        this.g.beginPath();
        this.g.moveTo(450, 250);
        this.g.arc(450, 250, 80, (this.state.target - 15) * Math.PI / 180, (this.state.target + 15) * Math.PI / 180);
        this.g.closePath();
        this.g.fillPath();
        // needle
        const ang = this.state.needle * Math.PI / 180;
        this.g.lineStyle(4, COLOR.red, 1);
        this.g.beginPath();
        this.g.moveTo(450, 250);
        this.g.lineTo(450 + 70 * Math.cos(ang), 250 + 70 * Math.sin(ang));
        this.g.strokePath();
        break;
      case "avionics":
        // left boxes
        [180, 280, 380].forEach((y, i) => {
          this.g.fillStyle([0xFF6B9D, 0x22D3EE, 0xF5A524][i], 1);
          this.g.fillRect(150, y - 15, 60, 30);
        });
        // right boxes
        [180, 380, 280].forEach((y, i) => {
          this.g.fillStyle([0xFF6B9D, 0x22D3EE, 0xF5A524][i], 1);
          this.g.fillRect(700, y - 15, 60, 30);
        });
        break;
      case "structures":
        this.g.fillStyle(COLOR.red, 0.5);
        this.g.fillRect(this.state.target.x, this.state.target.y, 60, 45);
        this.state.patches.forEach((p: any) => {
          this.g.fillStyle(p.c, 1);
          this.g.fillRect(p.x, p.y, 50, 35);
        });
        break;
    }
  }

  private onDown(p: Phaser.Input.Pointer): void {
    if (this.done) return;
    const f = GAMES[this.current].family;
    switch (f) {
      case "access":
        this.state.panels.forEach((pp: any, i: number) => {
          if (p.x >= pp.x && p.x <= pp.x + pp.w && p.y >= pp.y && p.y <= pp.y + pp.h) {
            if (i === this.state.correct) this.succeed(); else this.fail();
          }
        }); break;
      case "hydraulics":
        this.state.points.forEach((pt: any, i: number) => {
          if (Math.hypot(p.x - pt.x, p.y - pt.y) < 18) {
            if (i === this.state.drip) this.succeed(); else this.fail();
          }
        }); break;
      case "egress":
        this.state.buttons.forEach((b: any, i: number) => {
          if (p.x >= b.x && p.x <= b.x + 100 && p.y >= b.y && p.y <= b.y + 50) {
            if (i === this.state.progress) { this.state.progress++; if (this.state.progress >= 4) this.succeed(); }
            else this.fail();
          }
        }); break;
      case "electrical":
        if (Math.abs(p.x - this.state.switchX) < 20 && Math.abs(p.y - 300) < 30) this.drag = true; break;
      case "ndi":
        if (Math.hypot(p.x - this.state.defect.x, p.y - this.state.defect.y) < this.state.defect.r + 10) { this.state.found = true; this.succeed(); }
        else this.fail(); break;
      case "backshop":
        if (p.x >= 250 && p.x <= 390 && p.y >= 350 && p.y <= 400) {
          const inL = this.state.value >= this.state.min && this.state.value <= this.state.max;
          if (inL) this.succeed(); else this.fail();
        }
        if (p.x >= 500 && p.x <= 640 && p.y >= 350 && p.y <= 400) {
          const inL = this.state.value >= this.state.min && this.state.value <= this.state.max;
          if (!inL) this.succeed(); else this.fail();
        } break;
      case "armament":
        if (p.x >= 350 && p.x <= 550 && p.y >= 150 && p.y <= 270) {
          this.state.stationState = (this.state.stationState + 1) % 3; this.state.taps++;
          if (this.state.stationState === this.state.target) this.succeed();
          if (this.state.taps >= 3 && this.state.stationState !== this.state.target) this.fail();
        } break;
      case "munitions":
        this.state.options.forEach((n: number, i: number) => {
          if (p.x >= 250 + i * 150 && p.x <= 350 + i * 150 && p.y >= 380 && p.y <= 425) {
            if (n === this.state.count) this.succeed(); else this.fail();
          }
        }); break;
      case "fuels":
        if (p.x >= 380 && p.x <= 520 && p.y >= 100 && p.y <= 320) this.drag = true; break;
      case "propulsion":
        if (Math.hypot(p.x - 450, p.y - 250) < 90) this.drag = true; break;
      case "structures":
        this.state.patches.forEach((pp: any) => {
          if (Math.hypot(p.x - pp.x - 25, p.y - pp.y - 17) < 30) this.drag = pp;
        }); break;
    }
  }

  private onMove(p: Phaser.Input.Pointer): void {
    const f = GAMES[this.current].family;
    if (f === "fuels" && this.drag) {
      this.state.level = Math.max(0, Math.min(1, 1 - (p.y - 100) / 220));
      if (Math.abs(this.state.level - this.state.target) < 0.05) this.succeed();
    }
    if (f === "electrical" && this.drag) {
      this.state.switchX = Math.max(380, Math.min(420, p.x));
      if (this.state.switchX > 400) { this.state.closed = true; this.succeed(); }
    }
    if (f === "structures" && this.drag) {
      this.drag.x = p.x - 25; this.drag.y = p.y - 17;
      const t = this.state.target;
      if (Math.abs(this.drag.x - t.x) < 15 && Math.abs(this.drag.y - t.y) < 15) { this.state.placed = true; this.succeed(); }
    }
    if (f === "propulsion" && this.drag) {
      const ang = Math.atan2(p.y - 250, p.x - 450) * 180 / Math.PI;
      this.state.needle = (ang + 360) % 360;
      const diff = Math.abs(this.state.needle - this.state.target);
      if (diff < 15 || diff > 345) this.state.holding += 0.016; else this.state.holding = 0;
    }
  }

  private onUp(): void {
    const f = GAMES[this.current].family;
    if (f === "fuels") this.drag = null;
    if (f === "electrical") this.drag = null;
    if (f === "structures") this.drag = null;
    if (f === "propulsion") this.drag = null;
  }
}
