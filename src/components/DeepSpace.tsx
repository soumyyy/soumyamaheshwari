import Image from "next/image";
import Lattice from "./Lattice";
import styles from "./DeepSpace.module.css";

export default function DeepSpace({ interior = false }: { interior?: boolean }) {
    return (
        <div aria-hidden="true" className={styles.space}>
            <div className={styles.stars} />
            <Lattice interior={interior} />
            {!interior && <Image className={styles.flight} src="/horizon.webp" alt="" width={828} height={414} preload sizes="414px" />}
        </div>
    );
}
