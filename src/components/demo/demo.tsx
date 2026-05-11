import {
    ArrowUpRight,
    Bell,
    Eye,
    Lock,
    Mail,
    MessageSquare,
    MoreHorizontal,
    Play,
    Plus,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useLeadingVaults } from '../hooks/api/useVaults';
import { useFeaturedVaults } from '../../hooks/api/useFeaturedVaults';
import { useTrendingClips } from '../../hooks/api/useClips';
import { useDiscover } from '../../hooks/api/useDiscover';
import { useLeaderboard } from '../../hooks/api/useLeaderboard';
import { useFollowing, useToggleFollow } from '../../hooks/api/useFollowing';
import { Providers } from '../Providers';
import { Header } from '../Header';
import { Sidebar } from '../Sidebar';
import { BottomNav } from '../BottomNav';
import { Badge, Button, Card } from '../UIKit';
import { Avatar } from '../Avatar';
import type { Vault } from './types';

export const DiscoverView = () => {
    const { data: discoverItems = [] } = useDiscover();
    const { data: clips = [] } = useTrendingClips(4);

    const hero = discoverItems.find((d) => d.type === 'hero') ?? null;
    const featuredChannels = discoverItems.filter(
        (d) => d.type === 'featured_channel'
    );

    return (
        <div className="view-container">
            {hero && (
                <div
                    className="hero-section group"
                    onClick={() =>
                        hero.channel?.slug
                            ? location.replace(`/channel#${hero.channel.slug}`)
                            : hero.href && location.replace(hero.href)
                    }
                >
                    <img
                        src={hero.thumbnail_url ?? '/videostub6.png'}
                        alt="Hero"
                        className="hero-image"
                    />
                    <div className="hero-overlay" />
                    <div className="hero-body">
                        <div className="hero-badges">
                            {hero.badge_text && (
                                <Badge variant={hero.badge_variant ?? 'neutral'}>
                                    {hero.badge_text}
                                </Badge>
                            )}
                            {hero.channel?.category && (
                                <Badge variant="warning">
                                    {hero.channel.category.toUpperCase()}
                                </Badge>
                            )}
                        </div>
                        <div className="hero-content">
                            <h1 className="hero-title">
                                {hero.title} <br />
                                <span className="text-brand-400">
                                    {hero.subtitle ?? ''}
                                </span>
                            </h1>
                            {hero.channel && (
                                <div className="hero-meta">
                                    <div className="flex items-center gap-2">
                                        <div className="bg-brand-500 h-6 w-6 rounded-full" />
                                        <span className="font-bold">
                                            {hero.channel.username ??
                                                hero.channel.display_name ??
                                                ''}
                                        </span>
                                    </div>
                                </div>
                            )}
                            <Button variant="primary" size="lg">
                                {hero.cta_label ?? 'Watch'}{' '}
                                <ArrowUpRight size={18} />
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {clips.length > 0 && (
                <section className="section">
                    <div className="section-header">
                        <div>
                            <h2 className="section-title">Trending Clips</h2>
                            <p className="section-subtitle">
                                Best trading moments from the last 24h
                            </p>
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => location.replace('/clip')}
                        >
                            View All
                        </Button>
                    </div>
                    <div className="clips-grid">
                        {clips.map((clip) => (
                            <div
                                key={clip.id}
                                className="clip-card group"
                                onClick={() =>
                                    location.replace(`/clip#${clip.id}`)
                                }
                            >
                                <div className="clip-thumbnail">
                                    <img
                                        src={
                                            clip.thumbnail_url ??
                                            '/videostub1.png'
                                        }
                                        alt="Clip"
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    />
                                    <div className="clip-overlay" />
                                    {clip.duration_seconds != null && (
                                        <div className="clip-duration">
                                            {Math.floor(
                                                clip.duration_seconds / 60
                                            )}
                                            :
                                            {String(
                                                clip.duration_seconds % 60
                                            ).padStart(2, '0')}
                                        </div>
                                    )}
                                    <div className="clip-play-btn">
                                        <div className="play-circle">
                                            <Play
                                                size={24}
                                                fill="currentColor"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <h3 className="clip-title">{clip.title}</h3>
                                <div className="clip-meta">
                                    <span>
                                        {clip.user?.username ??
                                            clip.user?.display_name ??
                                            ''}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Eye size={12} />{' '}
                                        {(clip.view_count / 1000).toFixed(0)}k
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {featuredChannels.length > 0 && (
                <section className="section">
                    <div className="section-header">
                        <div>
                            <h2 className="section-title">
                                Featured Streamers
                            </h2>
                            <p className="section-subtitle">
                                Top traders live on FLIPgo
                            </p>
                        </div>
                    </div>
                    <div className="traders-grid">
                        {featuredChannels.map((item) => {
                            const name =
                                item.channel?.username ??
                                item.channel?.display_name ??
                                '—';
                            return (
                                <div
                                    key={item.id}
                                    className="trader-card"
                                    onClick={() =>
                                        item.channel?.slug
                                            ? location.replace(
                                                  `/channel#${item.channel.slug}`
                                              )
                                            : item.href &&
                                              location.replace(item.href)
                                    }
                                >
                                    <div className="trader-avatar">
                                        <Avatar src={item.channel?.avatar_url} twitterUsername={item.channel?.twitter_accounts?.[0]?.twitter_username} />
                                    </div>
                                    <div>
                                        <div className="trader-name">
                                            {name}
                                        </div>
                                        <div className="trader-stats">
                                            {item.channel?.category && (
                                                <span className="text-slate-400">
                                                    {item.channel.category}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}
        </div>
    );
};

export const ClipView = ({ clipId }: { clipId?: string | null }) => {
    const { data: clips = [] } = useTrendingClips(10);
    const mainClip =
        (clipId ? clips.find((c) => c.id === clipId) : null) ??
        clips[0] ??
        null;
    const relatedClips = clips.filter((c) => c.id !== mainClip?.id);

    const { data: following = [] } = useFollowing();
    const isFollowing = following.some((f) => f.id === mainClip?.user_id);
    const { mutate: toggleFollow, isPending: isToggling } = useToggleFollow(
        mainClip?.user_id ?? ''
    );

    if (!mainClip) {
        return (
            <div className="clip-view flex items-center justify-center py-20">
                <p className="text-slate-500">No clips available yet.</p>
            </div>
        );
    }

    const creatorName =
        mainClip.user?.username ?? mainClip.user?.display_name ?? '—';

    return (
        <div className="clip-view">
            <div className="clip-sidebar">
                <Button
                    variant="outline"
                    className="justify-start"
                    onClick={() => location.replace('/')}
                >
                    <ArrowUpRight className="rotate-180" size={16} /> Back to
                    Discover
                </Button>
                <div className="notification-cta">
                    <h3 className="text-brand-200 font-bold">
                        Never miss a trade!
                    </h3>
                    <p className="text-brand-100/70 text-xs">
                        Get instant notifications when {creatorName} opens a
                        position.
                    </p>
                    <div className="notification-options">
                        {/* todo: notification channel subscriptions (email, app push, SMS) */}
                        <button className="notification-option" onClick={() => toast.error('Not available in beta')}>
                            <Mail size={16} className="mb-1 text-slate-400" />
                            <span className="text-[10px] text-slate-400">
                                Email
                            </span>
                        </button>
                        <button className="notification-option bg-brand-500/10 border-brand-500/50" onClick={() => toast.error('Not available in beta')}>
                            <Bell size={16} className="text-brand-400 mb-1" />
                            <span className="text-brand-300 text-[10px]">
                                App
                            </span>
                        </button>
                        <button className="notification-option" onClick={() => toast.error('Not available in beta')}>
                            <MessageSquare
                                size={16}
                                className="mb-1 text-slate-400"
                            />
                            <span className="text-[10px] text-slate-400">
                                SMS
                            </span>
                        </button>
                    </div>
                </div>

                {relatedClips.length > 0 && (
                    <div>
                        <div className="related-title">
                            More from this stream
                        </div>
                        <div className="related-clips">
                            {relatedClips.map((clip) => (
                                <div
                                    key={clip.id}
                                    className="related-clip group"
                                    onClick={() =>
                                        location.replace(`/clip#${clip.id}`)
                                    }
                                >
                                    <div className="related-thumbnail">
                                        <img
                                            src={
                                                clip.thumbnail_url ??
                                                '/videostub1.png'
                                            }
                                            alt="Clip"
                                            className="h-full w-full object-cover opacity-70 transition-opacity group-hover:opacity-100"
                                        />
                                        {clip.duration_seconds != null && (
                                            <div className="absolute right-1 bottom-1 rounded bg-black/80 px-1 font-mono text-[10px] text-white">
                                                {Math.floor(
                                                    clip.duration_seconds / 60
                                                )}
                                                :
                                                {String(
                                                    clip.duration_seconds % 60
                                                ).padStart(2, '0')}
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <div className="related-clip-title">
                                            {clip.title}
                                        </div>
                                        <div className="related-clip-meta">
                                            {(clip.view_count / 1000).toFixed(
                                                0
                                            )}
                                            k views
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            <div className="clip-player-container">
                <div className="clip-player">
                    <img
                        src={mainClip.thumbnail_url ?? '/videostub1.png'}
                        alt="Video"
                        className="h-full w-full object-cover"
                    />
                    <div className="clip-player-overlay">
                        <h1 className="mb-2 text-3xl font-bold text-white">
                            {mainClip.title}
                        </h1>
                        <div className="flex items-center gap-4 text-slate-300">
                            <div className="flex items-center gap-2">
                                <Avatar src={mainClip.user?.avatar_url} twitterUsername={mainClip.user?.twitter_accounts?.[0]?.twitter_username} className="h-8 w-8" />
                                <span className="font-bold text-white">
                                    {creatorName}
                                </span>
                            </div>
                            <Button
                                variant={isFollowing ? 'outline' : 'primary'}
                                size="sm"
                                onClick={() => toggleFollow({ isFollowing })}
                                disabled={isToggling}
                            >
                                {isFollowing ? 'Unfollow' : 'Follow'}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const VaultsView = () => {
    const { data: rawVaults, isLoading, error } = useLeadingVaults();
    const { data: featuredVaults = [] } = useFeaturedVaults();

    const systemAddresses = useMemo(
        () =>
            new Set(
                featuredVaults
                    .filter((v) => v.category === 'system')
                    .map((v) => v.vault_address.toLowerCase())
            ),
        [featuredVaults]
    );

    const priorityOrder = useMemo(
        () =>
            featuredVaults.reduce<Record<string, number>>((acc, v) => {
                acc[v.vault_address.toLowerCase()] = v.display_order;
                return acc;
            }, {}),
        [featuredVaults]
    );

    const vaults = useMemo(() => {
        if (!rawVaults) return [];

        return rawVaults
            .map((v: any, index: number) => {
                const isSummary = 'summary' in v;
                const s = isSummary ? v.summary : v;
                return {
                    id: s.vaultAddress || `vault-${index}`,
                    name: s.name || `Vault ${index}`,
                    manager: {
                        id: s.leader || 'unknown',
                        username: s.leader
                            ? s.leader.slice(0, 6) + '...' + s.leader.slice(-4)
                            : 'Unknown',
                        avatarUrl: '',
                    },
                    apy: isSummary
                        ? `${(parseFloat(v.apr || '0') * 100).toFixed(1)}%`
                        : `${((v.totalPnl / (parseFloat(v.tvl) || 1)) * 100).toFixed(1)}%`,
                    tvl: `$${(parseFloat(s.tvl || '0') / 1e6).toFixed(1)}M`,
                } as Vault;
            })
            .sort((a, b) => {
                const ia = priorityOrder[a.id.toLowerCase()] ?? Infinity;
                const ib = priorityOrder[b.id.toLowerCase()] ?? Infinity;
                if (ia !== ib) return ia - ib;
                return parseFloat(b.apy) - parseFloat(a.apy);
            });
    }, [rawVaults, priorityOrder]);

    if (isLoading) {
        return (
            <div className="view-container flex items-center justify-center py-20">
                <div className="border-brand-500 h-8 w-8 animate-spin rounded-full border-2 border-t-transparent" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="view-container py-20 text-center">
                <p className="text-rose-400">
                    Error loading vaults. Please try again later.
                </p>
            </div>
        );
    }

    return (
        <div className="view-container">
            <div className="vaults-header">
                <div>
                    <h1 className="page-title">Discovery Vaults</h1>
                    <p className="page-subtitle">
                        Copy trade the best performing strategies automatically.
                    </p>
                </div>
                {/* todo: create vault flow */}
                <Button variant="primary" onClick={() => toast.error('Not available in beta')}>
                    <Plus size={18} />
                </Button>
            </div>

            <div className="vaults-grid">
                {/* todo: create vault flow */}
                <div className="card vault-create-card group cursor-pointer" onClick={() => toast.error('Not available in beta')}>
                    <div className="vault-create-icon transition-colors group-hover:bg-slate-700">
                        <Plus
                            size={32}
                            className="text-slate-400 group-hover:text-white"
                        />
                    </div>
                    <h3 className="mb-2 font-bold text-slate-300">
                        Create New Strategy
                    </h3>
                    <p className="px-8 text-center text-xs text-slate-500">
                        Launch your own vault and earn performance fees from
                        copiers.
                    </p>
                </div>

                {vaults.map((vault) => (
                    <Card key={vault.id} className="vault-card group cursor-pointer" onClick={() => window.open(`https://app.hyperliquid.xyz/vaults/${vault.id}`, '_blank')}>
                        <div className="vault-header">
                            <div className="vault-icon">
                                <Lock size={16} className="text-slate-400" />
                            </div>
                            <div className="vault-avatar">
                                <Avatar />
                            </div>
                        </div>
                        <div className="vault-body">
                            <div className="vault-title">{vault.name}</div>
                            <div className="vault-manager">
                                {vault.manager.username}
                                {systemAddresses.has(
                                    vault.id.toLowerCase()
                                ) && (
                                    <Badge
                                        variant="neutral"
                                        className="ml-2 scale-75 border-slate-700 text-slate-500"
                                    >
                                        System
                                    </Badge>
                                )}
                            </div>

                            <div className="vault-stats">
                                <div>
                                    <div className="text-xs text-slate-500 uppercase">
                                        APY
                                    </div>
                                    <div className="text-brand-400 text-xl font-bold">
                                        {vault.apy}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-slate-500 uppercase">
                                        TVL
                                    </div>
                                    <div className="text-xl font-bold text-white">
                                        {vault.tvl}
                                    </div>
                                </div>
                            </div>

                            {/* todo: vault deposit flow */}
                            <Button variant="secondary" className="w-full" onClick={() => toast.error('Not available in beta')}>
                                Deposit Assets
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export const LeaderboardView = () => {
    const { data: entries = [], isLoading } = useLeaderboard(50);

    if (isLoading) {
        return (
            <div className="view-container flex items-center justify-center py-20">
                <div className="border-brand-500 h-8 w-8 animate-spin rounded-full border-2 border-t-transparent" />
            </div>
        );
    }

    return (
        <div className="view-container">
            <div className="leaderboard-header">
                <h1 className="page-title-center">Global Rankings</h1>
                <p className="page-subtitle-center">
                    Top performers across all vaults and copy trading
                    strategies.
                </p>
            </div>

            <Card>
                {entries.length === 0 ? (
                    <div className="py-20 text-center text-slate-500">
                        Rankings are updated hourly. Check back soon.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="leaderboard-table">
                            <thead>
                                <tr>
                                    <th className="w-16">Rank</th>
                                    <th>Trader</th>
                                    <th className="text-right">Win Rate</th>
                                    <th className="text-right">Total P&L</th>
                                    <th className="text-right">Volume</th>
                                    <th className="w-16"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {entries.map((entry) => {
                                    const name =
                                        entry.user?.username ??
                                        entry.user?.display_name ??
                                        entry.user?.wallet_address?.slice(
                                            0,
                                            8
                                        ) ??
                                        '—';
                                    return (
                                        <tr
                                            key={entry.user_id}
                                            className="leaderboard-row group cursor-pointer"
                                            onClick={() => entry.user?.slug && location.replace(`/profile#${entry.user.slug}`)}
                                        >
                                            <td>
                                                <div
                                                    className={`rank-badge ${entry.rank === 1 ? 'rank-gold' : entry.rank === 2 ? 'rank-silver' : entry.rank === 3 ? 'rank-bronze' : 'rank-default'}`}
                                                >
                                                    {entry.rank}
                                                </div>
                                            </td>
                                            <td>
                                                <div className="leaderboard-user">
                                                    <div className="leaderboard-avatar">
                                                        <Avatar src={entry.user?.avatar_url} twitterUsername={entry.user?.twitter_accounts?.[0]?.twitter_username} />
                                                    </div>
                                                    <div className="leaderboard-name">
                                                        {name}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="text-brand-400 text-right font-mono">
                                                {entry.win_rate.toFixed(1)}%
                                            </td>
                                            <td className="text-right font-mono text-white">
                                                {entry.total_pnl_usd.toLocaleString(
                                                    'en-US',
                                                    {
                                                        style: 'currency',
                                                        currency: 'USD',
                                                        maximumFractionDigits: 0,
                                                    }
                                                )}
                                            </td>
                                            <td className="text-right font-mono text-slate-400">
                                                {entry.total_volume_usd.toLocaleString(
                                                    'en-US',
                                                    {
                                                        style: 'currency',
                                                        currency: 'USD',
                                                        maximumFractionDigits: 0,
                                                    }
                                                )}
                                            </td>
                                            <td className="text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() =>
                                                        entry.user?.slug &&
                                                        location.replace(
                                                            `/profile#${entry.user.slug}`
                                                        )
                                                    }
                                                >
                                                    <MoreHorizontal size={16} />
                                                </Button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
        </div>
    );
};

export const DiscoverViewAstro = ({ activeTab }: { activeTab: string }) => (
    <Providers>
        <div className="app">
            <Sidebar activeTab={activeTab} />
            <div className="app-main">
                <Header />
                <main className="content">
                    <DiscoverView />
                </main>
            </div>
            <BottomNav activeTab={activeTab} />
        </div>
    </Providers>
);

export const VaultsViewAstro = ({ activeTab }: { activeTab: string }) => (
    <Providers>
        <div className="app">
            <Sidebar activeTab={activeTab} />
            <div className="app-main">
                <Header />
                <main className="content">
                    <VaultsView />
                </main>
            </div>
            <BottomNav activeTab={activeTab} />
        </div>
    </Providers>
);

export const LeaderboardViewAstro = ({ activeTab }: { activeTab: string }) => (
    <Providers>
        <div className="app">
            <Sidebar activeTab={activeTab} />
            <div className="app-main">
                <Header />
                <main className="content">
                    <LeaderboardView />
                </main>
            </div>
            <BottomNav activeTab={activeTab} />
        </div>
    </Providers>
);

export const ClipViewAstro = ({ activeTab }: { activeTab: string }) => {
    const [clipId, setClipId] = useState<string | null>(null);

    useEffect(() => {
        setClipId(window.location.hash.slice(1) || null);
    }, []);

    return (
        <Providers>
            <div className="app">
                <Sidebar activeTab={activeTab} />
                <div className="app-main">
                    <Header />
                    <main className="content">
                        <ClipView clipId={clipId} />
                    </main>
                </div>
                <BottomNav activeTab={activeTab} />
            </div>
        </Providers>
    );
};
