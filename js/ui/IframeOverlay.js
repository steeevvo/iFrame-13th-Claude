import * as events from '../events.js';

export class IframeOverlay {
    constructor() {
        this.container = document.getElementById('iframe-overlay');
        this.element = null;
        this.currentSize = 0;
        this.targetSize = 0;
        this.visible = false;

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
        this.container.appendChild(this.element);
        this.element.style.display = 'none';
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

        const maxWidth = window.innerWidth * 0.9;
        const maxHeight = window.innerHeight * 0.9;
        const width = maxWidth * this.currentSize;
        const height = maxHeight * this.currentSize;

        this.element.style.width = `${width}px`;
        this.element.style.height = `${height}px`;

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
        if (this.currentSize > 0.7) {
            label.textContent = '<iframe src="YOU-CANNOT-ESCAPE.com">';
        } else if (this.currentSize > 0.5) {
            label.textContent = '<iframe src="ad-network.com/AGGRESSIVE-MODE">';
        } else if (this.currentSize > 0.3) {
            label.textContent = '<iframe src="ad-network.com/popup-engine" loading="UNSTOPPABLE">';
        }
    }

    reset() {
        this.currentSize = 0;
        this.targetSize = 0;
        this.hide();
    }
}
