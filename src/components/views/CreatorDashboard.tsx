import {
    Camera,
    Copy,
    ExternalLink,
    KeyRound,
    MonitorPlay,
    Radio,
    RefreshCw,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { useCurrentUser } from '../../hooks/useCurrentUser';
import { LivepeerBroadcast } from '../../livepeer/LivepeerBroadcast';
import {
    useCreateStream,
    useRegenerateStream,
    useStream,
} from '../../livepeer/useStream';
import { Button, Card } from '../UIKit';
import { track } from '../../lib/analytics';
import { Providers } from '../Providers';
import { Header } from '../Header';
import { Sidebar } from '../Sidebar';
import { BottomNav } from '../BottomNav';

const OBS_INGEST = 'rtmp://rtmp.livepeer.com/live';

const BrowserStreamCard = ({ streamKey }: { streamKey: string }) => {
    const [active, setActive] = useState(false);
    return (
        <Card className="space-y-4 p-6">
            <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-bold text-white">
                    <Camera size={18} className="text-brand-400" /> Stream from
                    Browser
                </h2>
                {active && (
                    <button
                        onClick={() => setActive(false)}
                        className="text-xs text-slate-500 hover:text-white"
                    >
                        Close
                    </button>
                )}
            </div>
            {active ? (
                <LivepeerBroadcast streamKey={streamKey} />
            ) : (
                <button
                    onClick={() => { track('browser_stream_started'); setActive(true); }}
                    className="btn btn-primary w-full"
                >
                    <Camera size={16} /> Start Browser Stream
                </button>
            )}
        </Card>
    );
};

const RegenerateModal = ({
    onConfirm,
    onClose,
    isPending,
}: {
    onConfirm: () => void;
    onClose: () => void;
    isPending: boolean;
}) => (
    <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
        onClick={onClose}
    >
        <Card
            className="w-full max-w-sm space-y-5 p-6"
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
        >
            <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                    <h2 className="font-bold text-white">
                        Regenerate stream key?
                    </h2>
                    <p className="text-sm text-slate-400">
                        Your current stream key will be permanently invalidated.
                        Any active broadcast will be cut off immediately. This
                        cannot be undone.
                    </p>
                </div>
                <button
                    onClick={onClose}
                    className="shrink-0 text-slate-400 hover:text-white"
                >
                    <X size={18} />
                </button>
            </div>
            <div className="flex justify-end gap-2">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onClose}
                    disabled={isPending}
                >
                    Cancel
                </Button>
                <Button
                    variant="primary"
                    size="sm"
                    onClick={onConfirm}
                    disabled={isPending}
                >
                    {isPending ? 'Regenerating…' : 'Yes, regenerate'}
                </Button>
            </div>
        </Card>
    </div>
);

