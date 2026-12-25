"use client";

import Image from "next/image";
import Link from "next/link";
import { type CSSProperties, type MouseEvent, useEffect, useState } from "react";
import type { Ring } from "@/lib/orbits";
import styles from "./Orbit.module.css";

type Item = {
    id: string; name: string; started: string; who: string; summary: string;
    x: number; y: number; angle: number;
};

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const month = (started: string) => {
    const [year, index] = started.split("-");
    return `${MONTHS[Number(index) - 1]} ${year}`;
};

const CENTRE = {
    id: "eclipse", name: "eclipse", when: "five rewrites and counting",
    summary: "the agent i keep rebuilding. everything else goes around it.",
};

/* The attic's first screen. Projects circle the black hole, older ones farther
   out. On a phone it starts closed, with the list below as the default. */
export default function Orbit({ count, items, rings }: { count: number; items: Item[]; rings: Ring[] }) {
    const [picked, setPicked] = useState<string | null>(null);
    const [open, setOpen] = useState(false);

    // Tell the scene that its centre has appeared or gone.
    useEffect(() => { window.dispatchEvent(new Event("space:refresh")); }, [open]);

    const item = items.find((entry) => entry.id === picked);
    const shown = picked === CENTRE.id ? CENTRE
        : item && { id: item.id, name: item.name, when: `started ${month(item.started)}`, summary: item.summary };

    // Without hover the first tap reads and the second opens.
    const props = (id: string) => ({
        href: `/work/${id}`,
        "data-picked": picked === id || undefined,
        onMouseEnter: () => setPicked(id),
        onFocus: () => setPicked(id),
        onClick: (event: MouseEvent) => {
            if (event.detail > 0 && matchMedia("(hover: none)").matches && event.currentTarget.getAttribute("data-ready") !== id) {
                event.preventDefault();
                document.querySelectorAll("[data-ready]").forEach((node) => node.removeAttribute("data-ready"));
                event.currentTarget.setAttribute("data-ready", id);
                setPicked(id);
            }
        },
    });

    return (
        <div className={styles.stage} data-orbit-stage data-open={open || undefined}>
            <header className={styles.masthead}>
                <p className={styles.kicker}>{`index · ${count} entries`}</p>
                <h1>things i <em>built</em></h1>
                <div className={styles.detail}>
                    {shown ? (
                        <div key={shown.id} className={styles.shown}>
                            <h2>{shown.name}</h2>
                            <p className={styles.when}>{shown.when}</p>
                            <p className={styles.summary}>{shown.summary}</p>
                            <Link href={`/work/${shown.id}`} className={styles.go}>open it</Link>
                        </div>
                    ) : (
                        <>
                            <p className={styles.listNote}>
                                grouped by who they were for. one i keep rebuilding, a few people paid for, and
                                some just answered a question and stopped.
                            </p>
                            <p className={styles.orbitNote}>
                                the farther out, the longer ago i started it. pick one<span>, or pull on the black hole</span>.
                            </p>
                        </>
                    )}
                </div>
                <button type="button" className={styles.toggle} aria-expanded={open}
                    onClick={() => { setOpen(!open); setPicked(null); }}>
                    {open ? "back to the list" : "see them in orbit"}
                </button>
            </header>

            <nav className={styles.orbit} data-grab aria-label="projects by when they started">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    {rings.map((ring) => <ellipse key={ring.label} cx="50" cy="50" rx={ring.rx} ry={ring.ry} />)}
                </svg>
                <div className={styles.core} data-orbit-core>
                    <Image src="/horizon.webp" alt="" width={828} height={414} sizes="414px" />
                    <Link {...props(CENTRE.id)} className={styles.centre}><span>{CENTRE.name}</span></Link>
                </div>
                <ul>
                    {items.map((entry, index) => (
                        <li key={entry.id} style={{
                            left: `${entry.x}%`, top: `${entry.y}%`,
                            "--in-x": Math.cos(entry.angle + Math.PI).toFixed(3),
                            "--in-y": Math.sin(entry.angle + Math.PI).toFixed(3),
                            "--i": index,
                        } as CSSProperties}>
                            <Link {...props(entry.id)} className={styles.planet}>
                                <span>{entry.name}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </div>
    );
}
