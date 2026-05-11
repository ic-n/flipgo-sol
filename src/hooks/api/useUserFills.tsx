import { HttpTransport, InfoClient } from '@nktkas/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import type { Transaction } from '../../components/demo/types';

const infoClient = new InfoClient({ transport: new HttpTransport() });

const timeAgo = (ms: number): string => {
    const diff = Date.now() - ms;
    const m = Math.floor(diff / 60_000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
};

export const useUserFills = (address?: string) =>
    useQuery<Transaction[]>({
        queryKey: ['userFills', address],
        queryFn: async () => {
            if (!address) return [];

            const fills = await infoClient.userFills({ user: address });

            return fills
                .slice()
                .sort((a, b) => b.time - a.time)
                .slice(0, 50)
                .map((fill) => ({
                    hash: fill.hash ?? String(fill.oid),
                    time: fill.time,
                    type: (fill.side === 'B'
                        ? 'receive'
                        : 'send') as Transaction['type'],
                    asset: fill.coin,
                    amount: parseFloat(fill.sz).toFixed(4),
                    to: 'Hyperliquid',
                    date: timeAgo(fill.time),
                    status: 'completed' as const,
                }));
        },
        enabled: !!address,
        staleTime: 1000 * 60 * 5,
    });
