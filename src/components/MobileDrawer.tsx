import clsx from 'clsx';
import { Eye, Radio, TrendingDown, TrendingUp, Trophy, X } from 'lucide-react';
import { useEffect } from 'react';
import { Avatar } from './Avatar';
import { useFollowing } from '../hooks/api/useFollowing';
import { usePortfolio } from '../hooks/api/usePortfolio';
import { useCurrentUser } from '../hooks/useCurrentUser';

interface Props {
    open: boolean;
    onClose: () => void;
}

export const MobileDrawer = ({ open, onClose }: Props) => {
    const { evmAddress } = useCurrentUser();
    const { data: followingUsers = [] } = useFollowing();
    const { data: portfolioData } = usePortfolio(evmAddress ?? undefined);
    const portfolio = portfolioData?.portfolio;
    const TrendIcon =
        portfolio?.changeDirection === 'down' ? TrendingDown : TrendingUp;

    useEffect(() => {
        document.body.style.overflow = open ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [open]);

    return (
        <>
            <div
                className={clsx(
                    'fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300 md:hidden',
                    open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                )}
                onClick={onClose}
            />
            <div
                className={clsx(
                    'mobile-drawer',
                    open ? 'translate-y-0' : 'translate-y-full'
                )}
            >
                <div className="mobile-drawer-handle" />
                <div className="mobile-drawer-content">
                    <div className="mb-6 flex items-center justify-between">
                        <span className="text-[10px] font-black tracking-widest text-slate-500 uppercase">
                            More
                        </span>
                        <button
                            onClick={onClose}
                            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-800/50 hover:text-white"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <a
                        href="/dashboard"
                        className="btn btn-primary btn-md mb-6 w-full"
                        onClick={onClose}
                    >
                        <Radio size={16} />
                        Go Live
                    </a>

                    <a
                        href="/leaderboard"
                        className="mb-1 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-400 transition-colors hover:bg-slate-800/50 hover:text-white"
                        onClick={onClose}
                    >
                        <Trophy size={20} />
                        Leaderboard
                    </a>

                    {portfolio && (
                        <div className="portfolio-card my-5">
                            <div className="text-brand-200 mb-1 text-xs">Total Balance</div>
                            <div className="text-lg font-bold text-white">
                                {portfolio.totalBalance}
                            </div>
                            <div
                                className={clsx(
                                    'mt-1 flex items-center gap-1 text-xs',
                                    portfolio.changeDirection === 'down'
                                        ? 'text-rose-400'
                                        : 'text-brand-300'
                                )}
                            >
                                <TrendIcon size={12} />
                                {portfolio.changePercent} today
                            </div>
                        </div>
                    )}

                    {followingUsers.length > 0 && (
                        <div>
                            <div className="mb-3 text-[10px] font-black tracking-widest text-slate-500 uppercase">
                                Following
                            </div>
                            <div className="space-y-1">
                                {followingUsers.map((user) => (
                                    <a
                                        key={user.id}
                                        href={`/channel#${user.username}`}
                                        className="following-item"
                                        onClick={onClose}
                                    >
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
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};
