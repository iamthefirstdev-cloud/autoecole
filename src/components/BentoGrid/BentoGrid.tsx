import styles from './BentoGrid.module.css';
import signsImg from '../../assets/code-signs.jpg';
import trucksImg from '../../assets/p9.png';

const BentoGrid = () => {
    return (
        <section className={styles.section} id="avantages">
            <div className={`container`}>
                <div className={styles.grid}>
                    {/* Card 1: Main Feature */}
                    <div className={`${styles.card} ${styles.large}`}>
                        <div className={styles.cardContent}>
                            <div className={styles.textGroup}>
                                <h3>Notre Flotte Prestige</h3>
                                <p>Des véhicules modernes et équipés pour votre apprentissage dans les meilleures conditions.</p>
                            </div>
                            <div className={styles.imageWrapper}>
                                <img src={trucksImg} alt="Flotte de véhicules Prestige Auto École" className={styles.cardImage} />
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Secondary */}
                    <div className={`${styles.card} ${styles.photoCard}`} style={{ backgroundImage: `url(${signsImg})` }}>
                        <div className={styles.overlayContent}>
                            <h3>Taux de Réussite Élevé</h3>
                            <p>Nous vous préparons intensivement pour l'examen du code et de la conduite.</p>
                        </div>
                    </div>

                    {/* Card 3: Tertiary */}
                    <div className={styles.card}>
                        <div className={styles.cardContent}>
                            <h3>Horaires Flexibles</h3>
                            <p>Des leçons de conduite de 7h à 20h, y compris le samedi.</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default BentoGrid;
