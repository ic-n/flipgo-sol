export type BadgeVariant =
    | 'primary'
    | 'success'
    | 'danger'
    | 'warning'
    | 'neutral'
    | 'live';

export type ButtonVariant =
    | 'primary'
    | 'secondary'
    | 'outline'
    | 'danger'
    | 'success'
    | 'ghost';

export type ButtonSize = 'sm' | 'md' | 'lg';

export type ViewType =
    | 'discover'
    | 'live'
    | 'clip'
    | 'profile'
    | 'vaults'
    | 'leaderboard';

export interface User {
    id: string;
    username: string;
    avatarUrl: string;
    level?: number;
}

export interface FollowingUser extends User {
    twitterUsername: string | null;
    isLive: boolean;
    viewers: number;
}

export interface Portfolio {
    totalBalance: string;
    changePercent: string;
    changeDirection: 'up' | 'down';
}

export interface Asset {
    symbol: string;
    name: string;
    amount: string;
    value: string;
    chain?: 'L1' | 'EVM';
}

export interface HeroStream {
    title: string;
    highlightedText: string;
    thumbnailUrl: string;
    streamer: User;
    viewers: number;
    pnl: string;
    badges: Array<{
        text: string;
        variant: BadgeVariant;
    }>;
}

export interface Clip {
    id: string;
    title: string;
    thumbnailUrl: string;
    duration: string;
    creator: User;
    views: number;
}

export interface TopTrader {
    id: string;
    user: User;
    profitPercent: string;
    winRate: string;
}

export interface StreamPosition {
    pair: string;
    pnl: string;
    entry: string;
    size: string;
    liquidation: string;
    leverage: string;
}

export interface Prediction {
    question: string;
    timeLeft: string;
    poolAmount: string;
    participants: number;
    options: {
        yes: {
            multiplier: string;
        };
        no: {
            multiplier: string;
        };
    };
}

export interface StreamVault {
    name: string;
    description: string;
    apy: string;
}

export interface StreamStats {
    sessionPnl: string;
    tradesTaken: number;
    bestTrade: string;
}

export interface ChatMessage {
    id: string;
    username: string;
    message: string;
    color: string;
}

export interface RelatedClip {
    id: string;
    title: string;
    thumbnailUrl: string;
    duration: string;
    views: string;
    timeAgo: string;
}

export interface ProfileStats {
    totalVolume: string;
    winRate: string;
    followers: string;
    rank: string;
}

export interface NFT {
    id: string;
    imageUrl: string;
    name: string;
    price: string;
    lastSale: string;
}

export interface Vault {
    id: string;
    name: string;
    manager: User;
    apy: string;
    tvl: string;
}

export interface LeaderboardEntry {
    rank: number;
    user: User;
    winRate: string;
    totalPnl: string;
    volume: string;
}

export interface LiveStream {
    title: string;
    streamer: User;
    language: string;
    category: string;
    viewers: number;
    position: StreamPosition;
    prediction: Prediction;
    vault: StreamVault;
    stats: StreamStats;
}

export interface Transaction {
    hash: string;
    time: number;
    type: 'send' | 'receive' | 'swap';
    asset: string;
    amount: string;
    to: string;
    date: string;
    status: 'completed' | 'pending';
}

export interface FundingEntry {
    hash: string;
    time: number;
    coin: string;
    usdc: string;
    szi: string;
    fundingRate: string;
    date: string;
}

export interface OpenPosition {
    coin: string;
    direction: 'Long' | 'Short';
    leverage: number;
    szi: string;
    positionValue: string;
    entryPx: string;
    markPx: string;
    unrealizedPnl: string;
    returnOnEquity: string;
    liquidationPx: string | null;
    marginUsed: string;
    fundingSinceOpen: string;
}

export interface MarketRow {
    coin: string;
    markPx: string;
    markPxRaw: number;
    change24h: string;
    changeDirection: 'up' | 'down';
    change24hRaw: number;
    funding: string;
    fundingDirection: 'up' | 'down';
    fundingRaw: number;
    openInterest: string;
    openInterestRaw: number;
    premium: string;
}

export interface PortfolioHistory {
    snapshots: Array<{ time: number; pnl: number }>;
    drawdown: string;
    sharpe: string;
    winStreak: number;
}
