/* =========================================================
   Interactieve Wereldkaart (SVG) — ROC van Amsterdam Travelgame
   Toont Amsterdam (startpunt), de 6 bestemmingen en geanimeerde routes.
   Gebruikt echte landvormen uit js/world-path.js (Natural Earth, publiek domein);
   valt terug op gestileerde continenten als dat bestand ontbreekt.
   ========================================================= */

window.WorldMap = (function () {
  const WM = window.WORLD_MAP || null;
  const AMSTERDAM = WM ? WM.points.ams : { x: 438, y: 132 };

  // Texel, Amsterdam en Berlijn liggen op wereldschaal vlak bij elkaar:
  // we schuiven de pins iets op en tekenen een klein lijntje naar de echte locatie.
  const PIN_NUDGE = WM
    ? { texel: { dx: -20, dy: -20 }, berlijn: { dx: 10, dy: -12 } }
    : {};
  const LABEL_DIR = { texel: 'left', berlijn: 'right', rio: 'right' };

  const FALLBACK_LAND = [
    'M 62 74 L 178 52 L 245 78 L 268 128 L 228 176 L 195 202 L 178 232 L 154 220 L 122 182 L 88 148 Z',
    'M 284 36 L 348 30 L 360 72 L 315 86 L 288 64 Z',
    'M 206 238 L 268 248 L 314 294 L 318 338 L 286 382 L 252 406 L 228 386 L 222 332 L 194 278 Z',
    'M 402 82 L 456 64 L 516 74 L 538 118 L 518 158 L 478 168 L 434 166 L 404 150 L 394 116 Z',
    'M 412 184 L 486 180 L 532 204 L 566 254 L 548 318 L 508 372 L 474 374 L 448 312 L 436 266 L 398 232 Z',
    'M 526 74 L 642 62 L 758 84 L 814 134 L 784 196 L 732 238 L 698 264 L 664 236 L 626 242 L 598 214 L 566 218 L 542 186 L 522 146 Z',
    'M 692 280 L 748 286 L 766 300 L 708 298 Z',
    'M 730 318 L 812 316 L 836 356 L 808 392 L 742 386 L 722 354 Z'
  ].join(' ');

  function realPos(d) {
    return (WM && WM.points[d.id]) ? WM.points[d.id] : d.mapPos;
  }

  function pinPos(d) {
    const p = realPos(d);
    const n = PIN_NUDGE[d.id];
    return n ? { x: p.x + n.dx, y: p.y + n.dy } : p;
  }

  function buildCurve(from, to) {
    const mx = (from.x + to.x) / 2;
    const my = (from.y + to.y) / 2;
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    const lift = Math.min(90, Math.max(14, dist * 0.28));
    return `M ${from.x} ${from.y} Q ${mx} ${my - lift} ${to.x} ${to.y}`;
  }

  function labelBox(d, p, w) {
    const dir = LABEL_DIR[d.id] || 'bottom';
    if (dir === 'top') return { x: p.x - w / 2, y: p.y - 30, tx: p.x, anchor: 'middle' };
    if (dir === 'left') return { x: p.x - 11 - w, y: p.y - 9, tx: p.x - 11 - w / 2, anchor: 'middle' };
    if (dir === 'right') return { x: p.x + 11, y: p.y - 9, tx: p.x + 11 + w / 2, anchor: 'middle' };
    return { x: p.x - w / 2, y: p.y + 12, tx: p.x, anchor: 'middle' };
  }

  /**
   * @param {HTMLElement} container
   * @param {object} options
   *   selectedId, transportEmoji, interactive, dogIncluded, onSelect,
   *   animateOnce (bool) – voertuig rijdt 1x en blijft staan (reis-cutscene),
   *   duration (sec), compact (bool) – zonder statusbalk
   */
  function render(container, options = {}) {
    const {
      selectedId = null,
      transportEmoji = null,
      interactive = true,
      dogIncluded = false,
      onSelect = null,
      animateOnce = false,
      duration = 2.8,
      compact = false
    } = options;

    const destinations = window.GAME_DATA.destinations;
    const selectedDest = destinations.find(d => d.id === selectedId) || null;
    const routePath = selectedDest ? buildCurve(AMSTERDAM, pinPos(selectedDest)) : '';

    const pinsHtml = destinations.map(d => {
      const isSel = d.id === selectedId;
      const dim = selectedDest && !isSel;
      const p = pinPos(d);
      const real = realPos(d);
      const nudged = PIN_NUDGE[d.id];
      const labelW = Math.max(64, d.name.length * 7.6 + 36);
      const lb = labelBox(d, p, labelW);
      return `
        <g class="map-pin-group ${isSel ? 'selected' : ''} ${dim ? 'dimmed' : ''}"
           data-dest-id="${d.id}"
           role="${interactive ? 'button' : 'img'}"
           tabindex="${interactive ? '0' : '-1'}"
           aria-label="Bestemming ${d.name}">
          ${nudged ? `<line class="map-pin-leader" x1="${real.x}" y1="${real.y}" x2="${p.x}" y2="${p.y}" /><circle class="map-pin-real" cx="${real.x}" cy="${real.y}" r="1.8" />` : ''}
          ${(interactive || isSel) ? `<circle class="map-pin-pulse" cx="${p.x}" cy="${p.y}" r="${isSel ? 12 : 8}" />` : ''}
          <circle class="map-pin-dot" cx="${p.x}" cy="${p.y}" r="${isSel ? 8 : 6}" />
          <rect class="map-pin-label-bg" x="${lb.x}" y="${lb.y}" width="${labelW}" height="19" rx="6" />
          <text class="map-pin-label" x="${lb.tx}" y="${lb.y + 13.5}" text-anchor="${lb.anchor}">${d.emoji} ${d.name}</text>
        </g>
      `;
    }).join('');

    const vehicle = `${transportEmoji || ''}${dogIncluded ? '🐶' : ''}`;
    const travelerHtml = selectedDest && transportEmoji ? `
      <g class="map-vehicle">
        <circle r="15" class="map-vehicle-halo" />
        <text font-size="20" text-anchor="middle" dominant-baseline="central">${vehicle}</text>
        <animateMotion dur="${animateOnce ? duration : 2.6}s" ${animateOnce ? 'fill="freeze" repeatCount="1"' : 'repeatCount="indefinite"'} path="${routePath}" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.45 0 0.25 1" />
      </g>
    ` : '';

    const statusPill = compact ? '' : (selectedDest
      ? `<div class="map-overlay-pill">
           <span>📍 Amsterdam → <strong>${selectedDest.name}</strong> (${selectedDest.country})</span>
           ${transportEmoji ? `<span>• ${transportEmoji}${dogIncluded ? ' 🐶' : ''}</span>` : ''}
         </div>`
      : `<div class="map-overlay-pill">
           <span>✈️ Vertrekpunt: <strong>MBO College Airport</strong> — klik op een bestemming op de kaart of hieronder</span>
         </div>`);

    const W = WM ? WM.width : 900;
    const H = WM ? WM.height : 430;

    container.innerHTML = `
      <div class="map-stage-wrap ${animateOnce ? 'is-cutscene' : ''} ${interactive ? 'is-interactive' : ''}">
        <svg class="world-map-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-label="Wereldkaart met bestemmingen">
          <defs>
            <radialGradient id="ocean-grad" cx="50%" cy="40%" r="75%">
              <stop offset="0%" stop-color="#EAF4FC" />
              <stop offset="100%" stop-color="#D3E6F5" />
            </radialGradient>
            <filter id="land-shadow" x="-5%" y="-5%" width="110%" height="110%">
              <feDropShadow dx="0" dy="1.5" stdDeviation="1.2" flood-color="#1A1D23" flood-opacity="0.18" />
            </filter>
          </defs>
          <rect width="${W}" height="${H}" fill="url(#ocean-grad)" />
          ${WM ? `<path class="map-graticule" d="${WM.graticule}" />` : ''}
          <path class="map-continent" d="${WM ? WM.path : FALLBACK_LAND}" filter="url(#land-shadow)" />

          ${routePath ? `
            <path class="map-route-path" d="${routePath}" />
            ${animateOnce ? `<path class="map-route-draw" d="${routePath}" pathLength="1" style="animation-duration:${duration}s" />` : ''}
          ` : ''}

          <g aria-label="Startpunt Amsterdam" class="map-hub">
            <circle class="map-hub-pulse" cx="${AMSTERDAM.x}" cy="${AMSTERDAM.y}" r="9" />
            <circle cx="${AMSTERDAM.x}" cy="${AMSTERDAM.y}" r="6" fill="#1A1D23" stroke="#FFFFFF" stroke-width="2.5" />
            <rect x="${AMSTERDAM.x - 58}" y="${AMSTERDAM.y + 10}" width="116" height="17" rx="5" fill="#1A1D23" />
            <text x="${AMSTERDAM.x}" y="${AMSTERDAM.y + 22}" text-anchor="middle" fill="#FFFFFF" font-family="Montserrat, sans-serif" font-size="9.5" font-weight="800">✈ MBO College Airport</text>
          </g>

          ${pinsHtml}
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
