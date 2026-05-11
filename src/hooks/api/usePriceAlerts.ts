import { useCallback, useEffect, useRef, useState } from 'react';
import type { MarketRow } from '../../components/demo/types';

export interface PriceAlert {
    coin: string;
    targetPx: number;
    direction: 'above' | 'below';
    triggered: boolean;
}

const STORAGE_KEY = 'flipgo:alerts';

const read = (): PriceAlert[] => {
    if (typeof window === 'undefined') return [];
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    } catch {
        return [];
    }
};

const fire = (alert: PriceAlert) => {
    if (typeof window === 'undefined') return;
    if (!('Notification' in window) || Notification.permission !== 'granted')
        return;
    new Notification(`${alert.coin} price alert`, {
        body: `${alert.coin} is now ${alert.direction === 'above' ? '≥' : '≤'} $${alert.targetPx.toLocaleString()}`,
        icon: '/logo2.png',
    });
};

export const usePriceAlerts = (markets: MarketRow[]) => {
    const [alerts, setAlerts] = useState<PriceAlert[]>(read);
    const alertsRef = useRef(alerts);
    alertsRef.current = alerts;

    useEffect(() => {
        const current = alertsRef.current;
        if (!markets.length || !current.some((a) => !a.triggered)) return;

        let changed = false;
        const next = current.map((alert) => {
            if (alert.triggered) return alert;
            const market = markets.find((m) => m.coin === alert.coin);
            if (!market) return alert;

            const crossed =
                alert.direction === 'above'
                    ? market.markPxRaw >= alert.targetPx
                    : market.markPxRaw <= alert.targetPx;

            if (crossed) {
                changed = true;
                fire(alert);
                return { ...alert, triggered: true };
            }
            return alert;
        });

        if (changed) {
            setAlerts(next);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        }
    }, [markets]);

    const addAlert = useCallback((alert: Omit<PriceAlert, 'triggered'>) => {
        if (typeof window !== 'undefined' && 'Notification' in window) {
            if (Notification.permission === 'default') {
                Notification.requestPermission();
            }
        }
        setAlerts((prev) => {
            const next = [...prev, { ...alert, triggered: false }];
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            return next;
        });
    }, []);

    const removeAlert = useCallback((index: number) => {
        setAlerts((prev) => {
            const next = prev.filter((_, i) => i !== index);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            return next;
        });
    }, []);

    return { alerts, addAlert, removeAlert };
};
