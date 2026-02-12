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
    GAMEPLAY: 'gameplay',
    BREAKOUT: 'breakout',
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
        this.popupSpawner = new PopupSpawner(this.iframeTracker, this.phaseManager);
        this.iframeOverlay = new IframeOverlay();
        this.gameOverScreen = new GameOverScreen();
        this.audioManager = new AudioManager();

        // Listen for iframe full (transition to breakout)
        events.on('iframe:full', () => {
            if (this.state === STATES.GAMEPLAY) {
                this.enterState(STATES.BREAKOUT);
            }
        });

        // Listen for breakout animation complete
        events.on('breakout:complete', () => {
            if (this.state === STATES.BREAKOUT) {
                this.enterState(STATES.GAMEOVER);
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

        // Reset monitor
        events.emit('monitor:setState', 'off');

        // Hide title screen (already hidden), go directly to intro
        this.enterState(STATES.INTRO);
    }

    enterState(newState) {
        // Exit current state
        this.exitState(this.state);

        this.state = newState;
        this.stateTime = 0;

        events.emit('state:changed', newState);

        // Enter new state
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
            case STATES.GAMEOVER:
                this.enterGameOver();
                break;
        }
    }

    exitState(state) {
        switch (state) {
            case STATES.GAMEPLAY:
                this.popupSpawner.stop();
                this.audioManager.stopHeartbeat();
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

    enterGameplay() {
        events.emit('monitor:setState', 'gameplay');
        document.body.classList.add('gameplay');

        // Reset and start game systems
        this.phaseManager.reset();
        this.iframeTracker.reset();
        this.iframeOverlay.show();
        this.popupSpawner.start();
        this.survivalTime = 0;

        // Start heartbeat
        this.audioManager.startHeartbeat();
    }

    enterBreakout() {
        // Stop popups
        this.popupSpawner.stop();
        this.iframeOverlay.hide();
        document.body.classList.remove('gameplay');

        // Trigger 3D breakout
        events.emit('state:breakout');

        // Play breakout sound
        this.audioManager.play('breakout');
        this.audioManager.stopHeartbeat();
    }

    enterGameOver() {
        this.gameOverScreen.show(this.survivalTime);
        this.audioManager.play('gameOver');
    }

    update(dt) {
        this.stateTime += dt;

        switch (this.state) {
            case STATES.GAMEPLAY:
                this.phaseManager.update(dt);
                this.popupSpawner.update(dt);
                this.iframeOverlay.update(dt);
                this.survivalTime += dt;

                // Update heartbeat speed based on iframe size
                this.audioManager.setHeartbeatBPM(
                    60 + this.iframeTracker.getSize() * 140
                );
                break;

            case STATES.INTRO:
                // Intro is timer-based, handled in enterIntro
                break;
        }
    }
}
