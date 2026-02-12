import * as events from '../events.js';

export class IframeTracker {
    constructor() {
        this.size = 0.12; // Start at 12%
        this.minSize = 0.08;
        this.maxSize = 1.0;
        this.lastEmittedSize = -1;
    }

    reset() {
        this.size = 0.12;
        this.lastEmittedSize = -1;
        this.emitSizeChange();
    }

    grow(amount) {
        this.size = Math.min(this.size + amount, this.maxSize);
        this.emitSizeChange();

        if (this.size >= this.maxSize) {
            events.emit('iframe:full');
        }
    }

    shrink(amount) {
        this.size = Math.max(this.size - amount, this.minSize);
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
