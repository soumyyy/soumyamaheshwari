import type { ReactNode } from "react";
import styles from "./ExperienceItem.module.css";

type Props = {
    title: string;
    role: string;
    date: string;
    location: string;
    metric?: { value: string; label: string };
    summary: string;
    bullets: ReactNode[];
};

export default function ExperienceItem({ title, role, date, location, metric, summary, bullets }: Props) {
    return (
        <details className={styles.item}>
            <summary>
                <span className={styles.date}>{date}</span>
                <span className={styles.head}>
                    <span className={styles.title}>{title}</span>
                    <span className={styles.role}>{role} · {location}</span>
                </span>
                {metric && (
                    <span className={styles.metric}>
                        <strong>{metric.value}</strong> {metric.label}
                    </span>
                )}
                <span className={styles.summary}>{summary}</span>
                <span className={styles.toggle} aria-hidden="true" />
            </summary>
            <ul>
                {bullets.map((bullet, i) => <li key={i}>{bullet}</li>)}
            </ul>
        </details>
    );
}
