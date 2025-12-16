import styles from './Curriculum.module.css';
import { useGlobalSettings } from '../../hooks/useGlobalSettings';

const Curriculum = () => {
    const { getWhatsAppUrl } = useGlobalSettings();
    const modules = [
        { title: "Moniteurs Certifiés", desc: "Équipe pédagogue et expérimentée pour votre réussite" },
        { title: "Code de la Route", desc: "Cours en salle avec moniteur et entraînement en ligne" },
        { title: "Maîtrise du véhicule", desc: "Mécanique, installation et manipuation des commandes" },
        { title: "Circulation en conditions réelles", desc: "Agglomération, autoroute et manœuvres" },
        { title: "Préparation à l'examen", desc: "Mise en situation d'examen blanc" }
    ];

    return (
        <section className={styles.section} id="programme">
            <div className={`container ${styles.container}`}>
                <div className={styles.textSide}>
                    <div className={styles.label}>Formation Complète</div>
                    <h2 className={styles.heading}>
                        De l'inscription au permis :<br />
                        Un accompagnement étape par étape.
                    </h2>
                    <button
                        className={styles.ctaButton}
                        onClick={() => {
                            const message = "Bonjour, je suis intéressé par votre programme de formation.";
                            window.open(getWhatsAppUrl(message), '_blank');
                        }}
                    >
                        Inscrivez-vous
                    </button>
                </div>

                <div className={styles.listSide}>
                    <div className={styles.listHeader}>Ce qui est inclus</div>
                    <div className={styles.list}>
                        {modules.map((mod, index) => (
                            <div key={index} className={styles.item}>
                                <div className={styles.itemContent}>
                                    <div className={styles.itemTitle}>{mod.title}</div>
                                    <div className={styles.itemDesc}>({mod.desc})</div>
                                </div>
                                <div className={styles.plus}>+</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Curriculum;
