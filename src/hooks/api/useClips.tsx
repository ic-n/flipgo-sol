import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export interface ClipRow {
    id: string;
    user_id: string;
    title: string;
    thumbnail_url: string | null;
    playback_id: string | null;
    duration_seconds: number | null;
    view_count: number;
    created_at: string;
    user: {
        username: string | null;
        display_name: string | null;
        avatar_url: string | null;
        slug: string | null;
        twitter_accounts: { twitter_username: string }[] | null;
    } | null;
}

export const useTrendingClips = (limit = 4) =>
    useQuery<ClipRow[]>({
        queryKey: ['clips', 'trending', limit],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('clips')
                .select(
                    '*, user:users(username, display_name, avatar_url, slug, twitter_accounts(twitter_username))'
                )
                .eq('is_published', true)
                .order('view_count', { ascending: false })
                .limit(limit);
            if (error) throw error;
            return data ?? [];
        },
        staleTime: 1000 * 60 * 5,
    });

export const useChannelClips = (userId: string | null | undefined) =>
    useQuery<ClipRow[]>({
        queryKey: ['clips', 'channel', userId],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('clips')
                .select(
                    '*, user:users(username, display_name, avatar_url, slug, twitter_accounts(twitter_username))'
                )
                .eq('user_id', userId!)
                .eq('is_published', true)
                .order('created_at', { ascending: false });
            if (error) throw error;
            return data ?? [];
        },
        staleTime: 1000 * 60 * 5,
        enabled: !!userId,
    });
