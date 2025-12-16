import styles from '../students/StudentList.module.css';

export default function Reports() {
    return (
        <div className={styles.studentList}>
            <div className={styles.header}>
                <h2 className={styles.title}>Rapports & Statistiques</h2>
            </div>

            <div style={{ padding: 'var(--spacing-xl)' }}>
                <div style={{
                    background: 'var(--color-bg-card)',
                    padding: 'var(--spacing-xl)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--color-border)',
                    marginBottom: 'var(--spacing-lg)'
                }}>
                    <h3 style={{ marginBottom: 'var(--spacing-md)', fontSize: '1.125rem' }}>📊 Rapports Disponibles</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 'var(--spacing-md)' }}>
                        <button className={styles.addButton} style={{ width: '100%' }}>
                            📈 Rapport Revenus
                        </button>
                        <button className={styles.addButton} style={{ width: '100%' }}>
                            💰 Rapport Dépenses
                        </button>
                        <button className={styles.addButton} style={{ width: '100%' }}>
                            👥 Rapport Inscriptions
                        </button>
                        <button className={styles.addButton} style={{ width: '100%' }}>
                            📝 Rapport Examens
                        </button>
                    </div>
                </div>

                <div style={{
                    background: 'var(--color-bg-card)',
                    padding: 'var(--spacing-xl)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--color-border)'
                }}>
                    <h3 style={{ marginBottom: 'var(--spacing-md)', fontSize: '1.125rem' }}>📥 Export</h3>
                    <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-md)' }}>
                        Exportez vos données au format PDF ou Excel
                    </p>
                    <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
                        <button className={styles.addButton}>
                            📄 Export PDF
                        </button>
                        <button className={styles.addButton}>
                            📊 Export Excel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
