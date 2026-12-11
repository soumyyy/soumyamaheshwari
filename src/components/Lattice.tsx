"use client";

import { useEffect, useRef } from "react";

export default function Lattice({ interior }: { interior: boolean }) {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current!;
        let dispose: (() => void) | undefined;
        const motion = matchMedia("(prefers-reduced-motion: reduce)");
        let active = true;
        async function start() {
            if (motion.matches) return;
            const context = canvas.getContext("webgl2", { alpha: true, powerPreference: "low-power" });
            if (!context) return;
            motion.removeEventListener("change", start);
            const { mountLattice } = await import("@/lib/lattice");
            if (active) dispose = mountLattice(canvas, context, interior);
        }
        motion.addEventListener("change", start);
        void start();
        return () => {
            active = false;
            motion.removeEventListener("change", start);
            dispose?.();
        };
    }, [interior]);

    return <canvas ref={ref} />;
}
