import * as THREE from 'three';

export class OfficeBuilder {
    constructor(scene) {
        this.scene = scene;
        this.screenMesh = null;
        this.monitorGroup = null;

        this.build();
    }

    build() {
        this.buildDesk();
        this.buildMonitor();
        this.buildTower();
        this.buildKeyboard();
        this.buildMouse();
        this.buildRoom();
        this.buildSmallDetails();
    }

    buildDesk() {
        // Desk top - wood tone
        const deskMat = new THREE.MeshStandardMaterial({
            color: 0x8B6914,
            roughness: 0.8,
            metalness: 0.05
        });

        const deskTop = new THREE.Mesh(
            new THREE.BoxGeometry(2.4, 0.04, 1.2),
            deskMat
        );
        deskTop.position.set(0, 0.72, 0.2);
        this.scene.add(deskTop);

        // Desk legs
        const legMat = new THREE.MeshStandardMaterial({
            color: 0x6B5010,
            roughness: 0.9,
            metalness: 0.05
        });
        const legGeo = new THREE.BoxGeometry(0.06, 0.72, 0.06);

        const legPositions = [
            [-1.15, 0.36, -0.35],
            [1.15, 0.36, -0.35],
            [-1.15, 0.36, 0.75],
            [1.15, 0.36, 0.75]
        ];

        for (const pos of legPositions) {
            const leg = new THREE.Mesh(legGeo, legMat);
            leg.position.set(...pos);
            this.scene.add(leg);
        }
    }

