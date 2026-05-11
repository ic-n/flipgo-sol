import { HttpTransport, InfoClient } from '@nktkas/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import type { MarketRow } from '../../components/demo/types';

const infoClient = new InfoClient({ transport: new HttpTransport() });

const fmtPrice = (v: number): string => {
    if (v >= 1000)
        return v.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    if (v >= 1) return v.toFixed(4);
    return v.toFixed(6);
};

const fmtUsd = (v: number): string => {
    if (v >= 1_000_000_000) return `$${(v / 1_000_000_000).toFixed(2)}B`;
    if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(2)}M`;
    if (v >= 1_000) return `$${(v / 1_000).toFixed(2)}K`;
    return `$${v.toFixed(2)}`;
};

export const useMarkets = () =>
    useQuery<MarketRow[]>({
        queryKey: ['markets'],
        queryFn: async () => {
            const [meta, assetCtxs] = await infoClient.metaAndAssetCtxs();

            return meta.universe.map((asset, i) => {
                const ctx = assetCtxs[i];
                const markPxRaw = parseFloat(ctx.markPx);
                const prevDayPx = parseFloat(ctx.prevDayPx);
                const change24hRaw =
                    prevDayPx > 0
                        ? ((markPxRaw - prevDayPx) / prevDayPx) * 100
                        : 0;
                const fundingRaw = parseFloat(ctx.funding);
                const openInterestRaw =
                    parseFloat(ctx.openInterest) * markPxRaw;
                const premiumRaw = ctx.premium
                    ? parseFloat(ctx.premium) * 100
                    : null;

                return {
                    coin: asset.name,
                    markPx: fmtPrice(markPxRaw),
                    markPxRaw,
                    change24h: `${change24hRaw >= 0 ? '+' : ''}${change24hRaw.toFixed(2)}%`,
                    changeDirection: change24hRaw >= 0 ? 'up' : 'down',
                    change24hRaw,
                    funding: `${(fundingRaw * 100).toFixed(4)}%`,
                    fundingDirection: fundingRaw >= 0 ? 'up' : 'down',
                    fundingRaw,
                    openInterest: fmtUsd(openInterestRaw),
                    openInterestRaw,
                    premium:
                        premiumRaw !== null
                            ? `${premiumRaw >= 0 ? '+' : ''}${premiumRaw.toFixed(4)}%`
                            : '—',
                } satisfies MarketRow;
            });
        },
        staleTime: 1000 * 30,
        refetchInterval: 1000 * 30,
    });
