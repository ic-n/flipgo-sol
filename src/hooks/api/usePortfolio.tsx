import { HttpTransport, InfoClient } from '@nktkas/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import type { Asset, Portfolio } from '../../components/demo/types';

const infoClient = new InfoClient({ transport: new HttpTransport() });

export interface PortfolioData {
    portfolio: Portfolio;
    assets: Asset[];
    accountValue: number;
    perpEquity: number;
    spotEquity: number;
    unrealizedPnl: number;
    leverage: number;
    marginUsage: number;
}

const EMPTY: PortfolioData = {
    portfolio: {
        totalBalance: '$0.00',
        changePercent: '0.00%',
        changeDirection: 'up',
    },
    assets: [],
    accountValue: 0,
    perpEquity: 0,
    spotEquity: 0,
    unrealizedPnl: 0,
    leverage: 0,
    marginUsage: 0,
};

export const usePortfolio = (address?: string) =>
    useQuery<PortfolioData>({
        queryKey: ['portfolio', address],
        queryFn: async () => {
            if (!address) return EMPTY;

            const [perpState, spotState, mids] = await Promise.all([
                infoClient.clearinghouseState({ user: address }),
                infoClient.spotClearinghouseState({ user: address }),
                infoClient.allMids(),
            ]);

            const perpEquity = parseFloat(perpState.marginSummary.accountValue);
            const totalNtlPos = parseFloat(perpState.marginSummary.totalNtlPos);
            const totalMarginUsed = parseFloat(
                perpState.marginSummary.totalMarginUsed
            );
            const totalUnrealizedPnl = perpState.assetPositions.reduce(
                (sum, p) => sum + parseFloat(p.position.unrealizedPnl),
                0
            );

            const assets: Asset[] = [];
            let spotValue = 0;

            for (const b of spotState.balances) {
                const qty = parseFloat(b.total);
                if (qty <= 0) continue;
                const price =
                    b.coin === 'USDC' ? 1 : parseFloat(mids[b.coin] ?? '0');
                const usdVal = qty * price;
                spotValue += usdVal;
                assets.push({
                    symbol: b.coin,
                    name: b.coin,
                    amount: qty.toLocaleString(undefined, {
                        maximumFractionDigits: 4,
                    }),
                    value: usdVal.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                    }),
                    chain: 'L1',
                });
            }

            if (perpEquity > 0) {
                assets.unshift({
                    symbol: 'PERP',
                    name: 'Perp Equity',
                    amount: '—',
                    value: perpEquity.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                    }),
                    chain: 'L1',
                });
            }

            const total = perpEquity + spotValue;
            const pctChange =
                perpEquity > 0
                    ? `${Math.abs((totalUnrealizedPnl / perpEquity) * 100).toFixed(2)}%`
                    : '0.00%';

            return {
                portfolio: {
                    totalBalance: `$${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                    changePercent: pctChange,
                    changeDirection: totalUnrealizedPnl >= 0 ? 'up' : 'down',
                },
                assets,
                accountValue: total,
                perpEquity,
                spotEquity: spotValue,
                unrealizedPnl: totalUnrealizedPnl,
                leverage: perpEquity > 0 ? totalNtlPos / perpEquity : 0,
                marginUsage: perpEquity > 0 ? totalMarginUsed / perpEquity : 0,
            };
        },
        enabled: !!address,
        staleTime: 1000 * 60 * 5,
    });
