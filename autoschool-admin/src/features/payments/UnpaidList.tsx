import { useState, useEffect } from 'react';
import { supabase, type Student } from '../../lib/supabase';
import { ShimmerTable } from '../../components/common/Shimmer';
import styles from '../students/StudentList.module.css';

import { LOCATIONS } from '../../lib/constants';

export default function UnpaidList() {
    const [unpaidStudents, setUnpaidStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedLocation, setSelectedLocation] = useState('');

    // ... modal state
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [paymentAmount, setPaymentAmount] = useState('');

    useEffect(() => {
        fetchUnpaidStudents();
    }, [selectedLocation]);

    const fetchUnpaidStudents = async () => {
        try {
            setLoading(true);
            let query = supabase
                .from('students')
                .select(`
                    *,
                    enroller:users!enrolled_by(location)
                `)
                .gt('amount_remaining', 0)
                .order('amount_remaining', { ascending: false });

            if (selectedLocation) {
                query = supabase
                    .from('students')
                    .select(`
                        *,
                        enroller:users!inner(location)
                    `)
                    .gt('amount_remaining', 0)
                    .eq('enroller.location', selectedLocation)
                    .order('amount_remaining', { ascending: false });
            }

            const { data, error } = await query;

            if (error) throw error;
            setUnpaidStudents(data || []);
        } catch (error) {
            console.error('Error fetching unpaid students:', error);
        } finally {
            setLoading(false);
        }
    };

    // Filter by name/phone
    const filteredStudents = unpaidStudents.filter(student =>
        student.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.phone.includes(searchTerm)
    );

    const handlePayment = async () => {
        if (!selectedStudent || !paymentAmount) return;

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Not authenticated');

            const { error } = await supabase
                .from('payments')
                .insert([{
                    student_id: selectedStudent.id,
                    amount: parseFloat(paymentAmount),
                    payment_method: 'cash',
                    received_by: user.id,
                }]);

            if (error) throw error;

            alert('Paiement enregistré avec succès !');
            setSelectedStudent(null);
            setPaymentAmount('');
            fetchUnpaidStudents();
        } catch (error) {
            console.error('Error recording payment:', error);
            alert('Erreur lors de l\'enregistrement du paiement');
        }
    };

    const formatAmount = (amount: number) => {
        return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
    };

    return (
        <div className={styles.studentList}>
            <div className={styles.header}>
                <h2 className={styles.title}>Élèves avec Impayés</h2>
                <div className={styles.actions}>
                    <div style={{
                        marginRight: '1rem',
                        padding: '0.5rem 1rem',
                        background: 'var(--color-surface)',
                        borderRadius: '0.5rem',
                        border: '1px solid var(--color-border)',
                        fontWeight: 600,
                        color: 'var(--color-warning)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}>
                        <span>{filteredStudents.length} élève(s) avec solde restant</span>
                    </div>
                    <select
                        value={selectedLocation}
                        onChange={(e) => setSelectedLocation(e.target.value)}
                        className={styles.searchInput}
                        style={{ width: 'auto', marginRight: '0.5rem', cursor: 'pointer' }}
                    >
                        <option value="">📍 Toutes les localités</option>
                        {LOCATIONS.map(loc => (
                            <option key={loc.id} value={loc.id}>{loc.label}</option>
                        ))}
                    </select>
                    <input
                        type="text"
                        placeholder="Rechercher..."
                        className={styles.searchInput}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <ShimmerTable rows={5} />
            ) : filteredStudents.length === 0 ? (
                <div className={styles.emptyState}>
                    {searchTerm ? 'Aucun élève trouvé' : '🎉 Aucun impayé ! Tous les élèves sont à jour.'}
                </div>
            ) : (
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Nom Complet</th>
                            <th>Téléphone</th>
                            <th>Montant Total</th>
                            <th>Déjà Payé</th>
                            <th>Restant</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredStudents.map((student) => (
                            <tr key={student.id}>
                                <td><strong>{student.full_name}</strong></td>
                                <td>{student.phone}</td>
                                <td>{formatAmount(student.total_amount)}</td>
                                <td style={{ color: 'var(--color-success)' }}>
                                    {formatAmount(student.amount_paid)}
                                </td>
                                <td style={{ color: 'var(--color-error)', fontWeight: 700 }}>
                                    {formatAmount(student.amount_remaining)}
                                </td>
                                <td>
                                    <button
                                        className={styles.addButton}
                                        style={{ padding: '0.375rem 0.75rem', fontSize: '0.75rem' }}
                                        onClick={() => setSelectedStudent(student)}
                                    >
                                        💰 Paiement
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {selectedStudent && (
                <div className={styles.modal} onClick={() => setSelectedStudent(null)}>
                    <div className={styles.modalContent} onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
                        <div className={styles.modalHeader}>
                            <h3 className={styles.modalTitle}>Enregistrer un Paiement</h3>
                            <button className={styles.closeButton} onClick={() => setSelectedStudent(null)}>✕</button>
                        </div>
                        <div className={styles.modalBody}>
                            <div style={{ marginBottom: 'var(--spacing-lg)' }}>
                                <p><strong>Élève:</strong> {selectedStudent.full_name}</p>
                                <p><strong>Restant:</strong> <span style={{ color: 'var(--color-error)' }}>{formatAmount(selectedStudent.amount_remaining)}</span></p>
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Montant du paiement (FCFA)</label>
                                <input
                                    type="number"
                                    className={styles.input}
                                    value={paymentAmount}
                                    onChange={(e) => setPaymentAmount(e.target.value)}
                                    placeholder="Ex: 10000"
                                    min="0"
                                    max={selectedStudent.amount_remaining}
                                />
                            </div>
                        </div>
                        <div className={styles.modalFooter}>
                            <button className={styles.cancelButton} onClick={() => setSelectedStudent(null)}>
                                Annuler
                            </button>
                            <button className={styles.submitButton} onClick={handlePayment}>
                                Enregistrer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
