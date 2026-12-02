/// <reference path="../../node_modules/pxt-core/built/pxtsim.d.ts"/>
/// <reference path="../../libs/core/dal.d.ts"/>
/// <reference path="./christmastree_outline.ts"/>

namespace pxsim.visuals {
    const XMAS_PIXEL_COORDS: number[][] = [
        // Segment 0: Zweig Unten (0..17)
        [38.862, 8.912, 0], [37.076, 6.998, 0], [35.100, 5.281, 0], [32.956, 3.781, 0],
        [30.667, 2.512, 0], [28.257, 1.491, 0], [25.754, 0.726, 0], [23.184, 0.227, 0],
        [20.577, 0.000, 0], [17.960, 0.046, 0], [15.362, 0.365, 0], [12.812, 0.955, 0],
        [10.337, 1.807, 0], [7.965, 2.914, 0], [5.722, 4.262, 0], [3.631, 5.838, 0],
        [1.717, 7.623, 0], [0.000, 9.599, 0],
        // Segment 1: Zweig Mitte (18..31)
        [36.328, 14.954, 1], [33.885, 14.017, 1], [31.357, 13.340, 1], [28.773, 12.932, 1],
        [26.159, 12.796, 1], [23.546, 12.934, 1], [20.961, 13.344, 1], [18.434, 14.022, 1],
        [15.991, 14.961, 1], [13.660, 16.149, 1], [11.465, 17.576, 1], [9.432, 19.223, 1],
        [7.582, 21.074, 1], [5.936, 23.109, 1],
        // Segment 2: Zweig Oben (32..44)
        [36.468, 25.383, 2], [33.855, 25.247, 2], [31.243, 25.385, 2], [28.658, 25.795, 2],
        [26.131, 26.473, 2], [23.688, 27.412, 2], [21.357, 28.601, 2], [19.163, 30.027, 2],
        [17.130, 31.674, 2], [15.280, 33.525, 2], [13.634, 35.559, 2], [12.209, 37.754, 2],
        [11.022, 40.087, 2],
        // Segment 3: Stiel (45..49)
        [19.869, 39.313, 3], [21.903, 40.961, 3], [23.754, 42.812, 3], [25.401, 44.846, 3],
        [27.009, 46.640, 3],
        // Segment 4: Stern (50..59)
        [18.349, 58.095, 4], [17.189, 56.466, 4], [14.681, 63.964, 4], [16.589, 63.365, 4],
        [21.247, 66.711, 4], [21.207, 68.551, 4], [27.692, 64.094, 4], [25.796, 63.456, 4],
        [23.828, 57.956, 4], [25.013, 56.345, 4],
    ];

    const XMAS_SEG_RANGES = [[0, 18], [18, 32], [32, 45], [45, 50], [50, 60]];
    const XMAS_SEG_NAMES = ["Zweig Unten", "Zweig Mitte", "Zweig Oben", "Stiel", "Stern"];
    const XMAS_WHITE_BALANCE = [255, 176, 240];

    interface XmasLedNode {
        outerGlow: SVGCircleElement;
        innerGlow: SVGCircleElement;
        chip: SVGRectElement;
        lbl: SVGTextElement;
    }

    export class ChristmasTreeView implements IBoardPart<CommonNeoPixelStateConstructor> {
        public style: string = `
            .sim-xmas-tree-btn {
                cursor: pointer;
            }
            .sim-xmas-tree-btn:hover .sim-xmas-tree-btn-plate {
                stroke: #ffd54f;
                stroke-width: 1.1;
            }
            .sim-xmas-tree-btn:hover .sim-xmas-tree-btn-cap {
                stroke: #ffd54f;
            }
            .sim-xmas-tree-btn:active {
                opacity: 0.92;
            }
            .sim-xmas-tree-pill {
                cursor: pointer;
                user-select: none;
            }
            .sim-xmas-tree-inspector {
                font-family: monospace;
                font-size: 5px;
                fill: #d4e3da;
                user-select: none;
            }
        `;
        public element: SVGElement;
        public overElement: SVGElement;
        public defs: SVGElement[];

        private state: CommonNeoPixelState;
        private pin: Pin;
        private pinA: Pin;
        private pinB: Pin;
        private treeGroup: SVGGElement;
        private treeSvg: SVGSVGElement;
        private ledNodes: XmasLedNode[] = [];
        private indicesGroup: SVGGElement;
        private inspectorText: SVGTextElement;
        private lastRgb: number[][] = [];
        private showIndices: boolean = false;
        private lastLocation: Coord = [0, 0];

