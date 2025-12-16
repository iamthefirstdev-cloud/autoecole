import { useState, useEffect } from 'react';
import { useGlobalSettings } from '../../hooks/useGlobalSettings';
import styles from './Promo.module.css';
import { supabase } from '../../lib/supabase';

interface Package {
    id: string;
    name: string;
    amount: number;
    description?: string;
    is_active: boolean;
    features: string[];
    is_popular: boolean;
    promo_text?: string;
    button_text?: string;
    display_order: number;
    old_price?: number;
}

const Promo = () => {
    const { getWhatsAppUrl } = useGlobalSettings();
    const [plans, setPlans] = useState<Package[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPackages();
    }, []);

    const fetchPackages = async () => {
        try {
            const { data, error } = await supabase
                .from('packages')
                .select('*')
                .eq('is_active', true)
                .order('display_order', { ascending: true });

            if (error) throw error;
            setPlans(data || []);
        } catch (error) {
            console.error('Error fetching packages:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatPrice = (amount: number) => {
        return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
    };

    return (
        <div className={styles.promoPage}>
            <div className={`container ${styles.container}`}>
                <h1 className={styles.title}>Promotions Exclusives</h1>
                <p className={styles.subtitle}>Profitez de nos offres limitées Prestige Auto École</p>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: 'white' }}>
                        Chargement des offres...
                    </div>
                ) : (
                    <div className={styles.promoGrid}>
                        {plans.map((plan) => (
                            <div key={plan.id} className={`${styles.promoCard} ${plan.is_popular ? styles.featured : ''}`}>
                                {plan.promo_text ? (
                                    <div className={styles.badge}>{plan.promo_text}</div>
                                ) : plan.is_popular ? (
                                    <div className={styles.badge}>Meilleure Offre</div>
                                ) : null}

                                <h3>{plan.name}</h3>

                                {plan.old_price && (
                                    <p className={styles.oldPrice}>{formatPrice(plan.old_price)}</p>
                                )}

                                <p className={styles.newPrice}>
                                    Débutez aujourd'hui avec {formatPrice(plan.amount)}
                                </p>

                                <ul className={styles.features}>
                                    {Array.isArray(plan.features) && plan.features.map((feature, i) => (
                                        <li key={i}>✓ {feature}</li>
                                    ))}
                                </ul>

                                <button
                                    className={styles.ctaBtn}
                                    onClick={() => {
                                        const message = `Bonjour, je souhaite profiter de l'offre : *${plan.name}* (${formatPrice(plan.amount)}).`;
                                        window.open(getWhatsAppUrl(message), '_blank');
                                    }}
                                >
                                    {plan.button_text || "Profiter de l'offre"}
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                <div className={styles.urgency}>
                    <p>⏰ Offres valables jusqu'au 31 décembre 2024 - Places limitées</p>
                </div>
            </div>
        </div>
    );
};

export default Promo;
