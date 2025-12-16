import { useState, useEffect } from 'react';
import { useGlobalSettings } from '../../hooks/useGlobalSettings';
import { Menu, User, MessageCircle, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import styles from './Header.module.css';
import { supabase } from '../../lib/supabase';
import logoImg from '../../assets/logo.png';

interface Package {
    id: string;
    name: string;
    amount: number;
}

const Header = () => {
    const [activeSection, setActiveSection] = useState("l'Accueil");
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isRegistrationOpen, setIsRegistrationOpen] = useState(false);
    const [isScrolling, setIsScrolling] = useState(false);

    // Dynamic Packages State
    const [packages, setPackages] = useState<Package[]>([]);
    const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);

    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        fetchPackages();
    }, []);

    const fetchPackages = async () => {
        try {
            const { data, error } = await supabase
                .from('packages')
                .select('id, name, amount')
                .eq('is_active', true)
                .order('display_order', { ascending: true });

            if (error) throw error;
            setPackages(data || []);
        } catch (error) {
            console.error('Error fetching packages:', error);
        }
    };

    useEffect(() => {
        let scrollTimeout: number;

        const onScroll = () => {
            setIsScrolling(true);
            window.clearTimeout(scrollTimeout);
            scrollTimeout = window.setTimeout(() => {
                setIsScrolling(false);
            }, 150);
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.clearTimeout(scrollTimeout);
        };
    }, []);

    const sections = [
        { id: 'accueil', label: "l'Accueil" },
        { id: 'avantages', label: "nos Avantages" },
        { id: 'programme', label: "le Programme" },
        { id: 'tarifs', label: "nos Tarifs" },
        { id: 'temoignages', label: "les Témoignages" },
        { id: 'contact', label: "le Contact" }
    ];

    useEffect(() => {
        if (location.pathname !== '/') {
            setActiveSection("l'Espace Élève");
            return;
        }

        const handleScroll = () => {
            let current = "l'Accueil";
            for (const section of sections) {
                const element = document.getElementById(section.id);
                if (element) {
                    const rect = element.getBoundingClientRect();
                    if (rect.top < window.innerHeight / 2 && rect.bottom > 100) {
                        current = section.label;
                    }
                }
            }
            setActiveSection(current);
        };

        window.addEventListener('scroll', handleScroll);
        handleScroll();
        return () => window.removeEventListener('scroll', handleScroll);
    }, [location.pathname]);

    const scrollToSection = (id: string) => {
        if (location.pathname !== '/') {
            navigate('/');
            setTimeout(() => {
                const element = document.getElementById(id);
                if (element) element.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        } else {
            const element = document.getElementById(id);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        }
        setIsMenuOpen(false);
    };

    const toggleRegistration = () => {
        setIsRegistrationOpen(!isRegistrationOpen);
        setIsMenuOpen(false);
    };

    const { getWhatsAppUrl } = useGlobalSettings();

    const handleWhatsAppRedirect = () => {
        let message = "Bonjour, je suis intéressé par vos formations.";

        if (selectedPackage) {
            message = `Bonjour, je souhaite m'inscrire au forfait : *${selectedPackage.name}* (${new Intl.NumberFormat('fr-FR').format(selectedPackage.amount)} FCFA).`;
        }

        window.open(getWhatsAppUrl(message), '_blank');
    };

    return (
        <header className={styles.headerWrapper}>

            {/* Satellite Student Button */}
            <div className={`${styles.satelliteWrapper} ${isScrolling ? styles.satelliteScrolling : ''}`}>
                <Link to="/eleve" className={styles.satellite} title="Espace Élève">
                    <User size={20} className={styles.userIcon} />
                    <span className={styles.satelliteText}>Espace Élève</span>
                </Link>
                <div className={styles.connector}></div>
            </div>

            <div className={`${styles.pill} ${isMenuOpen ? styles.pillOpen : ''} ${isRegistrationOpen ? styles.pillRegistration : ''} ${isScrolling ? styles.pillScrolling : ''}`}>

                {/* Standard Header Bar */}
                {!isRegistrationOpen && (
                    <div className={styles.headerBar} onClick={() => setIsMenuOpen(!isMenuOpen)}>

                        <div className={styles.left}>
                            <img src={logoImg} alt="Prestige Auto École" className={styles.headerLogo} />
                        </div>

                        <div className={styles.center}>
                            <span className={styles.text}>Vous êtes sur {activeSection}</span>
                        </div>

                        <div className={styles.right}>
                            <button
                                className={styles.inscriptionBtn}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    toggleRegistration();
                                }}
                            >
                                <span className={styles.btnText}>Inscription</span>
                                <span className={styles.promoBadge}>🎉</span>
                            </button>
                            <div className={styles.separator}></div>
                            <Menu size={20} className={styles.menuIcon} onClick={(e) => { e.stopPropagation(); setIsMenuOpen(!isMenuOpen); }} />
                        </div>
                    </div>
                )}

                {/* Registration Modal Content */}
                {isRegistrationOpen && (
                    <div className={styles.registrationContent}>
                        <div className={styles.regHeader}>
                            <h2>Inscription Rapide</h2>
                            <button className={styles.closeBtn} onClick={toggleRegistration}>
                                <X size={24} />
                            </button>
                        </div>
                        <div className={styles.regBody}>
                            <p>Choisissez votre formule :</p>
                            <div className={styles.regOptions}>
                                {packages.map((pkg) => (
                                    <button
                                        key={pkg.id}
                                        className={`${styles.optionBtn} ${selectedPackage?.id === pkg.id ? styles.selectedOption : ''}`}
                                        onClick={() => setSelectedPackage(pkg)}
                                    >
                                        {pkg.name}
                                    </button>
                                ))}

                                <button
                                    className={`${styles.optionBtn} ${styles.promoBtn}`}
                                    onClick={() => {
                                        navigate('/promo');
                                        toggleRegistration();
                                    }}
                                >
                                    🎉 Voir nos Promotions
                                </button>
                            </div>
                            <div className={styles.whatsappWrapper}>
                                <p>Une question ? Discutez avec nous :</p>
                                <button
                                    className={styles.whatsappBtn}
                                    onClick={handleWhatsAppRedirect}
                                >
                                    <MessageCircle size={20} />
                                    {selectedPackage ? `S'inscrire via WhatsApp` : 'Nous contacter sur WhatsApp'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Dropdown Navigation - Always rendered for animation, visibility controlled by CSS */}
                {!isRegistrationOpen && (
                    <nav className={`${styles.dropdownNav} ${isMenuOpen ? styles.navOpen : ''}`}>
                        <ul className={styles.navList}>
                            {sections.map((section) => (
                                <li key={section.id} className={styles.navItem} onClick={(e) => {
                                    e.stopPropagation();
                                    scrollToSection(section.id);
                                }}>
                                    <span className={styles.navLabel}>Aller vers {section.label}</span>
                                </li>
                            ))}
                        </ul>
                    </nav>
                )}
            </div>
        </header>
    );
};

export default Header;
