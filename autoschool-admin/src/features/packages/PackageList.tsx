import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import styles from './PackageList.module.css';
import PackageForm from './PackageForm';
import { ShimmerTable } from '../../components/common/Shimmer';
import ExportButtons from '../../components/common/ExportButtons';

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

export default function PackageList() {
    const [packages, setPackages] = useState<Package[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingPackage, setEditingPackage] = useState<Package | null>(null);
    const [showForm, setShowForm] = useState(false);

    useEffect(() => {
        fetchPackages();
    }, []);

    const fetchPackages = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('packages')
                .select('*')
                .order('display_order', { ascending: true }); // Order by display order

            if (error) throw error;
            setPackages(data || []);
        } catch (error) {
            console.error('Error fetching packages:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (pkg: Package) => {
        setEditingPackage(pkg);
        setShowForm(true);
    };

    const handleCreate = () => {
        setEditingPackage(null);
        setShowForm(true);
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Voulez-vous vraiment supprimer ce tarif ?')) return;

        try {
            const { error } = await supabase.from('packages').delete().eq('id', id);
            if (error) throw error;
            fetchPackages();
        } catch (err: any) {
            console.error('Error deleting package:', err);
            if (err.code === '23503') {
                alert("Impossible de supprimer ce forfait car il est attribué à des élèves. Veuillez plutôt le désactiver.");
            } else {
                alert(`Erreur lors de la suppression: ${err.message || 'Erreur inconnue'}`);
            }
        }
    };

    const handleFormSuccess = () => {
        setShowForm(false);
        setEditingPackage(null);
        fetchPackages();
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Gestion des Tarifs</h1>
                    <p className={styles.subtitle}>Modifiez les offres affichées sur le site vitrine.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <ExportButtons
                        data={packages}
                        title="Liste des Forfaits"
                        fileName="forfaits_autoschool"
                        columns={[
                            { header: 'Nom', key: 'name' },
                            { header: 'Prix', key: 'amount' },
                            { header: 'Actif', key: 'is_active' },
                            { header: 'Populaire', key: 'is_popular' },
                            { header: 'Texte Promo', key: 'promo_text' }
                        ]}
                    />
                    <button className={styles.addButton} onClick={handleCreate}>
                        <span>➕</span> Ajouter une Offre
                    </button>
                </div>
            </div>

            {loading ? (
                <ShimmerTable rows={3} />
            ) : (
                <div className={styles.grid}>
                    {packages.map((pkg) => (
                        <div key={pkg.id} className={`${styles.card} ${pkg.is_popular ? styles.popular : ''} ${!pkg.is_active ? styles.inactive : ''}`}>
                            <div className={styles.cardHeader}>
                                {pkg.is_popular && <span className={styles.badge}>Populaire</span>}
                                {!pkg.is_active && <span className={styles.badgeInactive}>Inactif</span>}
                                {pkg.promo_text && <span className={styles.badgePromo}>{pkg.promo_text}</span>}
                                <h3 className={styles.cardTitle}>{pkg.name}</h3>
                            </div>

                            <div className={styles.priceSection}>
                                {pkg.old_price && <span className={styles.oldPrice}>{pkg.old_price.toLocaleString()} FCFA</span>}
                                <span className={styles.price}>{pkg.amount.toLocaleString()} FCFA</span>
                            </div>

                            <ul className={styles.featureList}>
                                {Array.isArray(pkg.features) && pkg.features.slice(0, 4).map((feat, i) => (
                                    <li key={i}>{feat}</li>
                                ))}
                                {Array.isArray(pkg.features) && pkg.features.length > 4 && (
                                    <li style={{ fontStyle: 'italic', color: '#6b7280' }}>+ {pkg.features.length - 4} autres...</li>
                                )}
                            </ul>

                            <div className={styles.actions}>
                                <button type="button" className={styles.editBtn} onClick={(e) => { e.stopPropagation(); handleEdit(pkg); }}>Modifier</button>
                                <button type="button" className={styles.deleteBtn} onClick={(e) => { e.stopPropagation(); handleDelete(pkg.id); }}>Supprimer</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showForm && (
                <PackageForm
                    onClose={() => setShowForm(false)}
                    onSuccess={handleFormSuccess}
                    initialData={editingPackage}
                />
            )}
        </div>
    );
}
