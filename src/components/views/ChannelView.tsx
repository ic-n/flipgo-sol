import {
    Activity,
    Heart,
    HeartIcon,
    Lock,
    Send,
    Share2,
    Shield,
    Users,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { LivepeerPlayer } from '../../livepeer/LivepeerPlayer';
import type { ChannelRow } from '../../hooks/api/useChannel';
import { useChannel } from '../../hooks/api/useChannel';
import { useViewerCount } from '../../hooks/api/useViewerCount';
import { useHyperliquid } from '../../hooks/useHyperliquid';
import { useChat, useSendMessage } from '../../hooks/api/useChat';
import { useFollowing, useToggleFollow } from '../../hooks/api/useFollowing';
import { useCurrentUser } from '../../hooks/useCurrentUser';
import { Badge, Button } from '../UIKit';
import { Avatar } from '../Avatar';
import { Providers } from '../Providers';
import { Header } from '../Header';
import { Sidebar } from '../Sidebar';
import { BottomNav } from '../BottomNav';
import { ProfileView } from './ProfileView';
import { TipModal } from '../TipModal';

const MOCK_VAULT = { name: '—', description: 'Coming soon', apy: '—' };
const MOCK_STATS = { sessionPnl: '—', tradesTaken: 0, bestTrade: '—' };

const ChannelStream = ({
    channel,
    isSelf,
}: {
    channel: ChannelRow;
    isSelf: boolean;
}) => {
    const streamerName = channel.display_name ?? channel.username ?? 'Unknown';
    const title = channel.stream_title ?? 'Live Stream';

    const { positions, connected: hlConnected } = useHyperliquid(
        channel.wallet_address ?? undefined
    );
    const { messages, connected: chatConnected } = useChat(
        channel.privy_user_id
    );
    const { mutate: sendMessage } = useSendMessage(channel.privy_user_id);

    const { data: following = [] } = useFollowing();
    const isFollowing = following.some((f) => f.id === channel.id);
    const { mutate: toggleFollow, isPending: isToggling } = useToggleFollow(
        channel.id
    );

    const { data: viewerCount } = useViewerCount(
        channel.is_live ? channel.livepeer_playback_id : null
    );

    const [chatInput, setChatInput] = useState('');
    const [mobileTab, setMobileTab] = useState<'chat' | 'positions' | 'vault'>('chat');
    const [tipOpen, setTipOpen] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const handleSend = () => {
        const trimmed = chatInput.trim();
        if (!trimmed) return;
        sendMessage(trimmed);
        setChatInput('');
    };

    const mobileTabs = ['chat', 'positions', 'vault'] as const;

    const tabLabel: Record<string, string> = {
        chat: 'Chat',
        positions: 'Positions',
        vault: 'Vault',
    };

    const videoPlayer = <LivepeerPlayer playbackId={channel.livepeer_playback_id} />;

    return (
        <>
            {/* ── MOBILE ──────────────────────────────────── */}
            <div className="mobile-channel">
                {/* Video */}
                <div className="relative aspect-video w-full flex-shrink-0 overflow-hidden bg-black">
                    {videoPlayer}
                    <div className="pointer-events-none absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-2 pt-8">
                        <div className="flex items-center gap-2">
                            {channel.is_live && (
                                <span className="badge badge-live text-[10px]">LIVE</span>
                            )}
                            {channel.is_live && viewerCount != null && (
                                <span className="flex items-center gap-1 text-xs text-slate-300">
                                    <Users size={11} /> {viewerCount}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Info strip */}
                <div className="flex flex-shrink-0 items-center gap-3 border-b border-slate-800 px-4 py-3">
                    <a href={!isSelf && channel.slug ? `/profile#${channel.slug}` : '/profile'} className="h-9 w-9 flex-shrink-0">
                        <Avatar src={channel.avatar_url} twitterUsername={channel.twitter_accounts?.[0]?.twitter_username} className="h-9 w-9 rounded-full" />
                    </a>
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                            <a href={!isSelf && channel.slug ? `/profile#${channel.slug}` : '/profile'} className="truncate text-sm font-bold text-white hover:text-brand-400 transition-colors">
                                {streamerName}
                            </a>
                            {channel.language && (
                                <Badge variant="neutral">{channel.language}</Badge>
                            )}
                        </div>
                        {channel.category && (
                            <span className="text-xs text-slate-500">
                                {channel.category}
                            </span>
                        )}
                    </div>
                    <div className="flex flex-shrink-0 items-center gap-2">
                        {isSelf ? (
                            <Button
                                variant="primary"
                                size="sm"
                                onClick={() => location.assign('/dashboard')}
                            >
                                Go to Dashboard
                            </Button>
                        ) : (
                            <>
                                <Button
                                    variant={isFollowing ? 'outline' : 'primary'}
                                    size="sm"
                                    onClick={() => toggleFollow({ isFollowing })}
                                    disabled={isToggling}
                                >
                                    <Heart size={13} />
                                    {isFollowing ? 'Following' : 'Follow'}
                                </Button>
                                <button
                                    className="rounded-xl border border-slate-700/50 p-2.5 text-slate-400 transition-colors hover:text-white"
                                    onClick={() => {
                                        navigator.clipboard.writeText(
                                            window.location.href
                                        );
                                        toast.success('Link copied to clipboard');
                                    }}
                                >
                                    <Share2 size={16} />
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Tab bar */}
                <div className="flex flex-shrink-0 border-b border-slate-800">
                    {mobileTabs.map((tab) => (
                        <button
                            key={tab}
                            className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                                mobileTab === tab
                                    ? 'border-b-2 border-brand-400 text-brand-400'
                                    : 'text-slate-500'
                            }`}
                            onClick={() => setMobileTab(tab)}
                        >
                            {tabLabel[tab]}
                        </button>
                    ))}
                </div>

                {/* Tab content */}
                <div className="flex-1 overflow-hidden">
                    {mobileTab === 'chat' && (
                        <div className="flex h-full flex-col">
                            <div className="flex-1 space-y-3 overflow-y-auto p-4 font-mono text-sm">
                                <div className="chat-system-msg">
                                    Welcome to the chat! Follow community
                                    guidelines.
                                </div>
                                {messages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={`mb-2 ${msg.isTip ? 'rounded-lg bg-pollen-500/10 px-2 py-1 border border-pollen-500/20' : ''}`}
                                    >
                                        <span
                                            className="mr-2 text-xs font-bold"
                                            style={{ color: msg.isTip ? '#f5b637' : msg.color }}
                                        >
                                            {msg.username}:
                                        </span>
                                        <span className={msg.isTip ? 'text-pollen-300 text-xs font-semibold' : 'text-slate-300'}>
                                            {msg.message}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <div className="flex-shrink-0 border-t border-slate-800 bg-ink-800/50 p-3">
                                {!isSelf && (
                                    <div className="mb-2 flex gap-2">
                                        <button className="chat-quick-btn" onClick={() => setTipOpen(true)}>
                                            Leave tip
                                        </button>
                                        {/* todo: show streamer's current open position in chat */}
                                        <button className="chat-quick-btn" onClick={() => toast.error('Not available in beta')}>
                                            Show position
                                        </button>
                                    </div>
                                )}
                                <div className="relative">
                                    <input
                                        type="text"
                                        placeholder="Say something..."
                                        className="chat-input text-base"
                                        value={chatInput}
                                        onChange={(e) =>
                                            setChatInput(e.target.value)
                                        }
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') handleSend();
                                        }}
                                    />
                                    <button
                                        className="chat-send-btn"
                                        onClick={handleSend}
                                    >
                                        <Send size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {mobileTab === 'positions' && (
                        <div className="h-full overflow-y-auto p-4">
                            <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
                                <span className="flex items-center gap-1 font-bold uppercase tracking-wide">
                                    <Activity size={12} /> Open Positions
                                </span>
                                {hlConnected ? (
                                    <span className="text-brand-400 flex items-center gap-1">
                                        <div className="bg-brand-400 h-1.5 w-1.5 animate-pulse rounded-full" />
                                        LIVE HL
                                    </span>
                                ) : (
                                    <span>OFFLINE</span>
                                )}
                            </div>
                            {positions.length > 0 ? (
                                <div className="space-y-2">
                                    {positions.map((pos, idx) => (
                                        <div
                                            key={idx}
                                            className="position-card group"
                                        >
                                            <div className="position-risk-overlay" />
                                            <div className="position-header">
                                                <span className="font-bold text-white">
                                                    {pos.pair}
                                                </span>
                                                <span
                                                    className={`font-mono font-bold ${pos.pnl.startsWith('-') ? 'text-rose-400' : 'text-brand-400'}`}
                                                >
                                                    {pos.pnl}
                                                </span>
                                            </div>
                                            <div className="position-details">
                                                <span>Entry: {pos.entry}</span>
                                                <span>Size: {pos.size}</span>
                                                <span className="text-rose-400">
                                                    Liq: {pos.liquidation}
                                                </span>
                                                <span className="text-brand-400">
                                                    Lev: {pos.leverage}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex items-center justify-center pt-12 text-sm text-slate-500">
                                    No open positions
                                </div>
                            )}
                        </div>
                    )}

                    {mobileTab === 'vault' && (
                        <div className="h-full space-y-4 overflow-y-auto p-4">
                            <div className="vault-active-card">
                                <div className="flex items-center gap-4">
                                    <div className="vault-active-icon">$</div>
                                    <div>
                                        <div className="text-base font-bold text-white">
                                            {MOCK_VAULT.name}
                                        </div>
                                        <div className="text-sm text-slate-400">
                                            {MOCK_VAULT.description}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-xs uppercase text-slate-500">
                                        APY
                                    </div>
                                    <div className="text-brand-400 text-2xl font-bold">
                                        {MOCK_VAULT.apy}
                                    </div>
                                </div>
                                {/* todo: vault deposit flow */}
                                <Button variant="primary" size="sm" onClick={() => toast.error('Not available in beta')}>
                                    Deposit
                                </Button>
                            </div>
                            <div className="card">
                                <h3 className="border-b border-slate-800 p-4 text-sm font-bold uppercase text-slate-400">
                                    Stream Stats
                                </h3>
                                <div className="stream-stats">
                                    <div className="stream-stat-row">
                                        <span className="text-sm text-slate-400">
                                            Session P&L
                                        </span>
                                        <span className="text-brand-400 font-mono">
                                            {MOCK_STATS.sessionPnl}
                                        </span>
                                    </div>
                                    <div className="stream-stat-row">
                                        <span className="text-sm text-slate-400">
                                            Trades Taken
                                        </span>
                                        <span className="font-mono text-white">
                                            {MOCK_STATS.tradesTaken}
                                        </span>
                                    </div>
                                    <div className="stream-stat-row">
                                        <span className="text-sm text-slate-400">
                                            Best Trade
                                        </span>
                                        <span className="text-brand-400 font-mono">
                                            {MOCK_STATS.bestTrade}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </div>

            {/* ── DESKTOP ─────────────────────────────────── */}
            <div className="stream-view">
                <div className="stream-content">
                    <div className="stream-header">
                        <div>
                            <h1 className="stream-title">
                                <div className="h-3 w-3 animate-pulse rounded-full bg-rose-600" />
                                {title}
                            </h1>
                            <div
                                className={`stream-meta ${!isSelf ? 'cursor-pointer' : ''}`}
                                onClick={() =>
                                    !isSelf &&
                                    channel.slug &&
                                    location.replace(
                                        `/profile#${channel.slug}`
                                    )
                                }
                            >
                                <Avatar src={channel.avatar_url} twitterUsername={channel.twitter_accounts?.[0]?.twitter_username} className="stream-avatar" />
                                <span className="font-bold text-white">
                                    {streamerName}
                                </span>
                                <Badge variant="neutral">
                                    {channel.language}
                                </Badge>
                                {channel.category && (
                                    <Badge variant="neutral">
                                        {channel.category}
                                    </Badge>
                                )}
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => {
                                    navigator.clipboard.writeText(
                                        window.location.href
                                    );
                                    toast.success('Link copied to clipboard');
                                }}
                            >
                                <Share2 size={16} /> Share
                            </Button>
                            {isSelf ? (
                                <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={() => location.assign('/dashboard')}
                                >
                                    Go to Dashboard
                                </Button>
                            ) : (
                                <Button
                                    variant={
                                        isFollowing ? 'outline' : 'primary'
                                    }
                                    size="sm"
                                    onClick={() =>
                                        toggleFollow({ isFollowing })
                                    }
                                    disabled={isToggling}
                                >
                                    <Heart size={16} />{' '}
                                    {isFollowing ? 'Unfollow' : 'Follow'}
                                </Button>
                            )}
                        </div>
                    </div>

                    <div className="stream-player group">
                        <div className="stream-placeholder">
                            {videoPlayer}
                        </div>

                        <div className="stream-controls">
                            <div className="flex gap-2">
                                {/* todo: like/react to stream */}
                                <Button variant="ghost" size="sm" onClick={() => toast.error('Not available in beta')}>
                                    <HeartIcon size={20} fill="currentColor" />
                                </Button>
                                <div className="flex items-center rounded bg-slate-900/50 px-2 text-xs text-white">
                                    LIVE
                                </div>
                                {channel.is_live && viewerCount != null && (
                                    <div className="flex items-center gap-1 text-xs text-slate-400">
                                        <Users size={12} />
                                        {viewerCount}
                                    </div>
                                )}
                            </div>
                            <div className="flex gap-2">
                                {/* todo: moderation / shield actions */}
                                <Button variant="ghost" size="sm" onClick={() => toast.error('Not available in beta')}>
                                    <Shield size={20} />
                                </Button>
                            </div>
                        </div>
                    </div>

                    <ProfileView compact slug={channel.slug ?? undefined} />

                    <div className="stream-info-grid">
                        <div className="stream-vault">
                            <h3 className="stream-section-title">
                                <Lock size={18} /> Active Vault
                            </h3>
                            <div className="vault-active-card">
                                <div className="flex items-center gap-4">
                                    <div className="vault-active-icon">$</div>
                                    <div>
                                        <div className="text-lg font-bold text-white">
                                            {MOCK_VAULT.name}
                                        </div>
                                        <div className="text-sm text-slate-400">
                                            {MOCK_VAULT.description}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-xs text-slate-500 uppercase">
                                        APY
                                    </div>
                                    <div className="text-brand-400 text-2xl font-bold">
                                        {MOCK_VAULT.apy}
                                    </div>
                                </div>
                                {/* todo: vault deposit flow */}
                                {!isSelf && (
                                    <Button variant="primary" onClick={() => toast.error('Not available in beta')}>Deposit</Button>
                                )}
                            </div>
                        </div>

                        <div className="card">
                            <h3 className="border-b border-slate-800 p-4 text-sm font-bold text-slate-400 uppercase">
                                Stream Stats
                            </h3>
                            <div className="stream-stats">
                                <div className="stream-stat-row">
                                    <span className="text-sm text-slate-400">
                                        Session P&L
                                    </span>
                                    <span className="text-brand-400 font-mono">
                                        {MOCK_STATS.sessionPnl}
                                    </span>
                                </div>
                                <div className="stream-stat-row">
                                    <span className="text-sm text-slate-400">
                                        Trades Taken
                                    </span>
                                    <span className="font-mono text-white">
                                        {MOCK_STATS.tradesTaken}
                                    </span>
                                </div>
                                <div className="stream-stat-row">
                                    <span className="text-sm text-slate-400">
                                        Best Trade
                                    </span>
                                    <span className="text-brand-400 font-mono">
                                        {MOCK_STATS.bestTrade}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="chat-sidebar">
                    <div className="chat-header">
                        <span className="chat-title">Live Chat</span>
                        <div className="flex items-center gap-1">
                            <div
                                className={`h-1.5 w-1.5 rounded-full ${chatConnected ? 'bg-brand-400' : 'bg-slate-600'}`}
                            />
                            <Users size={14} className="text-slate-400" />
                        </div>
                    </div>
                    <div className="chat-messages" ref={messagesEndRef}>
                        <div className="chat-system-msg">
                            Welcome to the chat! Follow community guidelines.
                        </div>
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`mb-2 ${msg.isTip ? 'rounded-lg bg-pollen-500/10 px-2 py-1 border border-pollen-500/20' : ''}`}
                            >
                                <span
                                    className="mr-2 text-xs font-bold"
                                    style={{ color: msg.isTip ? '#f5b637' : msg.color }}
                                >
                                    {msg.username}:
                                </span>
                                <span className={msg.isTip ? 'text-pollen-300 text-xs font-semibold' : 'text-slate-300'}>
                                    {msg.message}
                                </span>
                            </div>
                        ))}
                    </div>
                    <div className="chat-input-wrapper">
                        <div className="mb-2 flex gap-2 overflow-x-auto">
                            {!isSelf && (
                                <button className="chat-quick-btn" onClick={() => setTipOpen(true)}>
                                    Leave tip
                                </button>
                            )}
                            {/* todo: show streamer's current open position in chat */}
                            <button className="chat-quick-btn" onClick={() => toast.error('Not available in beta')}>
                                Show position
                            </button>
                        </div>
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Say something..."
                                className="chat-input"
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleSend();
                                }}
                            />
                            <button
                                className="chat-send-btn"
                                onClick={handleSend}
                            >
                                <Send size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {tipOpen && (
                <TipModal channel={channel} onClose={() => setTipOpen(false)} />
            )}
        </>
    );
};

