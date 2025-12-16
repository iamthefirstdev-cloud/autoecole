import { useState } from 'react';
import styles from '../students/StudentForm.module.css';
import { LOCATIONS, generateSecretaryEmail } from '../../lib/constants';
import { createClient } from '@supabase/supabase-js';

// Configuration Supabase for temporary client
const SUPABASE_URL = 'https://ynnlwldzmgracyumiyef.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlubmx3bGR6bWdyYWN5dW1peWVmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU4ODg2MDMsImV4cCI6MjA4MTQ2NDYwM30.NfAcXXsVeuLnd4eGabRW6Wb76Bey-6BOwoYM0Xl5XUI';

interface SecretaryFormProps {
    onClose: () => void;
    onSuccess: () => void;
}

export default function SecretaryForm({ onClose, onSuccess }: SecretaryFormProps) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        full_name: '',
        location: 'ouaga',
        password: '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const generatedEmail = generateSecretaryEmail(formData.full_name, formData.location);

            // Create a temporary client that DOES NOT persist the session
            // This ensures the current 'Super Admin' session is NOT replaced by the new 'Secretary' session
            const tempSupabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
                auth: {
                    persistSession: false,
                    autoRefreshToken: false,
                    detectSessionInUrl: false
                }
            });

            const { error } = await tempSupabase.auth.signUp({
                email: generatedEmail,
                password: formData.password,
                options: {
                    data: {
                        full_name: formData.full_name,
                        role: 'secretary',
                        location: formData.location
                    }
                }
            });

            if (error) throw error;

            alert(`Secrétaire créée avec succès !\n\nIMPORTANT - Identifiants à transmettre :\nNom (pour connexion) : ${formData.full_name}\nLocalité : ${LOCATIONS.find(l => l.id === formData.location)?.label}\nMot de passe : ${formData.password}`);

            onSuccess();
            onClose();
        } catch (error: any) {
            console.error('Error creating secretary:', error);
            alert("Erreur lors de la création: " + (error.message || error));
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    return (
        <div className={styles.modal} onClick={onClose}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h2 className={styles.modalTitle}>Ajouter une Secrétaire</h2>
                    <button className={styles.closeButton} onClick={onClose}>✕</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className={styles.modalBody}>
                        <div className={styles.form}>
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
                                    placeholder="Ex: Sophie Ouédraogo"
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.label}>
                                    Localité <span className={styles.required}>*</span>
                                </label>
                                <select
                                    name="location"
                                    className={styles.select}
                                    value={formData.location}
                                    onChange={handleChange}
                                    required
                                >
                                    {LOCATIONS.map(loc => (
                                        <option key={loc.id} value={loc.id}>{loc.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.label}>
                                    Mot de passe <span className={styles.required}>*</span>
                                </label>
                                <input
                                    type="password"
                                    name="password"
                                    className={styles.input}
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                    placeholder="******"
                                />
                            </div>
                        </div>
                    </div>

                    <div className={styles.modalFooter}>
                        <button type="button" className={styles.cancelButton} onClick={onClose} disabled={loading}>
                            Annuler
                        </button>
                        <button type="submit" className={styles.submitButton} disabled={loading}>
                            {loading ? 'Création...' : 'Créer le compte'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
