"use client";

import { useEffect, useRef } from "react";
import type { SpaceScene } from "@/lib/lattice";

export default function Lattice({ pathname }: { pathname: string }) {
    const ref = useRef<HTMLCanvasElement>(null);
    const scene = useRef<SpaceScene | null>(null);
    const home = useRef(pathname === "/");

    useEffect(() => {
        const canvas = ref.current!;
        const motion = matchMedia("(prefers-reduced-motion: reduce)");
        let active = true;
        async function start() {
            if (motion.matches) return;
            const context = canvas.getContext("webgl2", { alpha: true, powerPreference: "low-power" });
            if (!context) return;
            motion.removeEventListener("change", start);
            const { mountLattice } = await import("@/lib/lattice");
            if (active) scene.current = mountLattice(canvas, context, home.current);
        }
        // The attic opens and closes its orbits without changing page.
        const refresh = () => scene.current?.go(home.current);
        motion.addEventListener("change", start);
        window.addEventListener("space:refresh", refresh);
        void start();
        return () => {
            active = false;
            motion.removeEventListener("change", start);
            window.removeEventListener("space:refresh", refresh);
            scene.current?.dispose();
            scene.current = null;
        };
    }, []);

    useEffect(() => {
        home.current = pathname === "/";
        scene.current?.go(home.current);
    }, [pathname]);

    return <canvas ref={ref} />;
}
