import { useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { useCurrentUser } from '../useCurrentUser';

export interface ChatMsg {
    id: string;
    username: string;
    message: string;
    color: string;
    isTip?: boolean;
}

const COLORS = [
    '#96ffae',
    '#7ec4fc',
    '#f5b637',
    '#ef476f',
    '#a78bfa',
    '#34d399',
    '#fb923c',
];

const userColor = (userId: string): string => {
    let h = 0;
    for (let i = 0; i < userId.length; i++)
        h = userId.charCodeAt(i) + ((h << 5) - h);
    return COLORS[Math.abs(h) % COLORS.length];
};

const mapRow = (row: Record<string, any>): ChatMsg => ({
    id: row.id,
    username: (row.metadata as any)?.username ?? 'anon',
    message: row.content,
    color: userColor(row.user_id ?? row.id),
    isTip: row.type === 'tip',
});

export const useChat = (streamOwnerPrivyId: string | null | undefined) => {
    const [messages, setMessages] = useState<ChatMsg[]>([]);
    const [connected, setConnected] = useState(false);
    const chRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

    useEffect(() => {
        if (!streamOwnerPrivyId) return;

        supabase
            .from('chat_messages')
            .select('id, content, metadata, user_id, created_at')
            .eq('stream_owner_privy_id', streamOwnerPrivyId)
            .in('type', ['text', 'tip'])
            .order('created_at', { ascending: true })
            .limit(50)
            .then(({ data }) => {
                if (data) setMessages(data.map(mapRow));
            });

        const ch = supabase
            .channel(`chat:${streamOwnerPrivyId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'chat_messages',
                    filter: `stream_owner_privy_id=eq.${streamOwnerPrivyId}`,
                },
                (payload) => {
                    const t = (payload.new as any).type;
                    if (t !== 'text' && t !== 'tip') return;
                    setMessages((prev) => [
                        ...prev.slice(-99),
                        mapRow(payload.new as any),
                    ]);
                }
            )
            .subscribe((status) => setConnected(status === 'SUBSCRIBED'));

        chRef.current = ch;

        return () => {
            ch.unsubscribe();
            chRef.current = null;
        };
    }, [streamOwnerPrivyId]);

    return { messages, connected };
};

export const useSendMessage = (
    streamOwnerPrivyId: string | null | undefined
) => {
    const currentUser = useCurrentUser();

    return useMutation({
        mutationFn: async (content: string) => {
            if (!streamOwnerPrivyId || !currentUser.supabaseId) return;
            const { error } = await supabase.from('chat_messages').insert({
                stream_owner_privy_id: streamOwnerPrivyId,
                user_id: currentUser.supabaseId,
                content,
                type: 'text',
                metadata: {
                    username: currentUser.username,
                    avatarUrl: currentUser.avatarUrl,
                    wallet_address: currentUser.walletAddress,
                },
            });
            if (error) throw error;
        },
    });
};
