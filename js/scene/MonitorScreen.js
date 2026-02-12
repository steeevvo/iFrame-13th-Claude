import * as THREE from 'three';
import * as events from '../events.js';

export class MonitorScreen {
    constructor(screenMesh) {
        this.screenMesh = screenMesh;
        this.canvas = document.createElement('canvas');
        this.canvas.width = 512;
        this.canvas.height = 384;
        this.ctx = this.canvas.getContext('2d');

        this.texture = new THREE.CanvasTexture(this.canvas);
        this.texture.minFilter = THREE.LinearFilter;
        this.texture.magFilter = THREE.NearestFilter;
        this.screenMesh.material.map = this.texture;

        this.state = 'off'; // off, bios, desktop, browser, gameplay
        this.stateTime = 0;
        this.bootSequence = [];
        this.bootLine = 0;

        // Draw initial black screen
        this.drawBlack();

        events.on('monitor:setState', (state) => {
            this.state = state;
            this.stateTime = 0;
            this.bootLine = 0;
        });
    }

    update(dt) {
        this.stateTime += dt;

        switch (this.state) {
            case 'off':
                this.drawBlack();
                break;
            case 'bios':
                this.drawBios();
                break;
            case 'desktop':
                this.drawDesktop();
                break;
            case 'browser':
                this.drawBrowser();
                break;
            case 'gameplay':
                this.drawGameplay();
                break;
        }

        this.texture.needsUpdate = true;
    }