        constructor(public parsePinString: (name: string) => Pin, private standalone: boolean = false) {
        }

        private toSvg(x: number, y: number): [number, number] {
            return [
                x + (111.0262 - XMAS_PCB_OUTLINE.xOrigin),
                (68.551 - y) + (27.5500 - XMAS_PCB_OUTLINE.yOrigin)
            ];
        }

        public init(bus: EventBus, state: CommonNeoPixelStateConstructor, svgEl: SVGSVGElement, otherParams: Map<string>): void {
            this.defs = [];
            this.overElement = null;
            this.ledNodes = [];
            this.lastRgb = [];
            for (let i = 0; i < 60; i++) this.lastRgb.push([0, 0, 0]);
            if (otherParams && otherParams["standalone"] === "true") {
                this.standalone = true;
            }

            this.pin = this.parsePinString((otherParams && (otherParams["dataPin"] || otherParams["pin"])) || "")
                || this.parsePinString("pins.D10")
                || this.parsePinString("pins.MOSI");
            this.state = state(this.pin);

            this.pinA = this.parsePinString("pins.D5");
            this.pinB = this.parsePinString("pins.D6");
            if (this.pinA) this.pinA.setValue(1023);
            if (this.pinB) this.pinB.setValue(1023);

            this.treeGroup = <SVGGElement>svg.elt("g");
            this.element = this.treeGroup;

            if (!this.standalone) {
                // Header carrier & 3 pins at top (y = 0) matching pxtparts.json pinLocations: x=60,75,90
                const headerGroup = svg.child(this.treeGroup, "g", {});
                svg.child(headerGroup, "rect", {
                    x: 52, y: -4, width: 46, height: 11, rx: 2,
                    fill: "#22272e", stroke: "#444c56", "stroke-width": 0.8
                });
                const pinLabels = ["DIN", "3V3", "GND"];
                const pinXs = [60, 75, 90];
                for (let idx = 0; idx < 3; idx++) {
                    svg.child(headerGroup, "circle", {
                        cx: pinXs[idx], cy: 0, r: 3.2,
                        fill: "#d4af37", stroke: "#8a6d1b", "stroke-width": 0.8
                    });
                    const lbl = svg.child(headerGroup, "text", {
                        x: pinXs[idx], y: 5.5,
                        "text-anchor": "middle",
                        "font-family": "monospace",
                        "font-size": 4.2,
                        fill: "#e6edf3"
                    });
                    lbl.textContent = pinLabels[idx];
                }
            }

            // Nested SVG for the exact KiCad PCB outline (cropped to PCB bounds: 70.21 x 100.40 mm)
            const treeW = this.standalone ? 160 : 150;
            const treeH = this.standalone ? 229 : 214;
            this.treeSvg = <SVGSVGElement>svg.child(this.treeGroup, "svg", {
                x: 0,
                y: this.standalone ? 0 : 6,
                width: treeW,
                height: treeH,
                viewBox: "2.6 2.6 70.21 100.40"
            });

            // Glow filters
            const defs = svg.child(this.treeSvg, "defs", {});
            const wideFilter = svg.child(defs, "filter", { id: "xmas-led-glow-wide", x: "-250%", y: "-250%", width: "600%", height: "600%" });
            svg.child(wideFilter, "feGaussianBlur", { stdDeviation: "0.95", result: "blur" });
            const tightFilter = svg.child(defs, "filter", { id: "xmas-led-glow-tight", x: "-150%", y: "-150%", width: "400%", height: "400%" });
            svg.child(tightFilter, "feGaussianBlur", { stdDeviation: "0.35", result: "blur" });

            // KiCad Edge.Cuts, Gold (F.Cu), and Silkscreen (F.SilkS) layers
            const pcbGroup = svg.child(this.treeSvg, "g", {});
            if (XMAS_PCB_OUTLINE.bodyPath) {
                svg.child(pcbGroup, "path", {
                    d: XMAS_PCB_OUTLINE.bodyPath,
                    fill: "#111613",
                    stroke: "none"
                });
            }
            svg.child(pcbGroup, "path", {
                d: XMAS_PCB_OUTLINE.edgePath,
                fill: "#111613",
                stroke: "#c49a45",
                "stroke-width": "0.35",
                "stroke-linejoin": "round"
            });
            if (XMAS_PCB_OUTLINE.goldPath) {
                svg.child(pcbGroup, "path", {
                    d: XMAS_PCB_OUTLINE.goldPath,
                    fill: "#cfa24e",
                    "fill-rule": "evenodd",
                    opacity: "0.82",
                    "pointer-events": "none"
                });
            }
            if (XMAS_PCB_OUTLINE.silkPath) {
                svg.child(pcbGroup, "path", {
                    d: XMAS_PCB_OUTLINE.silkPath,
                    fill: "#dfd0b4",
                    "fill-rule": "evenodd",
                    opacity: "0.45",
                    "pointer-events": "none"
                });
            }

            // Segment copper traces
            const tracesGroup = svg.child(this.treeSvg, "g", { opacity: "0.32" });
            for (let s = 0; s < XMAS_SEG_RANGES.length; s++) {
                const start = XMAS_SEG_RANGES[s][0];
                const end = XMAS_SEG_RANGES[s][1];
                const pts: string[] = [];
                for (let i = start; i < end; i++) {
                    const xy = this.toSvg(XMAS_PIXEL_COORDS[i][0], XMAS_PIXEL_COORDS[i][1]);
                    pts.push(`${xy[0].toFixed(2)},${xy[1].toFixed(2)}`);
                }
                svg.child(tracesGroup, "polyline", {
                    points: pts.join(" "),
                    fill: "none",
                    stroke: "#255942",
                    "stroke-width": "0.35",
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round"
                });
            }

            // 60 NeoPixel LEDs
            const ledsGroup = svg.child(this.treeSvg, "g", {});
            this.indicesGroup = <SVGGElement>svg.child(this.treeSvg, "g", {
                style: "display:none; pointer-events:none;"
            });

            for (let i = 0; i < XMAS_PIXEL_COORDS.length; i++) {
                const x = XMAS_PIXEL_COORDS[i][0];
                const y = XMAS_PIXEL_COORDS[i][1];
                const seg = XMAS_PIXEL_COORDS[i][2];
                const xy = this.toSvg(x, y);
                const cx = xy[0];
                const cy = xy[1];

                const outerGlow = <SVGCircleElement>svg.child(ledsGroup, "circle", {
                    cx: cx.toFixed(3),
                    cy: cy.toFixed(3),
                    r: "1.75",
                    fill: "rgb(0,0,0)",
                    opacity: "0",
                    filter: "url(#xmas-led-glow-wide)",
                    style: "mix-blend-mode: screen; pointer-events: none;"
                });

                const innerGlow = <SVGCircleElement>svg.child(ledsGroup, "circle", {
                    cx: cx.toFixed(3),
                    cy: cy.toFixed(3),
                    r: "1.05",
                    fill: "rgb(0,0,0)",
                    opacity: "0",
                    filter: "url(#xmas-led-glow-tight)",
                    style: "mix-blend-mode: screen; pointer-events: none;"
                });

                const chip = <SVGRectElement>svg.child(ledsGroup, "rect", {
                    x: (cx - 0.85).toFixed(3),
                    y: (cy - 0.85).toFixed(3),
                    width: "1.7",
                    height: "1.7",
                    rx: "0.35",
                    fill: "#1e2622",
                    stroke: "#3c4f44",
                    "stroke-width": "0.18",
                    style: "cursor: crosshair;"
                });

                const inspectLed = () => {
                    const rgb = this.lastRgb[i] || [0, 0, 0];
                    if (this.inspectorText) {
                        this.inspectorText.textContent = `LED #${i} · ${XMAS_SEG_NAMES[seg]} · RGB(${rgb[0]},${rgb[1]},${rgb[2]})`;
                    }
                };
                chip.addEventListener("mouseenter", inspectLed);
                chip.addEventListener("pointerdown", inspectLed);
                const defaultLabel = this.standalone
                    ? "Christmas Tree ESP32-C6 (60 LEDs)"
                    : "XIAO Xmas Tree (60 LEDs · D10)";
                chip.addEventListener("mouseleave", () => {
                    if (this.inspectorText) {
                        this.inspectorText.textContent = defaultLabel;
                    }
                });

                const lbl = <SVGTextElement>svg.child(this.indicesGroup, "text", {
                    x: cx.toFixed(3),
                    y: (cy - 1.35).toFixed(3),
                    "text-anchor": "middle",
                    fill: "#d4e3da",
                    "font-size": "1.35",
                    "font-family": "monospace",
                    "font-weight": "600"
                });
                lbl.textContent = String(i);

                this.ledNodes.push({ outerGlow, innerGlow, chip, lbl });
            }

            if (this.standalone) {
                // Two micro:bit-style tactile buttons A (D5) on the left and B (D6) on the right of the tree
                this.mkSideButtonControl(this.treeGroup, -5, 193, "A", "D5", this.pinA, true);
                this.mkSideButtonControl(this.treeGroup, 123, 193, "B", "D6", this.pinB, false);

                // Compact bottom bar (inspector text, # toggle)
                const bar = svg.child(this.treeGroup, "g", { transform: "translate(0, 229)" });
                svg.child(bar, "rect", {
                    x: -5, y: 0, width: 170, height: 14, rx: 3.5,
                    fill: "#141a17", stroke: "#2d3b34", "stroke-width": 0.8
                });

                this.inspectorText = <SVGTextElement>svg.child(bar, "text", {
                    x: 1, y: 9, "text-anchor": "start",
                    class: "sim-xmas-tree-inspector"
                });
                this.inspectorText.textContent = "Christmas Tree ESP32-C6 (60 LEDs)";

                // #0..59 indices toggle
                const idxBtn = svg.child(bar, "g", { class: "sim-xmas-tree-pill" });
                svg.child(idxBtn, "rect", {
                    x: 148, y: 2, width: 14, height: 10, rx: 2,
                    fill: "#203028", stroke: "#486858", "stroke-width": 0.6
                });
                const idxTxt = svg.child(idxBtn, "text", {
                    x: 155, y: 8.7, "text-anchor": "middle",
                    "font-family": "monospace", "font-size": 5.2, fill: "#d4e3da"
                });
                idxTxt.textContent = "#";
                idxBtn.addEventListener("click", () => {
                    this.showIndices = !this.showIndices;
                    this.indicesGroup.style.display = this.showIndices ? "block" : "none";
                });
            } else {
                // Bottom control bar for external breadboard part (D5 Btn A, D6 Btn B, # toggle, LED inspector)
                const bar = svg.child(this.treeGroup, "g", { transform: "translate(0, 220)" });
                svg.child(bar, "rect", {
                    x: 2, y: 0, width: 146, height: 22, rx: 4,
                    fill: "#141a17", stroke: "#2d3b34", "stroke-width": 0.8
                });

                this.mkButtonControl(bar, 6, 2.5, "A (D5)", this.pinA);
                this.mkButtonControl(bar, 44, 2.5, "B (D6)", this.pinB);

                // #0..59 indices toggle
                const idxBtn = svg.child(bar, "g", { class: "sim-xmas-tree-pill" });
                svg.child(idxBtn, "rect", {
                    x: 120, y: 2.5, width: 24, height: 11, rx: 2,
                    fill: "#203028", stroke: "#486858", "stroke-width": 0.6
                });
                const idxTxt = svg.child(idxBtn, "text", {
                    x: 132, y: 9.8, "text-anchor": "middle",
                    "font-family": "monospace", "font-size": 5.5, fill: "#d4e3da"
                });
                idxTxt.textContent = "#";
                idxBtn.addEventListener("click", () => {
                    this.showIndices = !this.showIndices;
                    this.indicesGroup.style.display = this.showIndices ? "block" : "none";
                });

                this.inspectorText = <SVGTextElement>svg.child(bar, "text", {
                    x: 75, y: 19.5, "text-anchor": "middle",
                    class: "sim-xmas-tree-inspector"
                });
                this.inspectorText.textContent = "XIAO Xmas Tree (60 LEDs · D10)";
            }
        }

