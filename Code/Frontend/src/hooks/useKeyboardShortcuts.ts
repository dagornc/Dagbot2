import { useEffect } from 'react';

interface ShortcutMap {
    [key: string]: () => void;
}

/**
 * Hook for global keyboard shortcuts.
 * Key format: "ctrl+enter", "ctrl+e", "escape", etc.
 */
export function useKeyboardShortcuts(shortcuts: ShortcutMap, enabled: boolean = true): void {
    useEffect(() => {
        if (!enabled) return;

        const handler = (e: KeyboardEvent) => {
            const parts: string[] = [];
            if (e.ctrlKey || e.metaKey) parts.push('ctrl');
            if (e.shiftKey) parts.push('shift');
            if (e.altKey) parts.push('alt');
            parts.push(e.key.toLowerCase());
            const combo = parts.join('+');

            if (shortcuts[combo]) {
                e.preventDefault();
                shortcuts[combo]();
            }
        };

        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [shortcuts, enabled]);
}
