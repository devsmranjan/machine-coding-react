import { useEffect, useRef } from 'react';

export function useDebounce(cb: (query: string) => void, wait: number) {
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const debounced = function (query: string) {
        if (timer.current) {
            clearTimeout(timer.current);
        }

        timer.current = setTimeout(() => {
            cb(query);
        }, wait);
    };

    useEffect(() => {
        return () => {
            if (timer.current) {
                clearTimeout(timer.current);
            }
        };
    }, []);

    return debounced;
}
