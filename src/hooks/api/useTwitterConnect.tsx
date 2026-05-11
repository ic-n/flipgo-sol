import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { useCurrentUser } from '../useCurrentUser';

export interface TwitterAccount {
    user_id: string;
    twitter_id: string;
    twitter_username: string;
    twitter_name: string | null;
    profile_image_url: string | null;
    connected_at: string;
}

function randomBase64url(byteLength: number): string {
    const arr = new Uint8Array(byteLength);
    crypto.getRandomValues(arr);
    return btoa(String.fromCharCode(...arr)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

async function sha256Base64url(input: string): Promise<string> {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
    return btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

export const useTwitterConnect = () => {
    const currentUser = useCurrentUser();
    const queryClient = useQueryClient();
    const [isConnecting, setIsConnecting] = useState(false);
    const [connectError, setConnectError] = useState<string | null>(null);
    const codeVerifierRef = useRef('');
    const stateRef = useRef('');

    const { data: twitterAccount = null } = useQuery<TwitterAccount | null>({
        queryKey: ['twitter_account', currentUser.id],
        queryFn: async () => {
            const { data } = await supabase
                .from('twitter_accounts')
                .select('*')
                .eq('user_id', currentUser.id)
                .maybeSingle();
            return data ?? null;
        },
        enabled: !!currentUser.id,
        staleTime: 1000 * 60 * 5,
    });

    const connect = async () => {
        setIsConnecting(true);
        setConnectError(null);

        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) throw new Error('not authenticated');

            const codeVerifier = randomBase64url(32);
            const codeChallenge = await sha256Base64url(codeVerifier);
            const state = randomBase64url(16);
            codeVerifierRef.current = codeVerifier;
            stateRef.current = state;

            const redirectUri = `${window.location.origin}/x-callback`;
            const fnUrl = `${import.meta.env.PUBLIC_SUPABASE_URL}/functions/v1/link-twitter`;
            const headers = {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${session.access_token}`,
            };

            const authUrlResp = await fetch(fnUrl, {
                method: 'POST',
                headers,
                body: JSON.stringify({ action: 'get_auth_url', code_challenge: codeChallenge, state, redirect_uri: redirectUri }),
            });

            if (!authUrlResp.ok) {
                const err = await authUrlResp.json();
                throw new Error(err.error ?? 'Failed to initiate X connection');
            }

            const { authorize_url } = await authUrlResp.json();
            const popup = window.open(authorize_url, 'twitter-oauth', 'width=600,height=700,left=200,top=100');

            await new Promise<void>((resolve, reject) => {
                let settled = false;

                const done = (err?: string) => {
                    if (settled) return;
                    settled = true;
                    clearInterval(pollClosed);
                    clearTimeout(timeoutId);
                    window.removeEventListener('message', handler);
                    if (err) reject(new Error(err));
                    else resolve();
                };

                const handler = async (event: MessageEvent) => {
                    if (event.origin !== window.location.origin) return;
                    if (event.data?.type !== 'x-oauth-callback') return;

                    popup?.close();

                    if (event.data.error) {
                        done(event.data.error === 'cancelled' ? 'Connection cancelled' : event.data.error);
                        return;
                    }

                    if (event.data.state !== stateRef.current) {
                        done('State mismatch — possible CSRF attack');
                        return;
                    }

                    const exchangeResp = await fetch(fnUrl, {
                        method: 'POST',
                        headers,
                        body: JSON.stringify({
                            action: 'exchange',
                            code: event.data.code,
                            code_verifier: codeVerifierRef.current,
                            redirect_uri: redirectUri,
                        }),
                    });

                    if (!exchangeResp.ok) {
                        const err = await exchangeResp.json();
                        done(err.error ?? 'Failed to verify X account');
                        return;
                    }

                    const exchangeData = await exchangeResp.json();
                    if (!currentUser.avatarUrl && exchangeData.profile_image_url) {
                        await supabase
                            .from('users')
                            .update({ avatar_url: exchangeData.profile_image_url })
                            .eq('id', currentUser.id);
                    }

                    await queryClient.invalidateQueries({ queryKey: ['twitter_account', currentUser.id] });
                    await queryClient.invalidateQueries({ queryKey: ['current-user', currentUser.walletAddress] });
                    done();
                };

                window.addEventListener('message', handler);

                const pollClosed = setInterval(() => {
                    if (popup?.closed) done('Connection cancelled');
                }, 500);

                const timeoutId = setTimeout(() => done('Connection timed out'), 5 * 60 * 1000);
            });
        } catch (e) {
            setConnectError(e instanceof Error ? e.message : 'Connection failed');
        } finally {
            setIsConnecting(false);
        }
    };

    const { mutate: disconnect, isPending: isDisconnecting } = useMutation({
        mutationFn: async () => {
            const { error } = await supabase
                .from('twitter_accounts')
                .delete()
                .eq('user_id', currentUser.id);
            if (error) throw new Error(error.message);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['twitter_account', currentUser.id] });
            queryClient.invalidateQueries({ queryKey: ['current-user', currentUser.walletAddress] });
        },
    });

    return {
        twitterAccount,
        isConnected: !!twitterAccount,
        isConnecting,
        isDisconnecting,
        connectError,
        connect,
        disconnect,
    };
};
