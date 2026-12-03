namespace pxsim.input {
    export function compassHeading(): number {
        const b = (board() as DalBoard).compassState;
        if (!b.usesHeading) {
            b.usesHeading = true;
            runtime.queueDisplayUpdate();
        }
        return b.heading;
    }

    export function magneticForce(dimension: number): number {
        const b = (board() as DalBoard).compassState;
        if (!b.usesHeading) {
            b.usesHeading = true;
            runtime.queueDisplayUpdate();
        }
        const rad = (b.heading * Math.PI) / 180;
        switch (dimension) {
            case 0: return Math.round(Math.sin(rad) * 40);
            case 1: return Math.round(Math.cos(rad) * 40);
            case 2: return -20;
            default: return 45;
        }
    }

    export function calibrateCompass(): void {
        // No-op in simulator
    }
}
