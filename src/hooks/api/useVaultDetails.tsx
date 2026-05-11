import { HttpTransport, InfoClient } from '@nktkas/hyperliquid';
import { useQuery } from '@tanstack/react-query';

const infoClient = new InfoClient({ transport: new HttpTransport() });

export const useVaultDetails = (vaultAddress?: string) =>
    useQuery({
        queryKey: ['vaultDetails', vaultAddress],
        queryFn: () => infoClient.vaultDetails({ vaultAddress: vaultAddress! }),
        enabled: !!vaultAddress,
        staleTime: 1000 * 60 * 5,
    });
