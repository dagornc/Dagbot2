import { useEffect, useRef } from 'react';

/**
 * Auto-scroll to the bottom of a container when deps change.
 * Returns a ref to attach to the scroll container.
 */
export function useAutoScroll<T extends HTMLElement>(deps: unknown[]): React.RefObject<T | null> {
    const ref = useRef<T>(null);

    useEffect(() => {
        if (ref.current) {
            requestAnimationFrame(() => {
                ref.current?.scrollTo({
                    top: ref.current.scrollHeight,
                    behavior: 'smooth',
                });
            });
        }
    }, deps);

    return ref;
}
