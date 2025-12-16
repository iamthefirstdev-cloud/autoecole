import styles from './Testimonials.module.css';

const Testimonials = () => {
    const testimonials = [
        {
            name: "Abdoulaye Ouédraogo",
            role: "Permis B - 3 mois",
            text: "J'avais peur de conduire, mais les moniteurs de Prestige Auto École m'ont trouvé une patience incroyable. Aujourd'hui je conduis en toute confiance dans Ouagadougou !",
            rating: 5
        },
        {
            name: "Fatoumata Sawadogo",
            role: "Code en ligne",
            text: "Le code en ligne m'a permis d'étudier à mon rythme. En 2 semaines, j'ai eu mon code du premier coup. Merci Prestige !",
            rating: 5
        },
        {
            name: "Karim Bambara",
            role: "Permis Accéléré",
            text: "Formation intensive de qualité ! En 15 jours j'ai obtenu mon permis. Les véhicules sont récents et climatisés, c'est vraiment professionnel.",
            rating: 5
        }
    ];

    return (
        <section className={styles.section} id="temoignages">
            <div className="container">
                <h2 className={styles.heading}>Ils ont pris le volant avec nous</h2>
                <div className={styles.grid}>
                    {testimonials.map((testimonial, i) => (
                        <div key={i} className={styles.card}>
                            <div className={styles.result}>{testimonial.role}</div>
                            <p className={styles.text}>"{testimonial.text}"</p>
                            <div className={styles.name}>- {testimonial.name}</div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Testimonials;
