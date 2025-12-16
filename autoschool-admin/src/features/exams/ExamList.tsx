import { useState, useEffect } from 'react';
import { supabase, type Exam } from '../../lib/supabase';
import { ShimmerTable } from '../../components/common/Shimmer';
import styles from '../students/StudentList.module.css';
import { LOCATIONS } from '../../lib/constants';
import ExportButtons from '../../components/common/ExportButtons';

interface ExamListProps {
    onAddExam?: () => void;
}

export default function ExamList({ onAddExam }: ExamListProps) {
    const [exams, setExams] = useState<(Exam & { student?: any })[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedLocation, setSelectedLocation] = useState('');

    useEffect(() => {
        fetchExams();
    }, [selectedLocation]);

    const fetchExams = async () => {
        try {
            setLoading(true);

            // Build query
            // We need to join with students to get student name for search
            // AND to get student's enroller location for filtering
            let query = supabase
                .from('exams')
                .select(`
                    *,
                    student:students!inner(
                        full_name, 
                        phone,
                        enroller:users!inner(location)
                    )
                `)
                .order('scheduled_date', { ascending: true });

            if (selectedLocation) {
                // Filter by student's enroller location
                query = query.eq('student.enroller.location', selectedLocation);
            }

            const { data, error } = await query;

            if (error) throw error;
            setExams(data || []);
        } catch (error) {
            console.error('Error fetching exams:', error);
            setExams([]);
        } finally {
            setLoading(false);
        }
    };

    const filteredExams = exams.filter(exam => {
        const studentName = exam.student?.full_name?.toLowerCase() || '';
        const searchLower = searchTerm.toLowerCase();
        return studentName.includes(searchLower);
    });

    const handleUpdateStatus = async (examId: string, newStatus: 'passed' | 'failed') => {
        console.log('handleUpdateStatus initiated', { examId, newStatus });

        try {
            console.log('Sending update request to Supabase...');
            const { data, error } = await supabase
                .from('exams')
                .update({ status: newStatus })
                .eq('id', examId)
                .select();

            if (error) {
                console.error('Supabase returned error:', error);
                throw error;
            }

            // Check if any row was actually updated
            if (!data || data.length === 0) {
                console.warn('No rows updated. Likely RLS permission issue.');
                throw new Error("Aucune modification effectuée. Vérifiez que vous avez les droits (RLS) pour modifier cet examen.");
            }

            // Optimistic update
            setExams(current => current.map(e =>
                e.id === examId ? { ...e, status: newStatus } : e
            ));

            // Force refresh 
            await fetchExams();

            alert('Statut mis à jour avec succès !');

        } catch (error: any) {
            console.error('Error updating exam:', error);
            alert('Erreur lors de la mise à jour : ' + (error.message || 'Erreur inconnue'));
        }
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className={styles.studentList}>
            <div className={styles.header}>
                <h2 className={styles.title}>Examens Programmés</h2>
                <div className={styles.actions}>
                    <ExportButtons
                        data={filteredExams}
                        title="Liste des Examens"
                        fileName="examens_autoschool"
                        columns={[
                            { header: 'Élève', key: 'student.full_name' },
                            { header: 'Téléphone', key: 'student.phone' },
                            { header: 'Type', key: 'exam_type' },
                            { header: 'Date', key: 'scheduled_date' },
                            { header: 'Lieu', key: 'location' },
                            { header: 'Statut', key: 'status' }
                        ]}
                    />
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
                        placeholder="Rechercher par élève..."
                        className={styles.searchInput}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <button className={styles.addButton} onClick={onAddExam}>
                        <span>➕</span>
                        Programmer un Examen
                    </button>
                </div>
            </div>

            {loading ? (
                <ShimmerTable rows={5} />
            ) : filteredExams.length === 0 ? (
                <div className={styles.emptyState}>
                    {searchTerm ? 'Aucun examen trouvé' : 'Aucun examen programmé'}
                </div>
            ) : (
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Élève</th>
                            <th>Type</th>
                            <th>Date & Heure</th>
                            <th>Lieu</th>
                            <th>Statut</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredExams.map((exam) => (
                            <tr key={exam.id}>
                                <td>
                                    <strong>{(exam.student as any)?.full_name || 'N/A'}</strong>
                                </td>
                                <td>
                                    <span className={styles.permitBadge}>
                                        {exam.exam_type === 'code' ? 'Code' : 'Conduite'}
                                    </span>
                                </td>
                                <td>{formatDate(exam.scheduled_date)}</td>
                                <td>{exam.location}</td>
                                <td>
                                    <span className={`${styles.badge} ${styles[exam.status]}`}>
                                        {exam.status === 'scheduled' ? 'Programmé' :
                                            exam.status === 'passed' ? 'Validé' :
                                                exam.status === 'failed' ? 'Ajourné' : 'Annulé'}
                                    </span>
                                </td>
                                <td>
                                    {exam.status === 'scheduled' && (
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    e.preventDefault();
                                                    handleUpdateStatus(exam.id, 'passed');
                                                }}
                                                style={{
                                                    background: '#dcfce7',
                                                    color: '#166534',
                                                    border: 'none',
                                                    padding: '0.25rem 0.5rem',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    fontSize: '0.8rem',
                                                    fontWeight: 600,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    zIndex: 10
                                                }}
                                                title="Valider"
                                            >
                                                ✓ Valider
                                            </button>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    e.preventDefault();
                                                    handleUpdateStatus(exam.id, 'failed');
                                                }}
                                                style={{
                                                    background: '#fee2e2',
                                                    color: '#991b1b',
                                                    border: 'none',
                                                    padding: '0.25rem 0.5rem',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    fontSize: '0.8rem',
                                                    fontWeight: 600,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    zIndex: 10
                                                }}
                                                title="Ajourner"
                                            >
                                                ✕ Ajourner
                                            </button>
                                        </div>
                                    )}
                                    {/* Adding Delete Button for scheduled exams aka not validated/failed yet */}
                                    {exam.status === 'scheduled' && (
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                e.preventDefault();
                                                // Assuming handleDeleteExam exists or we implement it
                                                if (confirm('Supprimer cet examen ?')) {
                                                    // Logic here or call handler
                                                    supabase.from('exams').delete().eq('id', exam.id).then(({ error }) => {
                                                        if (error) alert('Erreur suppression');
                                                        else fetchExams();
                                                    });
                                                }
                                            }}
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                fontSize: '1.1rem',
                                                marginLeft: '0.5rem'
                                            }}
                                            title="Supprimer"
                                        >
                                            🗑️
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}