        public setStandaloneTitle(title: string): void {
            if (this.inspectorText) {
                this.inspectorText.textContent = title;
            }
        }

        private mkSideButtonControl(parent: Element, x: number, y: number, title: string, subLabel: string, pin: Pin, labelLeft: boolean) {
            const g = svg.child(parent, "g", { class: "sim-xmas-tree-btn" });
            svg.title(g, `${title} (${subLabel})`);
            svg.child(g, "rect", {
                x, y, width: 42, height: 26, rx: 4,
                fill: "#111613", stroke: "#486858", "stroke-width": 0.9
            });

            const sw = 16;
            const sx = labelLeft ? x + 21 : x + 5;
            const sy = y + 5;
            const lx = labelLeft ? x + 10.5 : x + 31.5;

            // 4 solder tabs (micro:bit tactile switch style)
            const mkTab = (tx: number, ty: number) => {
                svg.child(g, "rect", {
                    x: tx, y: ty, width: 3.2, height: 2.2, rx: 0.5,
                    fill: "#e6edf3", "pointer-events": "none"
                });
            };
            mkTab(sx + 1, sy - 1.6);
            mkTab(sx + sw - 4.2, sy - 1.6);
            mkTab(sx + 1, sy + sw - 0.6);
            mkTab(sx + sw - 4.2, sy + sw - 0.6);

            // Metallic silver switch housing plate
            svg.child(g, "rect", {
                x: sx, y: sy, width: sw, height: sw, rx: 1.5,
                class: "sim-xmas-tree-btn-plate",
                fill: "#b0b7be", stroke: "#6e7681", "stroke-width": 0.6
            });

            // 4 corner pegs/rivets
            const mkPeg = (px: number, py: number) => {
                svg.child(g, "circle", {
                    cx: px, cy: py, r: 1.25,
                    fill: "#111613", "pointer-events": "none"
                });
            };
            mkPeg(sx + 2.6, sy + 2.6);
            mkPeg(sx + sw - 2.6, sy + 2.6);
            mkPeg(sx + 2.6, sy + sw - 2.6);
            mkPeg(sx + sw - 2.6, sy + sw - 2.6);

            // Prominent black tactile button cap
            const cap = svg.child(g, "circle", {
                cx: sx + sw / 2, cy: sy + sw / 2, r: 5.2,
                class: "sim-xmas-tree-btn-cap",
                fill: "#111613", stroke: "#2b3137", "stroke-width": 0.6
            });

            // Clear A / B label + pin sub-label
            const txt = svg.child(g, "text", {
                x: lx, y: y + 13.5, "text-anchor": "middle",
                "font-family": "sans-serif", "font-size": 9.5, "font-weight": "700", fill: "#ffffff",
                "pointer-events": "none"
            });
            txt.textContent = title;
            const sub = svg.child(g, "text", {
                x: lx, y: y + 21.5, "text-anchor": "middle",
                "font-family": "monospace", "font-size": 4.5, fill: "#9fb3a8",
                "pointer-events": "none"
            });
            sub.textContent = subLabel;

            const setPressed = (pressed: boolean) => {
                if (pin) {
                    pin.setValue(pressed ? 0 : 1023);
                }
                const b = board();
                if (b && b.buttonState && b.buttonState.buttonsByPin && pin) {
                    const btn = b.buttonState.buttonsByPin[pin.id + ""];
                    if (btn) btn.setPressed(pressed);
                }
                svg.hydrate(cap, {
                    fill: pressed ? "#FFA500" : "#111613",
                    stroke: pressed ? "#ffd54f" : "#2b3137"
                });
            };

            pointerEvents.down.forEach(ev => g.addEventListener(ev, () => setPressed(true)));
            g.addEventListener(pointerEvents.up, () => setPressed(false));
            g.addEventListener(pointerEvents.leave, () => setPressed(false));
        }

