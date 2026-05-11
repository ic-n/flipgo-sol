import { Bell, ChevronRight, Plus, Search, Star, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useCurrentUser } from '../../hooks/useCurrentUser';
import { useOpenPositions } from '../../hooks/api/useOpenPositions';
import { usePortfolio } from '../../hooks/api/usePortfolio';
import {
    useTrackedPositions,
    type TrackedEntry,
    type TrackedTraderResult,
} from '../../hooks/api/useTrackedPositions';
import { useMarkets } from '../../hooks/api/useMarkets';
import { useWatchlist } from '../../hooks/api/useWatchlist';
import { usePriceAlerts, type PriceAlert } from '../../hooks/api/usePriceAlerts';
import { supabase } from '../../lib/supabase';
import type { MarketRow, OpenPosition } from '../demo/types';
import { Card } from '../UIKit';
import { Providers } from '../Providers';
import { Header } from '../Header';
import { Sidebar } from '../Sidebar';
import { BottomNav } from '../BottomNav';

type Tab = 'positions' | 'markets' | 'watchlist';
type SortColumn = 'coin' | 'markPx' | 'change24h' | 'funding' | 'openInterest';

const STORAGE_KEY = 'flipgo:tracked';
const MAX_TRACKED = 5;

const fmtUsd = (v: number): string => {
    if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(2)}M`;
    if (v >= 1_000) return `$${(v / 1_000).toFixed(2)}K`;
    return `$${v.toFixed(2)}`;
};

const isWalletAddress = (s: string) => /^0x[0-9a-fA-F]{40}$/.test(s);
const shorten = (addr: string) => `${addr.slice(0, 6)}…${addr.slice(-4)}`;

const PositionsTable = ({
    positions,
    isLoading,
}: {
    positions: OpenPosition[];
    isLoading: boolean;
}) => {
    if (isLoading)
        return (
            <div className="flex justify-center py-8">
                <div className="border-brand-500 h-6 w-6 animate-spin rounded-full border-2 border-t-transparent" />
            </div>
        );

    if (positions.length === 0)
        return (
            <p className="py-6 text-center text-sm text-slate-500">
                No open positions
            </p>
        );

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead>
                    <tr className="text-left text-xs text-slate-500 uppercase">
                        <th className="pr-4 pb-2">Asset</th>
                        <th className="pr-4 pb-2">Dir</th>
                        <th className="pr-4 pb-2">Size</th>
                        <th className="pr-4 pb-2">Value</th>
                        <th className="pr-4 pb-2">Entry</th>
                        <th className="pr-4 pb-2">Mark</th>
                        <th className="pr-4 pb-2">PnL</th>
                        <th className="pr-4 pb-2">Liq.</th>
                        <th className="pr-4 pb-2">Margin</th>
                        <th className="pb-2">Funding</th>
                    </tr>
                </thead>
                <tbody>
                    {[...positions]
                        .sort((a, b) => {
                            if (b.leverage !== a.leverage)
                                return b.leverage - a.leverage;
                            return (
                                parseFloat(b.positionValue) -
                                parseFloat(a.positionValue)
                            );
                        })
                        .map((pos) => {
                            const pnl = parseFloat(pos.unrealizedPnl);
                            const roe = parseFloat(pos.returnOnEquity);
                            const funding = parseFloat(pos.fundingSinceOpen);
                            return (
                                <tr
                                    key={pos.coin}
                                    className="border-t border-slate-800 cursor-pointer transition-colors hover:bg-slate-800/40"
                                    onClick={() => window.open(`https://app.hyperliquid.xyz/trade/${pos.coin}`, '_blank')}
                                >
                                    <td className="py-2 pr-4 font-bold text-white">
                                        {pos.coin}
                                    </td>
                                    <td
                                        className={`py-2 pr-4 font-semibold ${pos.direction === 'Long' ? 'text-brand-400' : 'text-rose-400'}`}
                                    >
                                        {pos.direction} {pos.leverage}x
                                    </td>
                                    <td className="py-2 pr-4 font-mono text-slate-300">
                                        {pos.szi}
                                    </td>
                                    <td className="py-2 pr-4 text-white">
                                        ${pos.positionValue}
                                    </td>
                                    <td className="py-2 pr-4 font-mono text-slate-400">
                                        ${parseFloat(pos.entryPx).toFixed(4)}
                                    </td>
                                    <td className="py-2 pr-4 font-mono text-slate-300">
                                        ${parseFloat(pos.markPx).toFixed(4)}
                                    </td>
                                    <td
                                        className={`py-2 pr-4 font-bold ${pnl >= 0 ? 'text-brand-400' : 'text-rose-400'}`}
                                    >
                                        {pnl >= 0 ? '+' : ''}
                                        {fmtUsd(pnl)} ({(roe * 100).toFixed(2)}
                                        %)
                                    </td>
                                    <td className="py-2 pr-4 font-mono text-slate-500">
                                        {pos.liquidationPx
                                            ? `$${parseFloat(pos.liquidationPx).toFixed(4)}`
                                            : '—'}
                                    </td>
                                    <td className="py-2 pr-4 text-slate-400">
                                        {fmtUsd(parseFloat(pos.marginUsed))}
                                    </td>
                                    <td
                                        className={`py-2 font-mono text-xs ${funding >= 0 ? 'text-brand-400' : 'text-rose-400'}`}
                                    >
                                        {funding >= 0 ? '+' : ''}
                                        {fmtUsd(funding)}
                                    </td>
                                </tr>
                            );
                        })}
                </tbody>
            </table>
        </div>
    );
};

