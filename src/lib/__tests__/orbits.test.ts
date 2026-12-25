import { describe, expect, it } from "vitest";
import { ORBITING, STARTED } from "@/data/work";
import { projects } from "@/data/projects";
import { placeOrbits } from "../orbits";

describe("placeOrbits", () => {
    const { rings, placed } = placeOrbits(ORBITING);
    const distance = (id: string) => {
        const spot = placed.find((entry) => entry.id === id)!;
        return Math.hypot((spot.x - 50) / 43, (spot.y - 50) / 44);
    };

    it("dates and places every project except the one at the centre", () => {
        for (const project of projects) if (project.id !== "eclipse") expect(STARTED[project.id]).toMatch(/^\d{4}-\d{2}$/);
        expect(placed).toHaveLength(projects.length - 1);
    });

    it("puts older projects farther out", () => {
        expect(distance("vital")).toBeLessThan(distance("fulcrum"));
        expect(distance("fulcrum")).toBeLessThan(distance("hft"));
        expect(distance("hft")).toBeLessThan(distance("photocortex"));
        expect(rings[0].rx).toBeLessThan(rings[rings.length - 1].rx);
    });

    it("keeps names from overlapping", () => {
        const names = Object.fromEntries(ORBITING.map((item) => [item.id, item.name]));
        placed.forEach((a, i) => placed.slice(0, i).forEach((b) => {
            const dx = Math.abs(a.x - b.x) * 7.9, dy = Math.abs(a.y - b.y) * 6.8;
            const wide = (names[a.id].length + names[b.id].length) * 3.4;
            expect(dx > wide || dy > 34, `${a.id} and ${b.id}`).toBe(true);
        }));
    });
});
