import { useCallback, useState } from 'react';

const STORAGE_KEY = 'flipgo:watchlist';

const read = (): string[] => {
    if (typeof window === 'undefined') return [];
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    } catch {
        return [];
    }
};

export const useWatchlist = () => {
    const [watchlist, setWatchlist] = useState<string[]>(read);

    const toggle = useCallback((coin: string) => {
        setWatchlist((prev) => {
            const next = prev.includes(coin)
                ? prev.filter((c) => c !== coin)
                : [...prev, coin];
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            return next;
        });
    }, []);

    const has = useCallback(
        (coin: string) => watchlist.includes(coin),
        [watchlist]
    );

    return { watchlist, toggle, has };
};
