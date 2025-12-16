import styles from './Hero.module.css';
import heroImg from '../../assets/p10.png';
import { useGlobalSettings } from '../../hooks/useGlobalSettings';

const Hero = () => {
    const { getWhatsAppUrl } = useGlobalSettings();
    return (
        <section className={styles.hero} id="accueil">
            <div className={`container ${styles.heroContent}`}>
                <div className={styles.textContent}>
                    <div className={styles.label}>Prestige Auto École</div>
                    <h1 className={styles.title}>
                        L'Excellence du Permis.<br />
                        Votre réussite, notre signature.
                    </h1>
                    <div className={styles.ctaWrapper}>
                        <button
                            className={styles.primaryButton}
                            onClick={() => {
                                const message = "Bonjour, je souhaite m'inscrire.";
                                window.open(getWhatsAppUrl(message), '_blank');
                            }}
                        >
                            Inscrivez-vous
                        </button>
                    </div>
                </div>
                <div className={styles.imageContent}>
                    <div className={styles.imageWrapper}>
                        <img src={heroImg} alt="Élève conductrice confiante" className={styles.heroImage} />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
