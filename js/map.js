/* =========================================================
   Interactieve Kaart (SVG) — ROC van Amsterdam Travelgame
   Toont Amsterdam (startpunt), de bestemmingen en geanimeerde routes.
   Gebruikt echte landvormen uit js/world-path.js (Natural Earth, publiek domein)
   in drie weergaven: 'near' (dichtbij), 'europe' en 'world';
   valt terug op gestileerde continenten als dat bestand ontbreekt.
   ========================================================= */

window.WorldMap = (function () {
  const WM = window.WORLD_MAP || null;
  // Nieuw formaat: { views: { world, europe, near } }. Oud formaat (één kaart) blijft werken.
  const VIEWS = WM ? (WM.views || { world: WM }) : null;

  const VIEW_META = {
    near:   { label: 'Dichtbij', emoji: '🚲' },
    europe: { label: 'Europa',   emoji: '🚆' },
    world:  { label: 'Wereld',   emoji: '✈️' }
  };

  // Labelrichting per weergave (standaard: onder de pin) — voorkomt overlappende labels.
  const LABEL_DIR = {
    near:   { texel: 'right', londen: 'bottom', berlijn: 'bottom', maastricht: 'right', ardennen: 'right' },
    europe: { kopenhagen: 'right', praag: 'right', wenen: 'right', alpen: 'bottom', noorwegen: 'right', ijsland: 'bottom', parijs: 'left', rome: 'right', barcelona: 'right', berlijn: 'top', londen: 'left' },
    world:  { rio: 'right', marrakesh: 'left', dubai: 'right', tanzania: 'right', bangkok: 'bottom', bali: 'left', tokio: 'left', sydney: 'left', kaapstad: 'right', newyork: 'bottom' }
  };
  // Waar het label van de thuishaven staat per weergave.
  const HUB_DIR = { near: 'left', europe: 'bottom', world: 'bottom' };

  // Pins die te dicht op elkaar of op Amsterdam liggen schuiven we iets op,
  // met een stippellijntje naar de echte locatie.
  const PIN_NUDGE = {
    near: {},
    europe: { berlijn: { dx: 0, dy: -4 } },
    world: {}
  };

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

  /** Zone van een bestemming: 'near' | 'europe' | 'world' */
  function zoneOf(d) {
    if (!d) return 'world';
    if (d.zone) return d.zone;
    return d.region === 'WORLD' ? 'world' : d.region === 'NL' ? 'near' : 'europe';
  }

  function getView(name) {
    if (!VIEWS) return null;
    return VIEWS[name] || VIEWS.world || null;
  }

  function realPos(d, view) {
    if (view && view.points[d.id]) return view.points[d.id];
    return d.mapPos || null;
  }

  function pinPos(d, view, viewName) {
    const p = realPos(d, view);
    if (!p) return null;
    const n = (PIN_NUDGE[viewName] || {})[d.id];
    return n ? { x: p.x + n.dx, y: p.y + n.dy } : p;
  }

  function buildCurve(from, to) {
    const mx = (from.x + to.x) / 2;
    const my = (from.y + to.y) / 2;
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    const lift = Math.min(90, Math.max(14, dist * 0.28));
    return `M ${from.x} ${from.y} Q ${mx} ${my - lift} ${to.x} ${to.y}`;
  }

  function labelBox(dir, p, w) {
    if (dir === 'top') return { x: p.x - w / 2, y: p.y - 30, tx: p.x, anchor: 'middle' };
    if (dir === 'left') return { x: p.x - 11 - w, y: p.y - 9, tx: p.x - 11 - w / 2, anchor: 'middle' };
    if (dir === 'right') return { x: p.x + 11, y: p.y - 9, tx: p.x + 11 + w / 2, anchor: 'middle' };
    return { x: p.x - w / 2, y: p.y + 12, tx: p.x, anchor: 'middle' };
  }

  function hubLabel(ams, dir) {
    const w = 116;
    if (dir === 'left') return { x: ams.x - 12 - w, y: ams.y - 8.5, tx: ams.x - 12 - w / 2, ty: ams.y + 3.5 };
    if (dir === 'top') return { x: ams.x - w / 2, y: ams.y - 28, tx: ams.x, ty: ams.y - 16 };
    return { x: ams.x - w / 2, y: ams.y + 10, tx: ams.x, ty: ams.y + 22 };
  }

  /**
   * @param {HTMLElement} container
   * @param {object} options
   *   selectedId, transportEmoji, interactive, dogIncluded, onSelect,
   *   view ('near' | 'europe' | 'world') – standaard de zone van de gekozen bestemming,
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
      compact = false,
      visitedIds = null
    } = options;

    const destinations = options.destinations || window.GAME_DATA.destinations;
    const selectedDest = destinations.find(d => d.id === selectedId) || window.GAME_DATA.destinations.find(d => d.id === selectedId) || null;
    const viewName = options.view || (selectedDest ? zoneOf(selectedDest) : 'world');
    const view = getView(viewName);

    const AMSTERDAM = view ? view.points.ams : { x: 438, y: 132 };
    const selPos = selectedDest ? pinPos(selectedDest, view, viewName) : null;
    const routePath = selPos ? buildCurve(AMSTERDAM, selPos) : '';
    const labelDirs = LABEL_DIR[viewName] || {};

    // Alleen bestemmingen uit deze weergave (+ de gekozen bestemming) tonen.
    const visible = destinations.filter(d =>
      (d.id === selectedId || zoneOf(d) === viewName || !WM || !WM.views) && pinPos(d, view, viewName)
    );

    const pinsHtml = visible.map(d => {
      const isSel = d.id === selectedId;
      const isVisited = !!(visitedIds && visitedIds[d.id]);
      const dim = selectedDest && !isSel;
      const p = pinPos(d, view, viewName);
      const real = realPos(d, view);
      const nudged = (PIN_NUDGE[viewName] || {})[d.id];
      const labelW = Math.max(64, d.name.length * 7.6 + (isVisited ? 44 : 36));
      const lb = labelBox(labelDirs[d.id] || 'bottom', p, labelW);
      return `
        <g class="map-pin-group ${isSel ? 'selected' : ''} ${dim ? 'dimmed' : ''} ${isVisited ? 'visited' : ''}"
           data-dest-id="${d.id}"
           role="${interactive ? 'button' : 'img'}"
           tabindex="${interactive ? '0' : '-1'}"
           aria-label="Bestemming ${d.name}${isVisited ? ' (al bezocht)' : ''}">
          ${nudged ? `<line class="map-pin-leader" x1="${real.x}" y1="${real.y}" x2="${p.x}" y2="${p.y}" /><circle class="map-pin-real" cx="${real.x}" cy="${real.y}" r="1.8" />` : ''}
          ${(interactive || isSel) ? `<circle class="map-pin-pulse" cx="${p.x}" cy="${p.y}" r="${isSel ? 12 : 8}" />` : ''}
          <circle class="map-pin-dot" cx="${p.x}" cy="${p.y}" r="${isSel ? 8 : 6}" />
          <rect class="map-pin-label-bg" x="${lb.x}" y="${lb.y}" width="${labelW}" height="19" rx="6" />
          <text class="map-pin-label" x="${lb.tx}" y="${lb.y + 13.5}" text-anchor="${lb.anchor}">${d.emoji} ${d.name}${isVisited ? ' ✓' : ''}</text>
        </g>
      `;
    }).join('');

    const vehicle = `${transportEmoji || ''}${dogIncluded ? '🐶' : ''}`;
    const travelerHtml = selectedDest && transportEmoji && routePath ? `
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

    const W = view ? view.width : 900;
    const H = view ? view.height : 430;
    const hub = hubLabel(AMSTERDAM, HUB_DIR[viewName] || 'bottom');

    container.innerHTML = `
      <div class="map-stage-wrap view-${viewName} ${animateOnce ? 'is-cutscene' : ''} ${interactive ? 'is-interactive' : ''}">
        <svg class="world-map-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-label="Kaart (${(VIEW_META[viewName] || VIEW_META.world).label}) met bestemmingen">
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
          ${view ? `<path class="map-graticule" d="${view.graticule}" />` : ''}
          <path class="map-continent" d="${view ? view.path : FALLBACK_LAND}" filter="url(#land-shadow)" />
          ${view && view.borders ? `<path class="map-borders" d="${view.borders}" />` : ''}

          ${routePath ? `
            <path class="map-route-path" d="${routePath}" />
            ${animateOnce ? `<path class="map-route-draw" d="${routePath}" pathLength="1" style="animation-duration:${duration}s" />` : ''}
          ` : ''}

          <g aria-label="Startpunt Amsterdam" class="map-hub">
            <circle class="map-hub-pulse" cx="${AMSTERDAM.x}" cy="${AMSTERDAM.y}" r="9" />
            <circle cx="${AMSTERDAM.x}" cy="${AMSTERDAM.y}" r="6" fill="#1A1D23" stroke="#FFFFFF" stroke-width="2.5" />
            <rect x="${hub.x}" y="${hub.y}" width="116" height="17" rx="5" fill="#1A1D23" />
            <text x="${hub.tx}" y="${hub.ty}" text-anchor="middle" fill="#FFFFFF" font-family="Montserrat, sans-serif" font-size="9.5" font-weight="800">✈ MBO College Airport</text>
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

  return { render, zoneOf, VIEW_META };
})();
