import styles from './Sidebar.module.css';
import logo from '../assets/logo1.png';

interface NavItem {
    id: string;
    label: string;
    icon: string;
    path?: string;
}

interface SidebarProps {
    activeItem: string;
    onNavigate: (id: string) => void;
    userRole: 'super_admin' | 'secretary';
    userName: string;
    onLogout: () => void;
    isOpen?: boolean;
    onClose?: () => void;
}

export default function Sidebar({ activeItem, onNavigate, userRole, userName, onLogout, isOpen, onClose }: SidebarProps) {
    const mainNav: NavItem[] = [
        { id: 'dashboard', label: 'Tableau de bord', icon: '📊' },
        { id: 'students', label: 'Élèves', icon: '👥' },
        { id: 'exams', label: 'Examens', icon: '📝' },
        { id: 'expenses', label: 'Dépenses', icon: '💰' },
        { id: 'courses', label: 'Cours & Supports', icon: '📚' },
        { id: 'payments', label: 'Impayés', icon: '⚠️' },
    ];

    const adminNav: NavItem[] = userRole === 'super_admin'
        ? [
            { id: 'secretaries', label: 'Secrétaires', icon: '👔' },
            { id: 'packages', label: 'Tarifs', icon: '🏷️' }, // Changed icon for relevance
            { id: 'reports', label: 'Rapports', icon: '📈' },
        ]
        : [];

    const settingsNav: NavItem[] = [
        { id: 'settings', label: 'Paramètres', icon: '⚙️' },
    ];

    const renderNavItem = (item: NavItem) => (
        <li key={item.id} className={styles.navItem}>
            <a
                className={`${styles.navLink} ${activeItem === item.id ? styles.active : ''}`}
                onClick={() => onNavigate(item.id)}
            >
                <span className={styles.navIcon}>{item.icon}</span>
                <span>{item.label}</span>
            </a>
        </li>
    );

    return (
        <aside className={`${styles.sidebar} ${isOpen ? styles.open : ''}`}>
            <div className={styles.logo}>
                <img
                    src={logo}
                    alt="Prestige Auto École"
                    className={styles.logoImage}
                    style={{
                        height: '60px',
                        width: '100%',
                        objectFit: 'contain',
                        margin: '5px 0'
                    }}
                />
                <button
                    onClick={onClose}
                    className={styles.closeButton}
                    style={{
                        display: isOpen ? 'block' : 'none',
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        background: 'none',
                        border: 'none',
                        fontSize: '1.5rem',
                        cursor: 'pointer',
                        color: 'var(--color-text)'
                    }}
                >
                    ×
                </button>
                <div className={styles.logoText} style={{ display: 'none' }}>
                    🚗 Prestige Auto École
                </div>
            </div>

            <nav className={styles.nav}>
                <div className={styles.navSection}>
                    <div className={styles.navTitle}>Principal</div>
                    <ul className={styles.navList}>
                        {mainNav.map(renderNavItem)}
                    </ul>
                </div>

                {adminNav.length > 0 && (
                    <div className={styles.navSection}>
                        <div className={styles.navTitle}>Administration</div>
                        <ul className={styles.navList}>
                            {adminNav.map(renderNavItem)}
                        </ul>
                    </div>
                )}

                <div className={styles.navSection}>
                    <div className={styles.navTitle}>Système</div>
                    <ul className={styles.navList}>
                        {settingsNav.map(renderNavItem)}
                    </ul>
                </div>
            </nav>

            <div className={styles.userSection}>
                <div className={styles.userInfo}>
                    <div className={styles.userAvatar}>
                        {userName.charAt(0).toUpperCase()}
                    </div>
                    <div className={styles.userDetails}>
                        <div className={styles.userName}>{userName}</div>
                        <div className={styles.userRole}>
                            {userRole === 'super_admin' ? 'Super Admin' : 'Secrétaire'}
                        </div>
                    </div>
                </div>
                <button
                    onClick={onLogout}
                    className={styles.logoutButton}
                    title="Se déconnecter"
                >
                    🚪
                </button>
            </div>
        </aside>
    );
}
