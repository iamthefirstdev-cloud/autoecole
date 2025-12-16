import { useState, useEffect } from 'react';
import { BookOpen, Search, Car, Calendar, CheckCircle, XCircle, FileText, MonitorPlay, AlertCircle, Wrench, Shield, PlayCircle, Image as ImageIcon } from 'lucide-react';
import styles from './StudentSpace.module.css';
import { supabase, type Exam, type CourseMaterial } from '../../lib/supabase';

const StudentSpace = () => {
    // Search State
    const [query, setQuery] = useState('');
    const [exams, setExams] = useState<Exam[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [error, setError] = useState('');

    // Course Materials State
    const [materials, setMaterials] = useState<CourseMaterial[]>([]);
    const [loadingMaterials, setLoadingMaterials] = useState(true);

    // Modal State
    const [selectedImage, setSelectedImage] = useState<string | null>(null);

    useEffect(() => {
        fetchMaterials();
    }, []);

    const fetchMaterials = async () => {
        try {
            const { data, error } = await supabase
                .from('course_materials')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setMaterials(data || []);
        } catch (error) {
            console.error('Error fetching materials:', error);
        } finally {
            setLoadingMaterials(false);
        }
    };

    const handleSearch = async () => {
        if (!query.trim()) return;
        setLoading(true);
        setHasSearched(true);
        setError('');
        setExams([]);

        try {
            const { data: students, error: studentError } = await supabase
                .from('students')
                .select('id, full_name, permit_type')
                .or(`phone.eq.${query.trim()},full_name.ilike.%${query.trim()}%`);

            if (studentError) throw studentError;

            if (!students || students.length === 0) {
                setLoading(false);
                return;
            }

            const studentIds = students.map(s => s.id);

            const { data: foundExams, error: examError } = await supabase
                .from('exams')
                .select(`
                    *,
                    student:students (
                        full_name,
                        permit_type
                    )
                `)
                .in('student_id', studentIds)
                .order('scheduled_date', { ascending: false });

            if (examError) throw examError;

            setExams(foundExams || []);

        } catch (err: any) {
            console.error('Error searching:', err);
            setError('Une erreur est survenue lors de la recherche. Veuillez réessayer.');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusInfo = (status: string) => {
        switch (status) {
            case 'scheduled':
                return { label: 'Programmé', color: '#3b82f6', icon: <Calendar size={20} /> };
            case 'passed':
                return { label: 'Validé (Admis)', color: '#10b981', icon: <CheckCircle size={20} /> };
            case 'failed':
                return { label: 'Ajourné (Échoué)', color: '#ef4444', icon: <XCircle size={20} /> };
            case 'cancelled':
                return { label: 'Annulé', color: '#9ca3af', icon: <AlertCircle size={20} /> };
            default:
                return { label: status, color: '#6b7280', icon: <AlertCircle size={20} /> };
        }
    };

    const getCategoryStyles = (category: string) => {
        switch (category) {
            case 'code': return { color: "#FF5630", icon: <BookOpen size={24} /> };
            case 'conduite': return { color: "#00C8FF", icon: <Car size={24} /> };
            case 'mecanique': return { color: "#CCFF00", icon: <Wrench size={24} /> };
            case 'securite': return { color: "#7928CA", icon: <Shield size={24} /> };
            default: return { color: "#6b7280", icon: <FileText size={24} /> };
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'video': return <PlayCircle size={16} />;
            case 'image': return <ImageIcon size={16} />;
            case 'slide': return <MonitorPlay size={16} />;
            default: return <FileText size={16} />;
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.wrapper}>

                {/* Section 1: Results Lookup (Moved to top) */}
                <div className={styles.resultsSection}>
                    <h2 className={styles.sectionTitle}>Mes Résultats d'Examens</h2>
                    <p className={styles.formHint}>Entrez votre Numéro de Téléphone ou votre Nom Complet pour voir votre statut.</p>

                    <div className={styles.searchBox}>
                        <input
                            type="text"
                            placeholder="Ex: 70123456 ou Moussa Ouédraogo"
                            className={styles.input}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        />
                        <button className={styles.searchBtn} onClick={handleSearch} disabled={loading}>
                            {loading ? <div className="spinner">...</div> : <Search size={20} />}
                            {loading ? 'Recherche...' : 'Vérifier'}
                        </button>
                    </div>

                    {error && <div style={{ color: 'red', marginTop: '1rem' }}>{error}</div>}

                    {hasSearched && !loading && exams.length === 0 && !error && (
                        <div className={styles.noResult}>
                            <AlertCircle size={30} color="#6b7280" />
                            <p>Aucun examen trouvé pour "{query}".</p>
                        </div>
                    )}

                    {exams.length > 0 && (
                        <div className={styles.resultsDisplay}>
                            {exams.map((exam) => {
                                const statusInfo = getStatusInfo(exam.status);
                                return (
                                    <div key={exam.id} className={styles.resultCard} style={{ borderColor: statusInfo.color }}>
                                        <div className={styles.resHeader}>
                                            <div style={{ color: statusInfo.color }}>{statusInfo.icon}</div>
                                            <span style={{ color: statusInfo.color, fontWeight: 'bold' }}>
                                                {statusInfo.label}
                                            </span>
                                        </div>

                                        <div className={styles.resContent}>
                                            <h3 style={{ margin: '0.5rem 0', fontSize: '1.1rem' }}>
                                                Examen de {exam.exam_type === 'code' ? 'Code' : 'Conduite'}
                                            </h3>
                                            <p style={{ margin: 0, color: '#4b5563' }}>
                                                {formatDate(exam.scheduled_date)}
                                            </p>
                                            <p style={{ margin: 0, color: '#6b7280', fontSize: '0.9rem' }}>
                                                Lieu : {exam.location}
                                            </p>
                                            {exam.student && (
                                                <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#9ca3af' }}>
                                                    Élève : {(exam.student as any).full_name}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Section 2: Course Materials (Moved to bottom) */}
                <h1 className={styles.pageTitle} style={{ marginTop: '3rem' }}>Espace Pédagogique</h1>
                <p className={styles.subtitle}>Retrouvez tous vos supports de cours pour réviser.</p>

                {loadingMaterials ? (
                    <div style={{ padding: '2rem', textAlign: 'center' }}>Chargement des cours...</div>
                ) : (
                    <div className={styles.courseGrid}>
                        {materials.length === 0 ? (
                            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '2rem', background: '#f9fafb', borderRadius: '1rem' }}>
                                <p>Aucun support de cours disponible pour le moment.</p>
                            </div>
                        ) : (
                            materials.map((material) => {
                                const style = getCategoryStyles(material.category);
                                const isViewable = material.type === 'image' || material.type === 'slide';

                                return (
                                    <div key={material.id} className={styles.courseCard} style={{ borderTop: `4px solid ${style.color}` }}>
                                        <div style={{ color: style.color, marginBottom: '0.5rem' }}>{style.icon}</div>
                                        <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{material.title}</h3>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#6b7280', marginBottom: '1rem' }}>
                                            {getTypeIcon(material.type)}
                                            <span style={{ textTransform: 'uppercase', fontWeight: 600 }}>{material.type}</span>
                                        </div>
                                        <button
                                            onClick={() => {
                                                if (isViewable) {
                                                    setSelectedImage(material.url);
                                                } else {
                                                    window.open(material.url, '_blank');
                                                }
                                            }}
                                            className={styles.accessBtn}
                                            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', cursor: 'pointer', width: '100%', border: 'none', fontSize: '0.9rem' }}
                                        >
                                            {isViewable ? 'Voir' : 'Télécharger'}
                                        </button>
                                    </div>
                                );
                            })
                        )}
                    </div>
                )}
            </div>

            {/* Modal for Images */}
            {selectedImage && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.9)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 9999,
                        padding: '2rem'
                    }}
                    onClick={() => setSelectedImage(null)}
                >
                    <button
                        onClick={() => setSelectedImage(null)}
                        style={{
                            position: 'absolute',
                            top: '1rem',
                            right: '1rem',
                            background: 'white',
                            border: 'none',
                            borderRadius: '50%',
                            padding: '0.5rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        <XCircle size={24} color="#000" />
                    </button>
                    <img
                        src={selectedImage}
                        alt="Aperçu"
                        style={{
                            maxWidth: '90vw',
                            maxHeight: '90vh',
                            borderRadius: '0.5rem',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            )}
        </div>
    );
};

export default StudentSpace;
