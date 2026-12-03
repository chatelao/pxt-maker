namespace input {
    /**
     * Returns the number of milliseconds since the micro:bit was turned on.
     */
    export function runningTime(): number {
        return control.millis();
    }
}

namespace control {
    /**
     * Schedules a function to run in the background.
     */
    export function inBackground(a: () => void): void {
        control.runInParallel(a);
    }
}
