namespace pxsim {
    export class RecordingState {
        currentlyRecording = false;
        audioPlaying = false;
        hasAudio = false;
        durationMs = 0;
        inputSampleRate = 11000;
        outputSampleRate = 11000;
        micGain = 0.5;
        private timer: any = null;

        stopAll() {
            if (this.timer) {
                clearTimeout(this.timer);
                this.timer = null;
            }
            this.currentlyRecording = false;
            this.audioPlaying = false;
        }

        startRecording(cb: () => void) {
            this.stopAll();
            this.currentlyRecording = true;
            this.hasAudio = true;
            this.durationMs = 500;
            runtime.queueDisplayUpdate();
            this.timer = setTimeout(() => {
                this.currentlyRecording = false;
                runtime.queueDisplayUpdate();
                cb();
            }, 300);
        }

        startPlaying() {
            this.stopAll();
            if (!this.hasAudio) return;
            this.audioPlaying = true;
            runtime.queueDisplayUpdate();
            this.timer = setTimeout(() => {
                this.audioPlaying = false;
                runtime.queueDisplayUpdate();
            }, Math.max(200, this.durationMs));
        }
    }
}

namespace pxsim.record {
    export function record(): Promise<void> {
        const b = board() as DalBoard;
        return new Promise((resolve) => {
            if (!b || !b.recordingState) {
                resolve();
                return;
            }
            b.recordingState.startRecording(resolve);
        });
    }

    export function play(): void {
        const b = board() as DalBoard;
        if (b && b.recordingState) b.recordingState.startPlaying();
    }

    export function stop(): void {
        const b = board() as DalBoard;
        if (b && b.recordingState) {
            b.recordingState.stopAll();
            runtime.queueDisplayUpdate();
        }
    }

    export function erase(): void {
        const b = board() as DalBoard;
        if (b && b.recordingState) {
            b.recordingState.stopAll();
            b.recordingState.hasAudio = false;
            b.recordingState.durationMs = 0;
            runtime.queueDisplayUpdate();
        }
    }

    export function setMicrophoneGain(gain: number): void {
        const b = board() as DalBoard;
        if (b && b.recordingState) b.recordingState.micGain = gain;
    }

    export function audioDuration(sampleRate: number): number {
        const b = board() as DalBoard;
        return (b && b.recordingState && b.recordingState.hasAudio) ? b.recordingState.durationMs : 0;
    }

    export function audioIsPlaying(): boolean {
        const b = board() as DalBoard;
        return !!(b && b.recordingState && b.recordingState.audioPlaying);
    }

    export function audioIsRecording(): boolean {
        const b = board() as DalBoard;
        return !!(b && b.recordingState && b.recordingState.currentlyRecording);
    }

    export function audioIsStopped(): boolean {
        const b = board() as DalBoard;
        return !(b && b.recordingState && (b.recordingState.currentlyRecording || b.recordingState.audioPlaying));
    }

    export function setInputSampleRate(sampleRate: number): void {
        const b = board() as DalBoard;
        if (b && b.recordingState) b.recordingState.inputSampleRate = sampleRate;
    }

    export function setOutputSampleRate(sampleRate: number): void {
        const b = board() as DalBoard;
        if (b && b.recordingState) b.recordingState.outputSampleRate = sampleRate;
    }

    export function setBothSamples(sampleRate: number): void {
        setInputSampleRate(sampleRate);
        setOutputSampleRate(sampleRate);
    }
}