        private mkButtonControl(parent: Element, x: number, y: number, label: string, pin: Pin) {
            const g = svg.child(parent, "g", { class: "sim-xmas-tree-btn" });
            svg.child(g, "rect", {
                x, y, width: 34, height: 11, rx: 2.2,
                class: "sim-xmas-tree-btn-plate",
                fill: "#203028", stroke: "#486858", "stroke-width": 0.7
            });
            // Mini tactile switch icon
            svg.child(g, "rect", {
                x: x + 2.2, y: y + 2, width: 7, height: 7, rx: 1,
                fill: "#b0b7be", stroke: "#6e7681", "stroke-width": 0.4,
                "pointer-events": "none"
            });
            const cap = svg.child(g, "circle", {
                cx: x + 5.7, cy: y + 5.5, r: 2.2,
                class: "sim-xmas-tree-btn-cap",
                fill: "#111613", "pointer-events": "none"
            });
            const txt = svg.child(g, "text", {
                x: x + 21.5, y: y + 7.4, "text-anchor": "middle",
                "font-family": "monospace", "font-size": 5.2, "font-weight": "700", fill: "#ffffff",
                "pointer-events": "none"
            });
            txt.textContent = label;

            const setPressed = (pressed: boolean) => {
                if (pin) {
                    pin.setValue(pressed ? 0 : 1023);
                }
                const b = board();
                if (b && b.buttonState && b.buttonState.buttonsByPin && pin) {
                    const btn = b.buttonState.buttonsByPin[pin.id + ""];
                    if (btn) btn.setPressed(pressed);
                }
                svg.hydrate(cap, { fill: pressed ? "#FFA500" : "#111613" });
            };

            pointerEvents.down.forEach(ev => g.addEventListener(ev, () => setPressed(true)));
            g.addEventListener(pointerEvents.up, () => setPressed(false));
            g.addEventListener(pointerEvents.leave, () => setPressed(false));
        }

