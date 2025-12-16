import { useState, useEffect } from 'react';
import { supabase, type Student } from '../../lib/supabase';
import styles from '../students/StudentForm.module.css';

interface ExamFormProps {
    onClose: () => void;
    onSuccess: () => void;
}

export default function ExamForm({ onClose, onSuccess }: ExamFormProps) {
    const [loading, setLoading] = useState(false);
    const [students, setStudents] = useState<Array<Pick<Student, 'id' | 'full_name'>>>([]);
    const [formData, setFormData] = useState({
        student_ids: [] as string[],
        exam_type: 'code',
        scheduled_date: '',
        location: '',
        notes: '',
    });

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        const { data } = await supabase
            .from('students')
            .select('id, full_name')
            .eq('status', 'active')
            .order('full_name');
        setStudents(data || []);
    };

    const handleStudentToggle = (studentId: string) => {
        setFormData(prev => {
            const currentIds = prev.student_ids;
            if (currentIds.includes(studentId)) {
                return { ...prev, student_ids: currentIds.filter(id => id !== studentId) };
            } else {
                return { ...prev, student_ids: [...currentIds, studentId] };
            }
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.student_ids.length === 0) {
            alert('Veuillez sélectionner au moins un élève.');
            return;
        }

        setLoading(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Not authenticated');

            // Create an exam entry for EACH selected student
            const examPromises = formData.student_ids.map(studentId =>
                supabase
                    .from('exams')
                    .insert([{
                        student_id: studentId,
                        exam_type: formData.exam_type,
                        scheduled_date: formData.scheduled_date,
                        location: formData.location,
                        notes: formData.notes,
                        created_by: user.id,
                    }])
            );

            await Promise.all(examPromises);

            onSuccess();
            onClose();
        } catch (error) {
            console.error('Error creating exams:', error);
            alert('Erreur lors de la programmation des examens');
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
                    <h2 className={styles.modalTitle}>Programmer des Examens</h2>
                    <button className={styles.closeButton} onClick={onClose}>✕</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className={styles.modalBody}>
                        <div className={styles.form}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>
                                    Élèves ({formData.student_ids.length} sélectionné{formData.student_ids.length > 1 ? 's' : ''}) <span className={styles.required}>*</span>
                                </label>
                                <div style={{
                                    maxHeight: '150px',
                                    overflowY: 'auto',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '8px',
                                    padding: '0.5rem',
                                    backgroundColor: '#f8fafc'
                                }}>
                                    {students.length === 0 && <div style={{ color: '#64748b', fontStyle: 'italic', fontSize: '0.9rem' }}>Aucun élève actif trouvé.</div>}
                                    {students.map(student => (
                                        <label key={student.id} style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            padding: '0.25rem 0',
                                            cursor: 'pointer',
                                            fontSize: '0.95rem'
                                        }}>
                                            <input
                                                type="checkbox"
                                                checked={formData.student_ids.includes(student.id)}
                                                onChange={() => handleStudentToggle(student.id)}
                                                style={{
                                                    marginRight: '0.5rem',
                                                    width: '16px',
                                                    height: '16px',
                                                    accentColor: '#3b82f6'
                                                }}
                                            />
                                            {student.full_name}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>
                                        Type d'Examen <span className={styles.required}>*</span>
                                    </label>
                                    <select
                                        name="exam_type"
                                        className={styles.select}
                                        value={formData.exam_type}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="code">Code de la Route</option>
                                        <option value="conduite">Conduite</option>
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>
                                        Date & Heure <span className={styles.required}>*</span>
                                    </label>
                                    <input
                                        type="datetime-local"
                                        name="scheduled_date"
                                        className={styles.input}
                                        value={formData.scheduled_date}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.label}>
                                    Lieu <span className={styles.required}>*</span>
                                </label>
                                <input
                                    type="text"
                                    name="location"
                                    className={styles.input}
                                    value={formData.location}
                                    onChange={handleChange}
                                    required
                                    placeholder="Ex: Centre d'examen de Ouagadougou"
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.label}>Notes</label>
                                <textarea
                                    name="notes"
                                    className={styles.textarea}
                                    value={formData.notes}
                                    onChange={handleChange}
                                    placeholder="Notes additionnelles..."
                                />
                            </div>
                        </div>
                    </div>

                    <div className={styles.modalFooter}>
                        <button type="button" className={styles.cancelButton} onClick={onClose} disabled={loading}>
                            Annuler
                        </button>
                        <button type="submit" className={styles.submitButton} disabled={loading}>
                            {loading ? 'Programmation...' : 'Programmer'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