    drawBlack() {
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, 512, 384);
    }

    drawBios() {
        const lines = [
            'AMIBIOS (C) 1998 American Megatrends Inc.',
            '',
            'IFRAME-13TH BIOS v6.66',
            'CPU: PentiumMMX 233MHz',
            'Memory Test: 65536K OK',
            '',
            'Detecting Primary IDE Master... MAXTOR 6.4GB',
            'Detecting Primary IDE Slave... CD-ROM',
            '',
            'Starting Windows...',
        ];

        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, 512, 384);
        this.ctx.fillStyle = '#aaa';
        this.ctx.font = '12px monospace';

        const visibleLines = Math.min(Math.floor(this.stateTime * 6), lines.length);

        for (let i = 0; i < visibleLines; i++) {
            this.ctx.fillText(lines[i], 10, 20 + i * 16);
        }

        // Blinking cursor
        if (Math.floor(this.stateTime * 3) % 2 === 0) {
            const cursorY = 20 + visibleLines * 16;
            this.ctx.fillStyle = '#aaa';
            this.ctx.fillRect(10, cursorY - 2, 8, 12);
        }
    }

    drawDesktop() {
        // Teal-ish Windows desktop
        this.ctx.fillStyle = '#008080';
        this.ctx.fillRect(0, 0, 512, 384);

        // Taskbar
        this.ctx.fillStyle = '#c0c0c0';
        this.ctx.fillRect(0, 356, 512, 28);
        this.ctx.fillStyle = '#888';
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(0, 356, 512, 0);

        // Start button
        this.ctx.fillStyle = '#c0c0c0';
        this.ctx.fillRect(2, 359, 60, 22);
        this.ctx.fillStyle = '#000';
        this.ctx.font = 'bold 11px sans-serif';
        this.ctx.fillText('Start', 18, 374);

        // Desktop icons
        const icons = [
            { name: 'My Computer', x: 20, y: 20 },
            { name: 'Recycle Bin', x: 20, y: 80 },
            { name: 'Internet', x: 20, y: 140 },
        ];

        for (const icon of icons) {
            // Icon placeholder (small square)
            this.ctx.fillStyle = '#fff';
            this.ctx.fillRect(icon.x, icon.y, 28, 28);
            this.ctx.fillStyle = '#0000aa';
            this.ctx.fillRect(icon.x + 2, icon.y + 2, 24, 24);

            // Label
            this.ctx.fillStyle = '#fff';
            this.ctx.font = '9px sans-serif';
            this.ctx.fillText(icon.name, icon.x - 5, icon.y + 42);
        }

        // Clock in taskbar
        this.ctx.fillStyle = '#000';
        this.ctx.font = '10px monospace';
        this.ctx.fillText('13:13', 472, 374);

        // If we've been in desktop state long enough, show cursor moving to Internet icon
        if (this.stateTime > 0.5) {
            const progress = Math.min((this.stateTime - 0.5) / 1.0, 1.0);
            const cursorX = 256 + (35 - 256) * progress;
            const cursorY = 300 + (155 - 300) * progress;

            // Draw cursor arrow
            this.ctx.fillStyle = '#fff';
            this.ctx.beginPath();
            this.ctx.moveTo(cursorX, cursorY);
            this.ctx.lineTo(cursorX, cursorY + 14);
            this.ctx.lineTo(cursorX + 5, cursorY + 10);
            this.ctx.lineTo(cursorX + 8, cursorY + 16);
            this.ctx.lineTo(cursorX + 10, cursorY + 15);
            this.ctx.lineTo(cursorX + 7, cursorY + 9);
            this.ctx.lineTo(cursorX + 11, cursorY + 9);
            this.ctx.closePath();
            this.ctx.fill();
            this.ctx.strokeStyle = '#000';
            this.ctx.lineWidth = 1;
            this.ctx.stroke();
        }
    }

    drawBrowser() {
        // Browser window
        this.ctx.fillStyle = '#c0c0c0';
        this.ctx.fillRect(0, 0, 512, 384);

        // Title bar
        this.ctx.fillStyle = '#000080';
        this.ctx.fillRect(0, 0, 512, 20);
        this.ctx.fillStyle = '#fff';
        this.ctx.font = 'bold 11px sans-serif';
        this.ctx.fillText('Internet Explorer - totally-safe-website.com', 5, 14);

        // Minimize/maximize/close buttons
        this.ctx.fillStyle = '#c0c0c0';
        for (let i = 0; i < 3; i++) {
            this.ctx.fillRect(470 + i * 14, 3, 12, 12);
        }
        this.ctx.fillStyle = '#000';
        this.ctx.fillText('_', 473, 13);
        this.ctx.fillText('□', 486, 13);
        this.ctx.fillStyle = '#ff0000';
        this.ctx.fillText('×', 500, 13);

        // Toolbar
        this.ctx.fillStyle = '#e0e0e0';
        this.ctx.fillRect(0, 20, 512, 22);

        // Address bar
        this.ctx.fillStyle = '#fff';
        this.ctx.fillRect(60, 24, 400, 15);
        this.ctx.fillStyle = '#000';
        this.ctx.font = '10px monospace';

        // Typing animation
        const url = 'http://www.definitely-not-malware.com/free-stuff';
        const typedChars = Math.min(Math.floor(this.stateTime * 20), url.length);
        this.ctx.fillText(url.substring(0, typedChars), 64, 35);

        // Label
        this.ctx.fillStyle = '#000';
        this.ctx.font = '10px sans-serif';
        this.ctx.fillText('Address:', 5, 35);

        // Page content area
        this.ctx.fillStyle = '#fff';
        this.ctx.fillRect(0, 42, 512, 342);

        // Page loading content
        if (this.stateTime > 2.0) {
            this.ctx.fillStyle = '#000';
            this.ctx.font = 'bold 16px serif';
            this.ctx.fillText('Welcome to Free Stuff!', 150, 80);

            this.ctx.font = '11px sans-serif';
            this.ctx.fillStyle = '#333';
            this.ctx.fillText('Congratulations! You are our 1,000,000th visitor!', 130, 110);
            this.ctx.fillText('Loading your exclusive content...', 160, 135);

            // Loading bar
            const loadProgress = Math.min((this.stateTime - 2.0) / 1.5, 1.0);
            this.ctx.fillStyle = '#e0e0e0';
            this.ctx.fillRect(156, 155, 200, 16);
            this.ctx.fillStyle = '#0000ff';
            this.ctx.fillRect(156, 155, 200 * loadProgress, 16);
            this.ctx.fillStyle = '#000';
            this.ctx.font = '9px sans-serif';
            this.ctx.fillText(`${Math.floor(loadProgress * 100)}%`, 246, 166);
        }

        // iframe appearing
        if (this.stateTime > 3.8) {
            const iframeAlpha = Math.min((this.stateTime - 3.8) / 0.5, 1.0);
            this.ctx.globalAlpha = iframeAlpha;

            // Dashed iframe border
            this.ctx.strokeStyle = '#666';
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([4, 4]);
            this.ctx.strokeRect(130, 180, 252, 140);
            this.ctx.setLineDash([]);

            // iframe label
            this.ctx.fillStyle = '#888';
            this.ctx.font = '9px monospace';
            this.ctx.fillText('<iframe src="ad-network.com/popup-engine">', 135, 195);

            // iframe content loading
            if (this.stateTime > 4.3) {
                this.ctx.fillStyle = '#ffeeee';
                this.ctx.fillRect(132, 200, 248, 118);
                this.ctx.fillStyle = '#cc0000';
                this.ctx.font = 'bold 13px sans-serif';
                this.ctx.fillText('⚠ LOADING CONTENT...', 185, 260);
            }

            this.ctx.globalAlpha = 1.0;
        }

        // Taskbar at bottom
        this.ctx.fillStyle = '#c0c0c0';
        this.ctx.fillRect(0, 356, 512, 28);
        this.ctx.fillStyle = '#000';
        this.ctx.font = '10px monospace';
        this.ctx.fillText('13:13', 472, 374);
    }

    drawGameplay() {
        // During gameplay, the monitor shows a static corrupted page
        this.ctx.fillStyle = '#111';
        this.ctx.fillRect(0, 0, 512, 384);

        // Glitchy scanlines on the in-game monitor
        for (let y = 0; y < 384; y += 4) {
            this.ctx.fillStyle = `rgba(255, 60, 60, ${0.02 + Math.random() * 0.03})`;
            this.ctx.fillRect(0, y, 512, 1);
        }

        // Center text
        this.ctx.fillStyle = '#ff4444';
        this.ctx.font = 'bold 20px monospace';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('<iframe>', 256, 180);
        this.ctx.fillText('HAS TAKEN CONTROL', 256, 210);
        this.ctx.textAlign = 'left';

        // Flickering warning
        if (Math.random() > 0.3) {
            this.ctx.fillStyle = '#ff0000';
            this.ctx.font = '10px monospace';
            this.ctx.fillText('WARNING: POPUP ENGINE ACTIVE', 140, 260);
        }
    }
}
