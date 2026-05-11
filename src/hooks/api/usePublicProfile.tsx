import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export interface PublicProfile {
    id: string;
    privyUserId: string;
    walletAddress: string;
    username: string;
    displayName: string | null;
    avatarUrl: string;
    twitterUsername: string | null;
    bio: string | null;
    isLive: boolean;
    joinDate: string | null;
    rank: number | null;
    followerCount: number;
    slug: string | null;
}

const isWalletAddress = (s: string) => /^0x[0-9a-fA-F]{40}$/.test(s);

export const usePublicProfile = (slug: string) =>
    useQuery<PublicProfile | null>({
        queryKey: ['public-profile', slug],
        queryFn: async () => {
            if (!slug) return null;

            const column = isWalletAddress(slug) ? 'wallet_address' : 'slug';

            const { data, error } = await supabase
                .from('users')
                .select(
                    'id, privy_user_id, wallet_address, username, display_name, avatar_url, bio, is_live, rank, slug, created_at, social_links, followers:follows!following_id(count), twitter_accounts(twitter_username)'
                )
                .eq(column, slug)
                .maybeSingle();

            if (error) throw error;
            if (!data) return null;

            const joinDate = data.created_at
                ? new Date(data.created_at).toLocaleDateString('en-US', {
                      month: 'long',
                      year: 'numeric',
                  })
                : null;

            const followerCount =
                (data.followers as { count: number }[] | null)?.[0]?.count ?? 0;

            return {
                id: data.id,
                privyUserId: data.privy_user_id,
                walletAddress: data.wallet_address ?? '',
                twitterUsername: (data as any).twitter_accounts?.[0]?.twitter_username ?? (data as any).social_links?.twitter ?? null,
                username:
                    data.username ??
                    data.display_name ??
                    data.wallet_address?.slice(0, 8) ??
                    'Unknown',
                displayName: data.display_name,
                avatarUrl: data.avatar_url ?? '/logo2.png',
                bio: data.bio,
                isLive: data.is_live,
                joinDate: joinDate ? `Joined ${joinDate}` : null,
                rank: (data as any).rank ?? null,
                followerCount,
                slug: data.slug,
            };
        },
        enabled: !!slug,
        staleTime: 1000 * 60 * 2,
    });
