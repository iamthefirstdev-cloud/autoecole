import { useState, useEffect } from 'react';
import { supabase, type CourseMaterial } from '../../lib/supabase';
import { uploadToCloudinary } from '../../lib/cloudinary';
import { ShimmerTable } from '../../components/common/Shimmer';
import styles from '../students/StudentList.module.css'; // Reusing styles

export default function CourseList() {
    const [materials, setMaterials] = useState<CourseMaterial[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [showForm, setShowForm] = useState(false);

    // Form State
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('code');
    const [type, setType] = useState('pdf');
    const [files, setFiles] = useState<File[]>([]);
    const [progress, setProgress] = useState('');

    useEffect(() => {
        fetchMaterials();
    }, []);

    const fetchMaterials = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('course_materials')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setMaterials(data || []);
        } catch (error) {
            console.error('Error fetching materials:', error);
            alert('Erreur lors du chargement des cours');
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setFiles(Array.from(e.target.files));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (files.length === 0 || !title) return;

        try {
            setUploading(true);
            const user = (await supabase.auth.getUser()).data.user;

            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                setProgress(`Envoi ${i + 1}/${files.length} : ${file.name}`);

                // 1. Upload to Cloudinary
                const url = await uploadToCloudinary(file);

                // Use main title + index if multiple, or just title if single
                const itemTitle = files.length > 1 ? `${title} (${i + 1})` : title;

                // 2. Save metadata to Supabase
                const { error } = await supabase
                    .from('course_materials')
                    .insert([{
                        title: itemTitle,
                        category,
                        type,
                        url,
                        created_by: user?.id
                    }]);

                if (error) throw error;
            }

            alert(`${files.length} fichier(s) ajouté(s) avec succès !`);
            setShowForm(false);
            setTitle('');
            setFiles([]);
            setProgress('');
            fetchMaterials();

        } catch (error) {
            console.error('Error uploading:', error);
            alert("Erreur lors de l'upload. Vérifiez votre connexion.");
        } finally {
            setUploading(false);
            setProgress('');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Êtes-vous sûr de vouloir supprimer ce cours ?')) return;

        try {
            const { error } = await supabase
                .from('course_materials')
                .delete()
                .eq('id', id);

            if (error) throw error;
            fetchMaterials();
        } catch (error: any) {
            console.error('Error deleting:', error);
            alert(`Erreur lors de la suppression: ${error.message || 'Erreur inconnue'}`);
        }
    };

    const getCategoryLabel = (cat: string) => {
        const labels: Record<string, string> = {
            code: 'Code de la Route',
            conduite: 'Conduite',
            mecanique: 'Mécanique',
            securite: 'Sécurité',
            divers: 'Divers'
        };
        return labels[cat] || cat;
    };

    return (
        <div className={styles.studentList}>
            <div className={styles.header}>
                <h2 className={styles.title}>Cours & Supports</h2>
                <button className={styles.addButton} onClick={() => setShowForm(!showForm)}>
                    <span>{showForm ? 'Annuler' : '➕ Nouveau Cours'}</span>
                </button>
            </div>

            {showForm && (
                <div style={{ padding: '1.5rem', background: 'var(--color-surface)', borderRadius: '0.5rem', marginBottom: '1.5rem', border: '1px solid var(--color-border)' }}>
                    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem', maxWidth: '600px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Titre / Nom du groupe</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className={styles.searchInput}
                                style={{ width: '100%' }}
                                placeholder="ex: Diaporama Code Route #1"
                                required
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Catégorie</label>
                                <select
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className={styles.searchInput}
                                    style={{ width: '100%' }}
                                >
                                    <option value="code">Code de la Route</option>
                                    <option value="conduite">Conduite</option>
                                    <option value="mecanique">Mécanique</option>
                                    <option value="securite">Sécurité</option>
                                    <option value="divers">Divers</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Type de fichier</label>
                                <select
                                    value={type}
                                    onChange={(e) => setType(e.target.value)}
                                    className={styles.searchInput}
                                    style={{ width: '100%' }}
                                >
                                    <option value="pdf">Document PDF</option>
                                    <option value="slide">Présentation (Slide)</option>
                                    <option value="image">Image</option>
                                    <option value="video">Vidéo</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
                                Fichiers (Sélection multiples possible)
                            </label>
                            <input
                                type="file"
                                onChange={handleFileChange}
                                accept=".pdf,.ppt,.pptx,.jpg,.png,.mp4"
                                multiple
                                required
                                style={{ padding: '0.5rem', border: '1px dashed var(--color-border)', width: '100%', borderRadius: '0.5rem' }}
                            />
                            {files.length > 0 && (
                                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginTop: '0.5rem' }}>
                                    {files.length} fichier{files.length > 1 ? 's' : ''} sélectionné{files.length > 1 ? 's' : ''}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            className={styles.addButton}
                            disabled={uploading}
                            style={{ justifyContent: 'center', opacity: uploading ? 0.7 : 1 }}
                        >
                            {uploading ? (progress || 'Upload en cours...') : 'Enregistrer le(s) cours'}
                        </button>
                    </form>
                </div>
            )}

            {loading ? (
                <ShimmerTable rows={5} />
            ) : materials.length === 0 ? (
                <div className={styles.emptyState}>Aucun cours disponible</div>
            ) : (
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Titre</th>
                            <th>Catégorie</th>
                            <th>Type</th>
                            <th>Lien</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {materials.map((item) => (
                            <tr key={item.id}>
                                <td><strong>{item.title}</strong></td>
                                <td><span className={styles.permitBadge}>{getCategoryLabel(item.category)}</span></td>
                                <td>{item.type.toUpperCase()}</td>
                                <td>
                                    <a href={item.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}>
                                        Voir le fichier
                                    </a>
                                </td>
                                <td>
                                    <button
                                        type="button"
                                        className={styles.iconButton}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            handleDelete(item.id);
                                        }}
                                        title="Supprimer"
                                        style={{ color: 'var(--color-error)' }}
                                    >
                                        🗑️
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}
