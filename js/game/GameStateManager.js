import { PhaseManager } from './PhaseManager.js';
import { IframeTracker } from './IframeTracker.js';
import { PopupSpawner } from '../ui/PopupSpawner.js';
import { IframeOverlay } from '../ui/IframeOverlay.js';
import { GameOverScreen } from '../ui/GameOverScreen.js';
import { AudioManager } from '../audio/AudioManager.js';
import * as events from '../events.js';

const STATES = {
    TITLE: 'title',
    INTRO: 'intro',
    GAMEPLAY: 'gameplay',           // Act 1: iframe on monitor
    BREAKOUT: 'breakout',           // Transition: 3D animation
    GAMEPLAY_VIEWPORT: 'gameplay2', // Act 2: iframe in real world
    GAMEOVER: 'gameover'
};

export class GameStateManager {
    constructor(sceneManager) {
        this.sceneManager = sceneManager;
        this.state = STATES.TITLE;
        this.stateTime = 0;
        this.survivalTime = 0;

        // Game systems
        this.phaseManager = new PhaseManager();
        this.iframeTracker = new IframeTracker();
        this.iframeOverlay = new IframeOverlay();
        this.popupSpawner = new PopupSpawner(this.iframeTracker, this.phaseManager, this.iframeOverlay);
        this.gameOverScreen = new GameOverScreen();
        this.audioManager = new AudioManager();

        // Act 1 end: iframe fills the monitor → breakout animation
        events.on('iframe:monitor-full', () => {
            if (this.state === STATES.GAMEPLAY) {
                this.enterState(STATES.BREAKOUT);
            }
        });

        // Act 2 end: iframe fills entire viewport → game over
        events.on('iframe:full', () => {
            if (this.state === STATES.GAMEPLAY_VIEWPORT) {
                this.enterState(STATES.GAMEOVER);
            }
        });

        // Breakout animation finishes early → resume gameplay in viewport mode
        events.on('breakout:complete', () => {
            if (this.state === STATES.BREAKOUT) {
                this.enterState(STATES.GAMEPLAY_VIEWPORT);
            }
        });

        // Listen for restart
        events.on('game:restart', () => {
            this.restart();
        });

        // Wire audio to game events
        this.wireAudio();
    }

    wireAudio() {
        events.on('popup:spawned', () => this.audioManager.play('popupAppear'));
        events.on('popup:dismissed', () => this.audioManager.play('dismiss'));
        events.on('popup:broken-click', () => this.audioManager.play('xpError'));
        events.on('popup:missed', () => this.audioManager.play('edgeHit'));
        events.on('popup:multi-click', () => this.audioManager.play('click'));
        events.on('phase:changed', (data) => {
            if (data.index >= 2) {
                this.audioManager.play('phaseUp');
            }
        });
    }

    startGame() {
        this.audioManager.init();
        this.enterState(STATES.INTRO);
    }

    restart() {
        // Reset all systems
        this.phaseManager.reset();
        this.iframeTracker.reset();
        this.popupSpawner.stop();
        this.iframeOverlay.reset();
        this.gameOverScreen.cleanup();
        this.survivalTime = 0;

        // Reset breakout effect
        this.sceneManager.breakoutEffect.cleanup();

        // Reset monitor
        events.emit('monitor:setState', 'off');

        this.enterState(STATES.INTRO);
    }

    enterState(newState) {
        this.exitState(this.state);

        this.state = newState;
        this.stateTime = 0;

        events.emit('state:changed', newState);

        switch (newState) {
            case STATES.TITLE:
                this.enterTitle();
                break;
            case STATES.INTRO:
                this.enterIntro();
                break;
            case STATES.GAMEPLAY:
                this.enterGameplay();
                break;
            case STATES.BREAKOUT:
                this.enterBreakout();
                break;
            case STATES.GAMEPLAY_VIEWPORT:
                this.enterGameplayViewport();
                break;
            case STATES.GAMEOVER:
                this.enterGameOver();
                break;
        }
    }

    exitState(state) {
        switch (state) {
            case STATES.GAMEPLAY:
            case STATES.GAMEPLAY_VIEWPORT:
                this.popupSpawner.stop();
                document.body.classList.remove('gameplay');
                break;
        }
    }

