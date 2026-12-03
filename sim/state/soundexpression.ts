namespace pxsim.music {
    let activeOscillator: OscillatorNode = null;

    export function __playSoundExpression(notes: string, waitTillDone: boolean): void {
        const cb = waitTillDone ? getResume() : null;
        const b = board() as DalBoard;
        if (b && b.speakerEnabled === false) {
            if (cb) setTimeout(cb, 20);
            return;
        }

        let durationMs = 250;
        try {
            const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
            const ctx: AudioContext = (AudioContextManager as any)._context || (AudioCtx ? new AudioCtx() : null);
            if (ctx) {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = "sine";
                osc.frequency.setValueAtTime(notes === "sad" ? 300 : 520, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(notes === "sad" ? 180 : 780, ctx.currentTime + durationMs / 1000);
                gain.gain.setValueAtTime(0.05, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
                osc.connect(gain);
                gain.connect(ctx.destination);
                activeOscillator = osc;
                osc.start();
                osc.stop(ctx.currentTime + durationMs / 1000);
            }
        } catch {
            // AudioContext may not be unlocked in headless environments
        }

        if (cb) {
            setTimeout(cb, durationMs);
        }
    }

    export function __stopSoundExpressions(): void {
        try {
            if (activeOscillator) {
                activeOscillator.stop();
                activeOscillator = null;
            }
        } catch {}
    }

    export function setBuiltInSpeakerEnabled(enabled: boolean): void {
        const b = board() as DalBoard;
        if (b) {
            b.speakerEnabled = !!enabled;
        }
    }
}
