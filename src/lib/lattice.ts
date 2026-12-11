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
        float vignette = .32 + .68 * smoothstep(.12, .56, length(offset));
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

export function mountLattice(canvas: HTMLCanvasElement, context: WebGL2RenderingContext, interior: boolean) {
    const renderer = new WebGLRenderer({ canvas, context, alpha: true });
    const camera = new PerspectiveCamera(68, 1, .15, 30);
    const scene = new Scene();
    const frames = makeFrames();
    scene.add(frames);
    const hole = interior ? null : createBlackHole();
    if (hole) scene.add(hole);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    let frame = 0;
    let timer = 0;

    function render() {
        frame = 0;
        clearTimeout(timer);
        if (document.hidden || !canvas.clientHeight) return;
        const screens = Math.max(0, window.scrollY / canvas.clientHeight);
        const elapsed = (performance.now() - start) / 1000;
        const moving = !motion.matches;
        if (hole) {
            // Reduced motion uses the still in the header, outside the fixed canvas.
            hole.visible = moving && screens < 1;
            if (hole.visible) {
                const u = hole.material.uniforms;
                const portrait = camera.aspect < .86;
                const size = portrait ? .101 : Math.min(.155, Math.max(.11, camera.aspect * .095));
                const arrival = 1 - .65 * Math.exp(-elapsed * (portrait ? 7 : 4));
                u.radius.value = size * arrival * (1 + screens + 5.6 * screens * screens);
                u.center.value = (portrait ? .67 : .65) - .15 * Math.min(1, screens * 1.45);
                u.strength.value = Math.min(1, elapsed * 5) * Math.pow(1 - screens, 1.6);
                u.time.value = elapsed;
                u.aspect.value = camera.aspect;
                u.boost.value = document.documentElement.hasAttribute("data-boosted");
                // Only the orbiting gas needs frames while the page is idle.
                timer = window.setTimeout(requestFrame, 1000 / 24);
            }
        }
        const entry = interior || !moving ? 1 : Math.min(1, Math.max(0, (screens - .48) / .46));
        frames.visible = entry > 0;
        frames.material.uniforms.visibility.value = entry * (.29 + .1 * Math.max(0, 1 - Math.abs(screens - .94) * 3));

        // Absolute distance keeps the path reversible, including anchor jumps.
        const travel = motion.matches ? 0 : Math.max(0, screens - (interior ? 0 : .48));
        camera.position.set(.78 * Math.sin(travel * .8), .56 * Math.cos(travel), -3 - (travel * 3.6) % (spacing * layersPerRepeat));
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
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5, 1800 / Math.max(w, h)));
        renderer.setSize(w, h, false);
        renderer.getDrawingBufferSize(frames.material.uniforms.viewport.value);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        requestFrame();
    }

    function updateMotion() {
        window.removeEventListener("scroll", requestFrame);
        if (!motion.matches) window.addEventListener("scroll", requestFrame, { passive: true });
        requestFrame();
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    motion.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", requestFrame);
    canvas.addEventListener("webglcontextrestored", resize);
    updateMotion();
    resize();

    return () => {
        cancelAnimationFrame(frame);
        clearTimeout(timer);
        canvas.removeAttribute("data-live");
        observer.disconnect();
        motion.removeEventListener("change", updateMotion);
        window.removeEventListener("scroll", requestFrame);
        document.removeEventListener("visibilitychange", requestFrame);
        canvas.removeEventListener("webglcontextrestored", resize);
        frames.dispose();
        frames.geometry.dispose();
        frames.material.dispose();
        hole?.geometry.dispose();
        hole?.material.dispose();
        renderer.dispose();
    };
}
