namespace input {
    /**
     * Do something when a button is pushed down and released again.
     */
    export function onButtonPressed(button: Button, handler: () => void): void {
        button.onEvent(ButtonEvent.Click, handler);
    }

    /**
     * Get the button state (pressed or not).
     */
    export function buttonIsPressed(button: Button): boolean {
        return button.isPressed();
    }
}
