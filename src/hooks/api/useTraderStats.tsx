import { HttpTransport, InfoClient } from '@nktkas/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import type { ProfileStats } from '../../components/demo/types';

const infoClient = new InfoClient({ transport: new HttpTransport() });

export interface TraderStats extends ProfileStats {
    allTimePnl: number;
}

const PLACEHOLDER: TraderStats = {
    totalVolume: '—',
    winRate: '—',
    followers: '—',
    rank: '—',
    allTimePnl: 0,
};

const fmtVolume = (v: number): string => {
    if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(2)}M`;
    if (v >= 1_000) return `$${(v / 1_000).toFixed(2)}K`;
    return `$${v.toFixed(2)}`;
};

export const useTraderStats = (address?: string) =>
    useQuery<TraderStats>({
        queryKey: ['traderStats', address],
        queryFn: async () => {
            if (!address) return PLACEHOLDER;

            const fills = await infoClient.userFills({ user: address });
            let totalVolume = 0;
            let allTimePnl = 0;
            let closingFills = 0;
            let winningFills = 0;

            for (const fill of fills) {
                totalVolume += parseFloat(fill.sz) * parseFloat(fill.px);
                const pnl = parseFloat(fill.closedPnl);
                allTimePnl += pnl;
                if (pnl !== 0) {
                    closingFills++;
                    if (pnl > 0) winningFills++;
                }
            }

            return {
                totalVolume: fmtVolume(totalVolume),
                winRate:
                    closingFills > 0
                        ? `${((winningFills / closingFills) * 100).toFixed(1)}%`
                        : '—',
                followers: '—',
                rank: '—',
                allTimePnl,
            };
        },
        enabled: !!address,
        staleTime: 1000 * 60 * 5,
    });
