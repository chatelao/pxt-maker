/**
 * A micro:bit V2 sound expression.
 */
//% fixedInstances
//% blockNamespace=music
//% group="micro:bit (V2)"
class SoundExpression extends music.Playable {
    constructor(private notes: string) {
        super();
    }

    play(playbackMode: music.PlaybackMode) {
        if (playbackMode === music.PlaybackMode.InBackground) {
            music.__playSoundExpression(this.notes, false);
        } else if (playbackMode === music.PlaybackMode.UntilDone) {
            music.__playSoundExpression(this.notes, true);
        } else {
            this.loop();
        }
    }

    playUntilDone() {
        music.__playSoundExpression(this.notes, true);
    }

    getNotes(): string {
        return this.notes;
    }
}

namespace soundExpression {
    //% fixedInstance whenUsed block="{id:soundexpression}giggle"
    export const giggle = new SoundExpression("giggle");
    //% fixedInstance whenUsed block="{id:soundexpression}happy"
    export const happy = new SoundExpression("happy");
    //% fixedInstance whenUsed block="{id:soundexpression}hello"
    export const hello = new SoundExpression("hello");
    //% fixedInstance whenUsed block="{id:soundexpression}mysterious"
    export const mysterious = new SoundExpression("mysterious");
    //% fixedInstance whenUsed block="{id:soundexpression}sad"
    export const sad = new SoundExpression("sad");
    //% fixedInstance whenUsed block="{id:soundexpression}slide"
    export const slide = new SoundExpression("slide");
    //% fixedInstance whenUsed block="{id:soundexpression}soaring"
    export const soaring = new SoundExpression("soaring");
    //% fixedInstance whenUsed block="{id:soundexpression}spring"
    export const spring = new SoundExpression("spring");
    //% fixedInstance whenUsed block="{id:soundexpression}twinkle"
    export const twinkle = new SoundExpression("twinkle");
    //% fixedInstance whenUsed block="{id:soundexpression}yawn"
    export const yawn = new SoundExpression("yawn");

    /**
     * Get the SoundExpression object for a built-in sound effect.
     */
    //% blockId=soundExpression_builtinPlayableSoundEffect
    //% block="$soundExpression"
    //% blockGap=8
    //% group="micro:bit (V2)"
    //% toolboxParent=music_playable_play
    //% toolboxParentArgument=toPlay
    export function builtinPlayableSoundEffect(soundExpression: SoundExpression) {
        return soundExpression;
    }
}

namespace music {
    export function _onStopSound(_cb: () => void): void {
    }
}
