import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

export interface AppSetting {
    key: string;
    value: string;
    description?: string;
}

export function useAppSettings() {
    const queryClient = useQueryClient();

    const { data: settings, isLoading } = useQuery({
        queryKey: ['appSettings'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('app_settings')
                .select('*');

            if (error) throw error;
            return data as AppSetting[];
        }
    });

    const updateSetting = useMutation({
        mutationFn: async ({ key, value }: { key: string; value: string }) => {
            const { error } = await supabase
                .from('app_settings')
                .upsert({ key, value });

            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['appSettings'] });
            toast.success('Paramètre mis à jour');
        },
        onError: (error) => {
            console.error('Error updating setting:', error);
            toast.error('Erreur lors de la mise à jour');
        }
    });



    const getSettingValue = useCallback((key: string, defaultValue: string = '') => {
        return settings?.find(s => s.key === key)?.value || defaultValue;
    }, [settings]);

    return {
        settings,
        isLoading,
        updateSetting,
        getSettingValue
    };
}
