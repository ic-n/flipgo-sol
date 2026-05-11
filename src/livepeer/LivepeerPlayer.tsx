import { MonitorOff } from 'lucide-react';

export const LivepeerPlayer = ({ playbackId }: { playbackId: string | null | undefined }) => {
    if (!playbackId) {
        return (
            <div className="flex h-full flex-col items-center justify-center gap-3 bg-gray-950 text-slate-500">
                <MonitorOff size={40} className="opacity-40" />
                <span className="text-sm">Stream offline</span>
            </div>
        );
    }

    return (
        <iframe
            src={`https://lvpr.tv?v=${playbackId}`}
            allowFullScreen
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            frameBorder="0"
            className="h-full w-full"
        />
    );
};
