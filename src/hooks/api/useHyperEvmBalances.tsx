import { HttpTransport, InfoClient } from '@nktkas/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import { formatUnits } from 'viem';
import { hyperevmClient } from '../../lib/hyperevmClient';
import { WHYPE_ADDRESS } from '../../data/wellknown';
import type { Asset } from '../../components/demo/types';

const infoClient = new InfoClient({ transport: new HttpTransport() });

const erc20BalanceAbi = [
    {
        type: 'function' as const,
        name: 'balanceOf',
        stateMutability: 'view' as const,
        inputs: [{ name: '', type: 'address' }],
        outputs: [{ name: '', type: 'uint256' }],
    },
] as const;

export const useHyperEvmBalances = (address?: string) =>
    useQuery<Asset[]>({
        queryKey: ['hyperEvmBalances', address],
        queryFn: async () => {
            if (!address) return [];

            const addr = address as `0x${string}`;

            const [hypeRaw, whypeRaw, mids] = await Promise.all([
                hyperevmClient.getBalance({ address: addr }),
                hyperevmClient.readContract({
                    address: WHYPE_ADDRESS,
                    abi: erc20BalanceAbi,
                    functionName: 'balanceOf',
                    args: [addr],
                }),
                infoClient.allMids(),
            ]);

            const hypePrice = parseFloat(mids['HYPE'] ?? '0');
            const assets: Asset[] = [];

            const hypeQty = parseFloat(formatUnits(hypeRaw, 18));
            if (hypeQty > 0) {
                assets.push({
                    symbol: 'HYPE',
                    name: 'Hyperliquid',
                    amount: hypeQty.toLocaleString(undefined, {
                        maximumFractionDigits: 4,
                    }),
                    value: (hypeQty * hypePrice).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                    }),
                    chain: 'EVM',
                });
            }

            const whypeQty = parseFloat(formatUnits(whypeRaw, 18));
            if (whypeQty > 0) {
                assets.push({
                    symbol: 'WHYPE',
                    name: 'Wrapped HYPE',
                    amount: whypeQty.toLocaleString(undefined, {
                        maximumFractionDigits: 4,
                    }),
                    value: (whypeQty * hypePrice).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                    }),
                    chain: 'EVM',
                });
            }

            return assets;
        },
        enabled: !!address,
        staleTime: 1000 * 60 * 5,
    });
