import { HttpTransport, InfoClient } from '@nktkas/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import type { OpenPosition } from '../../components/demo/types';

const infoClient = new InfoClient({ transport: new HttpTransport() });

export const useOpenPositions = (address?: string) =>
    useQuery<OpenPosition[]>({
        queryKey: ['openPositions', address],
        queryFn: async () => {
            if (!address) return [];

            const [state, mids] = await Promise.all([
                infoClient.clearinghouseState({ user: address }),
                infoClient.allMids(),
            ]);

            return state.assetPositions
                .filter((p) => parseFloat(p.position.szi) !== 0)
                .map((p) => {
                    const szi = parseFloat(p.position.szi);
                    const markPx = mids[p.position.coin] ?? '0';
                    const positionValue = (
                        Math.abs(szi) * parseFloat(markPx)
                    ).toFixed(2);
                    return {
                        coin: p.position.coin,
                        direction: szi > 0 ? 'Long' : 'Short',
                        leverage: p.position.leverage.value,
                        szi: p.position.szi,
                        positionValue,
                        entryPx: p.position.entryPx,
                        markPx,
                        unrealizedPnl: p.position.unrealizedPnl,
                        returnOnEquity: p.position.returnOnEquity,
                        liquidationPx: p.position.liquidationPx,
                        marginUsed: p.position.marginUsed,
                        fundingSinceOpen: p.position.cumFunding.sinceOpen,
                    } satisfies OpenPosition;
                });
        },
        enabled: !!address,
        staleTime: 1000 * 30,
        refetchInterval: 1000 * 30,
    });
