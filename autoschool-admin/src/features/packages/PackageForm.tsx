import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import styles from './PackageForm.module.css';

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

interface PackageFormProps {
    onClose: () => void;
    onSuccess: () => void;
    initialData?: Package | null;
}

export default function PackageForm({ onClose, onSuccess, initialData }: PackageFormProps) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState<Partial<Package>>({
        name: '',
        amount: 0,
        description: '',
        is_active: true,
        features: [],
        is_popular: false,
        promo_text: '',
        button_text: 'Commencer',
        display_order: 0,
        old_price: undefined
    });

    const [newFeature, setNewFeature] = useState('');

    useEffect(() => {
        if (initialData) {
            setFormData({
                ...initialData,
                features: Array.isArray(initialData.features) ? initialData.features : []
            });
        }
    }, [initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const value = e.target.type === 'checkbox'
            ? (e.target as HTMLInputElement).checked
            : e.target.value;

        setFormData(prev => ({
            ...prev,
            [e.target.name]: value
        }));
    };

    const handleAddFeature = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newFeature.trim()) return;

        setFormData(prev => ({
            ...prev,
            features: [...(prev.features || []), newFeature.trim()]
        }));
        setNewFeature('');
    };

    const handleRemoveFeature = (index: number) => {
        setFormData(prev => ({
            ...prev,
            features: (prev.features || []).filter((_, i) => i !== index)
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Not authenticated');

            const payload = {
                name: formData.name,
                amount: Number(formData.amount),
                description: formData.description,
                is_active: formData.is_active,
                features: formData.features,
                is_popular: formData.is_popular,
                promo_text: formData.promo_text || null,
                button_text: formData.button_text,
                display_order: Number(formData.display_order),
                old_price: formData.old_price ? Number(formData.old_price) : null
            };

            if (initialData) {
                const { error } = await supabase
                    .from('packages')
                    .update(payload)
                    .eq('id', initialData.id);
                if (error) throw error;
            } else {
                const { error } = await supabase
                    .from('packages')
                    .insert([payload]);
                if (error) throw error;
            }

            onSuccess();
            onClose();
        } catch (error) {
            console.error('Error saving package:', error);
            alert('Erreur lors de l\'enregistrement');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.modal} onClick={onClose}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h2 className={styles.modalTitle}>
                        {initialData ? 'Modifier l\'Offre' : 'Créer une Offre'}
                    </h2>
                    <button className={styles.closeButton} onClick={onClose}>✕</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className={styles.modalBody}>
                        {/* Basic Info */}
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Titre de l'offre</label>
                            <input
                                type="text"
                                name="name"
                                className={styles.input}
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="Ex: Permis Poids Léger"
                            />
                        </div>

                        <div className={styles.formRow}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Prix Actuel (FCFA)</label>
                                <input
                                    type="number"
                                    name="amount"
                                    className={styles.input}
                                    value={formData.amount}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Ancien Prix (Barré)</label>
                                <input
                                    type="number"
                                    name="old_price"
                                    className={styles.input}
                                    value={formData.old_price || ''}
                                    onChange={handleChange}
                                    placeholder="Optionnel"
                                />
                            </div>
                        </div>

                        <div className={styles.formRow}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>
                                    <input
                                        type="checkbox"
                                        name="is_popular"
                                        checked={formData.is_popular}
                                        onChange={handleChange}
                                        style={{ marginRight: '0.5rem' }}
                                    />
                                    Marquer comme "Populaire"
                                </label>
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>
                                    <input
                                        type="checkbox"
                                        name="is_active"
                                        checked={formData.is_active}
                                        onChange={handleChange}
                                        style={{ marginRight: '0.5rem' }}
                                    />
                                    Offre Active
                                </label>
                            </div>
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>Texte Promo (Badge)</label>
                            <input
                                type="text"
                                name="promo_text"
                                className={styles.input}
                                value={formData.promo_text || ''}
                                onChange={handleChange}
                                placeholder="Ex: -50% cette semaine"
                            />
                        </div>

                        {/* Features Builder */}
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Fonctionnalités (Liste à puces)</label>
                            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                <input
                                    type="text"
                                    className={styles.input}
                                    value={newFeature}
                                    onChange={(e) => setNewFeature(e.target.value)}
                                    placeholder="Ajouter un avantage..."
                                    onKeyDown={(e) => e.key === 'Enter' && handleAddFeature(e)}
                                />
                                <button
                                    type="button"
                                    onClick={handleAddFeature}
                                    className={styles.addButton}
                                >
                                    +
                                </button>
                            </div>
                            <ul className={styles.featuresList}>
                                {formData.features?.map((feat, idx) => (
                                    <li key={idx} className={styles.featureItem}>
                                        <span>✓ {feat}</span>
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveFeature(idx)}
                                            className={styles.removeBtn}
                                        >
                                            ✕
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className={styles.formRow}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Texte Bouton</label>
                                <input
                                    type="text"
                                    name="button_text"
                                    className={styles.input}
                                    value={formData.button_text}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Ordre d'affichage</label>
                                <input
                                    type="number"
                                    name="display_order"
                                    className={styles.input}
                                    value={formData.display_order}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>

                    <div className={styles.modalFooter}>
                        <button
                            type="button"
                            className={styles.cancelButton}
                            onClick={onClose}
                            disabled={loading}
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            className={styles.submitButton}
                            disabled={loading}
                        >
                            {loading ? 'Enregistrement...' : 'Enregistrer l\'Offre'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
