import { useState, useEffect } from 'react';
import { supabase, type User } from '../../lib/supabase';
import { ShimmerTable } from '../../components/common/Shimmer';
import styles from '../students/StudentList.module.css';

export default function SecretaryList({ onAddSecretary }: { onAddSecretary?: () => void }) {
    const [secretaries, setSecretaries] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSecretaries();
    }, []);

    const fetchSecretaries = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .eq('role', 'secretary')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setSecretaries(data || []);
        } catch (error) {
            console.error('Error fetching secretaries:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleActive = async (id: string, currentStatus: boolean) => {
        try {
            const { error } = await supabase
                .from('users')
                .update({ is_active: !currentStatus })
                .eq('id', id);

            if (error) throw error;
            fetchSecretaries();
        } catch (error) {
            console.error('Error updating secretary:', error);
        }
    };

    if (loading) return <ShimmerTable rows={3} />;

    return (
        <div className={styles.studentList}>
            <div className={styles.header}>
                <h2 className={styles.title}>Gestion des Secrétaires</h2>
                <button className={styles.addButton} onClick={onAddSecretary}>
                    <span>➕</span>
                    Ajouter Secrétaire
                </button>
            </div>

            {secretaries.length === 0 ? (
                <div className={styles.emptyState}>Aucune secrétaire enregistrée</div>
            ) : (
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Nom Complet</th>
                            <th>Email</th>
                            <th>Date d'Ajout</th>
                            <th>Statut</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {secretaries.map((secretary) => (
                            <tr key={secretary.id}>
                                <td><strong>{secretary.full_name}</strong></td>
                                <td>{secretary.email}</td>
                                <td>{new Date(secretary.created_at).toLocaleDateString('fr-FR')}</td>
                                <td>
                                    <span className={`${styles.badge} ${secretary.is_active ? styles.active : styles.suspended}`}>
                                        {secretary.is_active ? 'Actif' : 'Inactif'}
                                    </span>
                                </td>
                                <td>
                                    <button
                                        className={styles.iconButton}
                                        onClick={() => toggleActive(secretary.id, secretary.is_active)}
                                        title={secretary.is_active ? 'Désactiver' : 'Activer'}
                                    >
                                        {secretary.is_active ? '🔒' : '🔓'}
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
