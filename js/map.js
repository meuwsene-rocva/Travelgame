/* =========================================================
   Interactieve Wereldkaart (SVG) — ROC van Amsterdam Travelgame
   Toont Amsterdam (startpunt), de 6 bestemmingen en geanimeerde routes
   ========================================================= */

window.WorldMap = (function () {
  const AMSTERDAM = { x: 438, y: 132 };

  function buildCurve(from, to) {
    const mx = (from.x + to.x) / 2;
    const my = (from.y + to.y) / 2;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy);
    const lift = Math.min(72, Math.max(18, dist * 0.26));
    const cx = mx;
    const cy = my - lift;
    return `M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`;
  }

  function render(container, options = {}) {
    const {
      selectedId = null,
      transportEmoji = null,
      interactive = true,
      dogIncluded = false,
      onSelect = null
    } = options;

    const destinations = window.GAME_DATA.destinations;
    const selectedDest = destinations.find(d => d.id === selectedId) || null;
    const routePath = selectedDest ? buildCurve(AMSTERDAM, selectedDest.mapPos) : '';

    const pinsHtml = destinations.map(d => {
      const isSel = d.id === selectedId;
      const labelW = Math.max(58, d.name.length * 7.2 + 16);
      const labelY = d.id === 'texel' ? d.mapPos.y - 26 : d.mapPos.y + 15;
      return `
        <g class="map-pin-group ${isSel ? 'selected' : ''}"
           data-dest-id="${d.id}"
           role="${interactive ? 'button' : 'img'}"
           tabindex="${interactive ? '0' : '-1'}"
           aria-label="Bestemming ${d.name}">
          ${(interactive || isSel) ? `<circle class="map-pin-pulse" cx="${d.mapPos.x}" cy="${d.mapPos.y}" r="${isSel ? 12 : 8}" />` : ''}
          <circle class="map-pin-dot" cx="${d.mapPos.x}" cy="${d.mapPos.y}" r="${isSel ? 8.5 : 6.5}" />
          <rect class="map-pin-label-bg" x="${d.mapPos.x - labelW / 2}" y="${labelY}" width="${labelW}" height="18" rx="6" />
          <text class="map-pin-label" x="${d.mapPos.x}" y="${labelY + 12.5}" text-anchor="middle">${d.name}</text>
        </g>
      `;
    }).join('');

    const travelerHtml = selectedDest && transportEmoji ? `
      <g>
        <text font-size="22" text-anchor="middle" dominant-baseline="central">
          ${transportEmoji}${dogIncluded ? '🐶' : ''}
          <animateMotion dur="2.2s" repeatCount="indefinite" path="${routePath}" />
        </text>
      </g>
    ` : '';

    const statusPill = selectedDest
      ? `<div class="map-overlay-pill">
           <span>📍 Amsterdam → <strong>${selectedDest.name}</strong> (${selectedDest.country})</span>
           ${transportEmoji ? `<span>• ${transportEmoji}</span>` : ''}
         </div>`
      : `<div class="map-overlay-pill">
           <span>🧭 Vertrekpunt: <strong>ROC van Amsterdam</strong> — klik op een bestemming op de kaart of hieronder</span>
         </div>`;

    container.innerHTML = `
      <div class="map-stage-wrap">
        <svg class="world-map-svg" viewBox="0 0 900 430" xmlns="http://www.w3.org/2000/svg" aria-label="Wereldkaart met bestemmingen">
          <defs>
            <pattern id="ocean-dots" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="12" cy="12" r="1" fill="#89BBE0" opacity="0.4" />
            </pattern>
          </defs>
          <rect width="900" height="430" fill="url(#ocean-dots)" />

          <!-- Gestileerde continenten -->
          <!-- Noord-Amerika -->
          <path class="map-continent" d="M 62 74 L 178 52 L 245 78 L 268 128 L 228 176 L 195 202 L 178 232 L 154 220 L 122 182 L 88 148 Z" />
          <!-- Groenland -->
          <path class="map-continent" d="M 284 36 L 348 30 L 360 72 L 315 86 L 288 64 Z" />
          <!-- Zuid-Amerika -->
          <path class="map-continent" d="M 206 238 L 268 248 L 314 294 L 318 338 L 286 382 L 252 406 L 228 386 L 222 332 L 194 278 Z" />
          <!-- Europa -->
          <path class="map-continent" d="M 402 82 L 456 64 L 516 74 L 538 118 L 518 158 L 478 168 L 434 166 L 404 150 L 394 116 Z" />
          <!-- Afrika -->
          <path class="map-continent" d="M 412 184 L 486 180 L 532 204 L 566 254 L 548 318 L 508 372 L 474 374 L 448 312 L 436 266 L 398 232 Z" />
          <!-- Azië -->
          <path class="map-continent" d="M 526 74 L 642 62 L 758 84 L 814 134 L 784 196 L 732 238 L 698 264 L 664 236 L 626 242 L 598 214 L 566 218 L 542 186 L 522 146 Z" />
          <!-- Indonesië / Zuidoost-Azië eilanden -->
          <path class="map-continent" d="M 692 280 L 748 286 L 766 300 L 708 298 Z" />
          <!-- Australië -->
          <path class="map-continent" d="M 730 318 L 812 316 L 836 356 L 808 392 L 742 386 L 722 354 Z" />

          <!-- Geanimeerde route -->
          ${routePath ? `<path class="map-route-path" d="${routePath}" />` : ''}

          <!-- Amsterdam ROCvA Hub -->
          <g aria-label="Startpunt Amsterdam">
            <circle cx="${AMSTERDAM.x}" cy="${AMSTERDAM.y}" r="7" fill="#1A1D23" stroke="#FFFFFF" stroke-width="2.5" />
            <rect x="${AMSTERDAM.x - 42}" y="${AMSTERDAM.y - 26}" width="84" height="17" rx="5" fill="#1A1D23" />
            <text x="${AMSTERDAM.x}" y="${AMSTERDAM.y - 14}" text-anchor="middle" fill="#FFFFFF" font-family="Montserrat, sans-serif" font-size="9.5" font-weight="800">× ROCvA AMS</text>
          </g>

          <!-- Bestemmingspins -->
          ${pinsHtml}

          <!-- Bewegend voertuig -->
          ${travelerHtml}
        </svg>
        ${statusPill}
      </div>
    `;

    if (interactive && typeof onSelect === 'function') {
      container.querySelectorAll('.map-pin-group').forEach(pin => {
        const select = () => onSelect(pin.dataset.destId);
        pin.addEventListener('click', select);
        pin.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            select();
          }
        });
      });
    }
  }

  return { render };
})();
