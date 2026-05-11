export interface ApiResponse<T> {
    userId: string;
    data: T;
}

export interface TokenBalance {
    contractAddress: string;
    tokenBalance: string;
}

export interface WalletData {
    address: string;
    hypeBalance: string;
    tokens: TokenBalance[];
    transactions: unknown[];
}

export interface LivepeerStreamKey {
    playbackId: string;
    streamKey: string;
}

export type LivepeerPlayback = Record<string, unknown>;
