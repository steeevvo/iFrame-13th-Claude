import { PopupFactory } from './PopupFactory.js';
import * as events from '../events.js';

export class GameOverScreen {
    constructor() {
        this.overlay = document.getElementById('ui-overlay');
        this.container = null;
        this.active = false;
    }

    show(survivalTime) {
        this.active = true;

        this.container = document.createElement('div');
        this.container.className = 'gameover-overlay';
        this.overlay.appendChild(this.container);

        // Spawn chaos popups with staggered timing
        const factory = new PopupFactory();
        const popupCount = 25;

        for (let i = 0; i < popupCount; i++) {
            setTimeout(() => {
                if (!this.active) return;
                this.spawnChaosPopup(factory, i);
            }, i * 100);
        }

        // Show the "score" after a delay
        setTimeout(() => {
            if (!this.active) return;
            this.showScore(survivalTime);
        }, 2000);

        // Show fake restart button
        setTimeout(() => {
            if (!this.active) return;
            this.showFakeRestart();
        }, 3000);

        // Show real restart (tiny, in corner)
        setTimeout(() => {
            if (!this.active) return;
            this.showRealRestart();
        }, 4500);
    }

    spawnChaosPopup(factory, index) {
        const phase = {
            brokenButtonChance: 1.0,
            swappedLabelChance: 0.5,
            fakeCloseChance: 0.5,
            multiClickChance: 0
        };

        const popup = factory.create(phase);
        popup.classList.add('chaos-popup');

        // Random position across entire viewport
        const x = Math.random() * (window.innerWidth - 250);
        const y = Math.random() * (window.innerHeight - 200);
        popup.style.left = `${x}px`;
        popup.style.top = `${y}px`;

        // Random slight rotation
        const rotation = (Math.random() - 0.5) * 15;
        popup.style.transform = `rotate(${rotation}deg)`;

        // Staggered z-index
        popup.style.zIndex = `${200 + index}`;

        // All buttons are broken in game over
        const buttons = popup.querySelectorAll('.popup-btn, .popup-x');
        for (const btn of buttons) {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                btn.textContent = 'LOL';
                btn.classList.add('broken');
                events.emit('popup:broken-click');
                // Spawn another popup on click during game over
                this.spawnChaosPopup(factory, popupCount + Math.floor(Math.random() * 100));
            });
        }

        this.container.appendChild(popup);
    }

    showScore(survivalTime) {
        const scoreCard = document.createElement('div');
        scoreCard.className = 'score-card';

        const errorCode = `0x${Math.floor(Math.random() * 0xFFFFFF).toString(16).toUpperCase().padStart(6, '0')}`;
        const seconds = survivalTime.toFixed(1);

        scoreCard.innerHTML = `
            <div class="score-bsod">
                <p class="score-title">FATAL ERROR</p>
                <p class="score-text">The iframe has consumed your system.</p>
                <p class="score-time">SURVIVAL TIME: ${seconds}s</p>
                <p class="score-code">ERROR ${errorCode}</p>
                <p class="score-msg">Press any button to accept your fate.</p>
            </div>
        `;

        this.container.appendChild(scoreCard);
    }

    showFakeRestart() {
        const btn = document.createElement('div');
        btn.className = 'popup-ad fake-restart';
        btn.innerHTML = `
            <div class="popup-titlebar">
                <span class="popup-title">System Recovery</span>
                <button class="popup-x" data-action="broken">\u00D7</button>
            </div>
            <div class="popup-body">
                <div class="popup-text">RESTART?</div>
            </div>
            <div class="popup-buttons">
                <button class="popup-btn fake-restart-btn">RESTART</button>
            </div>
        `;

        btn.style.left = `${window.innerWidth / 2 - 120}px`;
        btn.style.top = `${window.innerHeight / 2 + 80}px`;
        btn.style.zIndex = '999';

        const restartBtn = btn.querySelector('.fake-restart-btn');
        restartBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            restartBtn.textContent = 'JUST KIDDING';
            restartBtn.classList.add('broken');
            events.emit('popup:broken-click');

            // Replace with ad content
            setTimeout(() => {
                const body = btn.querySelector('.popup-body .popup-text');
                body.innerHTML = 'HOT RESTARTS IN YOUR AREA<br>Click to recover (you won\'t)';
            }, 500);
        });

        this.container.appendChild(btn);
    }

    showRealRestart() {
        const link = document.createElement('a');
        link.href = '#';
        link.className = 'real-restart';
        link.textContent = 'terms of service | privacy policy | restart';
        link.addEventListener('click', (e) => {
            e.preventDefault();
            this.cleanup();
            events.emit('game:restart');
        });

        this.container.appendChild(link);
    }

    cleanup() {
        this.active = false;
        if (this.container && this.container.parentNode) {
            this.container.parentNode.removeChild(this.container);
        }
        this.container = null;
    }
}
