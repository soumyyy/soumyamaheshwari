"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import Lattice from "./Lattice";
import styles from "./DeepSpace.module.css";

/* Lives in the root layout, so the same black hole carries on from page to
   page. The demo and type pages have their own plain backgrounds. */
export default function DeepSpace() {
    const pathname = usePathname();
    const previous = useRef(pathname);
    const home = pathname === "/";

    useLayoutEffect(() => {
        if (previous.current === pathname) return;
        previous.current = pathname;
        const root = document.documentElement;
        root.setAttribute("data-flying", "");
        const timer = setTimeout(() => root.removeAttribute("data-flying"), 1000);
        return () => {
            clearTimeout(timer);
            root.removeAttribute("data-flying");
        };
    }, [pathname]);

    if (/^\/(demo|type)(\/|$)/.test(pathname)) return null;
    return (
        <div aria-hidden="true" className={styles.space}>
            <div className={styles.stars} />
            <Lattice pathname={pathname} />
            {home && <Image className={styles.flight} src="/horizon.webp" alt="" width={828} height={414} preload sizes="414px" />}
        </div>
    );
}
