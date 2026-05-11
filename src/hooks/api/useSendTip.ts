import { useEthereum } from '@phantom/react-sdk';
import { useMutation } from '@tanstack/react-query';
import { parseEther } from 'viem';
import { supabase } from '../../lib/supabase';
import { useCurrentUser } from '../useCurrentUser';
import { track } from '../../lib/analytics';

export interface TipInput {
    recipientId: string;
    recipientAddress: string;
    recipientPrivyId: string;
    amount: number;
    emoji?: string;
}

export const useSendTip = () => {
    const { ethereum } = useEthereum();
    const currentUser = useCurrentUser();

    return useMutation({
        onSuccess: () => track('tip_sent'),
        mutationFn: async ({ recipientId, recipientAddress, recipientPrivyId, amount, emoji }: TipInput) => {
            if (!ethereum) throw new Error('Ethereum wallet not available');

            const result = await ethereum.sendTransaction({
                to: recipientAddress,
                value: parseEther(amount.toString()).toString(),
            });

            await supabase.from('tips').insert({
                tipper_user_id: currentUser.supabaseId,
                recipient_user_id: recipientId,
                amount_hype: amount,
                emoji: emoji ?? null,
                tx_hash: result.hash,
            });

            const content = emoji
                ? `tipped ${amount} HYPE ${emoji}`
                : `tipped ${amount} HYPE`;

            await supabase.from('chat_messages').insert({
                stream_owner_privy_id: recipientPrivyId,
                user_id: currentUser.supabaseId,
                content,
                type: 'tip',
                metadata: {
                    username: currentUser.username,
                    amount,
                    emoji: emoji ?? null,
                },
            });
        },
    });
};
