import Link from "next/link";
import styles from "./SiteNav.module.css";

export default function SiteNav() {
    return (
        <nav className={styles.nav} aria-label="site">
            <Link href="/" className={styles.home} aria-label="Soumya Maheshwari, home">soumya maheshwari</Link>
            <div className={styles.links}>
                <Link href="/#about">about</Link>
                <Link href="/#work">on the wall</Link>
                <Link href="/#experience">experience</Link>
            </div>
            <a className={styles.mail} href="mailto:soumyamaheshwari1234@gmail.com">say hello <span aria-hidden="true">↗</span></a>
        </nav>
    );
}
