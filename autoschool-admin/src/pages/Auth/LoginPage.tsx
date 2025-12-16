import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import styles from './LoginPage.module.css';
import { LOCATIONS, generateSecretaryEmail } from '../../lib/constants';

type LoginMode = 'admin' | 'secretary';

export default function LoginPage() {
    const [loading, setLoading] = useState(false);
    const [loginMode, setLoginMode] = useState<LoginMode>('admin');
    const [isLogin, setIsLogin] = useState(true); // Toggle between Login and Signup (Admin only)

    // Admin fields
    const [email, setEmail] = useState('');

    // Secretary fields
    const [fullName, setFullName] = useState('');
    const [location, setLocation] = useState('ouaga');

    // Common
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            let emailToUse = email;

            if (loginMode === 'secretary') {
                emailToUse = generateSecretaryEmail(fullName, location);
            }

            if (isLogin || loginMode === 'secretary') {
                const { error } = await supabase.auth.signInWithPassword({
                    email: emailToUse,
                    password,
                });
                if (error) throw error;
            } else {
                // Admin Signup
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            full_name: 'Admin User',
                            role: 'super_admin'
                        },
                    },
                });
                if (error) throw error;
                alert('Inscription réussie ! Vous pouvez maintenant vous connecter.');
                setIsLogin(true);
            }
        } catch (err: any) {
            console.error('Auth error:', err);
            setError(err.message || 'Une erreur est survenue');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            {/* Left Panel - Visuals */}
            <div className={styles.leftPanel}>
                <div className={styles.galleryGrid}>
                    {[...Array(9)].map((_, i) => (
                        <div key={i} className={styles.galleryItem}>
                            {/* Visual placeholders handled by CSS */}
                        </div>
                    ))}
                </div>
            </div>

            {/* Right Panel - Form */}
            <div className={styles.rightPanel}>
                <button className={styles.langSwitch}>
                    English 🌍
                </button>

                <div className={styles.formWrapper}>
                    <div className={styles.brandHeader}>
                        <div className={styles.logoContainer}>
                            <span className={styles.logo}>♾️</span>
                            <h1 className={styles.brandName}>Prestige Admin SaaS</h1>
                        </div>
                        <p className={styles.subtitle}>
                            S'identifier
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', justifyContent: 'center' }}>
                        <button
                            type="button"
                            onClick={() => setLoginMode('admin')}
                            style={{
                                padding: '0.5rem 1rem',
                                borderRadius: '20px',
                                border: '1px solid var(--color-border)',
                                background: loginMode === 'admin' ? 'var(--color-primary)' : 'transparent',
                                color: loginMode === 'admin' ? '#fff' : 'var(--color-text-primary)',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                        >
                            Administrateur
                        </button>
                        <button
                            type="button"
                            onClick={() => setLoginMode('secretary')}
                            style={{
                                padding: '0.5rem 1rem',
                                borderRadius: '20px',
                                border: '1px solid var(--color-border)',
                                background: loginMode === 'secretary' ? 'var(--color-primary)' : 'transparent',
                                color: loginMode === 'secretary' ? '#fff' : 'var(--color-text-primary)',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                        >
                            Secrétaire
                        </button>
                    </div>

                    {error && (
                        <div style={{
                            padding: '1rem',
                            background: '#fee2e2',
                            color: '#991b1b',
                            borderRadius: '8px',
                            marginBottom: '1.5rem',
                            fontSize: '0.9rem'
                        }}>
                            ⚠️ {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        {loginMode === 'admin' ? (
                            <div className={styles.formGroup}>
                                <label className={styles.label}>E-mail: <span style={{ color: 'red' }}>*</span></label>
                                <div className={styles.inputWrapper}>
                                    <input
                                        type="email"
                                        className={styles.input}
                                        placeholder="admin@prestige.bf"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Nom Complet: <span style={{ color: 'red' }}>*</span></label>
                                    <div className={styles.inputWrapper}>
                                        <input
                                            type="text"
                                            className={styles.input}
                                            placeholder="Ex: Sophie Ouédraogo"
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Localité: <span style={{ color: 'red' }}>*</span></label>
                                    <div className={styles.inputWrapper}>
                                        <select
                                            className={styles.input} // reusing input style
                                            value={location}
                                            onChange={(e) => setLocation(e.target.value)}
                                            style={{ width: '100%', height: '42px' }}
                                            required
                                        >
                                            {LOCATIONS.map(loc => (
                                                <option key={loc.id} value={loc.id}>{loc.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </>
                        )}

                        <div className={styles.formGroup}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <label className={styles.label} style={{ marginBottom: 0 }}>Mot de passe: <span style={{ color: 'red' }}>*</span></label>
                                {(isLogin || loginMode === 'secretary') && (
                                    <a href="#" className={styles.link}>Mot de passe oublié?</a>
                                )}
                            </div>
                            <div className={styles.inputWrapper}>
                                <input
                                    type="password"
                                    className={styles.input}
                                    placeholder="Mot de passe"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {(isLogin || loginMode === 'secretary') && (
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem', gap: '0.5rem' }}>
                                <input type="checkbox" id="remember" style={{ width: '18px', height: '18px' }} />
                                <label htmlFor="remember" style={{ color: '#6b7280', fontSize: '0.95rem' }}>Souviens-toi de moi</label>
                            </div>
                        )}

                        <button
                            type="submit"
                            className={styles.submitButton}
                            disabled={loading}
                        >
                            {loading ? 'Chargement...' : (loginMode === 'admin' && !isLogin ? 'S\'inscrire' : 'Connexion')}
                        </button>

                        <div className={styles.footer}>
                            {loginMode === 'admin' && (
                                <>
                                    {isLogin ? 'Nouveau Admin? ' : 'Déjà un compte? '}
                                    <button
                                        type="button"
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
                                        className={styles.link}
                                        onClick={() => {
                                            setIsLogin(!isLogin);
                                            setError(null);
                                        }}
                                    >
                                        {isLogin ? 'Créer un compte' : 'Connexion'}
                                    </button>
                                </>
                            )}
                        </div>

                        <div style={{ marginTop: '3rem', fontSize: '0.8rem', color: '#9ca3af', textAlign: 'center' }}>
                            Tous les droits sont réservés © 2025 Prestige-SaaS
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
