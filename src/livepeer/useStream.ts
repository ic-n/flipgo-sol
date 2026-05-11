import { usePhantom } from '@phantom/react-sdk';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { track } from '../lib/analytics';

const EDGE_FN_URL = `${import.meta.env.PUBLIC_SUPABASE_URL}/functions/v1/manage-stream`;
const SUPABASE_ANON_KEY = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string;

export interface StreamData {
    streamKey: string;
    playbackId: string;
}

const getSupabaseToken = async (): Promise<string | null> => {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token ?? null;
};

export const useStream = () => {
    const { isConnected } = usePhantom();

    return useQuery<StreamData | null>({
        queryKey: ['livepeer-stream'],
        queryFn: async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return null;
            const { data, error } = await supabase
                .from('users')
                .select('livepeer_stream_key, livepeer_playback_id')
                .eq('supabase_auth_id', user.id)
                .maybeSingle();
            if (error || !data?.livepeer_stream_key) return null;
            return { streamKey: data.livepeer_stream_key, playbackId: data.livepeer_playback_id };
        },
        enabled: isConnected,
        staleTime: 0,
        gcTime: 0,
    });
};

export const useCreateStream = () => {
    const queryClient = useQueryClient();

    return useMutation<StreamData, Error>({
        mutationFn: async () => {
            const token = await getSupabaseToken();
            if (!token) throw new Error('Not authenticated');
            const res = await fetch(EDGE_FN_URL, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                    apikey: SUPABASE_ANON_KEY,
                    'Content-Type': 'application/json',
                },
            });
            if (!res.ok) {
                const body = await res.json().catch(() => ({}));
                throw new Error(body.error ?? `Create stream failed: ${res.status}`);
            }
            return res.json();
        },
        onSuccess: (data) => {
            track('stream_created');
            queryClient.setQueryData(['livepeer-stream'], data);
            queryClient.invalidateQueries({ queryKey: ['channel'] });
            queryClient.invalidateQueries({ queryKey: ['current-user'] });
        },
    });
};

export const useRegenerateStream = () => {
    const queryClient = useQueryClient();

    return useMutation<StreamData, Error>({
        mutationFn: async () => {
            const token = await getSupabaseToken();
            if (!token) throw new Error('Not authenticated');
            await fetch(EDGE_FN_URL, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}`, apikey: SUPABASE_ANON_KEY },
            });
            const res = await fetch(EDGE_FN_URL, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                    apikey: SUPABASE_ANON_KEY,
                    'Content-Type': 'application/json',
                },
            });
            if (!res.ok) {
                const body = await res.json().catch(() => ({}));
                throw new Error(body.error ?? `Regenerate failed: ${res.status}`);
            }
            return res.json();
        },
        onSuccess: (data) => {
            queryClient.setQueryData(['livepeer-stream'], data);
            queryClient.invalidateQueries({ queryKey: ['channel'] });
            queryClient.invalidateQueries({ queryKey: ['current-user'] });
        },
    });
};
