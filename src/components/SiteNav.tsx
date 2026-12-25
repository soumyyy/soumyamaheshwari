import Link from "next/link";
import styles from "./SiteNav.module.css";

/* The conversation is in the footer. Pages without one pass an address. */
export default function SiteNav({ hello = "#hello" }: { hello?: string }) {
    return (
        <nav className={styles.nav} aria-label="site">
            <Link href="/" className={styles.home} aria-label="Soumya Maheshwari, home">soumya maheshwari</Link>
            <div className={styles.links}>
                <Link href="/#about">about</Link>
                <Link href="/#work">on the wall</Link>
                <Link href="/#experience">experience</Link>
            </div>
            <a className={styles.mail} href={hello}>say hello <span aria-hidden="true">{hello.startsWith("#") ? "↓" : "↗"}</span></a>
        </nav>
    );
}
