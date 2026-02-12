import { PopupFactory } from './PopupFactory.js';
import { brokenButtonResponses, pick } from './AdDatabase.js';
import * as events from '../events.js';

export class PopupSpawner {
    constructor(iframeTracker, phaseManager) {
        this.iframeTracker = iframeTracker;
        this.phaseManager = phaseManager;
        this.factory = new PopupFactory();
        this.container = document.getElementById('popup-container');
        this.activePopups = [];
        this.spawnTimer = 0;
        this.active = false;
    }

    start() {
        this.active = true;
        this.spawnTimer = 0;
        this.factory.reset();
    }

    stop() {
        this.active = false;
        this.clearAll();
    }

    clearAll() {
        for (const popup of this.activePopups) {
            if (popup.element.parentNode) {
                popup.element.parentNode.removeChild(popup.element);
            }
        }
        this.activePopups = [];
    }

    update(dt) {
        if (!this.active) return;

        const phase = this.phaseManager.getCurrentPhase();
        const spawnInterval = this.phaseManager.getInterpolatedValue('spawnInterval');
        const popupSpeed = this.phaseManager.getInterpolatedValue('popupSpeed');

        // Spawn timer
        this.spawnTimer += dt * 1000;
        if (this.spawnTimer >= spawnInterval && this.activePopups.length < phase.maxActivePopups) {
            this.spawnPopup(phase);
            this.spawnTimer = 0;
        }

        // Update all active popups (drift toward edges)
        const toRemove = [];

        for (const popup of this.activePopups) {
            popup.x += popup.dx * popupSpeed * dt * 60;
            popup.y += popup.dy * popupSpeed * dt * 60;

            popup.element.style.left = `${popup.x}px`;
            popup.element.style.top = `${popup.y}px`;

            // Check if popup reached screen edge
            const rect = popup.element.getBoundingClientRect();
            if (rect.left <= 0 || rect.right >= window.innerWidth ||
                rect.top <= 0 || rect.bottom >= window.innerHeight) {
                toRemove.push(popup);
                this.onPopupMissed(popup);
            }
        }

        // Remove missed popups
        for (const popup of toRemove) {
            this.removePopup(popup);
        }
    }

    spawnPopup(phase) {
        const element = this.factory.create(phase);
        this.container.appendChild(element);

        // Position near center with some randomness
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        const spreadX = window.innerWidth * 0.15;
        const spreadY = window.innerHeight * 0.15;

        const x = centerX - 120 + (Math.random() - 0.5) * spreadX;
        const y = centerY - 80 + (Math.random() - 0.5) * spreadY;

        element.style.left = `${x}px`;
        element.style.top = `${y}px`;

        // Drift direction: toward nearest screen edge
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.8 + Math.random() * 0.6;
        const dx = Math.cos(angle) * speed;
        const dy = Math.sin(angle) * speed;

        const popup = { element, x, y, dx, dy, spawned: Date.now() };
        this.activePopups.push(popup);

        // Wire up button click handlers
        this.wireButtons(element, popup);

        // Popup appear event
        events.emit('popup:spawned');
    }

    wireButtons(element, popup) {
        const buttons = element.querySelectorAll('.popup-btn, .popup-x');

        for (const btn of buttons) {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const action = btn.dataset.action;

                switch (action) {
                    case 'dismiss':
                        this.onDismiss(popup, btn);
                        break;
                    case 'broken':
                        this.onBrokenClick(popup, btn);
                        break;
                    case 'fake':
                        this.onFakeClose(popup, btn);
                        break;
                }
            });
        }
    }

    onDismiss(popup, btn) {
        // Check if multi-click required
        const required = parseInt(popup.element.dataset.clicksRequired);
        let count = parseInt(popup.element.dataset.clickCount) + 1;
        popup.element.dataset.clickCount = count.toString();

        if (count < required) {
            // Need more clicks - visual feedback
            btn.textContent = `Click ${required - count} more time${required - count > 1 ? 's' : ''}`;
            btn.classList.add('multi-click');
            events.emit('popup:multi-click');
            return;
        }

        // Successful dismiss
        const phase = this.phaseManager.getCurrentPhase();
        this.iframeTracker.shrink(phase.iframeShrink);
        this.removePopup(popup);
        events.emit('popup:dismissed');
    }

    onBrokenClick(popup, btn) {
        // Button doesn't work - XP error moment
        btn.classList.add('broken');
        btn.disabled = true;

        // Show mocking text
        const response = pick(brokenButtonResponses);
        btn.textContent = response;

        // Brief shake animation on the popup
        popup.element.classList.add('shake');
        setTimeout(() => popup.element.classList.remove('shake'), 300);

        events.emit('popup:broken-click');
    }

    onFakeClose(popup, btn) {
        // Fake X button - spawns another popup instead of closing
        btn.classList.add('broken');
        events.emit('popup:broken-click');

        // Spawn an extra popup
        const phase = this.phaseManager.getCurrentPhase();
        if (this.activePopups.length < phase.maxActivePopups + 2) {
            this.spawnPopup(phase);
        }
    }

    onPopupMissed(popup) {
        // Popup reached the edge - iframe grows
        const phase = this.phaseManager.getCurrentPhase();
        this.iframeTracker.grow(phase.iframeGrowth);
        events.emit('popup:missed');
    }

    removePopup(popup) {
        const idx = this.activePopups.indexOf(popup);
        if (idx !== -1) {
            this.activePopups.splice(idx, 1);
        }
        if (popup.element.parentNode) {
            popup.element.classList.add('dismissed');
            setTimeout(() => {
                if (popup.element.parentNode) {
                    popup.element.parentNode.removeChild(popup.element);
                }
            }, 200);
        }
    }

    getActiveCount() {
        return this.activePopups.length;
    }
}
