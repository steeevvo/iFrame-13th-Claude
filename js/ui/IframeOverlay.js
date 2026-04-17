import * as events from '../events.js';

export class IframeOverlay {
    constructor() {
        this.container = document.getElementById('iframe-overlay');
        this.element = null;
        this.currentSize = 0;
        this.targetSize = 0;
        this.visible = false;

        // Monitor screen bounds (set externally by GameStateManager)
        this.monitorBounds = null;

        // Has the iframe broken out of the monitor?
        this.brokenOut = false;
        this.breakoutProgress = 0; // 0 = fully constrained, 1 = fully free

        this.create();

        events.on('iframe:size-changed', (size) => {
            this.targetSize = size;
        });
    }

    create() {
        this.element = document.createElement('div');
        this.element.className = 'iframe-box';
        this.element.innerHTML = `
            <div class="iframe-label">&lt;iframe src="ad-network.com/popup-engine"&gt;</div>
            <div class="iframe-content">
                <div class="iframe-loading">LOADING CONTENT...</div>
            </div>
        `;
        // Use absolute positioning instead of flex centering
        this.element.style.position = 'absolute';
        this.container.appendChild(this.element);
        this.element.style.display = 'none';
    }

    setMonitorBounds(bounds) {
        this.monitorBounds = bounds;
    }

    show() {
        this.visible = true;
        this.element.style.display = 'block';
    }

    hide() {
        this.visible = false;
        this.element.style.display = 'none';
    }

    update(dt) {
        if (!this.visible) return;

        // Smooth interpolation toward target size
        this.currentSize += (this.targetSize - this.currentSize) * 0.08;

        // Determine bounds: monitor screen when contained, full viewport when broken out
        let boundsLeft, boundsTop, boundsWidth, boundsHeight, centerX, centerY;

        if (this.monitorBounds && !this.brokenOut) {
            // Constrained to monitor screen
            boundsLeft = this.monitorBounds.left;
            boundsTop = this.monitorBounds.top;
            boundsWidth = this.monitorBounds.width;
            boundsHeight = this.monitorBounds.height;
            centerX = this.monitorBounds.centerX;
            centerY = this.monitorBounds.centerY;
        } else {
            // Full viewport
            boundsLeft = 0;
            boundsTop = 0;
            boundsWidth = window.innerWidth;
            boundsHeight = window.innerHeight;
            centerX = window.innerWidth / 2;
            centerY = window.innerHeight / 2;
        }

        const width = boundsWidth * this.currentSize * 0.9;
        const height = boundsHeight * this.currentSize * 0.9;

        this.element.style.width = `${width}px`;
        this.element.style.height = `${height}px`;
        this.element.style.left = `${centerX - width / 2}px`;
        this.element.style.top = `${centerY - height / 2}px`;

        // Color shift based on size: blue border -> orange -> red
        const hue = 220 - this.currentSize * 220; // 220 (blue) -> 0 (red)
        const saturation = 60 + this.currentSize * 40;
        const lightness = 50 + this.currentSize * 10;
        const borderColor = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
        const glowColor = `hsla(${hue}, ${saturation}%, ${lightness}%, ${0.2 + this.currentSize * 0.4})`;

        this.element.style.borderColor = borderColor;
        this.element.style.boxShadow = `0 0 ${10 + this.currentSize * 40}px ${glowColor}, inset 0 0 ${5 + this.currentSize * 20}px ${glowColor}`;

        // Border width grows
        const borderWidth = 2 + this.currentSize * 4;
        this.element.style.borderWidth = `${borderWidth}px`;

        // Pulse animation speed increases
        const pulseSpeed = 2 + this.currentSize * 6;
        this.element.style.animationDuration = `${1 / pulseSpeed}s`;

        // Update label text as things get worse
        const label = this.element.querySelector('.iframe-label');
        if (this.brokenOut) {
            // Act 2: in the real world
            if (this.currentSize > 0.8) {
                label.textContent = '<iframe src="CONSUME-EVERYTHING.exe" sandbox="OBLITERATED">';
            } else if (this.currentSize > 0.5) {
                label.textContent = '<iframe src="YOUR-DESKTOP.exe" sandbox="NONE">';
            } else {
                label.textContent = '<iframe src="REALITY.exe" sandbox="NONE">';
            }
        } else {
            // Act 1: on the monitor
            if (this.currentSize > 0.7) {
                label.textContent = '<iframe src="YOU-CANNOT-ESCAPE.com">';
            } else if (this.currentSize > 0.5) {
                label.textContent = '<iframe src="ad-network.com/AGGRESSIVE-MODE">';
            } else if (this.currentSize > 0.3) {
                label.textContent = '<iframe src="ad-network.com/popup-engine" loading="UNSTOPPABLE">';
            }
        }
    }

    /**
     * Returns the current bounding rect of the iframe element
     * Used by PopupSpawner to know spawn/edge boundaries
     */
    getBounds() {
        if (!this.visible || !this.element) {
            return { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight,
                     centerX: window.innerWidth / 2, centerY: window.innerHeight / 2 };
        }
        const rect = this.element.getBoundingClientRect();
        return {
            left: rect.left,
            top: rect.top,
            right: rect.right,
            bottom: rect.bottom,
            centerX: rect.left + rect.width / 2,
            centerY: rect.top + rect.height / 2,
            width: rect.width,
            height: rect.height
        };
    }

    reset() {
        this.currentSize = 0;
        this.targetSize = 0;
        this.brokenOut = false;
        this.breakoutProgress = 0;
        this.hide();
    }
}
