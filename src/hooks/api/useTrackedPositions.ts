import { useQueries } from '@tanstack/react-query';
import { HttpTransport, InfoClient } from '@nktkas/hyperliquid';
import type { OpenPosition } from '../../components/demo/types';

export interface TrackedEntry {
    address: string;
    label: string;
}

export interface TrackedTraderResult {
    address: string;
    label: string;
    positions: OpenPosition[];
    isLoading: boolean;
}

const infoClient = new InfoClient({ transport: new HttpTransport() });

const fetchPositions = async (address: string): Promise<OpenPosition[]> => {
    const [state, mids] = await Promise.all([
        infoClient.clearinghouseState({ user: address }),
        infoClient.allMids(),
    ]);
    return state.assetPositions
        .filter((p) => parseFloat(p.position.szi) !== 0)
        .map((p) => {
            const szi = parseFloat(p.position.szi);
            const markPx = mids[p.position.coin] ?? '0';
            return {
                coin: p.position.coin,
                direction: szi > 0 ? ('Long' as const) : ('Short' as const),
                leverage: p.position.leverage.value,
                szi: p.position.szi,
                positionValue: (Math.abs(szi) * parseFloat(markPx)).toFixed(2),
                entryPx: p.position.entryPx,
                markPx,
                unrealizedPnl: p.position.unrealizedPnl,
                returnOnEquity: p.position.returnOnEquity,
                liquidationPx: p.position.liquidationPx,
                marginUsed: p.position.marginUsed,
                fundingSinceOpen: p.position.cumFunding.sinceOpen,
            } satisfies OpenPosition;
        });
};

export const useTrackedPositions = (traders: TrackedEntry[]): TrackedTraderResult[] =>
    useQueries({
        queries: traders.map(({ address }) => ({
            queryKey: ['openPositions', address] as const,
            queryFn: () => fetchPositions(address),
            staleTime: 1000 * 30,
            refetchInterval: 1000 * 30,
            enabled: !!address,
        })),
        combine: (results) =>
            traders.map(({ address, label }, i) => ({
                address,
                label,
                positions: (results[i]?.data ?? []) as OpenPosition[],
                isLoading: results[i]?.isLoading ?? false,
            })),
    });