        public moveToCoord(xy: Coord): void {
            this.lastLocation = [xy[0], xy[1]];
            svg.hydrate(this.treeGroup, { transform: `translate(${xy[0]} ${xy[1]})` });
        }

        public updateState(): void {
            if (!this.state) return;
            const len = Math.min(60, this.state.length);
            for (let i = 0; i < 60; i++) {
                const rgb = i < len ? this.state.pixelColor(i) : [0, 0, 0];
                const r = rgb[0] || 0;
                const g = rgb[1] || 0;
                const b = rgb[2] || 0;
                this.lastRgb[i] = [r, g, b];

                const node = this.ledNodes[i];
                const maxRaw = Math.max(r, g, b);
                if (maxRaw === 0) {
                    node.chip.setAttribute("fill", "#1e2622");
                    node.chip.setAttribute("stroke", "#3c4f44");
                    node.innerGlow.setAttribute("opacity", "0");
                    node.outerGlow.setAttribute("opacity", "0");
                    continue;
                }

                // Invert WS2812B white balance (255, 176, 240) and encode to sRGB (~gamma 2.2)
                const er = Math.min(255, (r * 255) / XMAS_WHITE_BALANCE[0]);
                const eg = Math.min(255, (g * 255) / XMAS_WHITE_BALANCE[1]);
                const eb = Math.min(255, (b * 255) / XMAS_WHITE_BALANCE[2]);
                const maxEff = Math.max(er, eg, eb);
                const lum = Math.min(1, Math.pow(maxEff / 255, 1 / 2.2));

                const invMax = 255 / maxEff;
                const hueR = Math.round(er * invMax);
                const hueG = Math.round(eg * invMax);
                const hueB = Math.round(eb * invMax);

                const dieScale = Math.min(1, 0.35 + 0.65 * lum);
                const whiteMix = Math.min(0.78, Math.pow(lum, 1.35) * 0.78);
                const baseR = hueR * dieScale;
                const baseG = hueG * dieScale;
                const baseB = hueB * dieScale;
                const coreR = Math.min(255, Math.round(baseR + (255 - baseR) * whiteMix));
                const coreG = Math.min(255, Math.round(baseG + (255 - baseG) * whiteMix));
                const coreB = Math.min(255, Math.round(baseB + (255 - baseB) * whiteMix));

                const hueColor = `rgb(${hueR},${hueG},${hueB})`;
                node.chip.setAttribute("fill", `rgb(${coreR},${coreG},${coreB})`);
                node.chip.setAttribute("stroke", `rgb(${Math.round(baseR)},${Math.round(baseG)},${Math.round(baseB)})`);
                node.innerGlow.setAttribute("fill", hueColor);
                node.innerGlow.setAttribute("opacity", (0.38 * Math.pow(lum, 0.65)).toFixed(2));
                node.outerGlow.setAttribute("fill", hueColor);
                node.outerGlow.setAttribute("opacity", (0.26 * Math.pow(lum, 0.85)).toFixed(2));
            }
        }

