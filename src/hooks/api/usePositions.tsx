import { HttpTransport, InfoClient } from '@nktkas/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import type { StreamPosition } from '../../components/demo/types';

const infoClient = new InfoClient({ transport: new HttpTransport() });

const fmtPnl = (n: string): string => {
    const v = parseFloat(n);
    return `${v >= 0 ? '+' : ''}$${v.toFixed(2)}`;
};

export const usePositions = (address?: string) =>
    useQuery<StreamPosition[]>({
        queryKey: ['positions', address],
        queryFn: async () => {
            if (!address) return [];
            const state = await infoClient.clearinghouseState({
                user: address,
            });
            return state.assetPositions
                .filter((p) => parseFloat(p.position.szi) !== 0)
                .map((p) => ({
                    pair: `${p.position.coin}-PERP`,
                    pnl: fmtPnl(p.position.unrealizedPnl),
                    entry: `$${parseFloat(p.position.entryPx).toFixed(4)}`,
                    size: `${Math.abs(parseFloat(p.position.szi)).toFixed(4)} ${p.position.coin}`,
                    liquidation: p.position.liquidationPx
                        ? `$${parseFloat(p.position.liquidationPx).toFixed(4)}`
                        : 'N/A',
                    leverage: `${p.position.leverage.value}x`,
                }));
        },
        enabled: !!address,
        staleTime: 1000 * 30,
        refetchInterval: 1000 * 30,
    });
