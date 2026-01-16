document.addEventListener('DOMContentLoaded', () => {
    const paletteContainer = document.getElementById('palette-container');
    const generateBtn = document.getElementById('generate-btn');
    const toast = document.getElementById('toast');
    let toastTimeout;

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add('show');
        
        // Reset timeout if already running
        if (toastTimeout) clearTimeout(toastTimeout);

        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 2000);
    }

    // Utility: HSL to Hex
    function hslToHex(h, s, l) {
        l /= 100;
        const a = s * Math.min(l, 1 - l) / 100;
        const f = n => {
            const k = (n + h / 30) % 12;
            const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
            return Math.round(255 * color).toString(16).padStart(2, '0');
        };
        return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
    }

    // Utility: Get contrast color (black or white) based on hex
    function getContrastColor(hex) {
        const r = parseInt(hex.substr(1, 2), 16);
        const g = parseInt(hex.substr(3, 2), 16);
        const b = parseInt(hex.substr(5, 2), 16);
        const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
        return (yiq >= 128) ? '#000000' : '#FFFFFF';
    }

    // Generator: Split Complementary
    function generateSplitComplementaryPalette() {
        const baseHue = Math.floor(Math.random() * 360);
        const splitHue1 = (baseHue + 150) % 360;
        const splitHue2 = (baseHue + 210) % 360;

        // Configuration for the 6 colors:
        // 1 & 2: Base Hue (e.g., Deep & Soft)
        // 3 & 4: Split Hue 1 (e.g., Light & Vibrant)
        // 5 & 6: Split Hue 2 (e.g., Muted & Dark)
        
        // This setup ensures we get 6 distinct cards as requested
        const colors = [
            { h: baseHue, s: 80, l: 30 }, // Deep Base
            { h: baseHue, s: 60, l: 60 }, // Moderate Base
            { h: splitHue1, s: 90, l: 85 }, // Very Light Split 1
            { h: splitHue1, s: 40, l: 50 }, // Muted Split 1
            { h: splitHue2, s: 50, l: 80 }, // Soft Split 2
            { h: splitHue2, s: 30, l: 40 }, // Darker Split 2
        ];

        // Randomize saturation/lightness slightly to add variety on each click
        // while keeping the harmony
        const palette = colors.map(c => {
            const s = Math.min(100, Math.max(0, c.s + (Math.random() * 20 - 10)));
            const l = Math.min(100, Math.max(0, c.l + (Math.random() * 20 - 10)));
            return hslToHex(c.h, s, l);
        });

        renderPalette(palette);
    }

    function renderPalette(colors) {
        paletteContainer.innerHTML = '';
        colors.forEach(hex => {
            const card = document.createElement('div');
            card.className = 'color-card';
            card.style.backgroundColor = hex;
            
            const textColor = getContrastColor(hex);

            card.innerHTML = `
                <span class="color-hex" style="color: ${textColor}">${hex}</span>
                <div class="copy-overlay">
                    <button class="copy-btn" title="Copy to clipboard">
                        <span class="material-symbols-outlined">content_copy</span>
                    </button>
                </div>
            `;

            // Click event for copying
            card.addEventListener('click', () => {
                navigator.clipboard.writeText(hex).then(() => {
                    // Feedback: Icon change
                    const icon = card.querySelector('.material-symbols-outlined');
                    const originalText = icon.textContent;
                    icon.textContent = 'check'; 
                    setTimeout(() => {
                        icon.textContent = originalText;
                    }, 1500);

                    // Feedback: Toast message
                    showToast(`Color ${hex} copied to clipboard!`);
                });
            });

            paletteContainer.appendChild(card);
        });
    }

    generateBtn.addEventListener('click', generateSplitComplementaryPalette);

    // Initial load
    generateSplitComplementaryPalette();
});
