import {
    Activity,
    ArrowDownLeft,
    ArrowUpRight as ArrowUpRightIcon,
    CheckCircle,
    Clock,
    Copy,
    ExternalLink,
    Lock,
    Share2,
    Twitter,
    Wallet,
    X,
} from 'lucide-react';
import { AreaSeries, createChart } from 'lightweight-charts';
import type { UTCTimestamp } from 'lightweight-charts';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { HttpTransport, InfoClient } from '@nktkas/hyperliquid';
import { useUserVaults } from '../hooks/api/useVaults';
import { useVaultDetails } from '../../hooks/api/useVaultDetails';
import { usePortfolio } from '../../hooks/api/usePortfolio';
import { useTraderStats } from '../../hooks/api/useTraderStats';
import { useUserFills } from '../../hooks/api/useUserFills';
import { useUserFunding } from '../../hooks/api/useUserFunding';
import { useHyperEvmBalances } from '../../hooks/api/useHyperEvmBalances';
import { useOpenPositions } from '../../hooks/api/useOpenPositions';
import { usePortfolioHistory } from '../../hooks/api/usePortfolioHistory';
import { useCurrentUser } from '../../hooks/useCurrentUser';
import {
    useUpdateProfile,
    type UpdateProfileInput,
} from '../../hooks/api/useUpdateProfile';
import { useTwitterConnect } from '../../hooks/api/useTwitterConnect';
import { usePublicProfile } from '../../hooks/api/usePublicProfile';
import { useFollowing, useToggleFollow } from '../../hooks/api/useFollowing';
import type {
    FundingEntry,
    ProfileStats,
    Transaction,
    User,
} from '../demo/types';
import { Button, Card } from '../UIKit';
import { Avatar } from '../Avatar';
import { Providers } from '../Providers';
import { Header } from '../Header';
import { Sidebar } from '../Sidebar';
import { BottomNav } from '../BottomNav';

const infoClient = new InfoClient({ transport: new HttpTransport() });

interface AssetRowProps {
    symbol: string;
    name: string;
    amount: string;
    value: string;
    chain?: 'L1' | 'EVM';
}

export interface ProfileViewProps {
    user?: User;
    address?: string;
    joinDate?: string;
    bio?: string;
    stats?: ProfileStats;
    compact?: boolean;
    slug?: string;
}

const toSlugPreview = (s: string) =>
    s
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 30);

