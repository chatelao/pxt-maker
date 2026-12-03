declare namespace music {
    /**
     * Internal use only.
     */
    //% async shim=music::__playSoundExpression
    function __playSoundExpression(notes: string, waitTillDone: boolean): void;

    /**
     * Internal use only.
     */
    //% shim=music::__stopSoundExpressions
    function __stopSoundExpressions(): void;

    /**
     * Turn the on-board speaker on or off.
     * @param enabled true to enable the built-in speaker, false to disable it
     */
    //% blockId=music_set_built_in_speaker_enabled block="set built-in speaker %enabled"
    //% enabled.shadow=toggleOnOff
    //% group="micro:bit (V2)"
    //% shim=music::setBuiltInSpeakerEnabled
    function setBuiltInSpeakerEnabled(enabled: boolean): void;
}
