import { useState, useEffect } from 'react';
import { supabase, type Student } from '../../lib/supabase';
import styles from './StudentForm.module.css';

interface StudentFormProps {
    onClose: () => void;
    onSuccess: () => void;
    initialData?: Student | null;
}

export default function StudentForm({ onClose, onSuccess, initialData }: StudentFormProps) {
    const [loading, setLoading] = useState(false);
    const [packages, setPackages] = useState<any[]>([]);
    const [formData, setFormData] = useState({
        full_name: '',
        phone: '',
        email: '',
        address: '',
        birth_date: '',
        permit_type: 'permis_b',
        package_id: '',
        total_amount: '',
        initial_payment: '',
        payment_method: 'cash'
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                full_name: initialData.full_name,
                phone: initialData.phone,
                email: initialData.email || '',
                address: initialData.address || '',
                birth_date: initialData.birth_date || '',
                permit_type: initialData.permit_type,
                package_id: '', // Not editable
                total_amount: initialData.total_amount.toString(),
                initial_payment: '', // Not relevant for edit
                payment_method: 'cash'
            });
        } else {
            fetchPackages();
        }
    }, [initialData]);

    const fetchPackages = async () => {
        const { data } = await supabase
            .from('packages')
            .select('*')
            .eq('is_active', true);
        setPackages(data || []);
    };

    const handlePackageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const pkgId = e.target.value;
        const selectedPkg = packages.find(p => p.id === pkgId);

        setFormData(prev => ({
            ...prev,
            package_id: pkgId,
            total_amount: selectedPkg ? selectedPkg.amount.toString() : (pkgId === 'custom' ? prev.total_amount : '')
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Get current user
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Not authenticated');

            if (initialData) {
                // UPDATE MODE
                const { error } = await supabase
                    .from('students')
                    .update({
                        full_name: formData.full_name,
                        phone: formData.phone,
                        email: formData.email,
                        address: formData.address,
                        birth_date: formData.birth_date || null,
                        permit_type: formData.permit_type,
                        // total_amount is explicitly excluded from update as per user request
                    })
                    .eq('id', initialData.id);

                if (error) throw error;
                alert('Élève mis à jour avec succès');

            } else {
                // CREATE MODE
                // 1. Create Student (amount_paid = 0 initially)
                const { data: studentData, error: studentError } = await supabase
                    .from('students')
                    .insert([{
                        full_name: formData.full_name,
                        phone: formData.phone,
                        email: formData.email,
                        address: formData.address,
                        birth_date: formData.birth_date || null,
                        permit_type: formData.permit_type,
                        total_amount: parseFloat(formData.total_amount),
                        amount_paid: 0, // Will be updated by trigger
                        enrolled_by: user.id,
                    }])
                    .select()
                    .single();

                if (studentError) throw studentError;

                // 2. record initial payment if any
                const initialPayment = parseFloat(formData.initial_payment);
                if (initialPayment > 0 && studentData) {
                    const { error: paymentError } = await supabase
                        .from('payments')
                        .insert([{
                            student_id: studentData.id,
                            amount: initialPayment,
                            payment_method: formData.payment_method,
                            received_by: user.id,
                            payment_date: new Date().toISOString()
                        }]);

                    if (paymentError) {
                        console.error('Error recording initial payment:', paymentError);
                        alert('Élève créé mais erreur lors de l\'enregistrement du paiement. Veuillez l\'ajouter manuellement.');
                    }
                }
            }

            onSuccess();
            onClose();
        } catch (error) {
            console.error('Error saving student:', error);
            alert('Erreur lors de l\'enregistrement');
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

    const isEditMode = !!initialData;

    return (
        <div className={styles.modal} onClick={onClose}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h2 className={styles.modalTitle}>
                        {isEditMode ? 'Modifier l\'Élève' : 'Inscrire un Nouvel Élève'}
                    </h2>
                    <button className={styles.closeButton} onClick={onClose}>✕</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className={styles.modalBody}>
                        <div className={styles.form}>
                            {/* Personal Info - Always Visible */}
                            <div className={styles.formGroup}>
                                <label className={styles.label}>
                                    Nom Complet <span className={styles.required}>*</span>
                                </label>
                                <input
                                    type="text"
                                    name="full_name"
                                    className={styles.input}
                                    value={formData.full_name}
                                    onChange={handleChange}
                                    required
                                    placeholder="Ex: Abdoulaye Ouédraogo"
                                />
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>
                                        Téléphone <span className={styles.required}>*</span>
                                    </label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        className={styles.input}
                                        value={formData.phone}
                                        onChange={handleChange}
                                        required
                                        placeholder="Ex: +226 70 12 34 56"
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        className={styles.input}
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="Ex: email@example.com"
                                    />
                                </div>
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Date de Naissance</label>
                                    <input
                                        type="date"
                                        name="birth_date"
                                        className={styles.input}
                                        value={formData.birth_date}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>
                                        Type de Permis <span className={styles.required}>*</span>
                                    </label>
                                    <select
                                        name="permit_type"
                                        className={styles.select}
                                        value={formData.permit_type}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="poids_leger">Poids Léger</option>
                                        <option value="permis_b">Permis B</option>
                                        <option value="accelere">Accéléré</option>
                                    </select>
                                </div>
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.label}>Adresse</label>
                                <textarea
                                    name="address"
                                    className={styles.textarea}
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Ex: Secteur 15, Ouagadougou"
                                />
                            </div>

                            {/* Financial Info - Only for New Students */}
                            {!isEditMode && (
                                <>
                                    <div className={styles.divider} style={{ margin: '1.5rem 0', borderTop: '1px solid var(--color-border)' }}></div>
                                    <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--color-text)' }}>Informations Financières</h3>

                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>
                                            Forfait Choisi <span className={styles.required}>*</span>
                                        </label>
                                        <select
                                            name="package_id"
                                            className={styles.select}
                                            value={formData.package_id}
                                            onChange={handlePackageChange}
                                            required={!isEditMode}
                                        >
                                            <option value="">Sélectionner un forfait</option>
                                            {packages.map(pkg => (
                                                <option key={pkg.id} value={pkg.id}>
                                                    {pkg.name} - {new Intl.NumberFormat('fr-FR').format(pkg.amount)} FCFA
                                                </option>
                                            ))}
                                            <option value="custom">Autre (Montant personnalisé)</option>
                                        </select>
                                    </div>

                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>
                                            Montant Total (FCFA) <span className={styles.required}>*</span>
                                        </label>
                                        <input
                                            type="number"
                                            name="total_amount"
                                            className={styles.input}
                                            value={formData.total_amount}
                                            onChange={handleChange}
                                            required={!isEditMode}
                                            readOnly={formData.package_id !== 'custom'}
                                            min="0"
                                            step="1000"
                                            placeholder="Ex: 25000"
                                        />
                                    </div>

                                    <div className={styles.formRow}>
                                        <div className={styles.formGroup}>
                                            <label className={styles.label}>
                                                Montant Versé (FCFA)
                                            </label>
                                            <input
                                                type="number"
                                                name="initial_payment"
                                                className={styles.input}
                                                value={formData.initial_payment}
                                                onChange={handleChange}
                                                min="0"
                                                max={formData.total_amount}
                                                step="500"
                                                placeholder="Ex: 5000"
                                            />
                                        </div>

                                        <div className={styles.formGroup}>
                                            <label className={styles.label}>
                                                Mode de Paiement
                                            </label>
                                            <select
                                                name="payment_method"
                                                className={styles.select}
                                                value={formData.payment_method}
                                                onChange={handleChange}
                                            >
                                                <option value="cash">Espèces</option>
                                                <option value="mobile_money">Mobile Money</option>
                                                <option value="bank_transfer">Virement Bancaire</option>
                                            </select>
                                        </div>
                                    </div>
                                </>
                            )}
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
                            {loading ? 'Enregistrement...' : (isEditMode ? 'Mettre à jour' : 'Inscrire l\'Élève')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
