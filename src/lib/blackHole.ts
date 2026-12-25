import { Mesh, PlaneGeometry, ShaderMaterial, Vector2 } from "three";

// Analytic lensing on a screen-sized plane. The outer disk and the curved
// image behind the shadow share the same rotating field of gas.
export function createBlackHole() {
    const material = new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        uniforms: {
            aspect: { value: 1 },
            radius: { value: .15 },
            center: { value: new Vector2(.5, .65) },
            finger: { value: new Vector2() },
            pull: { value: new Vector2() },
            time: { value: 0 },
            strength: { value: 1 },
            boost: { value: false },
        },
        vertexShader: `
            varying vec2 screen;
            void main() {
                screen = uv;
                gl_Position = vec4(position.xy, 0., 1.);
            }
        `,
        fragmentShader: `
            varying vec2 screen;
            uniform float aspect, radius, time, strength;
            uniform vec2 center, finger, pull;
            uniform bool boost;

            float hash(vec2 p) {
                vec3 s = fract(p.xyx * vec3(.1031,.1030,.0973));
                s += dot(s, s.yzx + 33.33);
                return fract((s.x + s.y) * s.z);
            }

            float noise(vec2 p) {
                vec2 i = floor(p), f = fract(p);
                f = f*f*(3.-2.*f);
                return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
                           mix(hash(i+vec2(0,1)), hash(i+1.), f.x), f.y);
            }

            void main() {
                vec2 p = (screen - center) * vec2(aspect,1.) / radius;
                // Drag the light along with the finger, fading with distance.
                // All of it is measured in radii from the centre.
                vec2 reach = (p - finger) / 1.9;
                p -= pull * (.22 + .78 * exp(-dot(reach, reach)));
                p = mat2(.996,-.089,.089,.996) * p;
                float r = length(p);
                float aa = max(fwidth(r), .001);
                if (r > 6. || abs(p.y) > 2.3) discard;
                if (r < 1.-aa) {
                    gl_FragColor = vec4(0.,0.,0.,smoothstep(.14,.6,strength));
                    return;
                }

                // Compress the far side into an arc just outside the photon ring.
                float y = p.y * (1. - 1./r);
                vec2 disk = vec2(p.x, y * (p.y > 0. ? 12. : 18.));
                float d = length(disk);
                float phase = atan(disk.y, disk.x) + time * .32 / (1. + d*d);
                vec2 flow = vec2(cos(phase), sin(phase));
                float curl = noise(flow * 5. + d * 3.);
                float band = d + .16 * curl + .04 * noise(flow * 14. + d * 7.);
                float detail = 1. - smoothstep(.012, .07, fwidth(band));
                float grain = mix(.5, noise(flow * 31. + band * 22.), detail);
                float gas = .53 * noise(flow * 4. + band * 4.)
                          + .30 * noise(flow * 9. + band * 9.) + .17 * grain;
                float inner = smoothstep(.52, 1.12, d);
                float outer = exp(-.64 * max(d - 1.24, 0.)) * (1. - smoothstep(3., 5.8, d));
                float diskLight = (pow(gas, 3.) * 4.3 + .16) * inner * outer;
                float glow = exp(-abs(y) * 11. - r * .38);
                float photon = exp(-abs(r-1.) / max(.006, 1.5 * aa));
                float arc = exp(-abs(d-1.45-.1*curl)*4.) * (.32 + gas);
                float energy = (diskLight + .55*arc + .69*glow) * (1. + .26 * p.x/r)
                             + 1.55 * photon + .18 * exp(-abs(r-1.) * 14.);
                vec3 heat = vec3(.97,.56,.38) * energy;
                vec3 color = 1. - exp(-heat * heat);
                color += vec3(.19,.033,.04) * glow;
                if (boost) color = color.bgr;
                float alpha = smoothstep(1.-aa,1.+aa,r) * strength;
                gl_FragColor = vec4(color, alpha * smoothstep(.005,.12,energy));
            }
        `,
    });
    const hole = new Mesh(new PlaneGeometry(2, 2), material);
    hole.frustumCulled = false;
    hole.renderOrder = 1;
    return hole;
}
