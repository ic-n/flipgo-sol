type HjEventName =
    | 'wallet_connect_initiated'
    | 'wallet_disconnected'
    | 'stream_created'
    | 'stream_key_copied'
    | 'browser_stream_started'
    | 'followed'
    | 'unfollowed'
    | 'tip_sent';

declare global {
    interface Window {
        hj?: (command: 'event', eventName: string) => void;
    }
}

export const track = (event: HjEventName): void => {
    try {
        window.hj?.('event', event);
    } catch {
        console.log('failed to emit event to HJ');
    }
};
