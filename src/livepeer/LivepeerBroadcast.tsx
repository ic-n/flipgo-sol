export const LivepeerBroadcast = ({ streamKey }: { streamKey: string }) => (
    <iframe
        src={`https://lvpr.tv/broadcast/${streamKey}`}
        allowFullScreen
        allow="autoplay; camera; microphone; display-capture; encrypted-media; fullscreen; picture-in-picture"
        frameBorder="0"
        className="aspect-video w-full rounded bg-black"
    />
);