        public updateTheme(): void { }
    }

    export class XmasTreeBoardSvg extends MetroBoardSvg {
        private treeView: ChristmasTreeView;

        constructor(props: MetroBoardProps) {
            super(props);

            const el = this.getView().el;
            const bgImg = el.querySelector("image");
            if (bgImg) {
                bgImg.setAttribute("opacity", "0");
            }
            const b = this.board || (pxsim.board() as pxsim.DalBoard);

            this.treeView = new ChristmasTreeView(pxsim.parsePinString, true);
            this.treeView.init(
                b ? b.bus : null,
                (pin: Pin) => b ? b.neopixelState(pin ? pin.id : 0) : null,
                el,
                { standalone: "true" }
            );

            const styleEl = svg.child(el, "style", {});
            styleEl.textContent = this.treeView.style;

            const viewW = this.getView().w || 174;
            const xOff = Math.max(0, (viewW - 160) / 2);
            this.treeView.moveToCoord([xOff, 0]);
            el.appendChild(this.treeView.element);

            if (props.boardDef && props.boardDef.driveDisplayName === "RPI-RP2") {
                this.treeView.setStandaloneTitle("Christmas Tree RP2040 (60 LEDs)");
            }

            this.updateState();
        }

        public updateState() {
            super.updateState();
            if (this.treeView) {
                this.treeView.updateState();
            }
        }
    }
}
