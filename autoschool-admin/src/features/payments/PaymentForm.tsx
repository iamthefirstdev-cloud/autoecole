import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import styles from '../students/StudentForm.module.css';

interface PaymentFormProps {
    studentId: string;
    studentName: string;
    remainingAmount: number;
    onClose: () => void;
    onSuccess: () => void;
}

export default function PaymentForm({ studentId, studentName, remainingAmount, onClose, onSuccess }: PaymentFormProps) {
    const [loading, setLoading] = useState(false);
    const [amount, setAmount] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('cash');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Not authenticated');

            const paymentAmount = parseFloat(amount);
            if (paymentAmount > remainingAmount) {
                alert('Le montant ne peut pas être supérieur au reste à payer.');
                setLoading(false);
                return;
            }

            const { error } = await supabase
                .from('payments')
                .insert([{
                    student_id: studentId,
                    amount: paymentAmount,
                    payment_method: paymentMethod,
                    received_by: user.id
                }]);

            if (error) throw error;
            onSuccess();
            onClose();
        } catch (error) {
            console.error('Error adding payment:', error);
            alert("Erreur lors de l'enregistrement du paiement.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.modal} onClick={onClose}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h2 className={styles.modalTitle}>Nouveau Paiement</h2>
                    <button className={styles.closeButton} onClick={onClose}>✕</button>
                </div>

                <div style={{ marginBottom: '1rem', color: 'var(--color-text-secondary)' }}>
                    Pour l'élève : <strong>{studentName}</strong><br />
                    Reste à payer : <strong>{new Intl.NumberFormat('fr-FR').format(remainingAmount)} FCFA</strong>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className={styles.modalBody}>
                        <div className={styles.form}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>
                                    Montant à verser <span className={styles.required}>*</span>
                                </label>
                                <input
                                    type="number"
                                    className={styles.input}
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    required
                                    min="100"
                                    max={remainingAmount}
                                    placeholder="Ex: 5000"
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.label}>
                                    Mode de Paiement <span className={styles.required}>*</span>
                                </label>
                                <select
                                    className={styles.select}
                                    value={paymentMethod}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                >
                                    <option value="cash">Espèces</option>
                                    <option value="mobile_money">Mobile Money</option>
                                    <option value="bank_transfer">Virement Bancaire</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className={styles.modalFooter}>
                        <button type="button" className={styles.cancelButton} onClick={onClose} disabled={loading}>
                            Annuler
                        </button>
                        <button type="submit" className={styles.submitButton} disabled={loading}>
                            {loading ? 'Traitement...' : 'Encaisser'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
