import styles from './Contact.module.css';
import cityImg from '../../assets/city-stop.jpg';
import { useGlobalSettings } from '../../hooks/useGlobalSettings';

const Contact = () => {
    const { whatsappNumber, mapUrl } = useGlobalSettings();

    return (
        <section className={styles.section} id="contact">
            <div className={`container ${styles.container}`}>
                <div className={styles.info}>
                    <h2 className={styles.heading}>Passez nous voir</h2>
                    <p className={styles.desc}>Notre agence est située au cœur de la ville, facile d'accès en transports en commun.</p>

                    <div className={styles.details}>
                        <div className={styles.detailItem}>
                            <strong>Adresse</strong>
                            <span>Ouagadougou, Bobo Dioulasso, Fada N'Gourma, Ziniaré</span>
                        </div>
                        <div className={styles.detailItem}>
                            <strong>Téléphone</strong>
                            <span>
                                +226 78 03 03 96<br />
                                {whatsappNumber}
                            </span>
                        </div>
                        <div className={styles.detailItem}>
                            <strong>Horaires</strong>
                            <span>Lun - Ven : 8h - 17h</span>
                        </div>
                    </div>
                </div>

                <div className={styles.map}>
                    {/* Mock Map with Image Background */}
                    <a
                        href={mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.mapLink}
                        title="Ouvrir dans Google Maps"
                    >
                        <div className={styles.mapPlaceholder} style={{ backgroundImage: `url(${cityImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
                            <div className={styles.mapOverlay}>
                                <span>📍 Voir sur la carte</span>
                            </div>
                        </div>
                    </a>
                </div>
            </div>
        </section>
    );
};

export default Contact;
