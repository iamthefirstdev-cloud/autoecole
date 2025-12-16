import styles from './StatsCard.module.css';

interface StatsCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: string;
    color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple';
    trend?: {
        value: number;
        isPositive: boolean;
    };
}

export default function StatsCard({
    title,
    value,
    subtitle,
    icon,
    color = 'blue',
    trend
}: StatsCardProps) {
    return (
        <div className={`${styles.statsCard} ${styles[color]}`}>
            <div className={styles.header}>
                <div className={styles.title}>{title}</div>
                <div className={styles.icon}>{icon}</div>
            </div>

            <div className={styles.value}>{value}</div>

            {subtitle && (
                <div className={styles.subtitle}>{subtitle}</div>
            )}

            {trend && (
                <div className={`${styles.trend} ${trend.isPositive ? styles.up : styles.down}`}>
                    {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
                </div>
            )}
        </div>
    );
}
