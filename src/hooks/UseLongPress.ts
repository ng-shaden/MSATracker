import {type SyntheticEvent, useCallback, useRef} from "react";

export function useLongPress(onLongPress: () => void, delay = 500) {
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const firedRef = useRef(false);

    const start = useCallback(() => {
        firedRef.current = false;
        timerRef.current = setTimeout(() => {
            firedRef.current = true;
            onLongPress();
        }, delay);
    }, [onLongPress, delay]);

    const clear = useCallback(() => {
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = null;
    }, []);

    return {
        handlers: {
            onPointerDown: start,
            onPointerUp: clear,
            onPointerLeave: clear,
            onPointerCancel: clear,
            onContextMenu: (e: SyntheticEvent) => e.preventDefault(), // stops the mobile context menu
        },
        // Check this in onClick to skip the normal click after a long press
        wasLongPress: () => firedRef.current,
    };
}