const TraderSection = ({
    title,
    subtitle,
    positions,
    isLoading,
    onRemove,
}: {
    title: string;
    subtitle?: string;
    positions: OpenPosition[];
    isLoading: boolean;
    onRemove?: () => void;
}) => {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <Card className="p-4">
            <div className="mb-3 flex items-center justify-between">
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="flex items-center gap-2 text-sm font-semibold text-white transition-colors hover:text-brand-400"
                >
                    <ChevronRight
                        size={14}
                        className={`transition-transform ${collapsed ? '' : 'rotate-90'}`}
                    />
                    {title}
                    {subtitle && (
                        <span className="font-mono text-xs text-slate-500">
                            {subtitle}
                        </span>
                    )}
                </button>
                {onRemove && (
                    <button
                        onClick={onRemove}
                        className="p-1 text-slate-500 transition-colors hover:text-rose-400"
                        aria-label="Remove trader"
                    >
                        <X size={14} />
                    </button>
                )}
            </div>
            {!collapsed && (
                <PositionsTable positions={positions} isLoading={isLoading} />
            )}
        </Card>
    );
};

const AddTraderForm = ({ onAdd }: { onAdd: (entry: TrackedEntry) => void }) => {
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const value = input.trim();
        if (!value) return;

        setError('');

        if (isWalletAddress(value)) {
            onAdd({ address: value, label: shorten(value) });
            setInput('');
            return;
        }

        setLoading(true);
        try {
            const { data } = await supabase
                .from('users')
                .select('wallet_address, username, display_name, slug')
                .eq('slug', value.replace(/^@/, ''))
                .maybeSingle();

            if (!data?.wallet_address) {
                setError('Trader not found');
                return;
            }

            onAdd({
                address: data.wallet_address,
                label:
                    data.display_name ??
                    data.username ??
                    data.slug ??
                    shorten(data.wallet_address),
            });
            setInput('');
        } catch {
            setError('Failed to resolve trader');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-2">
            <div className="flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => {
                        setInput(e.target.value);
                        setError('');
                    }}
                    placeholder="Wallet address or slug"
                    disabled={loading}
                    className="flex-1 rounded border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder-slate-600 focus:border-brand-500 focus:outline-none"
                />
                <button
                    type="submit"
                    disabled={!input.trim() || loading}
                    className="btn btn-primary btn-sm"
                >
                    {loading ? (
                        <div className="h-3 w-3 animate-spin rounded-full border border-current border-t-transparent" />
                    ) : (
                        <Plus size={14} />
                    )}
                    Add
                </button>
            </div>
            {error && <p className="text-xs text-rose-400">{error}</p>}
        </form>
    );
};

