import * as events from '../events.js';

const PHASES = [
    {
        // Phase 1: 0-10s - Build confidence
        name: 'control',
        startTime: 0,
        maxActivePopups: 1,
        spawnInterval: 3000,
        popupSpeed: 0.4,
        brokenButtonChance: 0,
        swappedLabelChance: 0,
        fakeCloseChance: 0,
        multiClickChance: 0,
        iframeGrowth: 0.04,
        iframeShrink: 0.03,
    },
    {
        // Phase 2: 10-25s - Introduce betrayal
        name: 'doubt',
        startTime: 10,
        maxActivePopups: 2,
        spawnInterval: 2200,
        popupSpeed: 0.6,
        brokenButtonChance: 0.2,
        swappedLabelChance: 0,
        fakeCloseChance: 0,
        multiClickChance: 0,
        iframeGrowth: 0.05,
        iframeShrink: 0.025,
    },
    {
        // Phase 3: 25-45s - Panic
        name: 'panic',
        startTime: 25,
        maxActivePopups: 4,
        spawnInterval: 1400,
        popupSpeed: 0.9,
        brokenButtonChance: 0.35,
        swappedLabelChance: 0.25,
        fakeCloseChance: 0.15,
        multiClickChance: 0.2,
        iframeGrowth: 0.06,
        iframeShrink: 0.02,
    },
    {
        // Phase 4: 45-60s - Inevitable doom
        name: 'doom',
        startTime: 45,
        maxActivePopups: 7,
        spawnInterval: 700,
        popupSpeed: 1.4,
        brokenButtonChance: 0.5,
        swappedLabelChance: 0.4,
        fakeCloseChance: 0.3,
        multiClickChance: 0.35,
        iframeGrowth: 0.08,
        iframeShrink: 0.015,
    }
];

export class PhaseManager {
    constructor() {
        this.gameTime = 0;
        this.currentPhaseIndex = 0;
        this.lastPhaseIndex = -1;
    }

    reset() {
        this.gameTime = 0;
        this.currentPhaseIndex = 0;
        this.lastPhaseIndex = -1;
    }

    update(dt) {
        this.gameTime += dt;

        // Determine current phase
        for (let i = PHASES.length - 1; i >= 0; i--) {
            if (this.gameTime >= PHASES[i].startTime) {
                this.currentPhaseIndex = i;
                break;
            }
        }

        // Emit phase change event
        if (this.currentPhaseIndex !== this.lastPhaseIndex) {
            this.lastPhaseIndex = this.currentPhaseIndex;
            events.emit('phase:changed', {
                index: this.currentPhaseIndex,
                name: PHASES[this.currentPhaseIndex].name,
                time: this.gameTime
            });
        }
    }

    getCurrentPhase() {
        return PHASES[this.currentPhaseIndex];
    }

    getGameTime() {
        return this.gameTime;
    }

    // Lerp between current and next phase for smooth transitions
    getInterpolatedValue(key) {
        const current = PHASES[this.currentPhaseIndex];
        const next = PHASES[Math.min(this.currentPhaseIndex + 1, PHASES.length - 1)];

        if (this.currentPhaseIndex >= PHASES.length - 1) {
            return current[key];
        }

        const phaseProgress = (this.gameTime - current.startTime) /
            (next.startTime - current.startTime);
        const t = Math.min(Math.max(phaseProgress, 0), 1);

        return current[key] + (next[key] - current[key]) * t;
    }
}
