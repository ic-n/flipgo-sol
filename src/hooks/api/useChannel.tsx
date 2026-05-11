import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

const CHANNEL_FIELDS =
    'id, privy_user_id, username, display_name, avatar_url, bio, slug, stream_title, category, language, social_links, livepeer_playback_id, is_live, wallet_address, created_at, twitter_accounts(twitter_username)' as const;

export type ChannelRow = {
    id: string;
    privy_user_id: string;
    username: string | null;
    display_name: string | null;
    avatar_url: string | null;
    twitter_accounts: { twitter_username: string }[] | null;
    bio: string | null;
    slug: string | null;
    stream_title: string | null;
    category: string | null;
    language: string;
    social_links: Record<string, string>;
    livepeer_playback_id: string | null;
    is_live: boolean;
    wallet_address: string | null;
    created_at: string;
};

export const useChannel = (slug: string | null | undefined) =>
    useQuery({
        queryKey: ['channel', slug],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('users')
                .select(CHANNEL_FIELDS)
                .eq('slug', slug!)
                .single();
            if (error) throw error;
            return data as ChannelRow;
        },
        enabled: !!slug,
        staleTime: 1000 * 15,
    });

export const useLiveChannels = () =>
    useQuery({
        queryKey: ['live-channels'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('users')
                .select(
                    'id, username, display_name, avatar_url, slug, stream_title, category, livepeer_playback_id, wallet_address, is_live'
                )
                .eq('is_live', true);
            if (error) throw error;
            return (data ?? []) as Pick<
                ChannelRow,
                | 'id'
                | 'username'
                | 'display_name'
                | 'avatar_url'
                | 'slug'
                | 'stream_title'
                | 'category'
                | 'livepeer_playback_id'
                | 'wallet_address'
                | 'is_live'
            >[];
        },
        staleTime: 1000 * 30,
    });