const AlertForm = ({
    coin,
    currentPx,
    onAdd,
    onClose,
}: {
    coin: string;
    currentPx: string;
    onAdd: (alert: Omit<PriceAlert, 'triggered'>) => void;
    onClose: () => void;
}) => {
    const [direction, setDirection] = useState<'above' | 'below'>('above');
    const [targetPx, setTargetPx] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const px = parseFloat(targetPx);
        if (!px || isNaN(px)) return;
        onAdd({ coin, direction, targetPx: px });
        onClose();
    };

    return (
        <div className="mt-4 rounded-lg border border-slate-700 bg-slate-900 p-4">
            <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-white">
                    Alert — {coin}
                </span>
                <button
                    onClick={onClose}
                    className="text-slate-500 transition-colors hover:text-white"
                >
                    <X size={14} />
                </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
                <div className="flex gap-2">
                    {(['above', 'below'] as const).map((dir) => (
                        <button
                            key={dir}
                            type="button"
                            onClick={() => setDirection(dir)}
                            className={`flex-1 rounded py-1.5 text-sm capitalize transition-colors ${
                                direction === dir
                                    ? 'border border-brand-500/30 bg-brand-500/20 text-brand-400'
                                    : 'bg-slate-800 text-slate-400 hover:text-white'
                            }`}
                        >
                            {dir}
                        </button>
                    ))}
                </div>
                <div className="flex gap-2">
                    <input
                        ref={inputRef}
                        type="number"
                        value={targetPx}
                        onChange={(e) => setTargetPx(e.target.value)}
                        placeholder={`Price (now $${currentPx})`}
                        step="any"
                        className="flex-1 rounded border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-600 focus:border-brand-500 focus:outline-none"
                    />
                    <button
                        type="submit"
                        disabled={!targetPx}
                        className="btn btn-primary btn-sm"
                    >
                        Set
                    </button>
                </div>
            </form>
        </div>
    );
};

const AlertsPanel = ({
    alerts,
    removeAlert,
}: {
    alerts: PriceAlert[];
    removeAlert: (index: number) => void;
}) => {
    if (!alerts.length) return null;

    return (
        <Card className="p-4">
            <div className="mb-3 text-xs text-slate-500 uppercase">
                Price Alerts
            </div>
            <div className="space-y-2">
                {alerts.map((alert, i) => (
                    <div
                        key={i}
                        className={`flex items-center justify-between rounded-lg bg-slate-900 px-3 py-2 transition-opacity ${alert.triggered ? 'opacity-40' : ''}`}
                    >
                        <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-white">
                                {alert.coin}
                            </span>
                            <span
                                className={`text-xs ${alert.direction === 'above' ? 'text-brand-400' : 'text-rose-400'}`}
                            >
                                {alert.direction} $
                                {alert.targetPx.toLocaleString()}
                            </span>
                            {alert.triggered && (
                                <span className="text-xs text-slate-500">
                                    triggered
                                </span>
                            )}
                        </div>
                        <button
                            onClick={() => removeAlert(i)}
                            className="p-1 text-slate-500 transition-colors hover:text-rose-400"
                            aria-label="Remove alert"
                        >
                            <X size={12} />
                        </button>
                    </div>
                ))}
            </div>
        </Card>
    );
};

