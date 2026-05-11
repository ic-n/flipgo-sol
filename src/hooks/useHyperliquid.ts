import { useEffect, useState } from 'react';
import { SubscriptionClient, WebSocketTransport } from '@nktkas/hyperliquid';
import type { StreamPosition } from '../components/demo/types';

export const useHyperliquid = (address?: string) => {
    const [positions, setPositions] = useState<StreamPosition[]>([]);
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        if (!address) return;

        let active = true;
        const transport = new WebSocketTransport();
        const client = new SubscriptionClient({ transport });
        let unsub: (() => Promise<void>) | null = null;

        client
            .webData2({ user: address }, (data) => {
                if (!active) return;
                const mapped: StreamPosition[] =
                    data.clearinghouseState.assetPositions
                        .filter((p) => parseFloat(p.position.szi) !== 0)
                        .map((p) => {
                            const pnl = parseFloat(p.position.unrealizedPnl);
                            return {
                                pair: `${p.position.coin}-PERP`,
                                pnl: `${pnl >= 0 ? '+' : ''}$${pnl.toFixed(2)}`,
                                entry: `$${parseFloat(p.position.entryPx).toFixed(4)}`,
                                size: `${Math.abs(parseFloat(p.position.szi)).toFixed(4)} ${p.position.coin}`,
                                liquidation: p.position.liquidationPx
                                    ? `$${parseFloat(p.position.liquidationPx).toFixed(4)}`
                                    : 'N/A',
                                leverage: `${p.position.leverage.value}x`,
                            };
                        });
                setPositions(mapped);
            })
            .then((sub) => {
                unsub = sub.unsubscribe.bind(sub);
                if (active) setConnected(true);
                else sub.unsubscribe().catch(() => {});
            })
            .catch(() => {
                if (active) setConnected(false);
            });

        return () => {
            active = false;
            setConnected(false);
            unsub?.().catch(() => {});
            transport.close().catch(() => {});
        };
    }, [address]);

    return { positions, connected };
};
