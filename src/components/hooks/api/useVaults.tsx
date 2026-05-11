import { HttpTransport, InfoClient } from '@nktkas/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

const IS_MAINNET = true;

const transport = new HttpTransport(); // Defaults to mainnet
const infoClient = new InfoClient({ transport });

export const useLeadingVaults = (userAddress?: string) => {
    return useQuery({
        queryKey: ['leadingVaults', userAddress],
        queryFn: async () => {
            if (userAddress) {
                return await infoClient.leadingVaults({ user: userAddress });
            }
            return await infoClient.vaultSummaries();
        },
        staleTime: 1000 * 60 * 5, // 5 minutes
    });
};

export const useUserVaults = (userAddress?: string) => {
    return useQuery({
        queryKey: ['userVaultEquities', userAddress],
        queryFn: async () => {
            if (!userAddress) return [];
            return await infoClient.userVaultEquities({ user: userAddress });
        },
        enabled: !!userAddress,
        staleTime: 1000 * 60 * 5, // 5 minutes
    });
};
