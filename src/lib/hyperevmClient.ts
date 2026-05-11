import { createPublicClient, defineChain, http } from 'viem';

const hyperEvmMainnet = defineChain({
    id: 999,
    name: 'HyperEVM',
    nativeCurrency: { name: 'HYPE', symbol: 'HYPE', decimals: 18 },
    rpcUrls: {
        default: { http: ['https://rpc.hyperliquid.xyz/evm'] },
    },
});

export const hyperevmClient = createPublicClient({
    chain: hyperEvmMainnet,
    transport: http(),
});
