import { adTitles, adTexts, dismissButtons, trickButtons, brokenButtonResponses, pick } from './AdDatabase.js';

export class PopupFactory {
    constructor() {
        this.usedTexts = new Set();
    }

    reset() {
        this.usedTexts.clear();
    }

    create(phaseParams) {
        const popup = document.createElement('div');
        popup.className = 'popup-ad';

        // Pick ad content (try not to repeat)
        let adText = pick(adTexts);
        let attempts = 0;
        while (this.usedTexts.has(adText) && attempts < 10) {
            adText = pick(adTexts);
            attempts++;
        }
        this.usedTexts.add(adText);
        if (this.usedTexts.size > adTexts.length * 0.7) {
            this.usedTexts.clear();
        }

        const title = pick(adTitles);

        // Determine button behaviors based on phase
        const hasBrokenDismiss = Math.random() < phaseParams.brokenButtonChance;
        const hasSwappedLabels = Math.random() < phaseParams.swappedLabelChance;
        const hasFakeClose = Math.random() < phaseParams.fakeCloseChance;
        const requiresMultiClick = Math.random() < phaseParams.multiClickChance;

        // Build HTML
        popup.innerHTML = `
            <div class="popup-titlebar">
                <span class="popup-title">${this.escapeHtml(title)}</span>
                <button class="popup-x" data-action="${hasFakeClose ? 'fake' : 'dismiss'}">\u00D7</button>
            </div>
            <div class="popup-body">
                <div class="popup-text">${this.escapeHtml(adText).replace(/\n/g, '<br>')}</div>
            </div>
            <div class="popup-buttons">
                ${this.createButtons(hasBrokenDismiss, hasSwappedLabels, requiresMultiClick)}
            </div>
        `;

        // Random size variation
        const baseWidth = 220 + Math.random() * 80;
        popup.style.width = `${baseWidth}px`;

        // Store metadata on the element
        popup.dataset.clicksRequired = requiresMultiClick ? (2 + Math.floor(Math.random() * 2)) : 1;
        popup.dataset.clickCount = '0';

        return popup;
    }

    createButtons(hasBrokenDismiss, hasSwappedLabels, requiresMultiClick) {
        let dismissLabel = pick(dismissButtons);
        let trickLabel = pick(trickButtons);

        // Swap labels to confuse player
        if (hasSwappedLabels) {
            [dismissLabel, trickLabel] = [trickLabel, dismissLabel];
        }

        const dismissAction = hasBrokenDismiss ? 'broken' : 'dismiss';
        const trickAction = hasSwappedLabels ? 'dismiss' : 'broken';

        let html = `<button class="popup-btn" data-action="${dismissAction}">${this.escapeHtml(dismissLabel)}</button>`;

        // 60% chance to show a second button
        if (Math.random() > 0.4) {
            html += `<button class="popup-btn" data-action="${trickAction}">${this.escapeHtml(trickLabel)}</button>`;
        }

        return html;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}
