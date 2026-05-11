import { usePhantom, useAccounts, AddressType } from '@phantom/react-sdk';
import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';

export interface CurrentUser {
    id: string;
    username: string;
    avatarUrl: string;
    twitterUsername: string | null;
    walletAddress: string | null;
    evmAddress: string | null;
    supabaseId: string | null;
    displayName: string | null;
    bio: string | null;
    slug: string | null;
    streamTitle: string | null;
    language: string | null;
    category: string | null;
    joinDate: string | null;
    rank: number | null;
    isLive: boolean;
    isAuthenticated: boolean;
}

const authInFlight = new Set<string>();

const getFakeAddress = () =>
    typeof window !== 'undefined'
        ? localStorage.getItem('fakeaddress') || null
        : null;

export const useCurrentUser = (): CurrentUser => {
    const { isConnected } = usePhantom();
    const accounts = useAccounts();
    const queryClient = useQueryClient();

    const fakeAddress = getFakeAddress();
    const solanaAddress = accounts?.find(a => a.addressType === AddressType.solana)?.address ?? null;
    const evmAddress = accounts?.find(a => a.addressType === AddressType.ethereum)?.address ?? null;
    const walletAddress = fakeAddress ?? solanaAddress;

    useEffect(() => {
        if (fakeAddress) return;
        if (!isConnected || !walletAddress) return;
        if (authInFlight.has(walletAddress)) return;

        authInFlight.add(walletAddress);

        (async () => {
            const {
                data: { session },
            } = await supabase.auth.getSession();
            const emailForWallet = `${walletAddress.toLowerCase()}@flipgo.xyz`;
            const isEmailSession = session?.user?.email === emailForWallet;

            if (!session) {
                const { error } = await supabase.auth.signInAnonymously();
                if (error) {
                    console.error(
                        '[useCurrentUser] signInAnonymously failed — enable Anonymous auth in Supabase Dashboard → Authentication → Sign In Methods → Anonymous',
                        error.message
                    );
                    return;
                }
            }

            const { data, error: upsertError } =
                await supabase.functions.invoke('upsert-user', {
                    body: { wallet_address: walletAddress },
                });

            if (upsertError) {
                console.error('[useCurrentUser] upsert-user failed', upsertError.message);
                return;
            }

            if (data?.token_hash && !isEmailSession) {
                const { error: otpError } = await supabase.auth.verifyOtp({
                    token_hash: data.token_hash,
                    type: 'magiclink',
                });
                if (otpError) {
                    console.error('[useCurrentUser] verifyOtp failed', otpError.message);
                }
            }

            queryClient.invalidateQueries({ queryKey: ['current-user', walletAddress] });
        })().finally(() => authInFlight.delete(walletAddress));
    }, [isConnected, walletAddress, fakeAddress]);

    const { data: dbUser } = useQuery({
        queryKey: ['current-user', fakeAddress ?? walletAddress],
        queryFn: async () => {
            const addr = fakeAddress ?? walletAddress;
            if (!addr) return null;
            const { data } = await supabase
                .from('users')
                .select(
                    'id, wallet_address, username, display_name, avatar_url, bio, slug, stream_title, language, category, is_live, rank, created_at, social_links, twitter_accounts(twitter_username)'
                )
                .eq('wallet_address', addr)
                .maybeSingle();
            return data;
        },
        enabled: !!(fakeAddress || walletAddress),
        staleTime: 1000 * 60 * 5,
    });

    if (!fakeAddress && (!isConnected || !walletAddress)) {
        return {
            id: '',
            username: '',
            avatarUrl: '',
            twitterUsername: null,
            walletAddress: null,
            evmAddress: null,
            supabaseId: null,
            displayName: null,
            bio: null,
            slug: null,
            streamTitle: null,
            language: null,
            category: null,
            joinDate: null,
            rank: null,
            isLive: false,
            isAuthenticated: false,
        };
    }

    const addr = walletAddress!;
    const shortAddr = `${addr.slice(0, 4)}...${addr.slice(-4)}`;

    const joinDate = dbUser?.created_at
        ? new Date(dbUser.created_at).toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
          })
        : null;

    return {
        id: dbUser?.id ?? walletAddress ?? '',
        username: dbUser?.username ?? dbUser?.display_name ?? shortAddr,
        avatarUrl: dbUser?.avatar_url ?? '',
        twitterUsername: (dbUser as any)?.twitter_accounts?.[0]?.twitter_username ?? (dbUser as any)?.social_links?.twitter ?? null,
        walletAddress: addr,
        evmAddress,
        supabaseId: dbUser?.id ?? null,
        displayName: dbUser?.display_name ?? null,
        bio: dbUser?.bio ?? null,
        slug: dbUser?.slug ?? null,
        streamTitle: dbUser?.stream_title ?? null,
        language: dbUser?.language ?? null,
        category: dbUser?.category ?? null,
        joinDate: joinDate ? `Joined ${joinDate}` : null,
        rank: dbUser?.rank ?? null,
        isLive: dbUser?.is_live ?? false,
        isAuthenticated: true,
    };
};
