import Link from "next/link";
import Roll from "./Roll";
import styles from "./SiteNav.module.css";

/* The conversation is in the footer. Pages without one pass an address. */
export default function SiteNav({ hello = "#hello" }: { hello?: string }) {
    return (
        <nav className={styles.nav} aria-label="site">
            <Link href="/" className={styles.home} aria-label="Soumya Maheshwari, home">soumya maheshwari</Link>
            <div className={styles.links}>
                <Link href="/#about"><Roll>about</Roll></Link>
                <Link href="/#work"><Roll>on the wall</Roll></Link>
                <Link href="/#experience"><Roll>experience</Roll></Link>
            </div>
            <a className={styles.mail} href={hello}><Roll>say hello</Roll> <span aria-hidden="true">{hello.startsWith("#") ? "↓" : "↗"}</span></a>
        </nav>
    );
}
