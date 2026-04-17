import * as events from '../events.js';

export class IframeTracker {
    constructor() {
        this.size = 0.12; // Start at 12%
        this.minSize = 0.08;
        this.maxSize = 1.0;
        this.lastEmittedSize = -1;

        // Two-stage: monitor containment, then viewport containment
        this.brokenOut = false;
        this.thresholdFired = false; // Prevent duplicate threshold events
    }

    reset() {
        this.size = 0.12;
        this.brokenOut = false;
        this.thresholdFired = false;
        this.lastEmittedSize = -1;
        this.emitSizeChange();
    }

    grow(amount) {
        this.size = Math.min(this.size + amount, this.maxSize);
        this.emitSizeChange();

        if (this.size >= this.maxSize && !this.thresholdFired) {
            this.thresholdFired = true;
            if (!this.brokenOut) {
                events.emit('iframe:monitor-full');
            } else {
                events.emit('iframe:full');
            }
        }
    }

    shrink(amount) {
        this.size = Math.max(this.size - amount, this.minSize);
        this.emitSizeChange();
    }

    /**
     * Called after breakout: reset size for the viewport phase
     */
    startViewportPhase() {
        this.brokenOut = true;
        this.thresholdFired = false; // Reset so viewport threshold can fire
        this.size = 0.15; // Start small-ish again relative to viewport
        this.lastEmittedSize = -1;
        this.emitSizeChange();
    }

    emitSizeChange() {
        if (this.size !== this.lastEmittedSize) {
            this.lastEmittedSize = this.size;
            events.emit('iframe:size-changed', this.size);
        }
    }

    getSize() {
        return this.size;
    }

    getPercentage() {
        return Math.round(this.size * 100);
    }
}
