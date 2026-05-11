import { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from './UIKit';
import { useSendTip } from '../hooks/api/useSendTip';
import type { ChannelRow } from '../hooks/api/useChannel';

const PRESETS = [0.1, 0.25, 0.5];
const EMOJIS = ['🔥', '💎', '🚀'];

interface TipModalProps {
    channel: ChannelRow;
    onClose: () => void;
}

export const TipModal = ({ channel, onClose }: TipModalProps) => {
    const [amount, setAmount] = useState<number | null>(null);
    const [customInput, setCustomInput] = useState('');
    const [emoji, setEmoji] = useState<string | null>(null);
    const { mutate: sendTip, isPending, isSuccess, isError } = useSendTip();

    const resolvedAmount = amount ?? (customInput ? parseFloat(customInput) : null);
    const canSend = resolvedAmount != null && resolvedAmount > 0 && !!channel.wallet_address && !!channel.id && !!channel.privy_user_id;

    const handleSend = () => {
        if (!canSend) return;
        sendTip(
            {
                recipientId: channel.id,
                recipientAddress: channel.wallet_address!,
                recipientPrivyId: channel.privy_user_id,
                amount: resolvedAmount!,
                emoji: emoji ?? undefined,
            },
            { onSuccess: onClose }
        );
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
            <div className="card w-full max-w-sm space-y-5 p-5">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-bold uppercase tracking-wider text-slate-400">
                        Tip {channel.display_name ?? channel.username}
                    </span>
                    <button onClick={onClose} className="text-slate-500 hover:text-white">
                        <X size={18} />
                    </button>
                </div>

                <div className="flex gap-2">
                    {PRESETS.map((p) => (
                        <button
                            key={p}
                            onClick={() => { setAmount(p); setCustomInput(''); }}
                            className={`flex-1 rounded-xl border py-2 text-sm font-bold transition-colors ${
                                amount === p && !customInput
                                    ? 'border-brand-400 text-brand-400 bg-brand-400/10'
                                    : 'border-slate-700 text-slate-300 hover:border-slate-500'
                            }`}
                        >
                            {p} HYPE
                        </button>
                    ))}
                </div>

                <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Custom amount (HYPE)"
                    className="chat-input"
                    value={customInput}
                    onChange={(e) => { setCustomInput(e.target.value); setAmount(null); }}
                />

                <div className="flex gap-3">
                    {EMOJIS.map((e) => (
                        <button
                            key={e}
                            onClick={() => setEmoji(emoji === e ? null : e)}
                            className={`flex-1 rounded-xl border py-2 text-xl transition-colors ${
                                emoji === e
                                    ? 'border-brand-400 bg-brand-400/10'
                                    : 'border-slate-700 hover:border-slate-500'
                            }`}
                        >
                            {e}
                        </button>
                    ))}
                </div>

                {isError && (
                    <p className="text-xs text-rose-400">Transaction failed. Please try again.</p>
                )}

                <Button
                    variant="primary"
                    size="md"
                    className="w-full"
                    disabled={!canSend || isPending || isSuccess}
                    onClick={handleSend}
                >
                    {isPending ? 'Confirm in wallet…' : `Send${resolvedAmount ? ` ${resolvedAmount} HYPE` : ''}${emoji ? ` ${emoji}` : ''}`}
                </Button>
            </div>
        </div>
    );
};
