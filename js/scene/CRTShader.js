import * as THREE from 'three';

export const CRTShader = {
    uniforms: {
        tDiffuse: { value: null },
        time: { value: 0.0 },
        resolution: { value: new THREE.Vector2(1920, 1080) },
        curvature: { value: 0.3 },
        scanlineIntensity: { value: 0.12 },
        scanlineCount: { value: 400.0 },
        chromaticAberration: { value: 0.002 },
        vignette: { value: 0.4 },
        noise: { value: 0.03 },
        brightness: { value: 1.0 }
    },

    vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `,

    fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        uniform float time;
        uniform vec2 resolution;
        uniform float curvature;
        uniform float scanlineIntensity;
        uniform float scanlineCount;
        uniform float chromaticAberration;
        uniform float vignette;
        uniform float noise;
        uniform float brightness;

        varying vec2 vUv;

        // Barrel distortion for CRT curve
        vec2 barrelDistortion(vec2 uv, float amt) {
            vec2 cc = uv - 0.5;
            float dist = dot(cc, cc);
            return uv + cc * dist * amt;
        }

        // Pseudo-random noise
        float rand(vec2 co) {
            return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
        }

        void main() {
            // Apply barrel distortion
            vec2 uv = barrelDistortion(vUv, curvature);

            // Discard pixels outside screen (creates curved border)
            if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
                gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
                return;
            }

            // Chromatic aberration - offset R and B channels
            float r = texture2D(tDiffuse, uv + vec2(chromaticAberration, 0.0)).r;
            float g = texture2D(tDiffuse, uv).g;
            float b = texture2D(tDiffuse, uv - vec2(chromaticAberration, 0.0)).b;
            vec3 color = vec3(r, g, b);

            // Scanlines (horizontal)
            float scanline = 1.0 - scanlineIntensity * abs(sin(uv.y * scanlineCount * 3.14159));

            // Subtle vertical line pattern (like RGB subpixels)
            float subpixel = 1.0 - 0.03 * abs(sin(uv.x * resolution.x * 1.5));

            // Scrolling scanline band (slow, subtle)
            float scrollLine = 1.0 - 0.04 * smoothstep(0.0, 0.02, abs(fract(uv.y - time * 0.03) - 0.5) - 0.48);

            // Vignette (darken edges)
            vec2 vigUv = vUv - 0.5;
            float vig = 1.0 - vignette * dot(vigUv, vigUv) * 2.0;

            // Random noise/grain
            float n = (rand(uv + fract(time)) - 0.5) * noise;

            // Combine
            color *= scanline * subpixel * scrollLine * vig;
            color += n;
            color *= brightness;

            // Slight warm tint to match amber CRT feel
            color.r *= 1.05;
            color.g *= 1.0;
            color.b *= 0.92;

            gl_FragColor = vec4(color, 1.0);
        }
    `
};
