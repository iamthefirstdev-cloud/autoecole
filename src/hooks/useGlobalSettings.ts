import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useGlobalSettings() {
    // Default fallback number
    const DEFAULT_WHATSAPP = '22670121209';
    const DEFAULT_MAP = 'https://maps.google.com';

    const [whatsappNumber, setWhatsappNumber] = useState(DEFAULT_WHATSAPP);
    const [mapUrl, setMapUrl] = useState(DEFAULT_MAP);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const { data } = await supabase
                .from('app_settings')
                .select('key, value')
                .in('key', ['whatsapp_phone', 'map_url']);

            if (data) {
                const wa = data.find(s => s.key === 'whatsapp_phone')?.value;
                const map = data.find(s => s.key === 'map_url')?.value;

                if (wa) setWhatsappNumber(wa);
                if (map) setMapUrl(map);
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
        }
    };

    const getWhatsAppUrl = (message: string = '') => {
        // Strip non-numeric chars for the URL (e.g. spaces, +, -)
        const cleanNumber = whatsappNumber.replace(/[^0-9]/g, '');
        const encodedMessage = encodeURIComponent(message);
        return `https://wa.me/${cleanNumber}?text=${encodedMessage}`;
    };

    return {
        whatsappNumber,
        mapUrl,
        getWhatsAppUrl
    };
}
