namespace pxsim.visuals {
    export class MicrobitBoardSvg extends MetroBoardSvg {
        private matrixLeds: SVGCircleElement[];
        private logoHitbox: SVGRectElement;
        private compassLabel: SVGTextElement;

        constructor(public props: MetroBoardProps) {
            super(props);
            this.matrixLeds = [];

            const el = this.getView().el;
            const scaleFn = this.props.visualDef && this.props.visualDef.pinDist
                ? (n: number) => n * (PIN_DIST / this.props.visualDef.pinDist)
                : (n: number) => n;

            // Interactive Touch Logo overlay matching board.svg (206, 24, 88x42)
            this.logoHitbox = svg.child(el, "rect", {
                class: "sim-board-button sim-logo-touch",
                x: scaleFn(202),
                y: scaleFn(20),
                width: scaleFn(96),
                height: scaleFn(50),
                rx: scaleFn(22),
                ry: scaleFn(22),
                fill: "#d4af37",
                "fill-opacity": "0.01",
                stroke: "none"
            }) as SVGRectElement;
            svg.title(this.logoHitbox, "Logo Touch");

            pointerEvents.down.forEach(evid => this.logoHitbox.addEventListener(evid, () => {
                if (this.board && this.board.logoTouch) {
                    this.board.logoTouch.setPressed(true);
                    this.logoHitbox.setAttribute("fill-opacity", "0.35");
                }
            }));
            this.logoHitbox.addEventListener(pointerEvents.up, () => {
                if (this.board && this.board.logoTouch) {
                    this.board.logoTouch.setPressed(false);
                    this.logoHitbox.setAttribute("fill-opacity", "0.01");
                }
            });
            this.logoHitbox.addEventListener(pointerEvents.leave, () => {
                if (this.board && this.board.logoTouch) {
                    this.board.logoTouch.setPressed(false);
                    this.logoHitbox.setAttribute("fill-opacity", "0.01");
                }
            });

            // Compass heading indicator (visible when compassHeading() is used)
            this.compassLabel = svg.child(el, "text", {
                class: "sim-compass-label",
                x: scaleFn(440),
                y: scaleFn(52),
                "font-family": "sans-serif",
                "font-size": scaleFn(18),
                "font-weight": "bold",
                fill: "#ffd166",
                "text-anchor": "middle"
            }) as SVGTextElement;

            // 5x5 LED Matrix overlay matching board.svg coordinates (190..310, 117..237)
            const g = svg.child(el, "g", { class: "sim-led-matrix" });
            for (let y = 0; y < 5; y++) {
                for (let x = 0; x < 5; x++) {
                    const cx = scaleFn(190 + x * 30);
                    const cy = scaleFn(117 + y * 30);
                    const r = scaleFn(8);
                    const led = svg.child(g, "circle", {
                        class: "sim-led",
                        cx,
                        cy,
                        r,
                        fill: "#ff3b30",
                        opacity: "0",
                        "data-x": x,
                        "data-y": y
                    }) as SVGCircleElement;
                    svg.title(led, `LED (${x},${y})`);
                    this.matrixLeds.push(led);
                }
            }

            if (this.board) {
                this.updateState();
            }
        }

        public updateState() {
            super.updateState();
            if (!this.board || !this.board.ledMatrixState || !this.matrixLeds || !this.matrixLeds.length)
                return;

            if (this.compassLabel && this.board.compassState && this.board.compassState.usesHeading) {
                this.compassLabel.textContent = `${this.board.compassState.heading}°`;
            }

            const state = this.board.ledMatrixState;
            if (state.disabled) {
                for (const led of this.matrixLeds) {
                    led.style.opacity = "0";
                }
                return;
            }

            const bw = state.displayMode === pxsim.DisplayMode.bw;
            const img = state.image;
            const br = state.brigthness !== undefined ? state.brigthness : 255;

            for (let y = 0; y < 5; y++) {
                for (let x = 0; x < 5; x++) {
                    const idx = y * 5 + x;
                    const raw = img.data[idx] || 0;
                    const val = bw ? (raw > 0 ? br : 0) : Math.round((raw * br) / 255);
                    this.matrixLeds[idx].style.opacity = (val / 255).toString();
                }
            }
        }
    }
}
