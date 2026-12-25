import Image from "next/image";
import Link from "next/link";
import { FEATURED, SHOTS, find, plateFor } from "@/data/work";
import Plate from "@/components/Plate";
import AppLink from "@/components/AppLink";
import Shots from "@/components/Shots";
import SiteNav from "@/components/SiteNav";
import WallDemo from "@/components/WallDemo";
import ContributionGrid from "@/components/ContributionGrid";
import Education from "@/components/Education";
import SiteFooter from "@/components/SiteFooter";
import LocalTime from "@/components/LocalTime";
import KonamiBoost from "@/components/KonamiBoost";
import Experience from "@/components/Experience";
import styles from "./home.module.css";

export default function Home() {
    return (
        <main className={styles.main}>
            <KonamiBoost />
            <SiteNav />
            <header className={styles.hero}>
                <div className={styles.grab} data-grab aria-hidden="true" />
                <h1>i build things <em>now and then.</em></h1>
                <p>agents, ios apps and small tools for myself and a few clients.</p>
                <div className={styles.baseline}>
                    <LocalTime />
                    <a href="#about" aria-label="Scroll to about">
                        <svg width="16" height="38" viewBox="0 0 16 38" fill="none" aria-hidden="true">
                            <path d="M8 0v36m-7-7 7 7 7-7" stroke="currentColor" />
                        </svg>
                    </a>
                    <a href="/SoumyaMaheshwariResume.pdf" target="_blank" rel="noopener noreferrer">résumé ↗</a>
                </div>
            </header>

            <section id="about" className={styles.about}>
                <div className={`${styles.portrait} rise`}>
                    <Image unoptimized src="/soumya-bridge.jpg" width={2000} height={1500}
                        alt="Soumya by the water with an arched bridge behind him" />
                </div>
                <h2 className="rise">hi, i’m <em>soumya.</em></h2>
                <div className={`${styles.prose} rise`}>
                    <p>i spent a few years in founders’ offices, first at a fintech and then a healthtech
                        startup. somewhere in there i noticed i was writing specs for things i could just
                        make myself. ai made that easy, so i started.</p>
                    <p>these days it’s mostly agents, ios apps and small tools for myself and a few clients.
                        i like knowing how all of it works, from the models running on a phone to the agent
                        that never sleeps on my server.</p>
                </div>
            </section>

            <section id="eclipse" className={styles.story} aria-labelledby="eclipse-heading">
                <Image src="/projects/eclipse/logo.jpg" width={220} height={266}
                    alt="Eclipse’s chrome profile" />
                <div>
                    <h2 id="eclipse-heading">
                        <Link href="/work/eclipse">
                            <span>eclipse</span>
                        </Link>
                    </h2>
                    <p>my first attempt could play a song and read my calendar. as soon as i closed it,
                        it forgot we’d ever spoken.</p>
                    <p>five rewrites later, eclipse lives on my server. i text it on whatsapp or telegram,
                        and it remembers where we left off. these days it even controls <Link href="/work/room">my room</Link>.</p>
                    <p>every part of it has been replaced at least once. i still call it the same agent.</p>
                    <div className={styles.storyLinks}>
                        <Link href="/work/eclipse" className={styles.go}>the five rewrites</Link>
                        <a href="https://github.com/soumyyy/agent-skills" target="_blank" rel="noopener noreferrer"
                            className={styles.go}>agent skills</a>
                    </div>
                </div>
            </section>

            <section id="work" className={styles.section}>
                <div className={`${styles.heading} rise`}>
                    <h2>on the <em>wall</em></h2>
                    <Link href="/work" className={styles.go}>all projects</Link>
                </div>
                <ul className={styles.wall}>
                    {FEATURED.map(({ id, caption, shortLabel }) => {
                        const project = find(id)!;
                        const plate = plateFor(project);
                        return (
                            <li key={id} className={`${styles.tile} rise`}>
                                <div className={styles.screen}>
                                    {plate.src && ["stockportfolio", "vital"].includes(id) ? (
                                        <Image src={plate.src} width={400} height={320}
                                            alt={plate.label}
                                            className={styles.art} />
                                    ) : project.video && project.poster ? (
                                        <WallDemo src={project.video} poster={project.poster} title={project.name} />
                                    ) : SHOTS[project.id] ? (
                                        <Shots shots={SHOTS[project.id]} />
                                    ) : (
                                        <Plate {...plate} tone={plate.kind === "image" ? "paper" : "light"}
                                            size={8} className={styles.screenPlate} />
                                    )}
                                </div>
                                <div className={styles.tileText}>
                                    <h3 className={styles.tileName}>
                                        <Link href={`/work/${project.id}`}>
                                            <span>{id === "stockportfolio" ? "stock portfolio" : project.name}</span>
                                        </Link>
                                    </h3>
                                    <p>{caption}</p>
                                    {project.action ? <AppLink project={project} shortLabel={shortLabel} /> : (
                                        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                            <path d="M3 13 13 3M3 3h10v10" stroke="currentColor" strokeWidth="1.4" />
                                        </svg>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                    <li className={`${styles.tile} rise`}>
                        <div className={styles.screen}>
                            <Plate kind="noise" seed={7} size={8}
                                label="a screen showing static" className={styles.screenPlate} />
                        </div>
                        <div className={styles.tileText}>
                            <h3 className={styles.tileName}>
                                <Link href="/work">the attic</Link>
                            </h3>
                            <p>everything else, and who it was for.</p>
                            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                <path d="M3 8h10M8 3l5 5-5 5" stroke="currentColor" strokeWidth="1.4" />
                            </svg>
                        </div>
                    </li>
                </ul>
            </section>

            <section id="experience" className={styles.section}>
                <div className={`${styles.heading} rise`}>
                    <h2>experience</h2>
                    <a href="/SoumyaMaheshwariResume.pdf" className={styles.go} target="_blank" rel="noopener noreferrer">résumé</a>
                </div>
                <Experience />
            </section>

            <ContributionGrid />
            <Education />
            <SiteFooter />
        </main>
    );
}
