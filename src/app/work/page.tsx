import type { Metadata } from "next";
import Link from "next/link";
import { projects } from "@/data/projects";
import { GROUPS, ORBITING, find, numberOf } from "@/data/work";
import { placeOrbits } from "@/lib/orbits";
import Orbit from "@/components/Orbit";
import AppLink from "@/components/AppLink";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import styles from "./work.module.css";

export const metadata: Metadata = {
    title: "work · soumya maheshwari",
    description: "everything i built, grouped by who it was for.",
};

const { rings, placed } = placeOrbits(ORBITING);
const items = placed.map((spot) => {
    const project = find(spot.id)!;
    const { name, started } = ORBITING.find((entry) => entry.id === spot.id)!;
    return { ...spot, name, started, who: project.who, summary: project.summary || project.problem[0] };
}).sort((a, b) => b.started.localeCompare(a.started));

export default function Work() {
    return (
        <main className={styles.main}>
            <SiteNav />
            <Orbit count={projects.length} items={items} rings={rings} />

            {GROUPS.map((group) => {
                const members = projects.filter((project) => project.section === group.section);
                if (members.length === 0) return null;
                return (
                    <section key={group.section} className={styles.group} aria-labelledby={`group-${group.section}`}>
                        <header className={styles.groupHead}>
                            <h2 id={`group-${group.section}`}>{group.title}</h2>
                            <p>{members.length === 1 ? group.blurb : `${members.length} projects, ${group.blurb}`}</p>
                        </header>
                        <ul className={styles.rows}>
                            {members.map((project) => (
                                <li key={project.id} className={`${styles.row} rise`}>
                                    <span className={styles.number}>{numberOf(project.id)}</span>
                                    <h3 className={styles.name}>
                                        <Link href={`/work/${project.id}`}>
                                            <span>{project.name}</span>
                                        </Link>
                                    </h3>
                                    <p className={styles.who}>{project.who}</p>
                                    <p className={styles.summary}>{project.summary || project.problem[0]}</p>
                                    {project.action ? <AppLink project={project} /> : (
                                        <span className={styles.arrow} aria-hidden="true">→</span>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </section>
                );
            })}

            <SiteFooter />
        </main>
    );
}
