import type { CSSProperties } from "react";
import styles from "./Roll.module.css";

/** Link text whose letters roll over one after another on hover. */
export default function Roll({ children }: { children: string }) {
    return (
        <span className={styles.roll}>
            <span className={styles.read}>{children}</span>
            {[...children].map((letter, index) => (
                <i key={index} aria-hidden="true" data-letter={letter}
                    style={{ "--i": index } as CSSProperties}>{letter}</i>
            ))}
        </span>
    );
}
