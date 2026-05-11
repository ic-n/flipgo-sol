import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export interface LeaderboardRow {
    user_id: string;
    rank: number;
    total_pnl_usd: number;
    win_rate: number;
    total_volume_usd: number;
    updated_at: string;
    user: {
        username: string | null;
        display_name: string | null;
        avatar_url: string | null;
        slug: string | null;
        wallet_address: string;
        twitter_accounts: { twitter_username: string }[] | null;
    } | null;
}

export const useLeaderboard = (limit = 50) =>
    useQuery<LeaderboardRow[]>({
        queryKey: ['leaderboard', limit],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('leaderboard_entries')
                .select(
                    '*, user:users(username, display_name, avatar_url, slug, wallet_address, twitter_accounts(twitter_username))'
                )
                .order('rank', { ascending: true })
                .limit(limit);
            if (error) throw error;
            return data ?? [];
        },
        staleTime: 1000 * 60 * 5,
    });
