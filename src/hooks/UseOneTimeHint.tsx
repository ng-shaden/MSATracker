import {useSyncExternalStore} from "react";

const listeners = new Set<() => void>();

const subscribe = (cb: () => void) => {
    listeners.add(cb);
    return () => listeners.delete(cb);
};

const notify = () => listeners.forEach((l) => l());

const read = (storage: Storage, key: string) => {
    try {
        return storage.getItem(key) === "1";
    } catch {
        return false; // storage blocked: keep showing the hint
    }
};

const write = (storage: Storage, key: string) => {
    try {
        storage.setItem(key, "1");
    } catch { /* storage blocked */
    }
};

export function useOneTimeHint(key: string) {
    const seenKey = `hint-dismissed:${key}`;
    const snoozeKey = `hint-snoozed:${key}`;

    const seen = useSyncExternalStore(subscribe, () => read(localStorage, seenKey));
    const isSnoozed = useSyncExternalStore(subscribe, () => read(sessionStorage, snoozeKey));

    // click away: hide until the next reload
    const snoozeHint = () => {
        write(sessionStorage, snoozeKey);
        notify();
    };

    // "Got it": hide everywhere, permanently (cleared when user deletes site settings)
    const dismissHint = () => {
        write(localStorage, seenKey);
        notify();
    };

    return {
        showHint: !seen && !isSnoozed,
        snoozeHint,
        dismissHint
    };
}