    enterTitle() {
        document.getElementById('title-screen').classList.remove('hidden');
    }

    enterIntro() {
        document.getElementById('title-screen').classList.add('hidden');

        // Start monitor boot sequence
        events.emit('monitor:setState', 'bios');
        this.audioManager.play('dialup');

        // Sequence: bios -> desktop -> browser -> gameplay
        setTimeout(() => {
            if (this.state !== STATES.INTRO) return;
            events.emit('monitor:setState', 'desktop');
        }, 2500);

        setTimeout(() => {
            if (this.state !== STATES.INTRO) return;
            events.emit('monitor:setState', 'browser');
        }, 4500);

        setTimeout(() => {
            if (this.state !== STATES.INTRO) return;
            this.enterState(STATES.GAMEPLAY);
        }, 9500);
    }

    // ── Act 1: iframe lives on the monitor ──────────────────────
    enterGameplay() {
        events.emit('monitor:setState', 'gameplay');
        document.body.classList.add('gameplay');

        this.phaseManager.reset();
        this.iframeTracker.reset();

        // Iframe is constrained to the monitor
        this.iframeOverlay.brokenOut = false;
        this.iframeOverlay.show();

        this.popupSpawner.start();
        this.survivalTime = 0;

        this.audioManager.startHeartbeat();
    }

    // ── Transition: breakout animation ──────────────────────────
    enterBreakout() {
        // Pause popups during the brief animation
        this.popupSpawner.stop();

        // Dramatic screen flash
        const flash = document.createElement('div');
        flash.className = 'breakout-flash';
        document.body.appendChild(flash);
        setTimeout(() => flash.remove(), 3500);

        // Trigger 3D breakout (fangs, horns, cracks, camera shake)
        events.emit('state:breakout');
        this.audioManager.play('breakout');

        // Hide the iframe overlay during the 3D animation
        this.iframeOverlay.hide();

        // Transition after breakout animation (3s animation + 0.5s buffer)
        // Uses setTimeout as primary mechanism for reliable timing
        this._breakoutTimeout = setTimeout(() => {
            if (this.state === STATES.BREAKOUT) {
                this.enterState(STATES.GAMEPLAY_VIEWPORT);
            }
        }, 3500);
    }

    // ── Act 2: iframe loose in the real world ───────────────────
    enterGameplayViewport() {
        // Clear breakout timer if animation finished early
        if (this._breakoutTimeout) {
            clearTimeout(this._breakoutTimeout);
            this._breakoutTimeout = null;
        }

        document.body.classList.add('gameplay');

        // Switch the iframe to viewport mode: broken out, size resets small
        this.iframeOverlay.brokenOut = true;
        this.iframeTracker.startViewportPhase();
        this.iframeOverlay.show();

        // Resume popups — they now spawn across the full viewport
        this.popupSpawner.start();

        // Heartbeat continues (or restart if it stopped)
        this.audioManager.startHeartbeat();
    }

    enterGameOver() {
        this.audioManager.stopHeartbeat();
        this.gameOverScreen.show(this.survivalTime);
        this.audioManager.play('gameOver');
    }

    update(dt) {
        this.stateTime += dt;

        // Always feed monitor screen bounds to the iframe overlay
        if (this.sceneManager) {
            const bounds = this.sceneManager.getMonitorScreenBounds();
            if (bounds && bounds.width > 0) {
                this.iframeOverlay.setMonitorBounds(bounds);
            }
        }

        switch (this.state) {
            case STATES.GAMEPLAY:
            case STATES.GAMEPLAY_VIEWPORT:
                this.phaseManager.update(dt);
                this.popupSpawner.update(dt);
                this.iframeOverlay.update(dt);
                this.survivalTime += dt;

                // Update heartbeat speed based on iframe size
                this.audioManager.setHeartbeatBPM(
                    60 + this.iframeTracker.getSize() * 140
                );
                break;

            case STATES.BREAKOUT:
                this.survivalTime += dt;
                break;

            case STATES.INTRO:
                // Timer-based, handled in enterIntro
                break;
        }
    }
}
