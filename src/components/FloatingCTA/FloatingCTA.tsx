import { useState, useEffect } from 'react';
import { useGlobalSettings } from '../../hooks/useGlobalSettings';
import styles from './FloatingCTA.module.css';

const FloatingCTA = () => {
    const { getWhatsAppUrl } = useGlobalSettings();
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Initial show after 2s for demo/testing, then every 30s cycle
        const initialTimer = setTimeout(() => setIsVisible(true), 2000);

        const interval = setInterval(() => {
            setIsVisible(true);
            // Optional: Auto-hide after some time? 
            // For now, it just ensures it pops up if closed or hidden.
            // If we want it to "appear every 30s", we can toggle it.
            // Let's assume it stays until closed, and if closed, it reappears.
        }, 20000);

        return () => {
            clearTimeout(initialTimer);
            clearInterval(interval);
        };
    }, []);

    const handleClose = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsVisible(false);
    };

    if (!isVisible) return null;

    return (
        <div
            className={styles.container}
            onClick={() => {
                const message = "Bonjour, je souhaite faire une inscription rapide (via popup).";
                window.open(getWhatsAppUrl(message), '_blank');
            }}
        >
            <button className={styles.closeBtn} onClick={handleClose}>×</button>
            <div className={styles.content}>
                <span className={styles.subtext}>Offre Limitée - Places restantes</span>
                <h2 className={styles.title}>INSCRIPTION RAPIDE</h2>
            </div>
            <div className={styles.arrow}>➜</div>
        </div>
    );
};

export default FloatingCTA;