export const CreatorDashboard = () => {
    const { isAuthenticated, isLive, slug } = useCurrentUser();
    const channelUrl = slug ? `/channel#${slug}` : '/channel';
    const { data: stream, isLoading } = useStream();
    const {
        mutate: createStream,
        isPending: isCreating,
        error: createError,
    } = useCreateStream();
    const { mutate: regenerateStream, isPending: isRegenerating } =
        useRegenerateStream();
    const [copied, setCopied] = useState<string | null>(null);
    const [showRegenerateModal, setShowRegenerateModal] = useState(false);

    const copy = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        setCopied(label);
        setTimeout(() => setCopied(null), 2000);
        if (label === 'key') track('stream_key_copied');
    };

    if (!isAuthenticated) {
        return (
            <div className="flex items-center justify-center py-20">
                <p className="text-slate-400">
                    Connect your wallet to access your creator dashboard.
                </p>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="border-brand-500 h-8 w-8 animate-spin rounded-full border-2 border-t-transparent" />
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-2xl space-y-6 px-6 py-10">
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">
                        Creator Dashboard
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Paste your stream key into OBS and click Start Streaming
                        — you go live automatically.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <a
                        href={channelUrl}
                        target="_blank"
                        className="btn btn-primary btn-sm flex items-center gap-1.5 text-sm"
                    >
                        <ExternalLink size={15} /> My&nbsp;Stream
                    </a>
                    {isLive && (
                        <a
                            href={channelUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-ghost btn-sm flex items-center gap-1.5 text-sm"
                        >
                            <MonitorPlay size={16} /> View Stream
                        </a>
                    )}
                </div>
            </div>

            {!stream ? (
                <Card className="space-y-4 p-8 text-center">
                    <MonitorPlay className="mx-auto text-slate-500" size={48} />
                    <p className="text-slate-400">
                        You don't have a stream yet. Create one to get your
                        stream key and start broadcasting.
                    </p>
                    {createError && (
                        <p className="text-sm text-rose-400">
                            {createError.message}
                        </p>
                    )}
                    <Button
                        variant="primary"
                        onClick={() => createStream()}
                        disabled={isCreating}
                    >
                        {isCreating ? 'Creating…' : 'Create Stream'}
                    </Button>
                </Card>
            ) : (
                <>
                    <Card className="space-y-5 p-6">
                        <h2 className="flex items-center gap-2 font-bold text-white">
                            <Radio size={18} className="text-rose-400" /> Stream
                            Details
                        </h2>

                        <div>
                            <div className="mb-1 text-xs text-slate-500 uppercase">
                                RTMP Ingest URL
                            </div>
                            <div className="flex items-center gap-2 rounded bg-slate-900 px-3 py-2">
                                <code className="flex-1 font-mono text-sm text-slate-300">
                                    {OBS_INGEST}
                                </code>
                                <button
                                    onClick={() => copy(OBS_INGEST, 'ingest')}
                                    className="text-slate-400 hover:text-white"
                                >
                                    <Copy size={14} />
                                </button>
                            </div>
                            {copied === 'ingest' && (
                                <p className="text-brand-400 mt-1 text-xs">
                                    Copied!
                                </p>
                            )}
                        </div>

                        <div>
                            <div className="mb-1 text-xs text-slate-500 uppercase">
                                Stream Key
                            </div>
                            <div className="flex items-center gap-2 rounded bg-slate-900 px-3 py-2">
                                <code className="flex-1 font-mono text-sm text-slate-300">
                                    {stream.streamKey.slice(0, 8)}
                                    {'•'.repeat(16)}
                                </code>
                                <button
                                    onClick={() =>
                                        copy(stream.streamKey, 'key')
                                    }
                                    className="text-slate-400 hover:text-white"
                                >
                                    <Copy size={14} />
                                </button>
                            </div>
                            {copied === 'key' && (
                                <p className="text-brand-400 mt-1 text-xs">
                                    Copied!
                                </p>
                            )}
                        </div>

                        <div>
                            <div className="mb-1 text-xs text-slate-500 uppercase">
                                Playback ID
                            </div>
                            <div className="flex items-center gap-2 rounded bg-slate-900 px-3 py-2">
                                <code className="flex-1 font-mono text-sm text-slate-300">
                                    {stream.playbackId}
                                </code>
                                <button
                                    onClick={() =>
                                        copy(stream.playbackId, 'playback')
                                    }
                                    className="text-slate-400 hover:text-white"
                                >
                                    <Copy size={14} />
                                </button>
                            </div>
                            {copied === 'playback' && (
                                <p className="text-brand-400 mt-1 text-xs">
                                    Copied!
                                </p>
                            )}
                        </div>

                        <div className="flex justify-end border-t border-slate-800 pt-4">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowRegenerateModal(true)}
                                disabled={isRegenerating}
                            >
                                <RefreshCw size={14} /> Regenerate Key
                            </Button>
                        </div>
                    </Card>

                    <Card className="space-y-3 p-6">
                        <h2 className="flex items-center gap-2 font-bold text-white">
                            <KeyRound size={18} /> OBS Setup
                        </h2>
                        <ol className="list-inside list-decimal space-y-2 text-sm text-slate-400">
                            <li>
                                Open OBS →{' '}
                                <span className="text-white">Settings</span> →{' '}
                                <span className="text-white">Stream</span>
                            </li>
                            <li>
                                Set <span className="text-white">Service</span>{' '}
                                to <span className="text-white">Custom</span>
                            </li>
                            <li>
                                Set <span className="text-white">Server</span>{' '}
                                to{' '}
                                <code className="text-brand-300">
                                    {OBS_INGEST}
                                </code>
                            </li>
                            <li>
                                Paste your{' '}
                                <span className="text-white">Stream Key</span>
                            </li>
                            <li>
                                Click Start Streaming — you go live instantly
                            </li>
                        </ol>
                    </Card>

                    <BrowserStreamCard streamKey={stream.streamKey} />
                </>
            )}

            {showRegenerateModal && (
                <RegenerateModal
                    isPending={isRegenerating}
                    onConfirm={() => {
                        regenerateStream(undefined, {
                            onSuccess: () => setShowRegenerateModal(false),
                        });
                    }}
                    onClose={() => setShowRegenerateModal(false)}
                />
            )}
        </div>
    );
};

export const CreatorDashboardAstro = ({
    activeTab = 'dashboard',
}: {
    activeTab?: string;
}) => (
    <Providers>
        <div className="app">
            <Sidebar activeTab={activeTab} />
            <div className="app-main">
                <Header />
                <main className="content">
                    <CreatorDashboard />
                </main>
            </div>
            <BottomNav activeTab={activeTab} />
        </div>
    </Providers>
);
