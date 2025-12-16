import { useAuth } from '../../contexts/AuthContext';
import { useAppSettings } from '../../hooks/useAppSettings';
import { useState, useEffect } from 'react';
import styles from '../students/StudentList.module.css';

export default function Settings() {
    const { role } = useAuth();
    const { getSettingValue, updateSetting, isLoading, settings } = useAppSettings();
    const [whatsappNumber, setWhatsappNumber] = useState('');
    const [mapUrl, setMapUrl] = useState('');

    useEffect(() => {
        if (!isLoading && settings) {
            // WhatsApp
            const serverWhatsapp = getSettingValue('whatsapp_phone', '22670121209');
            setWhatsappNumber(prev => prev || serverWhatsapp);

            // Map URL
            const serverMap = getSettingValue('map_url', 'https://maps.google.com');
            setMapUrl(prev => prev || serverMap);
        }
    }, [isLoading, getSettingValue, settings]);

    const handleSaveWhatsapp = () => {
        updateSetting.mutate({ key: 'whatsapp_phone', value: whatsappNumber });
    };

    const handleSaveMap = () => {
        updateSetting.mutate({ key: 'map_url', value: mapUrl });
    };

    return (
        <div className={styles.studentList}>
            <div className={styles.header}>
                <h2 className={styles.title}>Paramètres</h2>
            </div>

            <div style={{ padding: 'var(--spacing-xl)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
                {/* Configuration Site Public (Super Admin Only) */}
                {role === 'super_admin' && (
                    <div style={{
                        background: 'var(--color-bg-card)',
                        padding: 'var(--spacing-xl)',
                        borderRadius: 'var(--radius-lg)',
                        border: '1px solid #CCFF00'
                    }}>
                        <h3 style={{ marginBottom: 'var(--spacing-md)', fontSize: '1.125rem' }}>🌐 Configuration Site Public</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: 'var(--spacing-sm)', fontSize: '0.875rem', fontWeight: 600 }}>
                                    Numéro WhatsApp (Site Web)
                                </label>
                                <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>
                                    Ce numéro sera utilisé sur tous les boutons "Contact" et "Inscription" du site vitrine.
                                </p>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <input
                                        type="text"
                                        value={whatsappNumber}
                                        onChange={(e) => setWhatsappNumber(e.target.value)}
                                        placeholder="Ex: 22670121209"
                                        style={{
                                            flex: 1,
                                            padding: 'var(--spacing-sm) var(--spacing-md)',
                                            background: 'var(--color-bg)',
                                            border: '1px solid var(--color-border)',
                                            borderRadius: 'var(--radius-md)',
                                            color: 'var(--color-text)',
                                            fontSize: '0.875rem'
                                        }}
                                    />
                                    <button
                                        onClick={handleSaveWhatsapp}
                                        disabled={updateSetting.isPending}
                                        className={styles.addButton}
                                        style={{ width: 'fit-content' }}
                                    >
                                        {updateSetting.isPending ? '...' : '💾 Mettre à jour'}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: 'var(--spacing-sm)', fontSize: '0.875rem', fontWeight: 600 }}>
                                    Lien Google Maps (Carte Interactive)
                                </label>
                                <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>
                                    Le lien qui s'ouvrira lorsque les visiteurs cliqueront sur la carte dans la page Contact.
                                </p>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <input
                                        type="text"
                                        value={mapUrl}
                                        onChange={(e) => setMapUrl(e.target.value)}
                                        placeholder="Ex: https://maps.app.goo.gl/..."
                                        style={{
                                            flex: 1,
                                            padding: 'var(--spacing-sm) var(--spacing-md)',
                                            background: 'var(--color-bg)',
                                            border: '1px solid var(--color-border)',
                                            borderRadius: 'var(--radius-md)',
                                            color: 'var(--color-text)',
                                            fontSize: '0.875rem'
                                        }}
                                    />
                                    <button
                                        onClick={handleSaveMap}
                                        disabled={updateSetting.isPending}
                                        className={styles.addButton}
                                        style={{ width: 'fit-content' }}
                                    >
                                        {updateSetting.isPending ? '...' : '💾 Mettre à jour'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Profile Section */}
                <div style={{
                    background: 'var(--color-bg-card)',
                    padding: 'var(--spacing-xl)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--color-border)'
                }}>
                    <h3 style={{ marginBottom: 'var(--spacing-md)', fontSize: '1.125rem' }}>👤 Profil Utilisateur</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: 'var(--spacing-sm)', fontSize: '0.875rem', fontWeight: 600 }}>
                                Nom Complet
                            </label>
                            <input
                                type="text"
                                defaultValue="Mr. Admin"
                                style={{
                                    width: '100%',
                                    padding: 'var(--spacing-sm) var(--spacing-md)',
                                    background: 'var(--color-bg)',
                                    border: '1px solid var(--color-border)',
                                    borderRadius: 'var(--radius-md)',
                                    color: 'var(--color-text)',
                                    fontSize: '0.875rem'
                                }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: 'var(--spacing-sm)', fontSize: '0.875rem', fontWeight: 600 }}>
                                Email
                            </label>
                            <input
                                type="email"
                                defaultValue="admin@prestigeautoecole.bf"
                                style={{
                                    width: '100%',
                                    padding: 'var(--spacing-sm) var(--spacing-md)',
                                    background: 'var(--color-bg)',
                                    border: '1px solid var(--color-border)',
                                    borderRadius: 'var(--radius-md)',
                                    color: 'var(--color-text)',
                                    fontSize: '0.875rem'
                                }}
                            />
                        </div>
                        <button className={styles.addButton} style={{ width: 'fit-content' }}>
                            💾 Enregistrer
                        </button>
                    </div>
                </div>

                {/* System Preferences */}
                <div style={{
                    background: 'var(--color-bg-card)',
                    padding: 'var(--spacing-xl)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--color-border)'
                }}>
                    <h3 style={{ marginBottom: 'var(--spacing-md)', fontSize: '1.125rem' }}>⚙️ Préférences Système</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: 'var(--spacing-sm)', fontSize: '0.875rem', fontWeight: 600 }}>
                                Langue
                            </label>
                            <select style={{
                                width: '100%',
                                padding: 'var(--spacing-sm) var(--spacing-md)',
                                background: 'var(--color-bg)',
                                border: '1px solid var(--color-border)',
                                borderRadius: 'var(--radius-md)',
                                color: 'var(--color-text)',
                                fontSize: '0.875rem'
                            }}>
                                <option>Français</option>
                                <option>English</option>
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: 'var(--spacing-sm)', fontSize: '0.875rem', fontWeight: 600 }}>
                                Devise
                            </label>
                            <select style={{
                                width: '100%',
                                padding: 'var(--spacing-sm) var(--spacing-md)',
                                background: 'var(--color-bg)',
                                border: '1px solid var(--color-border)',
                                borderRadius: 'var(--radius-md)',
                                color: 'var(--color-text)',
                                fontSize: '0.875rem'
                            }}>
                                <option>FCFA (Franc CFA)</option>
                                <option>EUR (Euro)</option>
                                <option>USD (Dollar)</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* About */}
                <div style={{
                    background: 'var(--color-bg-card)',
                    padding: 'var(--spacing-xl)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--color-border)'
                }}>
                    <h3 style={{ marginBottom: 'var(--spacing-md)', fontSize: '1.125rem' }}>ℹ️ À Propos</h3>
                    <p style={{ color: 'var(--color-text-secondary)' }}>
                        <strong>Prestige Auto École</strong> - Système de Gestion<br />
                        Version 1.0.0<br />
                        © 2025 Tous droits réservés
                    </p>
                </div>
            </div>
        </div>
    );
}
