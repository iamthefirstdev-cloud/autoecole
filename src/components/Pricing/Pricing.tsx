import { useState, useEffect } from 'react';
import { useGlobalSettings } from '../../hooks/useGlobalSettings';
import styles from './Pricing.module.css';
import { supabase } from '../../lib/supabase';

// Define the Package type locally if not shared yet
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

const Pricing = () => {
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
            // Fallback to empty or mock data if needed, but for now we expect data
        } finally {
            setLoading(false);
        }
    };

    const formatPrice = (amount: number) => {
        return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
    };

    if (loading) {
        return (
            <section className={styles.section} id="tarifs">
                <div className={`container ${styles.container}`}>
                    <h2 className={styles.heading}>Nos Formules Adaptées</h2>
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
                        Chargement des tarifs...
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className={styles.section} id="tarifs">
            <div className={`container ${styles.container}`}>
                <h2 className={styles.heading}>Nos Formules Adaptées</h2>

                <div className={styles.grid}>
                    {plans.map((plan, index) => (
                        <div key={index} className={`${styles.card} ${plan.is_popular ? styles.popular : ''}`}>
                            {plan.is_popular && <div className={styles.badge}>Meilleure offre</div>}
                            {!plan.is_popular && plan.promo_text && <div className={styles.savingsBadge}>{plan.promo_text}</div>}

                            <div className={styles.header}>
                                <span className={styles.academyName}>{plan.name}</span>
                            </div>

                            <div className={styles.priceContainer}>
                                {plan.old_price && <span className={styles.crossedPrice}>{formatPrice(plan.old_price)}</span>}
                                <div className={styles.currentPrice}>
                                    Débutez aujourd'hui avec {formatPrice(plan.amount)}
                                </div>
                                <p className={styles.scarcity}>Places limitées cette semaine</p>
                            </div>

                            <button
                                className={styles.ctaButton}
                                onClick={() => {
                                    const message = `Bonjour, je souhaite m'inscrire au forfait : *${plan.name}* (${formatPrice(plan.amount)}).`;
                                    window.open(getWhatsAppUrl(message), '_blank');
                                }}
                            >
                                {plan.button_text || 'Commencer'}
                            </button>

                            <ul className={styles.features}>
                                {Array.isArray(plan.features) && plan.features.map((feature, i) => (
                                    <li key={i}>✓ {feature}</li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Pricing;
