import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export interface Coin {
    address: string;
    symbol: string;
    name: string;
    decimals: number;
    chain_id: number;
    logo_uri: string;
}

export const useCoins = () =>
    useQuery<Coin[]>({
        queryKey: ['coins'],
        queryFn: async () => {
            const { data, error } = await supabase.from('coins').select('*');
            if (error) throw error;
            return data;
        },
        staleTime: Infinity,
    });
