import styles from './Shimmer.module.css';

export function ShimmerCard() {
    return (
        <div className={styles.shimmerCard}>
            <div className={styles.shimmerHeader}>
                <div className={`${styles.shimmer} ${styles.shimmerTitle}`} />
                <div className={`${styles.shimmer} ${styles.shimmerIcon}`} />
            </div>
            <div className={`${styles.shimmer} ${styles.shimmerValue}`} />
            <div className={`${styles.shimmer} ${styles.shimmerSubtitle}`} />
        </div>
    );
}

export function ShimmerTable({ rows = 5 }: { rows?: number }) {
    return (
        <div className={styles.shimmerTable}>
            <div className={styles.shimmerTableHeader}>
                <div className={`${styles.shimmer} ${styles.shimmerTableTitle}`} />
                <div className={`${styles.shimmer} ${styles.shimmerTableButton}`} />
            </div>
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className={styles.shimmerTableRow}>
                    <div className={`${styles.shimmer} ${styles.shimmerCell}`} />
                    <div className={`${styles.shimmer} ${styles.shimmerCell}`} />
                    <div className={`${styles.shimmer} ${styles.shimmerCell}`} />
                    <div className={`${styles.shimmer} ${styles.shimmerCell}`} />
                </div>
            ))}
        </div>
    );
}
