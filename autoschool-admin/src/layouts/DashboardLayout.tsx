import { type ReactNode, useState } from 'react';
import Sidebar from './Sidebar';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import styles from './DashboardLayout.module.css';

interface DashboardLayoutProps {
    children: ReactNode;
    pageTitle: string;
    activeNav: string;
    onNavigate: (id: string) => void;
}

export default function DashboardLayout({
    children,
    pageTitle,
    activeNav,
    onNavigate
}: DashboardLayoutProps) {
    const { theme, toggleTheme } = useTheme();
    const { user, role, signOut } = useAuth();

    const userName = user?.user_metadata?.full_name || user?.email || 'Utilisateur';

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className={styles.layout}>
            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div
                    className={styles.overlay}
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            <Sidebar
                activeItem={activeNav}
                onNavigate={(id) => {
                    onNavigate(id);
                    setIsSidebarOpen(false); // Close on mobile when navigating
                }}
                userRole={role || 'secretary'}
                userName={userName}
                onLogout={signOut}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            <main className={styles.main}>
                <header className={styles.header}>
                    <div className={styles.headerLeft}>
                        <button
                            className={styles.hamburger}
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        >
                            ☰
                        </button>
                        <h1 className={styles.pageTitle}>{pageTitle}</h1>
                    </div>

                    <div className={styles.headerRight}>
                        <div className={styles.searchBar}>
                            <span>🔍</span>
                            <input type="text" placeholder="Chercher..." />
                        </div>

                        <button
                            className={styles.iconButton}
                            onClick={toggleTheme}
                            title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
                        >
                            {theme === 'dark' ? '☀️' : '🌙'}
                        </button>

                        <button className={styles.iconButton}>
                            🔔
                        </button>
                    </div>
                </header>

                <div className={styles.content}>
                    {children}
                </div>
            </main>
        </div>
    );
}
