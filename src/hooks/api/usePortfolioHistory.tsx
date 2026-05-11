import { HttpTransport, InfoClient } from '@nktkas/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import type { PortfolioHistory } from '../../components/demo/types';

const infoClient = new InfoClient({ transport: new HttpTransport() });

const EMPTY: PortfolioHistory = {
    snapshots: [],
    drawdown: '0%',
    sharpe: '—',
    winStreak: 0,
};

export const usePortfolioHistory = (address?: string) =>
    useQuery<PortfolioHistory>({
        queryKey: ['portfolioHistory', address],
        queryFn: async () => {
            if (!address) return EMPTY;

            const data = await infoClient.portfolio({ user: address });
            const [, monthData] = data[2]; // "month" window
            const { pnlHistory } = monthData;

            if (pnlHistory.length === 0) return EMPTY;

            const snapshots = pnlHistory.map(([ts, pnl]) => ({
                time: Math.floor((ts as number) / 1000),
                pnl: parseFloat(pnl as string),
            }));

            const pnlValues = snapshots.map((s) => s.pnl);
            const maxPnl = Math.max(...pnlValues);
            const minPnl = Math.min(...pnlValues);

            const drawdownPct =
                maxPnl > 0 ? ((maxPnl - minPnl) / maxPnl) * 100 : 0;

            const dailyReturns = pnlValues
                .slice(1)
                .map((v, i) => v - pnlValues[i]);
            const mean =
                dailyReturns.reduce((s, v) => s + v, 0) /
                (dailyReturns.length || 1);
            const variance =
                dailyReturns.reduce((s, v) => s + (v - mean) ** 2, 0) /
                (dailyReturns.length || 1);
            const stddev = Math.sqrt(variance);
            const sharpeVal = stddev > 0 ? (mean / stddev) * Math.sqrt(365) : 0;

            let winStreak = 0;
            for (let i = dailyReturns.length - 1; i >= 0; i--) {
                if (dailyReturns[i] > 0) winStreak++;
                else break;
            }

            return {
                snapshots,
                drawdown: `${drawdownPct.toFixed(1)}%`,
                sharpe: Number.isFinite(sharpeVal) ? sharpeVal.toFixed(2) : '—',
                winStreak,
            };
        },
        enabled: !!address,
        staleTime: 1000 * 60 * 10,
    });
