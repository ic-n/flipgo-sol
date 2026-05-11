import { HttpTransport, InfoClient } from '@nktkas/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import type { FundingEntry } from '../../components/demo/types';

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

export const useUserFunding = (address?: string) =>
    useQuery<FundingEntry[]>({
        queryKey: ['userFunding', address],
        queryFn: async () => {
            if (!address) return [];

            const entries = await infoClient.userFunding({
                user: address,
                startTime: 0,
            });

            return entries
                .slice()
                .sort((a, b) => b.time - a.time)
                .slice(0, 50)
                .map((entry) => ({
                    hash: entry.hash,
                    time: entry.time,
                    coin: entry.delta.coin,
                    usdc: entry.delta.usdc,
                    szi: entry.delta.szi,
                    fundingRate: entry.delta.fundingRate,
                    date: timeAgo(entry.time),
                }));
        },
        enabled: !!address,
        staleTime: 1000 * 60 * 5,
    });
