import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import styles from '../students/StudentForm.module.css';

interface ExpenseFormProps {
    onClose: () => void;
    onSuccess: () => void;
    initialData?: any;
}

export default function ExpenseForm({ onClose, onSuccess, initialData }: ExpenseFormProps) {
    const [loading, setLoading] = useState(false);
    const { role: userRole, user: authUser } = useAuth();
    const [formData, setFormData] = useState({
        category: 'fuel',
        description: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
    });

    const isEditMode = !!initialData;
    const canEditCategory = !isEditMode || userRole === 'super_admin';
    const canEditDescription = !isEditMode || userRole === 'super_admin';
    const canEditDate = !isEditMode || userRole === 'super_admin';
    // Secretary can edit AMOUNT only, but only ONCE.
    const isRestricted = isEditMode && userRole !== 'super_admin' && (initialData.edit_count || 0) > 0;

    useEffect(() => {
        if (initialData) {
            setFormData({
                category: initialData.category,
                description: initialData.description,
                amount: initialData.amount,
                date: initialData.date ? initialData.date.split('T')[0] : new Date().toISOString().split('T')[0],
            });
        }
    }, [initialData]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (!authUser) throw new Error('Not authenticated');

            if (isEditMode) {
                if (isRestricted) {
                    alert('Vous avez déjà modifié cette dépense une fois. Seul un administrateur peut encore la modifier.');
                    setLoading(false);
                    return;
                }

                const updates: any = {
                    amount: parseFloat(formData.amount),
                    // Only update these if allowed, otherwise keep original implies no change sent if disabled UI
                    // But to be safe we can just send everything if admin, or limited if sec
                    updated_by: authUser.id,
                    // Increment edit count using raw SQL or just +1 logic here if concurrent edits aren't a huge risk
                    edit_count: (initialData.edit_count || 0) + 1
                };

                if (canEditCategory) updates.category = formData.category;
                if (canEditDescription) updates.description = formData.description;
                if (canEditDate) updates.date = formData.date;

                const { error } = await supabase
                    .from('expenses')
                    .update(updates)
                    .eq('id', initialData.id);

                if (error) throw error;

            } else {
                // CREATE
                const { error } = await supabase
                    .from('expenses')
                    .insert([{
                        ...formData,
                        amount: parseFloat(formData.amount),
                        created_by: authUser.id,
                        edit_count: 0
                    }]);

                if (error) throw error;
            }

            onSuccess();
            onClose();
        } catch (error: any) {
            console.error('Error saving expense:', error);
            alert('Erreur lors de l\'enregistrement : ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    return (
        <div className={styles.modal} onClick={onClose}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h2 className={styles.modalTitle}>
                        {isEditMode ? 'Modifier une Dépense' : 'Enregistrer une Dépense'}
                    </h2>
                    <button className={styles.closeButton} onClick={onClose}>✕</button>
                </div>

                {isRestricted && (
                    <div style={{ padding: '0 1.5rem', marginBottom: '1rem' }}>
                        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '0.75rem', borderRadius: '0.375rem', fontSize: '0.875rem' }}>
                            ⚠️ Vous ne pouvez plus modifier cette dépense (Limite de 1 modification atteinte).
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className={styles.modalBody}>
                        <div className={styles.form}>
                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>
                                        Catégorie <span className={styles.required}>*</span>
                                    </label>
                                    <select
                                        name="category"
                                        className={styles.select}
                                        value={formData.category}
                                        onChange={handleChange}
                                        required
                                        disabled={!canEditCategory}
                                    >
                                        <option value="fuel">Carburant</option>
                                        <option value="maintenance">Entretien</option>
                                        <option value="salary">Salaire</option>
                                        <option value="rent">Loyer</option>
                                        <option value="supplies">Fournitures</option>
                                        <option value="other">Autre</option>
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>
                                        Date <span className={styles.required}>*</span>
                                    </label>
                                    <input
                                        type="date"
                                        name="date"
                                        className={styles.input}
                                        value={formData.date}
                                        onChange={handleChange}
                                        required
                                        disabled={!canEditDate}
                                    />
                                </div>
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.label}>
                                    Description <span className={styles.required}>*</span>
                                </label>
                                <textarea
                                    name="description"
                                    className={styles.textarea}
                                    value={formData.description}
                                    onChange={handleChange}
                                    required
                                    placeholder="Ex: Achat de carburant pour véhicule..."
                                    disabled={!canEditDescription}
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.label}>
                                    Montant (FCFA) <span className={styles.required}>*</span>
                                </label>
                                <input
                                    type="number"
                                    name="amount"
                                    className={styles.input}
                                    value={formData.amount}
                                    onChange={handleChange}
                                    required
                                    min="0"
                                    step="100"
                                    placeholder="Ex: 15000"
                                    disabled={isRestricted}
                                />
                                {isEditMode && userRole !== 'super_admin' && !isRestricted && (
                                    <p style={{ fontSize: '0.8rem', color: 'orange', marginTop: '0.25rem' }}>
                                        Attention : Vous ne pourrez modifier ce montant qu'une seule fois.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className={styles.modalFooter}>
                        <button type="button" className={styles.cancelButton} onClick={onClose} disabled={loading}>
                            Annuler
                        </button>
                        {!isRestricted && (
                            <button type="submit" className={styles.submitButton} disabled={loading}>
                                {loading ? 'Enregistrement...' : 'Enregistrer'}
                            </button>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
}
