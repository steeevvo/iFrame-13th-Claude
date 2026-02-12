import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OfficeBuilder } from './OfficeBuilder.js';
import { DustParticles } from './DustParticles.js';
import { MonitorScreen } from './MonitorScreen.js';
import { CRTShader } from './CRTShader.js';
import { BreakoutEffect } from './BreakoutEffect.js';
import * as events from '../events.js';

export class SceneManager {
    constructor(canvas) {
        this.canvas = canvas;
        this.clock = new THREE.Clock();
        this.elapsedTime = 0;

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x050505);

        // Camera: first-person seated, looking at the monitor
        this.camera = new THREE.PerspectiveCamera(
            55,
            window.innerWidth / window.innerHeight,
            0.1,
            100
        );
        this.camera.position.set(0, 1.4, 1.8);
        this.camera.lookAt(0, 1.2, 0);

        // Store original camera position for shake effects
        this.cameraBasePos = this.camera.position.clone();
        this.cameraShake = 0;

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: false
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 0.8;

        // Lighting
        this.setupLighting();

        // Build office
        this.officeBuilder = new OfficeBuilder(this.scene);

        // Monitor screen texture
        this.monitorScreen = new MonitorScreen(this.officeBuilder.screenMesh);

        // Dust particles
        this.dustParticles = new DustParticles(this.scene);

        // Post-processing
        this.setupPostProcessing();

        // Breakout effect (inactive until triggered)
        this.breakoutEffect = new BreakoutEffect(this.scene, this.officeBuilder);

        // Handle resize
        window.addEventListener('resize', () => this.onResize());

        // Listen for iframe size changes to adjust atmosphere
        events.on('iframe:size-changed', (size) => this.onIframeSizeChanged(size));
        events.on('state:breakout', () => this.triggerBreakout());
        events.on('camera:shake', (intensity) => { this.cameraShake = intensity; });
    }

    setupLighting() {
        // Very dim ambient (dark blue tint)
        this.ambientLight = new THREE.AmbientLight(0x1a1a2e, 0.3);
        this.scene.add(this.ambientLight);

        // Warm amber monitor glow - main light source
        this.monitorLight = new THREE.PointLight(0xffcc66, 2.0, 8, 1.5);
        this.monitorLight.position.set(0, 1.4, 0.3);
        this.scene.add(this.monitorLight);

        // Subtle fill from below (desk reflection)
        this.fillLight = new THREE.PointLight(0xffaa33, 0.3, 4, 2);
        this.fillLight.position.set(0, 0.7, 0.8);
        this.scene.add(this.fillLight);
    }

    setupPostProcessing() {
        this.composer = new EffectComposer(this.renderer);

        const renderPass = new RenderPass(this.scene, this.camera);
        this.composer.addPass(renderPass);

        this.crtPass = new ShaderPass(CRTShader);
        this.crtPass.uniforms.resolution.value.set(window.innerWidth, window.innerHeight);
        this.composer.addPass(this.crtPass);
    }

    onIframeSizeChanged(size) {
        // Shift atmosphere as iframe grows: warm -> ominous red
        const r = THREE.MathUtils.lerp(1.0, 1.0, size);
        const g = THREE.MathUtils.lerp(0.8, 0.2, size);
        const b = THREE.MathUtils.lerp(0.4, 0.1, size);
        this.monitorLight.color.setRGB(r, g, b);

        // Increase light intensity slightly as tension builds
        this.monitorLight.intensity = THREE.MathUtils.lerp(2.0, 3.5, size);

        // CRT effects intensify
        if (this.crtPass) {
            this.crtPass.uniforms.chromaticAberration.value = THREE.MathUtils.lerp(0.002, 0.008, size);
            this.crtPass.uniforms.noise.value = THREE.MathUtils.lerp(0.03, 0.12, size);
            this.crtPass.uniforms.scanlineIntensity.value = THREE.MathUtils.lerp(0.12, 0.25, size);
        }
    }

    triggerBreakout() {
        this.breakoutEffect.start();
        this.cameraShake = 0.15;
    }

    update(dt) {
        this.elapsedTime += dt;

        // Update CRT shader time
        if (this.crtPass) {
            this.crtPass.uniforms.time.value = this.elapsedTime;
        }

        // Update monitor screen
        this.monitorScreen.update(dt);

        // Update dust particles
        this.dustParticles.update(dt);

        // Update breakout effect
        this.breakoutEffect.update(dt);

        // Camera shake
        if (this.cameraShake > 0.001) {
            this.camera.position.x = this.cameraBasePos.x + (Math.random() - 0.5) * this.cameraShake;
            this.camera.position.y = this.cameraBasePos.y + (Math.random() - 0.5) * this.cameraShake * 0.5;
            this.cameraShake *= 0.95; // Dampen
        } else {
            this.camera.position.copy(this.cameraBasePos);
        }

        // Subtle breathing sway
        const breathe = Math.sin(this.elapsedTime * 0.5) * 0.003;
        this.camera.position.y = this.cameraBasePos.y + breathe;
    }

    render() {
        this.composer.render();
    }

    onResize() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h);
        this.composer.setSize(w, h);
        if (this.crtPass) {
            this.crtPass.uniforms.resolution.value.set(w, h);
        }
    }
}
