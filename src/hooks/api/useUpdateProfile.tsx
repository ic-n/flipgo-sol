import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { useCurrentUser } from '../useCurrentUser';

export interface UpdateProfileInput {
    display_name?: string;
    username?: string;
    bio?: string;
    avatar_url?: string;
    slug?: string;
    stream_title?: string;
    category?: string;
    language?: string;
}

const toSlug = (s: string) =>
    s
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 30);

const friendlyError = (msg: string): string => {
    if (msg.includes('users_username_key')) return 'username taken';
    if (msg.includes('users_slug_key')) return 'URL handle taken';
    return msg;
};

export const useUpdateProfile = () => {
    const queryClient = useQueryClient();
    const { walletAddress } = useCurrentUser();

    return useMutation<void, Error, UpdateProfileInput>({
        mutationFn: async (input) => {
            const {
                data: { session },
            } = await supabase.auth.getSession();
            if (!session) throw new Error('not authenticated');

            const updates: Record<string, string> = {};

            if (input.display_name?.trim())
                updates.display_name = input.display_name.trim().slice(0, 50);
            if (input.bio !== undefined)
                updates.bio = input.bio.trim().slice(0, 300);
            if (input.avatar_url?.trim())
                updates.avatar_url = input.avatar_url.trim().slice(0, 500);

            if (input.username?.trim()) {
                updates.username = input.username.trim().slice(0, 30);
                if (!input.slug) updates.slug = toSlug(updates.username);
            }

            if (input.slug?.trim()) {
                const slug = toSlug(input.slug);
                if (!slug) throw new Error('invalid URL handle');
                updates.slug = slug;
            }

            if (input.stream_title !== undefined)
                updates.stream_title = input.stream_title.trim().slice(0, 100);
            if (input.category !== undefined)
                updates.category = input.category.trim().slice(0, 50);
            if (input.language !== undefined)
                updates.language = input.language.trim().slice(0, 50);

            if (Object.keys(updates).length === 0)
                throw new Error('nothing to update');

            const { error } = await supabase
                .from('users')
                .update(updates)
                .eq('supabase_auth_id', session.user.id);

            if (error) throw new Error(friendlyError(error.message));
        },
        onSuccess: () => {
            if (walletAddress)
                queryClient.invalidateQueries({
                    queryKey: ['current-user', walletAddress],
                });
        },
    });
};