const EditModal = ({
    currentUser,
    onClose,
}: {
    currentUser: ReturnType<typeof useCurrentUser>;
    onClose: () => void;
}) => {
    const [form, setForm] = useState({
        display_name: currentUser.displayName ?? '',
        username: currentUser.username.startsWith('0x')
            ? ''
            : currentUser.username,
        bio: currentUser.bio ?? '',
        avatar_url: '',
    });

    const hydrated = useRef(false);
    useEffect(() => {
        if (hydrated.current || !currentUser.supabaseId) return;
        hydrated.current = true;
        setForm({
            display_name: currentUser.displayName ?? '',
            username: currentUser.username.startsWith('0x')
                ? ''
                : currentUser.username,
            bio: currentUser.bio ?? '',
            avatar_url: '',
        });
    }, [currentUser.supabaseId]);

    const { mutate: save, isPending, error } = useUpdateProfile();
    const {
        twitterAccount,
        isConnected: isXConnected,
        isConnecting,
        isDisconnecting,
        connectError,
        connect,
        disconnect,
    } = useTwitterConnect();

    const set =
        (field: keyof typeof form) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            setForm((f) => ({ ...f, [field]: e.target.value }));

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload: UpdateProfileInput = {};
        if (form.display_name.trim()) payload.display_name = form.display_name;
        if (form.username.trim()) payload.username = form.username;
        payload.bio = form.bio;
        if (form.avatar_url.trim()) payload.avatar_url = form.avatar_url;
        save(payload, {
            onSuccess: () => {
                toast.success('Profile updated');
                onClose();
            },
        });
    };

    const slugPreview = form.username.trim()
        ? toSlugPreview(form.username)
        : null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            onClick={onClose}
        >
            <div onClick={(e) => e.stopPropagation()}>
                <Card className="w-full min-w-[50vw] space-y-5 p-6">
                    <div className="flex items-center justify-between">
                        <h2 className="font-bold text-white">Edit Profile</h2>
                        <button
                            onClick={onClose}
                            className="text-slate-400 hover:text-white"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1">
                            <label className="text-xs text-slate-500 uppercase">
                                Display Name
                            </label>
                            <input
                                className="focus:ring-brand-400 w-full rounded bg-slate-900 px-3 py-2 text-sm text-white placeholder-slate-600 outline-none focus:ring-1"
                                placeholder="How your name appears"
                                value={form.display_name}
                                onChange={set('display_name')}
                                maxLength={50}
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs text-slate-500 uppercase">
                                Username
                            </label>
                            <input
                                className="focus:ring-brand-400 w-full rounded bg-slate-900 px-3 py-2 text-sm text-white placeholder-slate-600 outline-none focus:ring-1"
                                placeholder="Your unique handle"
                                value={form.username}
                                onChange={set('username')}
                                maxLength={30}
                            />
                            {slugPreview && (
                                <p className="text-xs text-slate-500">
                                    Channel URL:{' '}
                                    <span className="text-slate-300">
                                        {window.location.origin}/channel#
                                        {slugPreview}
                                    </span>
                                </p>
                            )}
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs text-slate-500 uppercase">
                                Bio
                            </label>
                            <textarea
                                className="focus:ring-brand-400 w-full resize-none rounded bg-slate-900 px-3 py-2 text-sm text-white placeholder-slate-600 outline-none focus:ring-1"
                                placeholder="Tell the world about yourself"
                                rows={3}
                                value={form.bio}
                                onChange={set('bio')}
                                maxLength={300}
                            />
                            <p className="text-right text-xs text-slate-600">
                                {form.bio.length}/300
                            </p>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs text-slate-500 uppercase">
                                Avatar URL
                            </label>
                            <input
                                className="focus:ring-brand-400 w-full rounded bg-slate-900 px-3 py-2 text-sm text-white placeholder-slate-600 outline-none focus:ring-1"
                                placeholder="https://..."
                                value={form.avatar_url}
                                onChange={set('avatar_url')}
                                maxLength={500}
                            />
                        </div>

                        <div className="space-y-3 border-t border-slate-800 pt-4">
                            <p className="text-xs text-slate-500 uppercase">
                                Connected Accounts
                            </p>
                            {isXConnected && twitterAccount ? (
                                <div className="flex items-center justify-between rounded bg-slate-900 px-3 py-2.5">
                                    <div className="flex items-center gap-2">
                                        <Twitter
                                            size={15}
                                            className="text-celadon-300"
                                        />
                                        <span className="text-sm text-white">
                                            @{twitterAccount.twitter_username}
                                        </span>
                                        <CheckCircle
                                            size={13}
                                            className="text-brand-400"
                                        />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {twitterAccount.profile_image_url && (
                                            <button
                                                type="button"
                                                className="text-xs text-slate-400 hover:text-white"
                                                onClick={() =>
                                                    save(
                                                        {
                                                            avatar_url:
                                                                twitterAccount.profile_image_url!,
                                                        },
                                                        {
                                                            onSuccess: () =>
                                                                toast.success(
                                                                    'Profile picture updated'
                                                                ),
                                                        }
                                                    )
                                                }
                                            >
                                                Use as avatar
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            className="text-xs text-slate-600 hover:text-rose-400"
                                            onClick={() => disconnect()}
                                            disabled={isDisconnecting}
                                        >
                                            {isDisconnecting
                                                ? 'Disconnecting…'
                                                : 'Disconnect'}
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-1.5">
                                    <button
                                        type="button"
                                        className="flex w-full items-center gap-2 rounded bg-slate-900 px-3 py-2.5 text-sm text-slate-300 hover:text-white disabled:opacity-50"
                                        onClick={connect}
                                        disabled={isConnecting}
                                    >
                                        <Twitter
                                            size={15}
                                            className="text-celadon-300"
                                        />
                                        {isConnecting
                                            ? 'Connecting…'
                                            : 'Connect X to verify ownership'}
                                    </button>
                                    {connectError && (
                                        <p className="text-xs text-rose-400">
                                            {connectError}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        {error && (
                            <p className="text-sm text-rose-400">
                                {error.message}
                            </p>
                        )}

                        <div className="flex justify-end gap-3 pt-1">
                            <Button
                                variant="outline"
                                onClick={onClose}
                                type="button"
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="primary"
                                type="submit"
                                disabled={isPending}
                            >
                                {isPending ? 'Saving…' : 'Save'}
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </div>
    );
};

const fmtUsd = (v: number): string => {
    if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(2)}M`;
    if (v >= 1_000) return `$${(v / 1_000).toFixed(2)}K`;
    return `$${v.toFixed(2)}`;
};

const fmtPct = (v: number): string => `${(v * 100).toFixed(2)}%`;

const DashStat = ({
    label,
    value,
    valueClass = 'text-white',
}: {
    label: string;
    value: string;
    valueClass?: string;
}) => (
    <div className="flex flex-col gap-0.5">
        <div className="text-xs text-slate-500 uppercase">{label}</div>
        <div className={`text-lg font-bold ${valueClass}`}>{value}</div>
    </div>
);

const PnlChart = ({
    snapshots,
}: {
    snapshots: Array<{ time: number; pnl: number }>;
}) => {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!containerRef.current || snapshots.length === 0) return;

        const chart = createChart(containerRef.current, {
            layout: {
                background: { color: 'transparent' },
                textColor: '#94a3b8',
            },
            grid: {
                vertLines: { color: '#1e293b' },
                horzLines: { color: '#1e293b' },
            },
            width: containerRef.current.clientWidth,
            height: 200,
            timeScale: { borderColor: '#334155' },
            rightPriceScale: { borderColor: '#334155' },
        });

        const series = chart.addSeries(AreaSeries, {
            lineColor: '#96ffae',
            topColor: '#96ffae33',
            bottomColor: '#96ffae00',
            lineWidth: 2,
        });

        series.setData(
            snapshots.map((s) => ({
                time: s.time as UTCTimestamp,
                value: s.pnl,
            }))
        );
        chart.timeScale().fitContent();

        const handleResize = () => {
            if (containerRef.current) {
                chart.applyOptions({ width: containerRef.current.clientWidth });
            }
        };
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            chart.remove();
        };
    }, [snapshots]);

    return <div ref={containerRef} className="w-full" />;
};

const VaultDetailCard = ({
    vault,
    managerName,
    isSelf,
}: {
    vault: { vaultAddress: string; equity: string };
    managerName: string;
    isSelf: boolean;
}) => {
    const { data: details } = useVaultDetails(vault.vaultAddress);

    const tvl = details
        ? details.followers.reduce(
              (sum, f) => sum + parseFloat(f.vaultEquity),
              0
          )
        : null;

    const name =
        details?.name ??
        `${vault.vaultAddress.slice(0, 6)}...${vault.vaultAddress.slice(-4)}`;
    const equity = parseFloat(vault.equity);

    return (
        <Card
            className="vault-card group cursor-pointer"
            onClick={() =>
                window.open(
                    `https://app.hyperliquid.xyz/vaults/${vault.vaultAddress}`,
                    '_blank'
                )
            }
        >
            <div className="vault-header">
                <div className="vault-icon">
                    <Lock size={16} className="text-slate-400" />
                </div>
                <div className="vault-avatar">
                    <Avatar />
                </div>
            </div>
            <div className="vault-body">
                <div className="vault-title">{name}</div>
                <div className="vault-manager">{managerName}</div>
                <div className="vault-stats">
                    <div>
                        <div className="text-xs text-slate-500 uppercase">
                            My Equity
                        </div>
                        <div className="text-brand-400 text-xl font-bold">
                            {fmtUsd(equity)}
                        </div>
                    </div>
                    <div>
                        <div className="text-xs text-slate-500 uppercase">
                            TVL
                        </div>
                        <div className="text-xl font-bold text-white">
                            {tvl !== null ? fmtUsd(tvl) : '—'}
                        </div>
                    </div>
                    <div>
                        <div className="text-xs text-slate-500 uppercase">
                            APY
                        </div>
                        <div className="text-brand-400 text-xl font-bold">
                            {details ? `${details.apr.toFixed(1)}%` : '—'}
                        </div>
                    </div>
                    <div>
                        <div className="text-xs text-slate-500 uppercase">
                            Depositors
                        </div>
                        <div className="text-xl font-bold text-white">
                            {details ? String(details.followers.length) : '—'}
                        </div>
                    </div>
                </div>
                {isSelf && (
                    <Button
                        variant="secondary"
                        className="w-full"
                        onClick={(e) => {
                            e.stopPropagation();
                            window.open(
                                `https://app.hyperliquid.xyz/vaults/${vault.vaultAddress}`,
                                '_blank'
                            );
                        }}
                    >
                        Manage Vault
                    </Button>
                )}
            </div>
        </Card>
    );
};

