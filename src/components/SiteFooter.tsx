import styles from "./SiteFooter.module.css";

const email = "soumyamaheshwari1234@gmail.com";
const links = [
    ["github", "https://github.com/soumyyy"],
    ["linkedin", "https://linkedin.com/in/soumya-maheshwari-b194161a3/"],
    ["x / twitter", "https://twitter.com/soumymaheshwri"],
    ["résumé", "/SoumyaMaheshwariResume.pdf"],
];

export default function SiteFooter() {
    return (
        <footer className={styles.footer}>
            <div className={styles.sky} aria-hidden="true" />
            <div className={styles.invitation}>
                <h2>
                    <a href={`mailto:${email}`}>
                        say <em>hello.</em>
                        <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                            <path d="M3 33 32 4M7 4h25v25" stroke="currentColor" strokeWidth="2" />
                        </svg>
                    </a>
                </h2>
                <a href={`mailto:${email}`} className={styles.address}>{email}</a>
            </div>
            <div className={styles.horizon} aria-hidden="true">
                <div className={styles.sun} />
                <div className={styles.planet} />
            </div>
            <div className={styles.foot}>
                <span className={styles.credit}>© {new Date().getFullYear()} soumya maheshwari</span>
                <nav aria-label="elsewhere">
                    {links.map(([label, href]) => (
                        <a key={href} href={href} target="_blank" rel="noopener noreferrer">{label}</a>
                    ))}
                </nav>
                <a className={styles.top} href="#top">back to top <span aria-hidden="true">↑</span></a>
            </div>
        </footer>
    );
}
