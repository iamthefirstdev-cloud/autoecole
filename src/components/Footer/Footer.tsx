import styles from './Footer.module.css';

const Footer = () => {
    return (
        <footer className={styles.footer}>
            <div className={`container ${styles.container}`}>
                <div className={styles.col}>
                    <h3 className={styles.logo}>Prestige Auto École</h3>
                    <p className={styles.copy}>© 2024 Tous droits réservés.</p>
                </div>

                <div className={styles.col}>
                    <h4>Navigation</h4>
                    <ul>
                        <li>Accueil</li>
                        <li>Nos Formules</li>
                        <li>Code en ligne</li>
                        <li>Contact</li>
                    </ul>
                </div>

                <div className={styles.col}>
                    <h4>Légal</h4>
                    <ul>
                        <li>Mentions Légales</li>
                        <li>CGV</li>
                        <li>Politique de confidentialité</li>
                    </ul>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
