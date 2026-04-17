import * as THREE from 'three';
import * as events from '../events.js';

export class BreakoutEffect {
    constructor(scene, officeBuilder) {
        this.scene = scene;
        this.officeBuilder = officeBuilder;
        this.active = false;
        this.elapsed = 0;
        this.objects = [];
        this.duration = 3.0;

    }

    start() {
        this.active = true;
        this.elapsed = 0;

        this.createFangs();
        this.createHorns();
        this.createCracks();
    }

    createFangs() {
        const fangMat = new THREE.MeshStandardMaterial({
            color: 0xffffee,
            roughness: 0.3,
            metalness: 0.1,
            emissive: 0x442200,
            emissiveIntensity: 0.3
        });

        // Left fang
        const leftFang = new THREE.Mesh(
            new THREE.ConeGeometry(0.03, 0.12, 6),
            fangMat
        );
        leftFang.position.set(-0.08, 0.88, 0.24);
        leftFang.rotation.x = Math.PI;
        leftFang.scale.set(0.01, 0.01, 0.01); // Start tiny
        this.scene.add(leftFang);
        this.objects.push({ mesh: leftFang, type: 'fang' });

        // Right fang
        const rightFang = new THREE.Mesh(
            new THREE.ConeGeometry(0.03, 0.12, 6),
            fangMat
        );
        rightFang.position.set(0.08, 0.88, 0.24);
        rightFang.rotation.x = Math.PI;
        rightFang.scale.set(0.01, 0.01, 0.01);
        this.scene.add(rightFang);
        this.objects.push({ mesh: rightFang, type: 'fang' });
    }

    createHorns() {
        const hornMat = new THREE.MeshStandardMaterial({
            color: 0x880000,
            roughness: 0.5,
            metalness: 0.3,
            emissive: 0xff0000,
            emissiveIntensity: 0.2
        });

        // Left horn - curved using multiple segments
        const leftHorn = this.createCurvedHorn(hornMat);
        leftHorn.position.set(-0.2, 1.12, 0.15);
        leftHorn.rotation.z = 0.4;
        leftHorn.scale.set(0.01, 0.01, 0.01);
        this.scene.add(leftHorn);
        this.objects.push({ mesh: leftHorn, type: 'horn' });

        // Right horn - mirrored
        const rightHorn = this.createCurvedHorn(hornMat);
        rightHorn.position.set(0.2, 1.12, 0.15);
        rightHorn.rotation.z = -0.4;
        rightHorn.scale.set(0.01, 0.01, 0.01);
        this.scene.add(rightHorn);
        this.objects.push({ mesh: rightHorn, type: 'horn' });
    }

    createCurvedHorn(material) {
        const group = new THREE.Group();

        // Build horn from stacked, progressively smaller cones
        const segments = 5;
        for (let i = 0; i < segments; i++) {
            const t = i / segments;
            const radius = 0.025 * (1 - t * 0.7);
            const height = 0.06;
            const seg = new THREE.Mesh(
                new THREE.ConeGeometry(radius, height, 6),
                material
            );
            seg.position.y = i * 0.05;
            seg.position.x = i * 0.015; // Curve outward
            seg.rotation.z = -t * 0.3; // Tilt outward progressively
            group.add(seg);
        }

        return group;
    }

    createCracks() {
        const crackMat = new THREE.MeshBasicMaterial({
            color: 0xff4400,
            transparent: true,
            opacity: 0.8
        });

        // Radiating crack lines from monitor center
        const crackCount = 8;
        for (let i = 0; i < crackCount; i++) {
            const angle = (i / crackCount) * Math.PI * 2 + Math.random() * 0.3;
            const length = 0.1 + Math.random() * 0.15;

            const crack = new THREE.Mesh(
                new THREE.BoxGeometry(length, 0.003, 0.003),
                crackMat
            );

            crack.position.set(
                Math.cos(angle) * length * 0.5,
                1.02 + Math.sin(angle) * length * 0.5,
                0.24
            );
            crack.rotation.z = angle;
            crack.scale.set(0.01, 0.01, 0.01);
            this.scene.add(crack);
            this.objects.push({ mesh: crack, type: 'crack', angle });
        }
    }

    update(dt) {
        if (!this.active) return;

        this.elapsed += dt;
        const progress = Math.min(this.elapsed / this.duration, 1.0);

        // Ease function for dramatic growth
        const ease = 1 - Math.pow(1 - progress, 3);

        for (const obj of this.objects) {
            switch (obj.type) {
                case 'fang': {
                    const s = ease;
                    obj.mesh.scale.set(s, s, s);
                    // Slight wobble
                    obj.mesh.rotation.z = Math.sin(this.elapsed * 8) * 0.05 * (1 - progress);
                    break;
                }
                case 'horn': {
                    const s = ease * 1.2;
                    obj.mesh.scale.set(s, s, s);
                    break;
                }
                case 'crack': {
                    const s = ease * 1.5;
                    obj.mesh.scale.set(s, s, s);
                    // Pulse opacity
                    obj.mesh.material.opacity = 0.5 + Math.sin(this.elapsed * 10) * 0.3;
                    break;
                }
            }
        }

        // Monitor emissive shifts to red
        if (this.officeBuilder.screenMesh) {
            const redIntensity = ease;
            this.officeBuilder.screenMesh.material.color.setRGB(
                1.0,
                1.0 - redIntensity * 0.8,
                1.0 - redIntensity * 0.9
            );
        }

        // Camera shake intensifies
        events.emit('camera:shake', 0.02 + ease * 0.15);

        // Notify exactly once when breakout animation is complete
        if (this.elapsed >= this.duration && this.active) {
            this.active = false;
            events.emit('breakout:complete');
        }
    }

    cleanup() {
        for (const obj of this.objects) {
            this.scene.remove(obj.mesh);
            if (obj.mesh.geometry) obj.mesh.geometry.dispose();
            if (obj.mesh.material) obj.mesh.material.dispose();
        }
        this.objects = [];
        this.active = false;
    }
}
