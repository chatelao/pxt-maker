namespace pxsim.input {
    export function onLogoEvent(action: number, handler: RefAction): void {
        const b = board() as DalBoard;
        if (!b) return;
        runtime.queueDisplayUpdate();
        pxtcore.registerWithDal(121 /* MICROBIT_ID_LOGO */, action, handler);
    }

    export function logoIsPressed(): boolean {
        const b = board() as DalBoard;
        if (!b || !b.logoTouch) return false;
        return b.logoTouch.pressed;
    }
}