const MarketTable = ({
    rows,
    trackedResults,
    watchlist,
    onToggleWatchlist,
    alerts,
    addAlert,
    emptyMessage = 'No pairs found',
}: {
    rows: MarketRow[];
    trackedResults: TrackedTraderResult[];
    watchlist: string[];
    onToggleWatchlist: (coin: string) => void;
    alerts: PriceAlert[];
    addAlert: (alert: Omit<PriceAlert, 'triggered'>) => void;
    emptyMessage?: string;
}) => {
    const [sortCol, setSortCol] = useState<SortColumn>('openInterest');
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
    const [openAlertCoin, setOpenAlertCoin] = useState<string | null>(null);

    const sorted = [...rows].sort((a, b) => {
        let cmp = 0;
        switch (sortCol) {
            case 'coin':
                cmp = a.coin.localeCompare(b.coin);
                break;
            case 'markPx':
                cmp = a.markPxRaw - b.markPxRaw;
                break;
            case 'change24h':
                cmp = a.change24hRaw - b.change24hRaw;
                break;
            case 'funding':
                cmp = a.fundingRaw - b.fundingRaw;
                break;
            case 'openInterest':
                cmp = a.openInterestRaw - b.openInterestRaw;
                break;
        }
        return sortDir === 'asc' ? cmp : -cmp;
    });

    const handleSort = (col: SortColumn) => {
        if (col === sortCol) {
            setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortCol(col);
            setSortDir('desc');
        }
    };

    const handleRowClick = (coin: string) => {
        const trader = trackedResults.find((t) =>
            t.positions.some((p) => p.coin === coin)
        );
        if (trader && trader.label !== shorten(trader.address)) {
            window.location.href = `/channel#${trader.label}`;
        } else {
            window.open(`https://app.hyperliquid.xyz/trade/${coin}`, '_blank');
        }
    };

    const SortTh = ({ col, label }: { col: SortColumn; label: string }) => (
        <th className="pr-4 pb-2">
            <button
                onClick={() => handleSort(col)}
                className={`flex items-center gap-1 text-xs uppercase transition-colors ${
                    sortCol === col
                        ? 'text-brand-400'
                        : 'text-slate-500 hover:text-white'
                }`}
            >
                {label}
                <span className="opacity-60">
                    {sortCol === col ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
                </span>
            </button>
        </th>
    );

    const openAlertRow = sorted.find((r) => r.coin === openAlertCoin);

    if (sorted.length === 0)
        return (
            <p className="py-8 text-center text-sm text-slate-500">
                {emptyMessage}
            </p>
        );

    return (
        <div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr>
                            <SortTh col="coin" label="Pair" />
                            <SortTh col="markPx" label="Mark Price" />
                            <SortTh col="change24h" label="24h" />
                            <SortTh col="funding" label="Funding 8h" />
                            <SortTh col="openInterest" label="OI" />
                            <th className="pr-4 pb-2 text-left text-xs text-slate-500 uppercase">
                                Premium
                            </th>
                            <th className="pb-2" />
                        </tr>
                    </thead>
                    <tbody>
                        {sorted.map((m) => {
                            const hasTracked = trackedResults.some((t) =>
                                t.positions.some((p) => p.coin === m.coin)
                            );
                            const starred = watchlist.includes(m.coin);
                            const hasActiveAlert = alerts.some(
                                (a) => a.coin === m.coin && !a.triggered
                            );
                            return (
                                <tr
                                    key={m.coin}
                                    onClick={() => handleRowClick(m.coin)}
                                    className="cursor-pointer border-t border-slate-800 transition-colors hover:bg-slate-800/40"
                                >
                                    <td className="py-2 pr-4">
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-white">
                                                {m.coin}
                                            </span>
                                            {hasTracked && (
                                                <span className="rounded bg-brand-500/20 px-1.5 py-0.5 text-xs text-brand-400">
                                                    tracked
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="py-2 pr-4 font-mono text-white">
                                        ${m.markPx}
                                    </td>
                                    <td
                                        className={`py-2 pr-4 font-semibold ${m.changeDirection === 'up' ? 'text-brand-400' : 'text-rose-400'}`}
                                    >
                                        {m.change24h}
                                    </td>
                                    <td
                                        className={`py-2 pr-4 font-mono text-xs ${m.fundingDirection === 'up' ? 'text-brand-400' : 'text-rose-400'}`}
                                    >
                                        {m.funding}
                                    </td>
                                    <td className="py-2 pr-4 text-slate-300">
                                        {m.openInterest}
                                    </td>
                                    <td className="py-2 pr-4 font-mono text-xs text-slate-400">
                                        {m.premium}
                                    </td>
                                    <td className="py-2">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onToggleWatchlist(m.coin);
                                                }}
                                                className={`transition-colors ${starred ? 'text-pollen-400' : 'text-slate-600 hover:text-slate-400'}`}
                                                aria-label={
                                                    starred
                                                        ? 'Remove from watchlist'
                                                        : 'Add to watchlist'
                                                }
                                            >
                                                <Star
                                                    size={14}
                                                    fill={
                                                        starred
                                                            ? 'currentColor'
                                                            : 'none'
                                                    }
                                                />
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setOpenAlertCoin((c) =>
                                                        c === m.coin
                                                            ? null
                                                            : m.coin
                                                    );
                                                }}
                                                className={`transition-colors ${hasActiveAlert ? 'text-pollen-400' : 'text-slate-600 hover:text-slate-400'}`}
                                                aria-label="Set price alert"
                                            >
                                                <Bell
                                                    size={14}
                                                    fill={
                                                        hasActiveAlert
                                                            ? 'currentColor'
                                                            : 'none'
                                                    }
                                                />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {openAlertCoin && openAlertRow && (
                <AlertForm
                    coin={openAlertCoin}
                    currentPx={openAlertRow.markPx}
                    onAdd={addAlert}
                    onClose={() => setOpenAlertCoin(null)}
                />
            )}
        </div>
    );
};

const MarketsTab = ({
    trackedResults,
    watchlist,
    onToggleWatchlist,
    alerts,
    addAlert,
}: {
    trackedResults: TrackedTraderResult[];
    watchlist: string[];
    onToggleWatchlist: (coin: string) => void;
    alerts: PriceAlert[];
    addAlert: (alert: Omit<PriceAlert, 'triggered'>) => void;
}) => {
    const [search, setSearch] = useState('');
    const { data: markets = [], isLoading } = useMarkets();

    const filtered = search.trim()
        ? markets.filter((m) =>
              m.coin.toLowerCase().includes(search.trim().toLowerCase())
          )
        : markets;

    return (
        <Card className="p-4">
            <div className="relative mb-4">
                <Search
                    size={14}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search pairs…"
                    className="w-full max-w-xs rounded border border-slate-700 bg-slate-900 py-2 pr-3 pl-8 text-sm text-white placeholder-slate-600 focus:border-brand-500 focus:outline-none"
                />
            </div>

            {isLoading ? (
                <div className="flex justify-center py-12">
                    <div className="border-brand-500 h-6 w-6 animate-spin rounded-full border-2 border-t-transparent" />
                </div>
            ) : (
                <MarketTable
                    rows={filtered}
                    trackedResults={trackedResults}
                    watchlist={watchlist}
                    onToggleWatchlist={onToggleWatchlist}
                    alerts={alerts}
                    addAlert={addAlert}
                    emptyMessage={`No pairs match "${search}"`}
                />
            )}
        </Card>
    );
};

const WatchlistTab = ({
    trackedResults,
    watchlist,
    onToggleWatchlist,
    alerts,
    addAlert,
    removeAlert,
}: {
    trackedResults: TrackedTraderResult[];
    watchlist: string[];
    onToggleWatchlist: (coin: string) => void;
    alerts: PriceAlert[];
    addAlert: (alert: Omit<PriceAlert, 'triggered'>) => void;
    removeAlert: (index: number) => void;
}) => {
    const { data: markets = [], isLoading } = useMarkets();
    const pinned = markets.filter((m) => watchlist.includes(m.coin));

    if (isLoading)
        return (
            <Card className="p-4">
                <div className="flex justify-center py-12">
                    <div className="border-brand-500 h-6 w-6 animate-spin rounded-full border-2 border-t-transparent" />
                </div>
            </Card>
        );

    return (
        <div className="space-y-4">
            {watchlist.length === 0 ? (
                <Card className="p-8">
                    <p className="text-center text-sm text-slate-500">
                        Star coins in the Markets tab to add them here
                    </p>
                </Card>
            ) : (
                <Card className="p-4">
                    <MarketTable
                        rows={pinned}
                        trackedResults={trackedResults}
                        watchlist={watchlist}
                        onToggleWatchlist={onToggleWatchlist}
                        alerts={alerts}
                        addAlert={addAlert}
                    />
                </Card>
            )}

            <AlertsPanel alerts={alerts} removeAlert={removeAlert} />
        </div>
    );
};

const DataView = () => {
    const [tab, setTab] = useState<Tab>('positions');
    const { walletAddress, evmAddress, isAuthenticated } = useCurrentUser();
    const { data: portfolioData } = usePortfolio(evmAddress ?? undefined);
    const { data: positions = [], isLoading: loadingPositions } =
        useOpenPositions(evmAddress ?? undefined);

    const [tracked, setTracked] = useState<TrackedEntry[]>([]);

    useEffect(() => {
        try {
            setTracked(
                JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
            );
        } catch {
            setTracked([]);
        }
    }, []);

    const trackedResults = useTrackedPositions(tracked);
    const { watchlist, toggle: toggleWatchlist } = useWatchlist();
    const { data: markets = [] } = useMarkets();
    const { alerts, addAlert, removeAlert } = usePriceAlerts(markets);

    const addTrader = (entry: TrackedEntry) => {
        if (
            tracked.some(
                (t) => t.address.toLowerCase() === entry.address.toLowerCase()
            )
        )
            return;
        const updated = [...tracked, entry];
        setTracked(updated);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    };

    const removeTrader = (address: string) => {
        const updated = tracked.filter((t) => t.address !== address);
        setTracked(updated);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    };

    const activeAlerts = alerts.filter((a) => !a.triggered);

    return (
        <div className="content-area">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-white">Market Data</h1>
            </div>

            {isAuthenticated && portfolioData && (
                <Card className="mb-6 p-4">
                    <div className="flex flex-wrap gap-6">
                        <div>
                            <div className="mb-1 text-xs text-slate-500">
                                Account Value
                            </div>
                            <div className="font-bold text-white">
                                {portfolioData.portfolio.totalBalance}
                            </div>
                        </div>
                        <div>
                            <div className="mb-1 text-xs text-slate-500">
                                Unrealized PnL
                            </div>
                            <div
                                className={`font-bold ${portfolioData.unrealizedPnl >= 0 ? 'text-brand-400' : 'text-rose-400'}`}
                            >
                                {portfolioData.unrealizedPnl >= 0 ? '+' : ''}
                                {fmtUsd(portfolioData.unrealizedPnl)}
                            </div>
                        </div>
                        <div>
                            <div className="mb-1 text-xs text-slate-500">
                                Leverage
                            </div>
                            <div className="font-bold text-white">
                                {portfolioData.leverage.toFixed(2)}x
                            </div>
                        </div>
                        <div>
                            <div className="mb-1 text-xs text-slate-500">
                                Margin Usage
                            </div>
                            <div className="font-bold text-white">
                                {(portfolioData.marginUsage * 100).toFixed(1)}%
                            </div>
                        </div>
                    </div>
                </Card>
            )}

            <div className="mb-6 flex gap-1 border-b border-slate-800">
                {(['positions', 'markets', 'watchlist'] as Tab[]).map((t) => (
                    <button
                        key={t}
                        onClick={() => setTab(t)}
                        className={`px-4 py-2 text-sm font-semibold capitalize transition-colors ${
                            tab === t
                                ? 'border-b-2 border-brand-400 text-brand-400'
                                : 'text-slate-500 hover:text-white'
                        }`}
                    >
                        {t}
                        {t === 'watchlist' && watchlist.length > 0 && (
                            <span className="ml-1.5 rounded-full bg-pollen-500/20 px-1.5 py-0.5 text-xs text-pollen-400">
                                {watchlist.length}
                            </span>
                        )}
                        {t === 'watchlist' && activeAlerts.length > 0 && (
                            <span className="ml-1 rounded-full bg-slate-700 px-1.5 py-0.5 text-xs text-slate-300">
                                {activeAlerts.length}
                                <Bell
                                    size={9}
                                    className="ml-0.5 inline-block"
                                />
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {tab === 'positions' && (
                <div className="space-y-4">
                    {isAuthenticated && walletAddress ? (
                        <TraderSection
                            title="Your Positions"
                            subtitle={shorten(walletAddress)}
                            positions={positions}
                            isLoading={loadingPositions}
                        />
                    ) : (
                        <Card className="p-8">
                            <p className="text-center text-sm text-slate-500">
                                Connect wallet to view your positions
                            </p>
                        </Card>
                    )}

                    {trackedResults.map(
                        ({
                            address,
                            label,
                            positions: tPositions,
                            isLoading: tLoading,
                        }) => (
                            <TraderSection
                                key={address}
                                title={label}
                                subtitle={
                                    label === shorten(address)
                                        ? undefined
                                        : shorten(address)
                                }
                                positions={tPositions}
                                isLoading={tLoading}
                                onRemove={() => removeTrader(address)}
                            />
                        )
                    )}

                    {tracked.length < MAX_TRACKED ? (
                        <Card className="p-4">
                            <div className="mb-3 text-xs text-slate-500 uppercase">
                                Track a Trader{' '}
                                <span className="normal-case">
                                    ({tracked.length}/{MAX_TRACKED})
                                </span>
                            </div>
                            <AddTraderForm onAdd={addTrader} />
                        </Card>
                    ) : (
                        <p className="text-center text-xs text-slate-500">
                            Max {MAX_TRACKED} tracked traders reached
                        </p>
                    )}
                </div>
            )}

            {tab === 'markets' && (
                <MarketsTab
                    trackedResults={trackedResults}
                    watchlist={watchlist}
                    onToggleWatchlist={toggleWatchlist}
                    alerts={alerts}
                    addAlert={addAlert}
                />
            )}

            {tab === 'watchlist' && (
                <WatchlistTab
                    trackedResults={trackedResults}
                    watchlist={watchlist}
                    onToggleWatchlist={toggleWatchlist}
                    alerts={alerts}
                    addAlert={addAlert}
                    removeAlert={removeAlert}
                />
            )}
        </div>
    );
};

export const DataViewAstro = ({ activeTab }: { activeTab: string }) => (
    <Providers>
        <div className="app">
            <Sidebar activeTab={activeTab} />
            <div className="app-main">
                <Header />
                <main className="content">
                    <DataView />
                </main>
            </div>
            <BottomNav activeTab={activeTab} />
        </div>
    </Providers>
);
