import type { Project } from "@/data/projects";
import styles from "./AppLink.module.css";

export function actionHref(project: Project) {
    if (project.action) return project.action.url ?? project.link ?? project.github;
}

export default function AppLink({ project, shortLabel }: { project: Project; shortLabel?: string }) {
    const { action, name } = project;
    const href = actionHref(project);
    if (!action || !href) return null;

    return (
        <a className={styles.action} href={href} target="_blank" rel="noopener noreferrer"
            aria-label={`${action.label} · ${name}`}>
            {shortLabel ? (
                <>
                    <span className={styles.full}>{action.label}</span>
                    <span className={styles.short}>{shortLabel}</span>
                </>
            ) : action.label}
            <span aria-hidden="true">↗</span>
        </a>
    );
}
