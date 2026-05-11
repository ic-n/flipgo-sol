import { clsx } from 'clsx';
import {
    Activity,
    BarChart2,
    Eye,
    LayoutGrid,
    Lock,
    Radio,
    Trophy,
    TrendingDown,
    TrendingUp,
    Users,
} from 'lucide-react';
import { Avatar } from './Avatar';
import { useFollowing } from '../hooks/api/useFollowing';
import { usePortfolio } from '../hooks/api/usePortfolio';
import { useCurrentUser } from '../hooks/useCurrentUser';

interface Props {
    activeTab: string;
}

const staticNavItems = [
    { id: 'discover', label: 'Discover', Icon: LayoutGrid, href: '/' },
    { id: 'vaults', label: 'Vaults', Icon: Lock, href: '/vaults' },
    { id: 'data', label: 'Market Data', Icon: BarChart2, href: '/data' },
    {
        id: 'leaderboard',
        label: 'Leaderboard',
        Icon: Trophy,
        href: '/leaderboard',
    },
    { id: 'profile', label: 'Profile', Icon: Users, href: '/profile' },
    { id: 'dashboard', label: 'Go Live', Icon: Radio, href: '/dashboard' },
];

export const Sidebar = ({ activeTab }: Props) => {
    const { walletAddress, evmAddress, isAuthenticated, slug } = useCurrentUser();
    const { data: followingUsers = [] } = useFollowing();
    const { data: portfolioData } = usePortfolio(evmAddress ?? undefined);
    const portfolio = portfolioData?.portfolio;
    const TrendIcon =
        portfolio?.changeDirection === 'down' ? TrendingDown : TrendingUp;

    const myStreamItem = isAuthenticated
        ? {
              id: 'live',
              label: 'My Stream',
              Icon: Activity,
              href: slug ? `/channel#${slug}` : '/channel',
          }
        : null;

    const navItems = [
        staticNavItems[0],
        ...(myStreamItem ? [myStreamItem] : []),
        ...staticNavItems.slice(1),
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <a href="/">
                    <img src="/logo2.png" alt="Logo" />
                </a>
            </div>

            <nav className="sidebar-nav">
                {navItems.map(({ id, label, Icon, href }) => {
                    const isActive = activeTab === id;
                    return (
                        <a
                            key={id}
                            href={href}
                            className={clsx(
                                'nav-item',
                                'group',
                                isActive && 'nav-item-active'
                            )}
                        >
                            <span
                                className={
                                    isActive
                                        ? 'text-brand-400'
                                        : 'text-slate-400 group-hover:text-white'
                                }
                            >
                                <Icon size={22} />
                            </span>
                            <span className="nav-label">{label}</span>
                        </a>
                    );
                })}
            </nav>

            <div className="sidebar-following">
                <div className="following-title">Following</div>
                <div className="following-list">
                    {followingUsers.map((user) => (
                        <a key={user.id} href={`/channel#${user.slug || user.username}`} className="following-item group">
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <Avatar src={user.avatarUrl} twitterUsername={user.twitterUsername} className="following-avatar" />
                                    {user.isLive && (
                                        <div className="status-live" />
                                    )}
                                </div>
                                <span className="following-name">
                                    {user.username}
                                </span>
                            </div>
                            {user.viewers > 0 && (
                                <div className="following-viewers">
                                    <Eye size={10} />{' '}
                                    {(user.viewers / 1000).toFixed(1)}k
                                </div>
                            )}
                        </a>
                    ))}
                    {followingUsers.length === 0 && (
                        <p className="px-2 text-xs text-slate-600">
                            No followed channels yet.
                        </p>
                    )}
                </div>
            </div>

            <div className="sidebar-footer">
                <div className="portfolio-card">
                    <div className="text-brand-200 mb-1 text-xs">
                        Total Balance
                    </div>
                    <div className="text-lg font-bold text-white">
                        {portfolio?.totalBalance ?? '—'}
                    </div>
                    <div
                        className={`mt-1 flex items-center gap-1 text-xs ${
                            portfolio?.changeDirection === 'down'
                                ? 'text-rose-400'
                                : 'text-brand-300'
                        }`}
                    >
                        <TrendIcon size={12} />
                        {portfolio?.changePercent ?? '—'} today
                    </div>
                </div>
            </div>
        </aside>
    );
};
