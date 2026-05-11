import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export interface FeaturedVault {
    vault_address: string;
    label: string;
    category: 'system' | 'featured';
    display_order: number;
}

export const useFeaturedVaults = () =>
    useQuery<FeaturedVault[]>({
        queryKey: ['featured-vaults'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('featured_vaults')
                .select('*')
                .order('display_order', { ascending: true });
            if (error) throw error;
            return data;
        },
        staleTime: Infinity,
    });