export const ChannelView = ({ slug }: { slug: string }) => {
    const currentUser = useCurrentUser();
    const { data: channel, isLoading, isError } = useChannel(slug);

    if (isLoading) {
        return (
            <div className="flex h-full items-center justify-center py-20">
                <div className="border-brand-500 h-8 w-8 animate-spin rounded-full border-2 border-t-transparent" />
            </div>
        );
    }

    if (isError || !channel) {
        return (
            <div className="flex h-full items-center justify-center py-20">
                <p className="text-slate-500">Channel not found.</p>
            </div>
        );
    }

    const isSelf =
        !!currentUser.walletAddress &&
        currentUser.walletAddress.toLowerCase() ===
            channel.wallet_address?.toLowerCase();

    return <ChannelStream channel={channel} isSelf={isSelf} />;
};

const ChannelRouter = () => {
    const currentUser = useCurrentUser();
    const [slug, setSlug] = useState<string | null>(null);

    useEffect(() => {
        const hashSlug = window.location.hash.slice(1);
        if (hashSlug) {
            setSlug(hashSlug);
            return;
        }
        if (currentUser.slug) {
            setSlug(currentUser.slug);
            return;
        }
        if (currentUser.isAuthenticated) {
            toast.warning('Your channel has no public URL', {
                id: 'no-slug-warning',
                description: 'Set a username slug so viewers (and you) can find your channel.',
                duration: Infinity,
                action: {
                    label: 'Set up profile',
                    onClick: () => { window.location.href = '/profile?edit=1'; },
                },
            });
        }
    }, [currentUser.slug, currentUser.isAuthenticated]);

    if (!slug) return null;
    return <ChannelView slug={slug} />;
};

export const ChannelViewAstro = ({
    activeTab = 'live',
}: {
    activeTab?: string;
}) => (
    <Providers>
        <div className="app">
            <Sidebar activeTab={activeTab} />
            <div className="app-main">
                <Header />
                <main className="content">
                    <ChannelRouter />
                </main>
            </div>
            <BottomNav activeTab={activeTab} />
        </div>
    </Providers>
);
