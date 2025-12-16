import { useState, useEffect } from 'react';
import { supabase, type Student } from '../../lib/supabase';
import { ShimmerTable } from '../../components/common/Shimmer';
import PaymentForm from '../payments/PaymentForm';
import styles from './StudentList.module.css';
import { LOCATIONS } from '../../lib/constants';
import StudentForm from './StudentForm';
import ExportButtons from '../../components/common/ExportButtons';

interface StudentListProps {
    onSelectStudent?: (student: Student) => void;
    onAddStudent?: () => void;
}

export default function StudentList({ onSelectStudent, onAddStudent }: StudentListProps) {
    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedLocation, setSelectedLocation] = useState('');

    // Edit State
    const [editingStudent, setEditingStudent] = useState<Student | null>(null);

    useEffect(() => {
        fetchStudents();
    }, [selectedLocation]); // Re-fetch when location changes

    const fetchStudents = async () => {
        try {
            setLoading(true);
            let query = supabase
                .from('students')
                .select(`
                    *,
                    enroller:users!enrolled_by(location)
                `)
                .order('created_at', { ascending: false });

            // Apply location filter if selected
            if (selectedLocation) {
                query = supabase
                    .from('students')
                    .select(`
                        *,
                        enroller:users!inner(location)
                    `)
                    .eq('enroller.location', selectedLocation)
                    .order('created_at', { ascending: false });
            }

            const { data, error } = await query;

            if (error) throw error;
            setStudents(data || []);
        } catch (error) {
            console.error('Error fetching students:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredStudents = students.filter(student =>
        student.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.phone.includes(searchTerm)
    );

    const getPermitLabel = (type: string) => {
        const labels = {
            'poids_leger': 'Poids Léger',
            'permis_b': 'Permis B',
            'accelere': 'Accéléré'
        };
        return labels[type as keyof typeof labels] || type;
    };

    const formatAmount = (amount: number) => {
        return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
    };

    const [showPaymentForm, setShowPaymentForm] = useState(false);
    const [selectedStudentForPayment, setSelectedStudentForPayment] = useState<Student | null>(null);

    const handlePaymentClick = (student: Student) => {
        setSelectedStudentForPayment(student);
        setShowPaymentForm(true);
    };

    const handlePaymentSuccess = () => {
        fetchStudents();
    };

    const handleEditSuccess = () => {
        setEditingStudent(null);
        fetchStudents();
    };

    return (
        <div className={styles.studentList}>
            <div className={styles.header}>
                <h2 className={styles.title}>Élèves Inscrits</h2>
                <div className={styles.actions}>
                    <ExportButtons
                        data={filteredStudents}
                        title="Liste des Élèves"
                        fileName="eleves_autoschool"
                        columns={[
                            { header: 'Nom Complet', key: 'full_name' },
                            { header: 'Téléphone', key: 'phone' },
                            { header: 'Permis', key: 'permit_type' },
                            { header: 'Montant Total', key: 'total_amount' },
                            { header: 'Payé', key: 'amount_paid' },
                            { header: 'Reste', key: 'amount_remaining' },
                            { header: 'Statut', key: 'status' },
                            { header: 'Localité', key: 'enroller.location' }
                        ]}
                    />
                    <div style={{
                        marginRight: '1rem',
                        padding: '0.5rem 1rem',
                        background: 'var(--color-surface)',
                        borderRadius: '0.5rem',
                        border: '1px solid var(--color-border)',
                        fontWeight: 600,
                        color: 'var(--color-success)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}>
                        <span>Total Encaissé :</span>
                        <span>
                            {new Intl.NumberFormat('fr-FR').format(
                                filteredStudents.reduce((sum, s) => sum + (s.amount_paid || 0), 0)
                            )} FCFA
                        </span>
                    </div>
                    <select
                        value={selectedLocation}
                        onChange={(e) => setSelectedLocation(e.target.value)}
                        className={styles.searchInput} // reusing style for consistency
                        style={{ width: 'auto', marginRight: '0.5rem', cursor: 'pointer' }}
                    >
                        <option value="">📍 Toutes les localités</option>
                        {LOCATIONS.map(loc => (
                            <option key={loc.id} value={loc.id}>{loc.label}</option>
                        ))}
                    </select>
                    <input
                        type="text"
                        placeholder="Rechercher par nom ou téléphone..."
                        className={styles.searchInput}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <button className={styles.addButton} onClick={onAddStudent}>
                        <span>➕</span>
                        Nouvel Élève
                    </button>
                </div>
            </div>

            {loading ? (
                <ShimmerTable rows={5} />
            ) : filteredStudents.length === 0 ? (
                <div className={styles.emptyState}>
                    {searchTerm ? 'Aucun élève trouvé' : 'Aucun élève inscrit pour le moment'}
                </div>
            ) : (
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Nom Complet</th>
                            <th>Téléphone</th>
                            <th>Type Permis</th>
                            <th>Montant Total</th>
                            <th>Payé</th>
                            <th>Restant</th>
                            <th>Statut</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredStudents.map((student) => (
                            <tr key={student.id}>
                                <td>
                                    <strong>{student.full_name}</strong>
                                </td>
                                <td>{student.phone}</td>
                                <td>
                                    <span className={styles.permitBadge}>
                                        {getPermitLabel(student.permit_type)}
                                    </span>
                                </td>
                                <td>{formatAmount(student.total_amount)}</td>
                                <td style={{ color: 'var(--color-success)' }}>
                                    {formatAmount(student.amount_paid)}
                                </td>
                                <td style={{ color: student.amount_remaining > 0 ? 'var(--color-warning)' : 'var(--color-success)' }}>
                                    {formatAmount(student.amount_remaining)}
                                </td>
                                <td>
                                    <span className={`${styles.badge} ${styles[student.status]}`}>
                                        {student.status === 'active' ? 'Actif' : student.status === 'completed' ? 'Terminé' : 'Suspendu'}
                                    </span>
                                </td>
                                <td>
                                    <div className={styles.actionButtons}>
                                        <button
                                            className={styles.iconButton}
                                            onClick={() => onSelectStudent?.(student)}
                                            title="Voir détails"
                                        >
                                            👁️
                                        </button>
                                        <button
                                            className={styles.iconButton}
                                            onClick={() => setEditingStudent(student)}
                                            title="Modifier"
                                            style={{ color: 'var(--color-primary)' }}
                                        >
                                            ✏️
                                        </button>
                                        <button
                                            className={styles.iconButton}
                                            onClick={() => handlePaymentClick(student)}
                                            title="Enregistrer paiement"
                                            disabled={student.amount_remaining <= 0}
                                            style={{ opacity: student.amount_remaining <= 0 ? 0.5 : 1 }}
                                        >
                                            💰
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {showPaymentForm && selectedStudentForPayment && (
                <PaymentForm
                    studentId={selectedStudentForPayment.id}
                    studentName={selectedStudentForPayment.full_name}
                    remainingAmount={selectedStudentForPayment.amount_remaining}
                    onClose={() => setShowPaymentForm(false)}
                    onSuccess={handlePaymentSuccess}
                />
            )}

            {editingStudent && (
                <StudentForm
                    initialData={editingStudent}
                    onClose={() => setEditingStudent(null)}
                    onSuccess={handleEditSuccess}
                />
            )}
        </div>
    );
}
