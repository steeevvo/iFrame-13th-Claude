import * as THREE from 'three';

export class DustParticles {
    constructor(scene) {
        this.scene = scene;
        this.count = 200;
        this.velocities = [];

        this.create();
    }

    create() {
        const positions = new Float32Array(this.count * 3);
        const sizes = new Float32Array(this.count);

        for (let i = 0; i < this.count; i++) {
            // Concentrate particles in a cone from the monitor
            const spread = Math.random();
            positions[i * 3] = (Math.random() - 0.5) * 1.5 * spread;
            positions[i * 3 + 1] = 0.8 + Math.random() * 1.2;
            positions[i * 3 + 2] = Math.random() * 2.0;

            sizes[i] = 0.5 + Math.random() * 1.5;

            this.velocities.push({
                x: (Math.random() - 0.5) * 0.02,
                y: (Math.random() - 0.5) * 0.008,
                z: (Math.random() - 0.5) * 0.01
            });
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const material = new THREE.PointsMaterial({
            color: 0xffcc88,
            size: 0.008,
            transparent: true,
            opacity: 0.3,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            sizeAttenuation: true
        });

        this.points = new THREE.Points(geometry, material);
        this.scene.add(this.points);
    }

    update(dt) {
        const positions = this.points.geometry.attributes.position.array;

        for (let i = 0; i < this.count; i++) {
            const idx = i * 3;
            const vel = this.velocities[i];

            positions[idx] += vel.x * dt;
            positions[idx + 1] += vel.y * dt;
            positions[idx + 2] += vel.z * dt;

            // Gentle drift effect - slowly swirl
            vel.x += (Math.random() - 0.5) * 0.001;
            vel.y += (Math.random() - 0.5) * 0.0005;

            // Keep particles in bounds, reset if they drift too far
            if (Math.abs(positions[idx]) > 1.5 ||
                positions[idx + 1] < 0.5 ||
                positions[idx + 1] > 2.5 ||
                positions[idx + 2] > 3 ||
                positions[idx + 2] < -1) {
                positions[idx] = (Math.random() - 0.5) * 0.5;
                positions[idx + 1] = 0.8 + Math.random() * 1.0;
                positions[idx + 2] = Math.random() * 1.0;
                vel.x = (Math.random() - 0.5) * 0.02;
                vel.y = (Math.random() - 0.5) * 0.008;
                vel.z = (Math.random() - 0.5) * 0.01;
            }
        }

        this.points.geometry.attributes.position.needsUpdate = true;
    }

    scatter() {
        // Called during breakout - particles fly away
        for (const vel of this.velocities) {
            vel.x = (Math.random() - 0.5) * 0.3;
            vel.y = Math.random() * 0.2;
            vel.z = Math.random() * 0.3;
        }
    }
}
