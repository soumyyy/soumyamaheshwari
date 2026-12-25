import Hello from "./Hello";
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
            <div id="hello" className={styles.invitation}>
                <h2>say <em>hello.</em></h2>
                <Hello email={email} />
            </div>
            <div className={styles.horizon} aria-hidden="true">
                <div className={styles.sun} data-sun />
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
