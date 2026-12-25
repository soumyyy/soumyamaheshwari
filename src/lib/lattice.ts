import { createBlackHole } from "./blackHole";
import {
    BoxGeometry, InstancedMesh, Matrix4, PerspectiveCamera, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from "three";

const spacing = 5;
const radius = 4;
const layersPerRepeat = 4;
const beamsPerLayer = (radius * 2) ** 2 * 3;

// Each beam runs along its local X axis. Project the same strands onto its four
// long faces so they stay attached to the frame as the camera passes through.
const vertexShader = `
    varying vec2 beam;
    varying float depth;
    flat out float seed;

    void main() {
        vec4 view = modelViewMatrix * instanceMatrix * vec4(position, 1.);
        beam = vec2(position.x, dot(position.yz, vec2(1.)) + 1.);
        depth = -view.z;
        seed = fract(float(gl_InstanceID % ${layersPerRepeat * beamsPerLayer}) * .618034);
        gl_Position = projectionMatrix * view;
    }
`;

const fragmentShader = `
    varying vec2 beam;
    varying float depth;
    flat in float seed;
    uniform vec2 viewport;
    uniform float visibility;

    float hash(float x) {
        return fract(sin(x * 12.9898) * 43758.5453);
    }

    // Blend towards the average light when threads are smaller than a pixel.
    float threads(float u, float count) {
        float p = u * count;
        float pixel = max(fwidth(p), .02);
        float line = 1. - smoothstep(.03, .08 + pixel, abs(fract(p) - .5));
        float power = pow(hash(floor(p) + seed * 73.), 3.);
        return mix(line * power, .035, smoothstep(.35, 1.2, pixel));
    }

    void main() {
        float u = beam.y;
        float along = beam.x;
        float rim = min(fract(u), 1. - fract(u));
        float edge = exp(-rim * 36.);
        float filaments = threads(u, 11.) + .55 * threads(u, 37.);
        float flare = exp(-abs(along - seed + .5) * 7.);
        float light = (.04 + .52 * edge + filaments) * (.2 + flare + seed * .35);
        vec3 copper = mix(vec3(.63,.15,.12), vec3(1.,.72,.46), seed);
        vec3 color = copper * max(light - .055, 0.) * .82;
        float fade = smoothstep(.5, 3., depth) * (1. - smoothstep(4., 29., depth));
        vec2 offset = gl_FragCoord.xy / viewport - .5;
        float vignette = .28 + .72 * smoothstep(.08, .48, length(offset));
        gl_FragColor = vec4(color, fade * visibility * vignette);
    }
`;

function makeFrames() {
    const geometry = new BoxGeometry(1, 1, 1);
    const material = new ShaderMaterial({
        vertexShader, fragmentShader, transparent: true,
        uniforms: { viewport: { value: new Vector2() }, visibility: { value: 0 } },
    });
    // Four layers repeat past the camera. Copies meet outside the visible fog.
    const layers = 3 * layersPerRepeat;
    const frames = new InstancedMesh(geometry, material, layers * beamsPerLayer);
    const axes = [
        new Matrix4().makeScale(spacing, .38, .38),
        new Matrix4().makeRotationZ(Math.PI / 2).scale(new Vector3(spacing, .42, .42)),
        new Matrix4().makeRotationY(Math.PI / 2).scale(new Vector3(spacing, .33, .33)),
    ];
    let index = 0;
    for (let z = 0; z < layers; z++) {
        for (let x = -radius; x < radius; x++) {
            for (let y = -radius; y < radius; y++) {
                const left = (x + .5) * spacing;
                const bottom = (y + .5) * spacing;
                const back = -z * spacing;
                for (let axis = 0; axis < 3; axis++) {
                    const matrix = axes[axis];
                    matrix.setPosition(left + (axis === 0 ? spacing / 2 : 0),
                        bottom + (axis === 1 ? spacing / 2 : 0), back - (axis === 2 ? spacing / 2 : 0));
                    frames.setMatrixAt(index++, matrix);
                }
            }
        }
    }
    return frames;
}

type View = {
    x: number; y: number;   // centre of the black hole, 0 to 1 from the bottom left
    radius: number;         // of its shadow, in screen heights
    strength: number;       // how visible it is
    entry: number;          // how visible the grid is
};

export type SpaceScene = {
    /** Move the camera to whatever the current page asks for. */
    go: (home: boolean) => void;
    dispose: () => void;
};

const FLIGHT = 1150;
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* One scene stays mounted behind every page. The home page looks at the black
   hole and falls into it as it scrolls. The attic holds it at the centre of
   the orbits. Project pages are inside the grid. */
export function mountLattice(canvas: HTMLCanvasElement, context: WebGL2RenderingContext, startHome: boolean): SpaceScene {
    const renderer = new WebGLRenderer({ canvas, context, alpha: true });
    const camera = new PerspectiveCamera(68, 1, .15, 30);
    const scene = new Scene();
    const frames = makeFrames();
    const hole = createBlackHole();
    scene.add(frames, hole);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = matchMedia("(pointer: coarse), (max-width: 700px)");
    const start = performance.now();
    let previousTime = start;
    let scroll = Math.max(0, window.scrollY);
    let frame = 0;
    let timer = 0;

    let home = startHome;
    let core = findCore();
    let shown: View | undefined;
    let flight: { from: View; began: number; inward: boolean } | undefined;
    let distance = 0;    // last scroll distance through the grid
    let offset = 0;      // keeps that distance continuous across pages

    // The drag, in radii of the shadow, on a spring.
    const finger = new Vector2();
    const origin = new Vector2();
    const goal = new Vector2();
    const pull = new Vector2();
    const speed = new Vector2();
    let held: number | undefined;
    let spin = 0;

    function findCore() {
        const element = document.querySelector<HTMLElement>("[data-orbit-core]");
        return element?.offsetParent ? element : undefined;
    }

    function viewAt(screens: number): View {
        const height = canvas.clientHeight;
        if (home) {
            const portrait = camera.aspect < .86;
            const size = portrait ? .101 : Math.min(.155, Math.max(.11, camera.aspect * .095));
            const s = Math.min(1, screens);
            return {
                x: .5,
                y: (portrait ? .67 : .65) - .15 * Math.min(1, screens * 1.45),
                radius: size * (1 + s + 5.6 * s * s),
                strength: Math.pow(1 - s, 1.6),
                entry: clamp((screens - .48) / .46),
            };
        }
        if (core) {
            // Layout offsets ignore the stage's own scroll animation.
            let x = core.offsetWidth / 2, y = core.offsetHeight / 2;
            for (let node: HTMLElement | null = core; node && !node.hasAttribute("data-orbit-stage");
                node = node.offsetParent as HTMLElement | null) {
                x += node.offsetLeft;
                y += node.offsetTop;
            }
            return {
                x: x / canvas.clientWidth,
                y: 1 - y / height,
                radius: core.offsetHeight / 2 / height * (1 + screens * 1.5),
                strength: Math.pow(clamp(1 - screens / .3), 1.3),
                entry: clamp((screens - .18) / .45),
            };
        }
        return { x: .5, y: .5, radius: 1.25, strength: 0, entry: 1 };
    }

    /** Blend from the view we left towards the current page's live target. */
    function fly(target: View, now: number): View {
        if (!flight) return target;
        const t = clamp((now - flight.began) / FLIGHT);
        if (t === 1) {
            flight = undefined;
            return target;
        }
        const { from, inward } = flight;
        const e = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
        return {
            x: mix(from.x, target.x, e),
            y: mix(from.y, target.y, e),
            radius: from.radius * Math.pow(target.radius / from.radius, e),
            // Falling in, the shadow fills the screen before the grid shows.
            strength: mix(from.strength, target.strength, inward ? e ** 3 : e),
            entry: mix(from.entry, target.entry, inward ? e ** 2 : 1 - (1 - e) ** 2),
        };
    }

    /** Returns true while the light is still moving. */
    function spring(dt: number) {
        const stiffness = held === undefined ? 130 : 420;
        const damping = held === undefined ? 8 : 34;
        for (let left = Math.min(dt, .05); left > 0; left -= 1 / 120) {
            const step = Math.min(left, 1 / 120);
            speed.x += ((goal.x - pull.x) * stiffness - speed.x * damping) * step;
            speed.y += ((goal.y - pull.y) * stiffness - speed.y * damping) * step;
            pull.addScaledVector(speed, step);
        }
        spin += pull.length() * dt * 2.2;
        const settled = pull.distanceTo(goal) < .002 && speed.length() < .01;
        if (settled) {
            pull.copy(goal);
            speed.set(0, 0);
        }
        return !settled;
    }

    function render(now: number) {
        frame = 0;
        clearTimeout(timer);
        if (document.hidden || !canvas.clientHeight) return;
        const height = canvas.clientHeight;
        const target = Math.max(0, window.scrollY);
        const delta = target - scroll;
        const elapsedFrame = Math.max(1, Math.min(now - previousTime, 40));
        // Touch scroll events can arrive in bursts. Ease only the background
        // near the lens, and snap to distant anchors without replaying the page.
        const easing = (home || core) && !flight && mobile.matches && !motion.matches &&
            Math.min(scroll, target) < height && Math.abs(delta) < height &&
            Math.abs(delta) > .5;
        if (easing) {
            scroll += delta * (1 - Math.exp(-elapsedFrame / 55));
            requestFrame();
        } else {
            scroll = target;
        }
        previousTime = now;
        const screens = scroll / height;
        const elapsed = Math.max(0, now - start) / 1000;
        const moving = !motion.matches;

        // Absolute distance keeps the path reversible, including anchor jumps.
        const raw = Math.max(0, screens - (home ? .48 : 0));
        if (flight) {
            // The new page starts at another scroll position. Absorb the jump
            // and keep flying in the direction of travel instead.
            if (Math.abs(raw - distance) > .3) offset += distance - raw;
            const t = clamp((now - flight.began) / FLIGHT);
            offset += (flight.inward ? 1 : -1) * Math.sin(t * Math.PI) * elapsedFrame / 1000 * 1.5;
        }
        distance = raw;

        const view = fly(viewAt(screens), now);
        shown = view;
        if (flight) requestFrame();

        // Reduced motion uses the stills in the page, outside the fixed canvas.
        hole.visible = moving && view.strength > .002;
        if (hole.visible) {
            const u = hole.material.uniforms;
            const arrival = 1 - .65 * Math.exp(-elapsed * (camera.aspect < .86 ? 7 : 4));
            const pulling = spring(elapsedFrame / 1000);
            u.radius.value = view.radius * arrival;
            u.center.value.set(view.x, view.y);
            u.strength.value = Math.min(1, elapsed * 5) * view.strength;
            u.finger.value.copy(finger);
            u.pull.value.copy(pull);
            u.time.value = elapsed + spin;
            u.aspect.value = camera.aspect;
            u.boost.value = document.documentElement.hasAttribute("data-boosted");
            if (pulling || held !== undefined) requestFrame();
            // Only the orbiting gas needs frames while the page is idle.
            else if (!easing && !flight) timer = window.setTimeout(requestFrame, 1000 / 24);
        }

        const entry = moving ? view.entry : 1;
        frames.visible = entry > 0;
        const brightness = mobile.matches ? .62 : .45;
        const transitionGlow = home ? .1 * Math.max(0, 1 - Math.abs(screens - .94) * 3) : 0;
        frames.material.uniforms.visibility.value = entry * (brightness + transitionGlow);

        const travel = moving ? raw + offset : 0;
        const loop = spacing * layersPerRepeat;
        camera.position.set(.78 * Math.sin(travel * .8), .56 * Math.cos(travel), -3 - ((travel * 3.6) % loop + loop) % loop);
        camera.rotation.set(.18 * Math.cos(.7 * travel), .28 * Math.sin(.6 * travel + .65),
            .17 + .13 * Math.sin(travel * .72), "YXZ");
        renderer.render(scene, camera);
        canvas.toggleAttribute("data-live", moving);
    }

    function requestFrame() {
        if (!frame) frame = requestAnimationFrame(render);
    }

    function resize() {
        const { clientWidth: w, clientHeight: h } = canvas;
        if (!w || !h) return;
        const ratio = Math.min(window.devicePixelRatio, mobile.matches ? 1 : 1.5, 1800 / Math.max(w, h));
        renderer.setDrawingBufferSize(w, h, ratio);
        renderer.getDrawingBufferSize(frames.material.uniforms.viewport.value);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        // The orbits appear and disappear with the layout.
        if (!!findCore() !== !!core) go(home);
        requestFrame();
    }

    function go(nextHome: boolean) {
        const next = findCore();
        const same = nextHome === home && !!next === !!core;
        home = nextHome;
        core = next;
        letGo();
        if (!same && shown && !motion.matches) {
            flight = { from: shown, began: performance.now(), inward: !home && !core };
        }
        requestFrame();
    }

    function updateMotion() {
        window.removeEventListener("scroll", requestFrame);
        if (!motion.matches) window.addEventListener("scroll", requestFrame, { passive: true });
        requestFrame();
    }

    /* Dragging. Only the marked areas respond, and they leave vertical touch
       movement to the browser, so the page still scrolls from anywhere. */
    function grabbable(event: PointerEvent) {
        const element = event.target instanceof Element ? event.target : null;
        return !!element?.closest("[data-grab]") && !element.closest("a, button");
    }

    function locate(event: PointerEvent, into: Vector2) {
        const { clientWidth: w, clientHeight: h } = canvas;
        const view = shown!;
        return into.set((event.clientX / w - view.x) * camera.aspect, 1 - event.clientY / h - view.y)
            .divideScalar(view.radius);
    }

    function onDown(event: PointerEvent) {
        if (!shown || shown.strength < .3 || flight || motion.matches || event.button !== 0 || !grabbable(event)) return;
        held = event.pointerId;
        locate(event, origin);
        finger.copy(origin);
        goal.set(0, 0);
        document.documentElement.setAttribute("data-grabbing", "");
        requestFrame();
    }

    function onMove(event: PointerEvent) {
        if (!shown || flight || motion.matches) return;
        if (held === event.pointerId) {
            locate(event, finger);
            goal.copy(finger).sub(origin);
            // Past this the light would fold over itself.
            const length = goal.length();
            if (length > 0) goal.multiplyScalar(1.7 * Math.tanh(length / 1.7) / length);
        } else if (held === undefined && event.pointerType === "mouse") {
            // A cursor nearby leans on it slightly.
            const near = shown.strength > .3 && grabbable(event) && locate(event, finger).length() < 5;
            if (near) goal.copy(finger).multiplyScalar(.2 / (1 + finger.length()));
            else if (goal.lengthSq() === 0) return;
            else goal.set(0, 0);
        } else return;
        requestFrame();
    }

    function letGo(event?: PointerEvent) {
        if (event && event.pointerId !== held) return;
        held = undefined;
        goal.set(0, 0);
        document.documentElement.removeAttribute("data-grabbing");
        requestFrame();
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    motion.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", requestFrame);
    canvas.addEventListener("webglcontextrestored", resize);
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", letGo);
    window.addEventListener("pointercancel", letGo);
    updateMotion();
    resize();
    // Compile the lattice before it first appears during the zoom.
    void renderer.compileAsync(scene, camera);

    return {
        go,
        dispose() {
            cancelAnimationFrame(frame);
            clearTimeout(timer);
            canvas.removeAttribute("data-live");
            document.documentElement.removeAttribute("data-grabbing");
            observer.disconnect();
            motion.removeEventListener("change", updateMotion);
            window.removeEventListener("scroll", requestFrame);
            document.removeEventListener("visibilitychange", requestFrame);
            canvas.removeEventListener("webglcontextrestored", resize);
            window.removeEventListener("pointerdown", onDown);
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", letGo);
            window.removeEventListener("pointercancel", letGo);
            frames.dispose();
            frames.geometry.dispose();
            frames.material.dispose();
            hole.geometry.dispose();
            hole.material.dispose();
            renderer.dispose();
        },
    };
}
