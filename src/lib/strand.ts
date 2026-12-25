/* Drawings made from one unbroken line, in a 240 by 200 box. Every one has the
   same number of points, so any drawing can flow into any other. */

const spiral = Array.from({ length: 90 }, (_, i) => {
    const t = i / 89, angle = t * Math.PI * 6.4, r = 8 + 76 * t;
    return `${i ? "L" : "M"}${(120 + r * 1.2 * Math.cos(angle)).toFixed(1)} ${(100 + r * .8 * Math.sin(angle)).toFixed(1)}`;
}).join("");

export const SHAPES = {
    spiral,
    cube: "M120 100V172L56 136V64L120 28L184 64V136L120 172V100L56 64L120 28L184 64L120 100",
    briefcase: "M100 62V42H140V62H195V156H45V62H195V106H45",
    planet: "M157.3 106A38 38 0 1 1 82.7 94A38 38 0 1 1 157.3 106A85 20 -20 1 1 82.7 94A85 20 -20 1 1 157.3 106",
    phone: "M106 28V38H134V28H147Q160 28 160 41V159Q160 172 147 172H93Q80 172 80 159V41Q80 28 93 28H106",
    loop: "M120 100C150 46 208 58 208 100C208 142 150 154 120 100C90 46 32 58 32 100C32 142 90 154 120 100",
    window: "M40 72V44H200V156H40V72H200",
    clock: "M156 120L120 100V42A58 58 0 1 1 119.9 42V100",
    laptop: "M70 126V48H170V126H70L46 150H194L170 126",
    crescent: "M142 46A56 56 0 1 0 142 154A64 64 0 0 1 142 46",
    tick: "M92 100L112 122L160 72A48.8 48.8 0 1 1 159.9 71.9",
    camera: "M120 135A28 28 0 1 1 120.1 135V152H192V66H152L141 47H99L88 66H48V152H120",
    pulse: "M26 104H80L95 74L115 142L136 52L152 104H214",
    bubble: "M72 158L82 130C28 112 42 42 120 42C200 42 208 136 120 136C112 136 106 135 100 134L72 158",
    envelope: "M44 54H196V150H44V54L120 110L196 54",
    plane: "M108 116L44 96L198 44L134 164L108 116L198 44L108 116V156L122 141",
} as const;

export type Shape = keyof typeof SHAPES;
export const COUNT = 130;

type Point = { x: number; y: number };
const sampled = new Map<Shape, Point[]>();

function sample(shape: Shape): Point[] {
    const known = sampled.get(shape);
    if (known) return known;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", SHAPES[shape]);
    const length = path.getTotalLength();
    const points = Array.from({ length: COUNT }, (_, i) => {
        const { x, y } = path.getPointAtLength((i / (COUNT - 1)) * length);
        return { x, y };
    });
    sampled.set(shape, points);
    return points;
}

export type Strand = {
    draw: (shape: Shape) => void;
    /** A jolt, for each key pressed. */
    kick: () => void;
    /** Fall into a point on the page, end first. */
    swallow: (into: DOMRect) => void;
    dispose: () => void;
};

export function mountStrand(svg: SVGSVGElement, first: Shape): Strand {
    const paths = [...svg.querySelectorAll("path")];
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    // Begin as a single point, so the first drawing unrolls.
    const points = Array.from({ length: COUNT }, () => ({ x: 120, y: 100, vx: 0, vy: 0 }));
    let from: Point[] = points.map(() => ({ x: 120, y: 100 }));
    let to = sample(first);
    let changed = 0;
    let falling = false;
    let visible = false;
    let frame = 0;
    let last = 0;
    const pointer = { x: -999, y: -999 };

    function write() {
        const d = points.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("");
        for (const path of paths) path.setAttribute("d", d);
    }

    function step(now: number) {
        frame = 0;
        const dt = Math.min((now - last) / 1000 || .016, .034);
        last = now;
        const age = now - changed;
        const lag = falling ? 480 : 260;
        for (let i = 0; i < COUNT; i++) {
            const p = points[i];
            // The change runs along the line instead of happening all at once.
            const goal = age > (i / COUNT) * lag ? to[i] : from[i];
            const sway = falling ? 0 : 1.3;
            const x = goal.x + Math.sin(now / 900 + i * .11) * sway;
            const y = goal.y + Math.cos(now / 1100 + i * .09) * sway;
            const pull = falling ? 95 : 150, drag = falling ? 15 : 15.5;
            let ax = (x - p.x) * pull - p.vx * drag, ay = (y - p.y) * pull - p.vy * drag;
            const dx = p.x - pointer.x, dy = p.y - pointer.y, near = Math.hypot(dx, dy);
            if (!falling && near < 46) {
                const push = (1 - near / 46) * 6500 / (near + 4);
                ax += dx * push;
                ay += dy * push;
            }
            p.vx += ax * dt;
            p.vy += ay * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
        }
        write();
        if (visible && !still.matches && !(falling && age > 1600)) request();
    }

    function request() {
        if (!frame) frame = requestAnimationFrame(step);
    }

    function wake() {
        if (still.matches) {
            points.forEach((p, i) => { p.x = to[i].x; p.y = to[i].y; p.vx = p.vy = 0; });
            write();
        } else if (visible) {
            last = performance.now();
            request();
        }
    }

    function locate(clientX: number, clientY: number): Point {
        const box = svg.getBoundingClientRect();
        return { x: (clientX - box.left) / box.width * 240, y: (clientY - box.top) / box.height * 200 };
    }

    function onMove(event: PointerEvent) {
        if (visible) Object.assign(pointer, locate(event.clientX, event.clientY));
    }
    const onLeave = () => { pointer.x = pointer.y = -999; };
    function onUp(event: PointerEvent) { if (event.pointerType !== "mouse") onLeave(); }

    const observer = new IntersectionObserver(([entry]) => {
        const arriving = entry.isIntersecting && !visible;
        visible = entry.isIntersecting;
        if (arriving) {
            if (!changed) changed = performance.now();
            wake();
        }
    });
    observer.observe(svg);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    document.addEventListener("pointerleave", onLeave);
    still.addEventListener("change", wake);
    if (still.matches) wake();

    function change(next: Point[]) {
        from = points.map(({ x, y }) => ({ x, y }));
        to = next;
        if (changed || still.matches) changed = performance.now();
        wake();
    }

    return {
        draw(shape) {
            const next = sample(shape);
            if (next === to) return;
            svg.style.opacity = "";
            falling = false;
            change(next);
        },
        kick() {
            if (still.matches) return;
            const phase = Math.random() * 6;
            points.forEach((p, i) => {
                p.vx += Math.sin(i * .45 + phase) * 34;
                p.vy += Math.cos(i * .38 + phase) * 34;
            });
        },
        swallow(into) {
            svg.style.opacity = "0";
            if (still.matches) return;
            falling = true;
            const { x, y } = locate(into.left + into.width / 2, into.top + into.height / 2);
            change(points.map(() => ({ x, y })));
        },
        dispose() {
            cancelAnimationFrame(frame);
            observer.disconnect();
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
            window.removeEventListener("pointercancel", onUp);
            document.removeEventListener("pointerleave", onLeave);
            still.removeEventListener("change", wake);
        },
    };
}
