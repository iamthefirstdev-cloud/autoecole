import { useEffect, useState } from 'react';
import styles from './SteeringWheel.module.css';
// We will import the image after generation, assuming path
import wheelImg from '../../assets/volant.png';

const SteeringWheel = () => {
    const [rotation, setRotation] = useState(0);

    useEffect(() => {
        const handleScroll = () => {
            const scrollY = window.scrollY;
            // Rotate 1 degree per 2 pixels of scroll for a "driving" feel
            setRotation(scrollY * 0.5);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className={styles.wheelContainer}>
            <img
                src={wheelImg}
                alt="Steering Wheel"
                className={styles.wheel}
                style={{ transform: `rotate(${rotation}deg)` }}
            />
        </div>
    );
};

export default SteeringWheel;
