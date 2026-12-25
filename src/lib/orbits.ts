export type Orbiting = { id: string; name: string; started: string };
export type Placed = { id: string; x: number; y: number; angle: number };
export type Ring = { label: string; rx: number; ry: number };

/* Positions are percentages of the orbit box. This is the size labels are
   spaced for; the box is close to it on a laptop. */
const BOX = { w: 790, h: 680 };
const EDGE = { x: 43, y: 44 };
const INNER = 0.38;

/** "2026-11" belongs to the second half of 2026. */
const halfOf = (started: string) => {
    const [year, month] = started.split("-").map(Number);
    return year * 2 + (month > 6 ? 1 : 0);
};

/** One ring per half year, newest closest in. Empty half years get no ring. */
export function placeOrbits(items: Orbiting[]): { rings: Ring[]; placed: Placed[] } {
    const halves = [...new Set(items.map((item) => halfOf(item.started)))].sort((a, b) => b - a);
    const taken: { x: number; y: number; w: number }[] = [];
    const placed: Placed[] = [];

    const rings = halves.map((half, index) => {
        const reach = halves.length > 1 ? INNER + (1 - INNER) * (index / (halves.length - 1)) : 0.7;
        const ring = {
            label: `${half % 2 ? "jul–dec" : "jan–jun"} ${Math.floor(half / 2)}`,
            rx: EDGE.x * reach, ry: EDGE.y * reach,
        };
        const members = items.filter((item) => halfOf(item.started) === half)
            .sort((a, b) => b.started.localeCompare(a.started));
        const at = (phase: number) => members.map((item, i) => {
            const angle = phase + (i / members.length) * Math.PI * 2;
            return { item, angle, x: 50 + ring.rx * Math.cos(angle), y: 50 + ring.ry * Math.sin(angle) };
        });

        // Turn the ring until its names have the most room.
        let best = at(0), room = -Infinity;
        for (let step = 0; step < 90; step++) {
            const spots = at((step / 90) * Math.PI * 2);
            let gap = Infinity;
            spots.forEach((spot, i) => {
                const w = widthOf(spot.item.name);
                const others = [...taken, ...spots.slice(0, i).map((s) => ({ x: s.x, y: s.y, w: widthOf(s.item.name) }))];
                for (const other of others) {
                    const dx = Math.abs(spot.x - other.x) / 100 * BOX.w - (w + other.w) / 2;
                    const dy = Math.abs(spot.y - other.y) / 100 * BOX.h - 42;
                    gap = Math.min(gap, Math.max(dx, dy));
                }
            });
            if (gap > room) { room = gap; best = spots; }
        }
        for (const spot of best) {
            taken.push({ x: spot.x, y: spot.y, w: widthOf(spot.item.name) });
            placed.push({ id: spot.item.id, x: +spot.x.toFixed(2), y: +spot.y.toFixed(2), angle: +spot.angle.toFixed(3) });
        }
        return ring;
    });
    return { rings, placed };
}

const widthOf = (name: string) => name.length * 6.8 + 12;
