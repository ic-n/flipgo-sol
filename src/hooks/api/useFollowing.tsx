import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { useCurrentUser } from '../useCurrentUser';
import type { FollowingUser } from '../../components/demo/types';
import { track } from '../../lib/analytics';

type FollowRow = {
    following_id: string;
    followed_user: {
        id: string;
        username: string | null;
        display_name: string | null;
        avatar_url: string | null;
        is_live: boolean;
        twitter_accounts: { twitter_username: string }[] | null;
    } | null;
};

function toFollowingUser(row: FollowRow): FollowingUser | null {
    const u = row.followed_user;
    if (!u) return null;
    return {
        id: u.id,
        username: u.username ?? u.display_name ?? 'Unknown',
        avatarUrl: u.avatar_url ?? '/logo2.png',
        twitterUsername: u.twitter_accounts?.[0]?.twitter_username ?? null,
        isLive: u.is_live,
        viewers: 0, // LIVEPEER — not yet wired
    };
}

export const useFollowing = () => {
    const { supabaseId } = useCurrentUser();

    return useQuery({
        queryKey: ['following', supabaseId],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('follows')
                .select(
                    'following_id, followed_user:users!following_id(id, username, display_name, avatar_url, is_live, twitter_accounts(twitter_username))'
                )
                .eq('follower_id', supabaseId!);
            if (error) throw error;
            return (data as FollowRow[]).flatMap((r) => {
                const u = toFollowingUser(r);
                return u ? [u] : [];
            });
        },
        enabled: !!supabaseId,
        staleTime: 1000 * 60 * 5,
    });
};

export const useToggleFollow = (targetUserId: string) => {
    const queryClient = useQueryClient();
    const { supabaseId } = useCurrentUser();

    return useMutation({
        mutationFn: async ({ isFollowing }: { isFollowing: boolean }) => {
            if (!supabaseId) throw new Error('Not authenticated');
            if (isFollowing) {
                const { error } = await supabase
                    .from('follows')
                    .delete()
                    .eq('follower_id', supabaseId)
                    .eq('following_id', targetUserId);
                if (error) throw error;
            } else {
                const { error } = await supabase.from('follows').insert({
                    follower_id: supabaseId,
                    following_id: targetUserId,
                });
                if (error) throw error;
            }
        },
        onSuccess: (_, { isFollowing }) => {
            track(isFollowing ? 'unfollowed' : 'followed');
            queryClient.invalidateQueries({
                queryKey: ['following', supabaseId],
            });
        },
    });
};
