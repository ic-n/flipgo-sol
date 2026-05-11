import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export interface DiscoverRow {
    id: string;
    type: 'hero' | 'featured_channel' | 'featured_clip' | 'announcement';
    display_order: number;
    title: string | null;
    subtitle: string | null;
    thumbnail_url: string | null;
    badge_text: string | null;
    badge_variant:
        | 'live'
        | 'warning'
        | 'success'
        | 'danger'
        | 'primary'
        | 'neutral'
        | null;
    cta_label: string | null;
    href: string | null;
    channel_id: string | null;
    clip_id: string | null;
    channel: {
        username: string | null;
        display_name: string | null;
        avatar_url: string | null;
        slug: string | null;
        category: string | null;
        twitter_accounts: { twitter_username: string }[] | null;
    } | null;
    clip: {
        title: string;
        thumbnail_url: string | null;
    } | null;
}

export const useDiscover = () =>
    useQuery<DiscoverRow[]>({
        queryKey: ['discover'],
        queryFn: async () => {
            const now = new Date().toISOString();
            const { data, error } = await supabase
                .from('discover')
                .select(
                    '*, channel:users(username, display_name, avatar_url, slug, category, twitter_accounts(twitter_username)), clip:clips(title, thumbnail_url)'
                )
                .eq('is_active', true)
                .or(`starts_at.is.null,starts_at.lte.${now}`)
                .or(`ends_at.is.null,ends_at.gte.${now}`)
                .order('display_order', { ascending: true });
            if (error) throw error;
            return data ?? [];
        },
        staleTime: 1000 * 60 * 5,
    });