    buildMonitor() {
        this.monitorGroup = new THREE.Group();

        const beigeMat = new THREE.MeshStandardMaterial({
            color: 0xD4C5A0,
            roughness: 0.7,
            metalness: 0.02
        });

        const beigeDarkMat = new THREE.MeshStandardMaterial({
            color: 0xC0B090,
            roughness: 0.75,
            metalness: 0.02
        });

        // CRT body (chunky box)
        const crtBody = new THREE.Mesh(
            new THREE.BoxGeometry(0.52, 0.42, 0.45),
            beigeMat
        );
        crtBody.position.set(0, 0.21, 0);
        this.monitorGroup.add(crtBody);

        // Screen bezel (slightly recessed)
        const bezelMat = new THREE.MeshStandardMaterial({
            color: 0xB8A880,
            roughness: 0.6,
            metalness: 0.03
        });
        const bezel = new THREE.Mesh(
            new THREE.BoxGeometry(0.46, 0.36, 0.02),
            bezelMat
        );
        bezel.position.set(0, 0.22, 0.225);
        this.monitorGroup.add(bezel);

        // The actual screen (emissive, will receive CanvasTexture)
        const screenGeo = new THREE.PlaneGeometry(0.38, 0.28);
        const screenMat = new THREE.MeshBasicMaterial({
            color: 0xffffff
        });
        this.screenMesh = new THREE.Mesh(screenGeo, screenMat);
        this.screenMesh.position.set(0, 0.22, 0.236);
        this.monitorGroup.add(this.screenMesh);

        // Monitor base/stand
        const base = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 0.06, 0.2),
            beigeDarkMat
        );
        base.position.set(0, -0.03, 0.05);
        this.monitorGroup.add(base);

        // Base foot (wider)
        const foot = new THREE.Mesh(
            new THREE.BoxGeometry(0.32, 0.02, 0.24),
            beigeDarkMat
        );
        foot.position.set(0, -0.06, 0.05);
        this.monitorGroup.add(foot);

        // Small power LED
        const ledMat = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
        const led = new THREE.Mesh(
            new THREE.BoxGeometry(0.008, 0.008, 0.005),
            ledMat
        );
        led.position.set(0.18, 0.05, 0.226);
        this.monitorGroup.add(led);

        // Brand badge placeholder (small rectangle on bezel bottom)
        const badgeMat = new THREE.MeshStandardMaterial({
            color: 0x999980,
            roughness: 0.3,
            metalness: 0.4
        });
        const badge = new THREE.Mesh(
            new THREE.BoxGeometry(0.06, 0.015, 0.003),
            badgeMat
        );
        badge.position.set(0, 0.055, 0.226);
        this.monitorGroup.add(badge);

        this.monitorGroup.position.set(0, 0.8, 0);
        this.scene.add(this.monitorGroup);
    }

    buildTower() {
        const towerGroup = new THREE.Group();

        const beigeMat = new THREE.MeshStandardMaterial({
            color: 0xD4C5A0,
            roughness: 0.7,
            metalness: 0.02
        });

        // Main tower body
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(0.2, 0.45, 0.42),
            beigeMat
        );
        body.position.set(0, 0.225, 0);
        towerGroup.add(body);

        // Front panel (slightly darker)
        const frontMat = new THREE.MeshStandardMaterial({
            color: 0xC8B890,
            roughness: 0.65,
            metalness: 0.03
        });
        const front = new THREE.Mesh(
            new THREE.BoxGeometry(0.19, 0.44, 0.01),
            frontMat
        );
        front.position.set(0, 0.225, 0.215);
        towerGroup.add(front);

        // Drive bay (CD-ROM slot)
        const bayMat = new THREE.MeshStandardMaterial({
            color: 0xB0A080,
            roughness: 0.8,
            metalness: 0.05
        });
        const driveBay = new THREE.Mesh(
            new THREE.BoxGeometry(0.15, 0.025, 0.005),
            bayMat
        );
        driveBay.position.set(0, 0.38, 0.22);
        towerGroup.add(driveBay);

        // Floppy drive slot
        const floppySlot = new THREE.Mesh(
            new THREE.BoxGeometry(0.1, 0.015, 0.005),
            bayMat
        );
        floppySlot.position.set(0, 0.33, 0.22);
        towerGroup.add(floppySlot);

        // Power button
        const powerBtnMat = new THREE.MeshStandardMaterial({
            color: 0x888878,
            roughness: 0.4,
            metalness: 0.3
        });
        const powerBtn = new THREE.Mesh(
            new THREE.CylinderGeometry(0.012, 0.012, 0.005, 8),
            powerBtnMat
        );
        powerBtn.rotation.x = Math.PI / 2;
        powerBtn.position.set(0.04, 0.08, 0.22);
        towerGroup.add(powerBtn);

        // Power LED (green glow)
        const ledMat = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
        const led = new THREE.Mesh(
            new THREE.BoxGeometry(0.006, 0.006, 0.004),
            ledMat
        );
        led.position.set(0.04, 0.1, 0.22);
        towerGroup.add(led);

        // HDD activity LED (amber)
        const hddLed = new THREE.Mesh(
            new THREE.BoxGeometry(0.006, 0.006, 0.004),
            new THREE.MeshBasicMaterial({ color: 0xffaa00 })
        );
        hddLed.position.set(0.055, 0.1, 0.22);
        towerGroup.add(hddLed);

        // Vent grille lines on side
        const ventMat = new THREE.MeshStandardMaterial({
            color: 0x333322,
            roughness: 0.9
        });
        for (let i = 0; i < 5; i++) {
            const vent = new THREE.Mesh(
                new THREE.BoxGeometry(0.002, 0.003, 0.15),
                ventMat
            );
            vent.position.set(0.101, 0.15 + i * 0.025, 0);
            towerGroup.add(vent);
        }

        towerGroup.position.set(-0.75, 0.74, 0.1);
        this.scene.add(towerGroup);
    }

    buildKeyboard() {
        const kbGroup = new THREE.Group();

        // Main body
        const kbMat = new THREE.MeshStandardMaterial({
            color: 0xC8B890,
            roughness: 0.75,
            metalness: 0.02
        });
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.02, 0.18),
            kbMat
        );
        body.position.set(0, 0.01, 0);
        kbGroup.add(body);

        // Slight angle (keyboard tilted toward player)
        const tilt = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.015, 0.04),
            kbMat
        );
        tilt.position.set(0, 0.003, -0.1);
        kbGroup.add(tilt);

        // Key grid (subtle dark rectangles)
        const keyMat = new THREE.MeshStandardMaterial({
            color: 0x888870,
            roughness: 0.6,
            metalness: 0.05
        });

        for (let row = 0; row < 5; row++) {
            for (let col = 0; col < 15; col++) {
                const key = new THREE.Mesh(
                    new THREE.BoxGeometry(0.025, 0.008, 0.025),
                    keyMat
                );
                key.position.set(
                    -0.21 + col * 0.03,
                    0.024,
                    -0.06 + row * 0.032
                );
                kbGroup.add(key);
            }
        }

        // Spacebar
        const spacebar = new THREE.Mesh(
            new THREE.BoxGeometry(0.16, 0.008, 0.025),
            keyMat
        );
        spacebar.position.set(0, 0.024, 0.068);
        kbGroup.add(spacebar);

        // Keyboard cable
        const cableMat = new THREE.MeshStandardMaterial({
            color: 0x888878,
            roughness: 0.8
        });
        const cable = new THREE.Mesh(
            new THREE.CylinderGeometry(0.004, 0.004, 0.3, 6),
            cableMat
        );
        cable.rotation.x = Math.PI / 2;
        cable.position.set(0, 0.005, -0.23);
        kbGroup.add(cable);

        kbGroup.position.set(0, 0.74, 0.7);
        this.scene.add(kbGroup);
    }

    buildMouse() {
        const mouseGroup = new THREE.Group();

        const mouseMat = new THREE.MeshStandardMaterial({
            color: 0xD4C5A0,
            roughness: 0.6,
            metalness: 0.03
        });

        // Mouse body (rounded box approximation)
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(0.06, 0.025, 0.1),
            mouseMat
        );
        // Round the top slightly by scaling a sphere
        body.position.set(0, 0.012, 0);
        mouseGroup.add(body);

        // Mouse top (slight dome)
        const dome = new THREE.Mesh(
            new THREE.SphereGeometry(0.035, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2),
            mouseMat
        );
        dome.scale.set(0.85, 0.4, 1.4);
        dome.position.set(0, 0.012, 0);
        mouseGroup.add(dome);

        // Mouse button divider line
        const lineMat = new THREE.MeshStandardMaterial({
            color: 0xA09070,
            roughness: 0.5
        });
        const line = new THREE.Mesh(
            new THREE.BoxGeometry(0.002, 0.005, 0.04),
            lineMat
        );
        line.position.set(0, 0.03, -0.015);
        mouseGroup.add(line);

        // Mouse cable
        const cableMat = new THREE.MeshStandardMaterial({
            color: 0x888878,
            roughness: 0.8
        });
        const cable = new THREE.Mesh(
            new THREE.CylinderGeometry(0.003, 0.003, 0.35, 6),
            cableMat
        );
        cable.rotation.x = Math.PI / 2;
        cable.position.set(0, 0.01, -0.22);
        mouseGroup.add(cable);

        mouseGroup.position.set(0.55, 0.74, 0.55);
        this.scene.add(mouseGroup);
    }

    buildRoom() {
        const wallMat = new THREE.MeshStandardMaterial({
            color: 0x1a1a18,
            roughness: 0.95,
            metalness: 0
        });

        // Back wall
        const backWall = new THREE.Mesh(
            new THREE.PlaneGeometry(6, 4),
            wallMat
        );
        backWall.position.set(0, 2, -1.5);
        this.scene.add(backWall);

        // Floor
        const floorMat = new THREE.MeshStandardMaterial({
            color: 0x151512,
            roughness: 0.95,
            metalness: 0
        });
        const floor = new THREE.Mesh(
            new THREE.PlaneGeometry(6, 6),
            floorMat
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(0, 0, 0);
        this.scene.add(floor);

        // Ceiling (barely visible)
        const ceilingMat = new THREE.MeshStandardMaterial({
            color: 0x0a0a08,
            roughness: 0.95,
            metalness: 0
        });
        const ceiling = new THREE.Mesh(
            new THREE.PlaneGeometry(6, 6),
            ceilingMat
        );
        ceiling.rotation.x = Math.PI / 2;
        ceiling.position.set(0, 3.5, 0);
        this.scene.add(ceiling);

        // Side walls (very dark, barely visible)
        const leftWall = new THREE.Mesh(
            new THREE.PlaneGeometry(6, 4),
            wallMat
        );
        leftWall.rotation.y = Math.PI / 2;
        leftWall.position.set(-3, 2, 0);
        this.scene.add(leftWall);

        const rightWall = new THREE.Mesh(
            new THREE.PlaneGeometry(6, 4),
            wallMat
        );
        rightWall.rotation.y = -Math.PI / 2;
        rightWall.position.set(3, 2, 0);
        this.scene.add(rightWall);
    }

    buildSmallDetails() {
        // Coffee mug
        const mugMat = new THREE.MeshStandardMaterial({
            color: 0x443322,
            roughness: 0.4,
            metalness: 0.1
        });
        const mugBody = new THREE.Mesh(
            new THREE.CylinderGeometry(0.03, 0.025, 0.07, 12),
            mugMat
        );
        mugBody.position.set(0.38, 0.775, 0.45);
        this.scene.add(mugBody);

        // Mug handle
        const handleGeo = new THREE.TorusGeometry(0.018, 0.004, 6, 12, Math.PI);
        const handle = new THREE.Mesh(handleGeo, mugMat);
        handle.rotation.y = Math.PI / 2;
        handle.position.set(0.41, 0.775, 0.45);
        this.scene.add(handle);

        // Sticky notes on desk (small colored squares)
        const stickyColors = [0xFFFF88, 0xFF8888, 0x88FF88];
        for (let i = 0; i < 3; i++) {
            const sticky = new THREE.Mesh(
                new THREE.PlaneGeometry(0.05, 0.05),
                new THREE.MeshStandardMaterial({
                    color: stickyColors[i],
                    roughness: 0.9,
                    metalness: 0
                })
            );
            sticky.rotation.x = -Math.PI / 2;
            sticky.rotation.z = (Math.random() - 0.5) * 0.3;
            sticky.position.set(
                -0.35 + i * 0.06,
                0.742,
                0.5 + Math.random() * 0.1
            );
            this.scene.add(sticky);
        }

        // A pen
        const penMat = new THREE.MeshStandardMaterial({
            color: 0x222266,
            roughness: 0.4,
            metalness: 0.2
        });
        const pen = new THREE.Mesh(
            new THREE.CylinderGeometry(0.004, 0.003, 0.14, 6),
            penMat
        );
        pen.rotation.z = Math.PI / 2;
        pen.rotation.y = 0.3;
        pen.position.set(-0.15, 0.75, 0.6);
        this.scene.add(pen);

        // Mousepad (dark rectangle)
        const padMat = new THREE.MeshStandardMaterial({
            color: 0x222222,
            roughness: 0.95,
            metalness: 0
        });
        const pad = new THREE.Mesh(
            new THREE.BoxGeometry(0.22, 0.003, 0.2),
            padMat
        );
        pad.position.set(0.55, 0.74, 0.55);
        this.scene.add(pad);
    }
}