export const ProfileView = ({
    user: userProp,
    address: addressProp,
    joinDate: joinDateProp,
    bio: bioProp,
    stats: statsProp,
    compact = false,
    slug,
}: ProfileViewProps) => {
    const currentUser = useCurrentUser();
    const isPublicView = !!slug;

    const { data: publicProfile } = usePublicProfile(slug ?? '');
    const { data: followingList } = useFollowing();
    const isFollowing =
        followingList?.some((u) => u.id === publicProfile?.id) ?? false;
    const { mutate: toggleFollow, isPending: isToggling } = useToggleFollow(
        publicProfile?.id ?? ''
    );

    const address = isPublicView
        ? (publicProfile?.walletAddress ?? '')
        : (currentUser.walletAddress ?? addressProp ?? '');

    const hlAddress = isPublicView
        ? (publicProfile?.walletAddress ?? '')
        : (currentUser.evmAddress ?? currentUser.walletAddress ?? addressProp ?? '');

    const resolvedUser: User =
        isPublicView && publicProfile
            ? {
                  id: publicProfile.id,
                  username: publicProfile.username,
                  avatarUrl: publicProfile.avatarUrl,
              }
            : (userProp ?? currentUser);

    const bio =
        bioProp ?? (isPublicView ? publicProfile?.bio : currentUser.bio) ?? '';
    const joinDate =
        joinDateProp ??
        (isPublicView ? publicProfile?.joinDate : currentUser.joinDate) ??
        '';

    const isSelf =
        currentUser.isAuthenticated &&
        !!address &&
        address.toLowerCase() === currentUser.walletAddress?.toLowerCase();

    const { twitterAccount } = useTwitterConnect();
    const twitterUsername = isPublicView
        ? (publicProfile?.twitterUsername ?? null)
        : (twitterAccount?.twitter_username ?? null);

    const [activeTab, setActiveTab] = useState('dashboard');
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.get('edit') === '1' && !isPublicView) {
            setIsEditing(true);
            params.delete('edit');
            const next = params.toString();
            window.history.replaceState(
                null,
                '',
                window.location.pathname +
                    (next ? `?${next}` : '') +
                    window.location.hash
            );
        }
    }, [isPublicView]);

    const { data: portfolioData } = usePortfolio(hlAddress || undefined);
    const { data: traderStats } = useTraderStats(hlAddress || undefined);
    const { data: openPositions = [], isLoading: isLoadingPositions } =
        useOpenPositions(hlAddress || undefined);
    const { data: portfolioHistory } = usePortfolioHistory(
        hlAddress || undefined
    );
    const { data: delegatorData } = useQuery({
        queryKey: ['delegatorSummary', hlAddress],
        queryFn: () => infoClient.delegatorSummary({ user: hlAddress! }),
        enabled: !!hlAddress,
        staleTime: 1000 * 60 * 5,
    });

    const rankValue = isPublicView
        ? publicProfile?.rank != null
            ? `#${publicProfile.rank}`
            : '—'
        : currentUser.rank != null
          ? `#${currentUser.rank}`
          : '—';

    const stats: ProfileStats = statsProp ?? {
        totalVolume: traderStats?.totalVolume ?? '—',
        winRate: traderStats?.winRate ?? '—',
        followers: isPublicView
            ? String(publicProfile?.followerCount ?? '—')
            : '—',
        rank: rankValue,
    };

    const l1Assets = portfolioData?.assets ?? [];
    const { data: evmAssets = [] } = useHyperEvmBalances(address || undefined);
    const assets = [...l1Assets, ...evmAssets];

    const { data: fills = [], isLoading: isLoadingFills } = useUserFills(
        address || undefined
    );
    const { data: funding = [], isLoading: isLoadingFunding } = useUserFunding(
        address || undefined
    );
    const isLoadingHistory = isLoadingFills || isLoadingFunding;

    const history = useMemo(
        () => [...fills, ...funding].sort((a, b) => b.time - a.time),
        [fills, funding]
    );
    const { data: userVaults, isLoading: isLoadingVaults } =
        useUserVaults(address);

    const AssetRow = ({
        symbol,
        name,
        amount,
        value,
        chain,
    }: AssetRowProps) => (
        <div className="asset-row group">
            <div className="flex items-center gap-3">
                <div className="asset-icon">{symbol[0]}</div>
                <div>
                    <div className="flex items-center gap-1.5">
                        <span className="asset-symbol">{symbol}</span>
                        {chain && (
                            <span
                                className={`rounded px-1 py-0.5 font-mono text-[10px] font-semibold ${chain === 'EVM' ? 'bg-celadon-500/20 text-celadon-300' : 'bg-slate-700 text-slate-400'}`}
                            >
                                {chain}
                            </span>
                        )}
                    </div>
                    <div className="asset-name">{name}</div>
                </div>
            </div>
            <div className="text-right">
                <div className="asset-value">${value}</div>
                <div className="text-brand-400 text-xs">
                    {amount} {symbol}
                </div>
            </div>
        </div>
    );

    const isFundingEntry = (
        item: Transaction | FundingEntry
    ): item is FundingEntry => 'fundingRate' in item;

    const HistoryRow = ({ tx }: { tx: Transaction }) => (
        <a
            href={`https://app.hyperliquid.xyz/explorer/tx/${tx.hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group -mx-3 flex items-center justify-between rounded-lg border-b border-slate-800 px-3 py-3 transition-colors last:border-0 hover:bg-slate-800/50"
        >
            <div className="flex items-center gap-3">
                <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                        tx.type === 'receive'
                            ? 'bg-success-500/20 text-success-400'
                            : tx.type === 'send'
                              ? 'bg-slate-700 text-slate-400'
                              : 'bg-brand-500/20 text-brand-400'
                    }`}
                >
                    {tx.type === 'receive' ? (
                        <ArrowDownLeft size={18} />
                    ) : tx.type === 'send' ? (
                        <ArrowUpRightIcon size={18} />
                    ) : (
                        <Activity size={18} />
                    )}
                </div>
                <div>
                    <div className="font-bold text-white capitalize">
                        {tx.type} {tx.asset}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>{tx.date}</span>
                        <span>•</span>
                        <span className="font-mono">{tx.status}</span>
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <div className="text-right">
                    <div
                        className={`font-bold ${tx.type === 'receive' ? 'text-success-400' : 'text-white'}`}
                    >
                        {tx.type === 'receive' ? '+' : '-'}
                        {tx.amount} {tx.asset}
                    </div>
                    <div className="w-24 truncate font-mono text-xs text-slate-500">
                        To: {tx.to.slice(0, 6)}...{tx.to.slice(-4)}
                    </div>
                </div>
                <ExternalLink
                    size={14}
                    className="shrink-0 text-slate-600 group-hover:text-slate-400"
                />
            </div>
        </a>
    );

    const FundingRow = ({ entry }: { entry: FundingEntry }) => {
        const received = parseFloat(entry.usdc) >= 0;
        return (
            <div className="group -mx-3 flex items-center justify-between rounded-lg border-b border-slate-800 px-3 py-3 transition-colors last:border-0 hover:bg-slate-800/50">
                <div className="flex items-center gap-3">
                    <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full ${received ? 'bg-success-500/20 text-success-400' : 'bg-slate-700 text-slate-400'}`}
                    >
                        <Activity size={18} />
                    </div>
                    <div>
                        <div className="font-bold text-white">
                            Funding {entry.coin}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span>{entry.date}</span>
                            <span>•</span>
                            <span>rate {entry.fundingRate}</span>
                            <span>•</span>
                            <span>sz {entry.szi}</span>
                        </div>
                    </div>
                </div>
                <div className="text-right">
                    <div
                        className={`font-bold ${received ? 'text-success-400' : 'text-rose-400'}`}
                    >
                        {received ? '+' : ''}
                        {entry.usdc} USDC
                    </div>
                    <div className="font-mono text-xs text-slate-500">
                        {entry.hash.slice(0, 10)}…
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className={compact ? 'w-full' : 'profile-view'}>
            {isEditing && (
                <EditModal
                    currentUser={currentUser}
                    onClose={() => setIsEditing(false)}
                />
            )}

            {!compact && <div className="profile-banner" />}
            <div className={compact ? '' : 'profile-container'}>
                <div
                    className={
                        compact
                            ? 'my-6 flex flex-row items-center justify-end gap-6'
                            : 'profile-header-wrapper'
                    }
                >
                    <div className="profile-avatar-large">
                        <Avatar
                            src={resolvedUser.avatarUrl}
                            twitterUsername={
                                isPublicView
                                    ? (publicProfile?.twitterUsername ?? null)
                                    : currentUser.twitterUsername
                            }
                        />
                    </div>
                    <div className="flex-1">
                        <h1 className="flex items-center gap-2 text-3xl font-bold text-white">
                            {resolvedUser.username}
                            <a
                                href={twitterUsername ? `https://x.com/${twitterUsername}` : undefined}
                                target={twitterUsername ? '_blank' : undefined}
                                rel="noopener noreferrer"
                                className={twitterUsername ? 'text-slate-400 hover:text-white' : 'cursor-default text-slate-700'}
                                onClick={!twitterUsername ? (e) => e.preventDefault() : undefined}
                                title={twitterUsername ? `@${twitterUsername} on X` : 'X not connected'}
                            >
                                <span className="text-lg leading-none">𝕏</span>
                            </a>
                        </h1>
                        <div className="profile-meta">
                            <button
                                className="profile-address"
                                onClick={() => {
                                    navigator.clipboard.writeText(address);
                                    toast.success('Address copied');
                                }}
                            >
                                {address} <Copy size={12} />
                            </button>
                            <span>{joinDate}</span>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            onClick={() => {
                                navigator.clipboard.writeText(
                                    window.location.href
                                );
                                toast.success('Link copied to clipboard');
                            }}
                        >
                            <Share2 size={16} />
                        </Button>
                        {isSelf && !compact && (
                            <Button
                                variant="primary"
                                onClick={() => setIsEditing(true)}
                            >
                                Edit Profile
                            </Button>
                        )}
                        {!isSelf &&
                            isPublicView &&
                            currentUser.isAuthenticated &&
                            publicProfile && (
                                <Button
                                    variant={
                                        isFollowing ? 'outline' : 'primary'
                                    }
                                    onClick={() =>
                                        toggleFollow({ isFollowing })
                                    }
                                    disabled={isToggling}
                                >
                                    {isFollowing ? 'Following' : 'Follow'}
                                </Button>
                            )}
                    </div>
                </div>

                <div
                    className={
                        compact
                            ? 'flex flex-col-reverse gap-6'
                            : 'profile-content'
                    }
                >
                    <div className={compact ? 'w-full' : 'profile-main'}>
                        <div className="profile-stats-grid">
                            <div className="text-center">
                                <div className="stat-label">Total Volume</div>
                                <div className="stat-value text-white">
                                    {stats.totalVolume}
                                </div>
                            </div>
                            <div className="text-center">
                                <div className="stat-label">Win Rate</div>
                                <div className="stat-value text-brand-400">
                                    {stats.winRate}
                                </div>
                            </div>
                            <div className="text-center">
                                <div className="stat-label">Followers</div>
                                <div className="stat-value text-white">
                                    {stats.followers}
                                </div>
                            </div>
                            <div className="text-center">
                                <div className="stat-label">Rank</div>
                                <div className="stat-value text-amber-400">
                                    {stats.rank}
                                </div>
                            </div>
                        </div>

                        <div className={compact ? 'my-6' : ''}>
                            <div className="profile-tabs">
                                {['Dashboard', 'History', 'Created Vaults'].map(
                                    (tab) => (
                                        <button
                                            key={tab}
                                            className={`profile-tab ${activeTab === tab.toLowerCase() ? 'profile-tab-active' : ''}`}
                                            onClick={() =>
                                                setActiveTab(tab.toLowerCase())
                                            }
                                        >
                                            {tab}
                                        </button>
                                    )
                                )}
                            </div>

                            {activeTab === 'created vaults' && (
                                <div className="flex flex-col gap-4 py-4">
                                    {isLoadingVaults ? (
                                        <div className="flex justify-center py-10">
                                            <div className="border-brand-500 h-8 w-8 animate-spin rounded-full border-2 border-t-transparent" />
                                        </div>
                                    ) : userVaults && userVaults.length > 0 ? (
                                        userVaults.map((vault) => (
                                            <VaultDetailCard
                                                key={vault.vaultAddress}
                                                vault={vault}
                                                managerName={
                                                    resolvedUser.username
                                                }
                                                isSelf={isSelf}
                                            />
                                        ))
                                    ) : (
                                        <div className="py-10 text-center text-slate-500">
                                            <Lock
                                                size={48}
                                                className="mx-auto mb-3 opacity-20"
                                            />
                                            <p>No vaults found for this user</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'dashboard' && (
                                <div className="mt-4 space-y-6">
                                    <Card className="p-4">
                                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
                                            <DashStat
                                                label="Account Value"
                                                value={
                                                    portfolioData
                                                        ? fmtUsd(
                                                              portfolioData.accountValue
                                                          )
                                                        : '—'
                                                }
                                                valueClass="text-brand-400"
                                            />
                                            <DashStat
                                                label="Perps"
                                                value={
                                                    portfolioData
                                                        ? fmtUsd(
                                                              portfolioData.perpEquity
                                                          )
                                                        : '—'
                                                }
                                            />
                                            <DashStat
                                                label="Spot"
                                                value={
                                                    portfolioData
                                                        ? fmtUsd(
                                                              portfolioData.spotEquity
                                                          )
                                                        : '—'
                                                }
                                            />
                                            <DashStat
                                                label="Staked"
                                                value={
                                                    delegatorData
                                                        ? fmtUsd(
                                                              parseFloat(
                                                                  delegatorData.delegated
                                                              )
                                                          )
                                                        : '—'
                                                }
                                            />
                                            <DashStat
                                                label="Unrealized PnL"
                                                value={
                                                    portfolioData
                                                        ? fmtUsd(
                                                              portfolioData.unrealizedPnl
                                                          )
                                                        : '—'
                                                }
                                                valueClass={
                                                    portfolioData &&
                                                    portfolioData.unrealizedPnl >=
                                                        0
                                                        ? 'text-brand-400'
                                                        : 'text-rose-400'
                                                }
                                            />
                                            <DashStat
                                                label="Leverage"
                                                value={
                                                    portfolioData
                                                        ? `${portfolioData.leverage.toFixed(2)}x`
                                                        : '—'
                                                }
                                            />
                                            <DashStat
                                                label="Margin Usage"
                                                value={
                                                    portfolioData
                                                        ? fmtPct(
                                                              portfolioData.marginUsage
                                                          )
                                                        : '—'
                                                }
                                            />
                                        </div>
                                    </Card>

                                    <Card className="p-4">
                                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                                            <DashStat
                                                label="Total Volume"
                                                value={
                                                    traderStats?.totalVolume ??
                                                    '—'
                                                }
                                            />
                                            <DashStat
                                                label="All-Time PnL"
                                                value={
                                                    traderStats
                                                        ? fmtUsd(
                                                              traderStats.allTimePnl
                                                          )
                                                        : '—'
                                                }
                                                valueClass={
                                                    traderStats &&
                                                    traderStats.allTimePnl >= 0
                                                        ? 'text-brand-400'
                                                        : 'text-rose-400'
                                                }
                                            />
                                            <DashStat
                                                label="Win Rate"
                                                value={
                                                    traderStats?.winRate ?? '—'
                                                }
                                                valueClass="text-brand-400"
                                            />
                                            <DashStat
                                                label="Win Streak"
                                                value={
                                                    portfolioHistory
                                                        ? `${portfolioHistory.winStreak}d`
                                                        : '—'
                                                }
                                                valueClass="text-pollen-400"
                                            />
                                        </div>
                                    </Card>

                                    <Card className="p-4">
                                        <div className="mb-3 text-xs text-slate-500 uppercase">
                                            30D PnL
                                        </div>
                                        {portfolioHistory &&
                                        portfolioHistory.snapshots.length >
                                            0 ? (
                                            <PnlChart
                                                snapshots={
                                                    portfolioHistory.snapshots
                                                }
                                            />
                                        ) : (
                                            <div className="flex h-50 items-center justify-center text-sm text-slate-600">
                                                No chart data
                                            </div>
                                        )}
                                        <div className="mt-4 grid grid-cols-3 gap-4 border-t border-slate-800 pt-4">
                                            <DashStat
                                                label="Max Drawdown"
                                                value={
                                                    portfolioHistory?.drawdown ??
                                                    '—'
                                                }
                                                valueClass="text-rose-400"
                                            />
                                            <DashStat
                                                label="Sharpe"
                                                value={
                                                    portfolioHistory?.sharpe ??
                                                    '—'
                                                }
                                                valueClass="text-celadon-300"
                                            />
                                            <DashStat
                                                label="30D Win Rate"
                                                value={
                                                    traderStats?.winRate ?? '—'
                                                }
                                                valueClass="text-brand-400"
                                            />
                                        </div>
                                    </Card>

                                    <Card className="p-4">
                                        <div className="mb-3 text-xs text-slate-500 uppercase">
                                            Open Positions
                                        </div>
                                        {isLoadingPositions ? (
                                            <div className="flex justify-center py-6">
                                                <div className="border-brand-500 h-6 w-6 animate-spin rounded-full border-2 border-t-transparent" />
                                            </div>
                                        ) : openPositions.length > 0 ? (
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-sm">
                                                    <thead>
                                                        <tr className="text-left text-xs text-slate-500 uppercase">
                                                            <th className="pr-4 pb-2">
                                                                Asset
                                                            </th>
                                                            <th className="pr-4 pb-2">
                                                                Dir
                                                            </th>
                                                            <th className="pr-4 pb-2">
                                                                Size
                                                            </th>
                                                            <th className="pr-4 pb-2">
                                                                Value
                                                            </th>
                                                            <th className="pr-4 pb-2">
                                                                Entry
                                                            </th>
                                                            <th className="pr-4 pb-2">
                                                                Mark
                                                            </th>
                                                            <th className="pr-4 pb-2">
                                                                PnL%
                                                            </th>
                                                            <th className="pr-4 pb-2">
                                                                Liq.
                                                            </th>
                                                            <th className="pr-4 pb-2">
                                                                Margin
                                                            </th>
                                                            <th className="pb-2">
                                                                Funding
                                                            </th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {[...openPositions]
                                                            .sort((a, b) => {
                                                                if (
                                                                    b.leverage !==
                                                                    a.leverage
                                                                )
                                                                    return (
                                                                        b.leverage -
                                                                        a.leverage
                                                                    );
                                                                return (
                                                                    parseFloat(
                                                                        b.positionValue
                                                                    ) -
                                                                    parseFloat(
                                                                        a.positionValue
                                                                    )
                                                                );
                                                            })
                                                            .map((pos) => {
                                                                const pnl =
                                                                    parseFloat(
                                                                        pos.unrealizedPnl
                                                                    );
                                                                const roe =
                                                                    parseFloat(
                                                                        pos.returnOnEquity
                                                                    );
                                                                return (
                                                                    <tr
                                                                        key={
                                                                            pos.coin
                                                                        }
                                                                        className="cursor-pointer border-t border-slate-800 transition-colors hover:bg-slate-800/40"
                                                                        onClick={() =>
                                                                            window.open(
                                                                                `https://app.hyperliquid.xyz/trade/${pos.coin}`,
                                                                                '_blank'
                                                                            )
                                                                        }
                                                                    >
                                                                        <td className="py-2 pr-4 font-bold text-white">
                                                                            {
                                                                                pos.coin
                                                                            }
                                                                        </td>
                                                                        <td
                                                                            className={`py-2 pr-4 font-semibold ${pos.direction === 'Long' ? 'text-brand-400' : 'text-rose-400'}`}
                                                                        >
                                                                            {
                                                                                pos.direction
                                                                            }{' '}
                                                                            {
                                                                                pos.leverage
                                                                            }
                                                                            x
                                                                        </td>
                                                                        <td className="py-2 pr-4 font-mono text-slate-300">
                                                                            {
                                                                                pos.szi
                                                                            }
                                                                        </td>
                                                                        <td className="py-2 pr-4 text-white">
                                                                            $
                                                                            {
                                                                                pos.positionValue
                                                                            }
                                                                        </td>
                                                                        <td className="py-2 pr-4 font-mono text-slate-400">
                                                                            $
                                                                            {parseFloat(
                                                                                pos.entryPx
                                                                            ).toFixed(
                                                                                4
                                                                            )}
                                                                        </td>
                                                                        <td className="py-2 pr-4 font-mono text-slate-300">
                                                                            $
                                                                            {parseFloat(
                                                                                pos.markPx
                                                                            ).toFixed(
                                                                                4
                                                                            )}
                                                                        </td>
                                                                        <td
                                                                            className={`py-2 pr-4 font-bold ${pnl >= 0 ? 'text-brand-400' : 'text-rose-400'}`}
                                                                        >
                                                                            {pnl >=
                                                                            0
                                                                                ? '+'
                                                                                : ''}
                                                                            {fmtUsd(
                                                                                pnl
                                                                            )}{' '}
                                                                            (
                                                                            {(
                                                                                roe *
                                                                                100
                                                                            ).toFixed(
                                                                                2
                                                                            )}
                                                                            %)
                                                                        </td>
                                                                        <td className="py-2 pr-4 font-mono text-slate-500">
                                                                            {pos.liquidationPx
                                                                                ? `$${parseFloat(pos.liquidationPx).toFixed(4)}`
                                                                                : '—'}
                                                                        </td>
                                                                        <td className="py-2 pr-4 text-slate-400">
                                                                            {fmtUsd(
                                                                                parseFloat(
                                                                                    pos.marginUsed
                                                                                )
                                                                            )}
                                                                        </td>
                                                                        <td
                                                                            className={`py-2 font-mono text-xs ${parseFloat(pos.fundingSinceOpen) >= 0 ? 'text-brand-400' : 'text-rose-400'}`}
                                                                        >
                                                                            {parseFloat(
                                                                                pos.fundingSinceOpen
                                                                            ) >=
                                                                            0
                                                                                ? '+'
                                                                                : ''}
                                                                            {
                                                                                pos.fundingSinceOpen
                                                                            }
                                                                        </td>
                                                                    </tr>
                                                                );
                                                            })}
                                                    </tbody>
                                                </table>
                                            </div>
                                        ) : (
                                            <p className="py-6 text-center text-sm text-slate-600">
                                                {address
                                                    ? 'No open positions'
                                                    : 'Connect wallet to view positions'}
                                            </p>
                                        )}
                                    </Card>
                                </div>
                            )}

                            {activeTab === 'history' && (
                                <div className="space-y-2 py-6">
                                    {isLoadingHistory ? (
                                        <div className="flex justify-center py-10">
                                            <div className="border-brand-500 h-8 w-8 animate-spin rounded-full border-2 border-t-transparent" />
                                        </div>
                                    ) : history.length > 0 ? (
                                        history.map((item) =>
                                            isFundingEntry(item) ? (
                                                <FundingRow
                                                    key={item.hash + item.time}
                                                    entry={item}
                                                />
                                            ) : (
                                                <HistoryRow
                                                    key={item.hash || item.time}
                                                    tx={item}
                                                />
                                            )
                                        )
                                    ) : (
                                        <div className="py-10 text-center text-slate-500">
                                            <Clock
                                                size={48}
                                                className="mx-auto mb-3 opacity-20"
                                            />
                                            <p>
                                                {address
                                                    ? 'No trade history found'
                                                    : 'Connect wallet to view history'}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    <div
                        className={
                            compact ? 'w-full space-y-6' : 'profile-sidebar'
                        }
                    >
                        <Card className="profile-about">
                            <h3 className="text-brand-400 mb-2 font-bold">
                                About
                            </h3>
                            <p className="text-brand-100/80 text-sm leading-relaxed">
                                {bio}
                            </p>
                        </Card>

                        <Card className="p-4">
                            <div className="asset-section-title">
                                <Wallet size={16} /> Portfolio
                            </div>
                            {assets.length > 0 ? (
                                <div className="space-y-1">
                                    {assets.map((asset) => (
                                        <AssetRow
                                            key={`${asset.symbol}-${asset.chain}`}
                                            symbol={asset.symbol}
                                            name={asset.name}
                                            amount={asset.amount}
                                            value={asset.value}
                                            chain={asset.chain}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <p className="py-4 text-center text-xs text-slate-600">
                                    {address
                                        ? 'No assets found'
                                        : 'Connect wallet to view portfolio'}
                                </p>
                            )}
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const ProfileViewAstro = ({
    activeTab = 'profile',
    ...props
}: ProfileViewProps & { activeTab?: string }) => {
    const [slug, setSlug] = useState<string | undefined>(undefined);

    useEffect(() => {
        setSlug(window.location.hash.slice(1) || '');
    }, []);

    return (
        <Providers>
            <div className="app">
                <Sidebar activeTab={activeTab} />
                <div className="app-main">
                    <Header />
                    <main className="content">
                        {slug !== undefined && (
                            <ProfileView {...props} slug={slug || undefined} />
                        )}
                    </main>
                </div>
                <BottomNav activeTab={activeTab} />
            </div>
        </Providers>
    );
};
