/* =========================================================
   ROC van Amsterdam — Reisbureau van de Toekomst
   Complete Game Engine (Solo & 2-Teams, Dooms Clock, RED Button,
   Gamechangers, Reispaspoort PNG Export & Canvas Rapport)
   ========================================================= */

(function () {
  const DATA = window.GAME_DATA;
  const AUDIO = window.GameAudio;
  const MAP = window.WorldMap;

  const LS_KEY = 'rocva_travelgame_custom_gc_v1';

  /* ---------- Helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function fmtEuro(n) {
    const sign = n < 0 ? '-' : '';
    return `${sign}€${Math.abs(Math.round(n)).toLocaleString('nl-NL')}`;
  }

  function fmtNum(n, decimals = 2) {
    return Number(n).toFixed(decimals).replace('.', ',');
  }

  function fmtDays(d) {
    return `${Number(d).toFixed(1).replace('.', ',')} ${Math.abs(d) === 1 ? 'dag' : 'dagen'}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => t.classList.add('hidden'), 2800);
  }

  /* ---------- Confetti Engine ---------- */
  function fireConfetti() {
    const canvas = $('#confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#ED1A3B', '#00A66C', '#0066B3', '#F59E0B', '#1A1D23'];
    const pieces = Array.from({ length: 110 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 160,
      w: 6 + Math.random() * 7,
      h: 4 + Math.random() * 5,
      vx: (Math.random() - 0.5) * 4.5,
      vy: 2.8 + Math.random() * 4.2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.25,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    let frames = 0;
    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      frames++;
      if (frames < 155) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(step);
  }

  /* ---------- Custom Gamechangers (localStorage + URL Hash sharing) ---------- */
  let customGamechangers = [];

  function loadCustomGamechangers() {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
      if (Array.isArray(saved)) customGamechangers = saved;
    } catch (_) {
      customGamechangers = [];
    }
    // Check URL hash #gc=... for teacher-shared custom cards in Canvas
    const hash = window.location.hash || '';
    const match = hash.match(/gc=([^&]+)/);
    if (match) {
      try {
        const json = decodeURIComponent(escape(atob(decodeURIComponent(match[1]))));
        const shared = JSON.parse(json);
        if (Array.isArray(shared) && shared.length) {
          const existingIds = new Set(customGamechangers.map(c => c.id));
          shared.forEach(item => {
            if (!existingIds.has(item.id)) customGamechangers.push(item);
          });
          saveCustomGamechangers();
          showToast(`🃏 ${shared.length} docent-Gamechanger(s) geladen!`);
        }
      } catch (_) {}
    }
    updateGcBadge();
  }

  function saveCustomGamechangers() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(customGamechangers));
    } catch (_) {}
    updateGcBadge();
  }

  function updateGcBadge() {
    const badge = $('#custom-gc-badge');
    const count = $('#gc-count');
    if (count) count.textContent = customGamechangers.length;
    if (badge) {
      badge.textContent = customGamechangers.length;
      badge.classList.toggle('hidden', customGamechangers.length === 0);
    }
  }

  /* ---------- Badges & Hall of Fame (localStorage) ---------- */
  const LS_BADGES = 'rocva_travelgame_badges_v1';
  const LS_HOF = 'rocva_travelgame_hof_v1';
  const LS_VISITED = 'rocva_travelgame_visited_v1';
  const LS_TOUR = 'rocva_travelgame_tour_done_v1';
  const seenQuizIdx = new Set();

  function lsRead(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || 'null');
      return v == null ? fallback : v;
    } catch (_) {
      return fallback;
    }
  }
  function lsWrite(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  function getUnlockedBadges() {
    const v = lsRead(LS_BADGES, {});
    return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
  }

  function getVisitedDestinations() {
    const v = lsRead(LS_VISITED, {});
    return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
  }

  const RANK_ORDER = { S: 5, A: 4, B: 3, C: 2, F: 1 };

  function recordVisitedDestination(destId, rank) {
    if (!destId) return getVisitedDestinations();
    const visited = getVisitedDestinations();
    const prev = visited[destId];
    if (!prev || (RANK_ORDER[rank] || 0) > (RANK_ORDER[prev] || 0)) {
      visited[destId] = rank;
      lsWrite(LS_VISITED, visited);
    }
    return visited;
  }

  /** Controleert alle badges op een eindsamenvatting en geeft de NIEUW verdiende terug. */
  function awardBadges(summary) {
    const unlocked = getUnlockedBadges();
    const earned = [];
    const fresh = [];
    (DATA.achievements || []).forEach(a => {
      let ok = false;
      try { ok = !!a.check(summary); } catch (_) {}
      if (!ok) return;
      earned.push(a.id);
      if (!unlocked[a.id]) {
        unlocked[a.id] = Date.now();
        fresh.push(a.id);
      }
    });
    lsWrite(LS_BADGES, unlocked);
    return { earned, fresh };
  }

  function getHallOfFame() {
    const v = lsRead(LS_HOF, []);
    return Array.isArray(v) ? v : [];
  }

  /** Voegt score toe aan top-10 en geeft de positie (1-10) terug, of 0 als niet in de top. */
  function addToHallOfFame(s) {
    const list = getHallOfFame();
    const entry = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      name: s.playerName,
      avatar: s.avatar,
      score: s.totalScore,
      rank: s.rank,
      dest: s.destination,
      date: new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })
    };
    list.push(entry);
    list.sort((a, b) => b.score - a.score);
    const top = list.slice(0, 10);
    lsWrite(LS_HOF, top);
    const pos = top.findIndex(e => e.id === entry.id);
    return pos >= 0 ? pos + 1 : 0;
  }

  function computeVerifyCode(playerName, destId, transportId, stayId, entId, totalScore) {
    const codeSeed = `${playerName}|${destId}|${transportId}|${stayId}|${entId}|${totalScore}`;
    let hash = 0;
    for (let i = 0; i < codeSeed.length; i++) {
      hash = ((hash << 5) - hash + codeSeed.charCodeAt(i)) | 0;
    }
    return 'MCA-' + Math.abs(hash).toString(36).toUpperCase().slice(0, 6);
  }

  function verifyCanvasReportText(raw) {
    const txt = (raw || '').trim();
    if (!txt) return { ok: false, reason: 'Plak eerst een gekopieerd Canvas-rapport in het tekstvak.' };
    const mName = txt.match(/Speler\/Team:\s*(.+?)\s*\(Hondje:/i);
    const mChoices = txt.match(/Keuzes:\s*(.+)/i);
    const mScore = txt.match(/Eindscore:\s*(\d+)\s*punten/i);
    const mCode = txt.match(/Verificatiecode:\s*(MCA-[A-Z0-9]+)/i);
    if (!mName || !mChoices || !mScore || !mCode) {
      return { ok: false, reason: 'Kon niet alle velden lezen. Zorg dat de regels Speler/Team, Keuzes, Eindscore en Verificatiecode in het geplakte rapport staan.' };
    }
    const playerName = mName[1].trim();
    const parts = mChoices[1].split('|').map(s => s.trim());
    if (parts.length < 4) {
      return { ok: false, reason: 'De regel "Keuzes:" moet 4 onderdelen bevatten (Bestemming | Vervoer | Verblijf | Vermaak).' };
    }
    const [destName, transName, stayName, entName] = parts;
    const dest = DATA.destinations.find(d => d.name.toLowerCase() === destName.toLowerCase());
    if (!dest) return { ok: false, reason: `Onbekende bestemming "${destName}".` };
    const trans = dest.transport.find(t => t.name.toLowerCase() === transName.toLowerCase());
    if (!trans) return { ok: false, reason: `Onbekend vervoer "${transName}" voor ${dest.name}.` };
    const stay = DATA.stayMeta.find(s => s.name.toLowerCase() === stayName.toLowerCase());
    if (!stay) return { ok: false, reason: `Onbekend verblijf "${stayName}".` };
    const ent = DATA.entertainmentMeta.find(e => e.name.toLowerCase() === entName.toLowerCase());
    if (!ent) return { ok: false, reason: `Onbekend vermaak "${entName}".` };
    const score = Number(mScore[1]);
    const givenCode = mCode[1].toUpperCase();
    const expected = computeVerifyCode(playerName, dest.id, trans.id, stay.id, ent.id, score);
    if (givenCode === expected) {
      return {
        ok: true,
        detail: `Speler "${playerName}" • ${dest.name} (${trans.name}, ${stay.name}, ${ent.name}) • ${score} pt — code ${givenCode} is authentiek.`
      };
    }
    return {
      ok: false,
      reason: `Code komt NIET overeen! Ingevuld: ${givenCode}, verwacht op basis van deze gegevens: ${expected}. Mogelijk is de naam, een keuze of de score handmatig aangepast.`
    };
  }

  /* ---------- Global App State ---------- */
  let sceneToken = 0; // verhoogd bij schermwissel; timers van oude schermen stoppen dan vanzelf

  const appState = {
    mode: 'solo', // 'solo' | 'teams'
    classicOnly: false, // ?set=classic -> alleen de 6 originele bestemmingen
    setup: {
      team1Name: 'Team Amsterdam',
      team2Name: 'Team Wereldreizigers',
      avatar1: '🎒',
      avatar2: '🧭',
      dogName: 'Bowie',
      missionId: 'influencer',
      relaxedQuiz: false // ?timer=off of schakelaar -> quiz zonder tijdsdruk
    },
    tourActive: false,
    tourStep: 0,
    currentTeamIndex: 0, // 0 or 1
    teamResults: [],
    run: null // active player run state
  };

  /* ---------- Korte interactieve rondleiding (niet-blokkerend) ---------- */
  const TOUR_STEPS = [
    {
      selector: '.hud-meters',
      icon: '📊',
      title: 'Jouw 4 meters (blijf boven nul!)',
      text: 'Houd 💶 Budget, 🌍 Aardes (CO₂) en ⏱️ Vakantiedagen boven 0, anders ben je Game Over. ⭐ Belevenis geeft extra punten!'
    },
    {
      selector: '#hud-mission-strip',
      icon: '🎯',
      title: 'Jouw reisdoel (missie)',
      text: 'Hier zie je steeds wat je moet halen voor +350 bonuspunten. Elk vinkje wordt vanzelf groen zodra je eraan voldoet.'
    },
    {
      selector: '.zone-bar',
      icon: '🗺️',
      title: 'Kies eerst een regio & bestemming',
      text: 'Wissel tussen Dichtbij, Europa en Wereld en klik op een rode pin op de kaart óf op een kaartje eronder.'
    },
    {
      selector: '#dest-grid',
      icon: '💡',
      title: 'Handige tips: preview & Stap terug',
      text: 'Zweef met je muis over een keuzekaart om op de meters alvast te zien wat het kost. Verkeerd geklikt? Gebruik ← Stap terug!'
    }
  ];

  function clearTourHighlight() {
    $$('.tour-highlight').forEach(el => el.classList.remove('tour-highlight'));
  }

  function endTour(markDone = true) {
    appState.tourActive = false;
    clearTourHighlight();
    const banner = $('#tour-banner');
    if (banner) {
      banner.classList.add('hidden');
      banner.innerHTML = '';
    }
    if (markDone) lsWrite(LS_TOUR, true);
  }

  function renderTourBanner() {
    const banner = $('#tour-banner');
    if (!banner || !appState.tourActive) return;
    const step = TOUR_STEPS[appState.tourStep];
    if (!step) {
      endTour(true);
      return;
    }
    clearTourHighlight();
    const target = $(step.selector);
    if (target) target.classList.add('tour-highlight');

    const isLast = appState.tourStep >= TOUR_STEPS.length - 1;
    banner.classList.remove('hidden');
    banner.innerHTML = `
      <div class="tour-inner">
        <div class="tour-badge">${step.icon} Rondleiding ${appState.tourStep + 1}/${TOUR_STEPS.length}</div>
        <div class="tour-copy">
          <strong>${escapeHtml(step.title)}</strong>
          <span>${escapeHtml(step.text)}</span>
        </div>
        <div class="tour-actions">
          <button type="button" class="btn-ghost-sm" id="btn-tour-skip">Overslaan</button>
          <button type="button" class="btn-primary btn-sm" id="btn-tour-next">${isLast ? '👍 Begrepen!' : 'Volgende →'}</button>
        </div>
      </div>
    `;
    $('#btn-tour-skip', banner).addEventListener('click', () => {
      AUDIO.click();
      endTour(true);
    });
    $('#btn-tour-next', banner).addEventListener('click', () => {
      AUDIO.click();
      if (isLast) {
        endTour(true);
      } else {
        appState.tourStep += 1;
        renderTourBanner();
      }
    });
  }

  function startTour(force = false) {
    if (!force && lsRead(LS_TOUR, false)) return;
    appState.tourActive = true;
    appState.tourStep = 0;
    renderTourBanner();
  }

  function getActiveDestinations() {
    if (appState.classicOnly && Array.isArray(DATA.config.classicIds)) {
      return DATA.destinations.filter(d => DATA.config.classicIds.includes(d.id));
    }
    return DATA.destinations;
  }

  function createFreshRun(teamIdx) {
    const isT2 = teamIdx === 1;
    const mission = DATA.missions.find(m => m.id === appState.setup.missionId) || DATA.missions[0];
    return {
      teamIndex: teamIdx,
      playerName: isT2 ? appState.setup.team2Name : appState.setup.team1Name,
      avatar: isT2 ? appState.setup.avatar2 : appState.setup.avatar1,
      dogName: appState.setup.dogName || 'Bowie',
      dogWithMe: false,
      mission,
      step: 1, // 1 dest, 2 transport, 2.5 dog dilemma, 3 stay, 3.5 gamechanger, 4 entertainment, 5 red button, 6 result
      budget: DATA.config.startBudget,
      earths: DATA.config.startEarths,
      days: DATA.config.startDays,
      fun: 0,
      destination: null,
      transport: null,
      stay: null,
      entertainment: null,
      gamechanger: null,
      redButtonResult: null,
      quizCorrect: 0,
      quizTotal: 0,
      quizFast: 0,
      log: [],
      history: []
    };
  }

  function pushRunSnapshot(fromStep) {
    const r = appState.run;
    if (!r) return;
    r.history.push({
      fromStep,
      budget: r.budget,
      earths: r.earths,
      days: r.days,
      fun: r.fun,
      destination: r.destination,
      transport: r.transport,
      dogWithMe: r.dogWithMe,
      stay: r.stay,
      log: [...r.log]
    });
  }

  function undoLastStep() {
    const r = appState.run;
    if (!r || !r.history || !r.history.length) return;
    clearHudPreview();
    const snap = r.history.pop();
    r.budget = snap.budget;
    r.earths = snap.earths;
    r.days = snap.days;
    r.fun = snap.fun;
    r.destination = snap.destination;
    r.transport = snap.transport;
    r.dogWithMe = snap.dogWithMe;
    r.stay = snap.stay;
    r.log = snap.log;
    AUDIO.click();
    if (snap.fromStep === 1) renderStep1Destination();
    else if (snap.fromStep === 2) renderStep2Transport();
    else if (snap.fromStep === 2.5) renderDogDilemma();
    else renderStep1Destination();
  }

  /* ---------- Live HUD Hover Preview & Danger Banner ---------- */
  function clearHudPreview() {
    ['budget', 'co2', 'time', 'fun'].forEach(k => {
      const el = $(`#preview-${k}`);
      if (el) {
        el.textContent = '';
        el.className = 'meter-preview';
      }
      const card = $(`#meter-${k}-card`);
      if (card) card.classList.remove('preview-danger', 'preview-good');
    });
  }

  function previewHudDelta({ money = 0, co2 = 0, days = 0, fun = 0 } = {}) {
    const r = appState.run;
    if (!r) return;
    clearHudPreview();
    if (money) {
      const next = Math.round(r.budget + money);
      const el = $('#preview-budget');
      const card = $('#meter-budget-card');
      if (el) {
        el.textContent = `→ ${fmtEuro(next)}${next < 0 ? ' ⚠️' : ''}`;
        el.className = 'meter-preview active ' + (next < 0 ? 'bad' : money > 0 ? 'good' : '');
      }
      if (card && next < 0) card.classList.add('preview-danger');
    }
    if (co2) {
      const next = Math.round((r.earths + co2) * 100) / 100;
      const el = $('#preview-co2');
      const card = $('#meter-co2-card');
      if (el) {
        el.textContent = `→ ${fmtNum(next, 2)} 🌍${next <= 0 ? ' ⚠️' : ''}`;
        el.className = 'meter-preview active ' + (next <= 0 ? 'bad' : next <= 0.75 ? 'warn' : co2 > 0 ? 'good' : '');
      }
      if (card && next <= 0) card.classList.add('preview-danger');
    }
    if (days) {
      const next = Math.round((r.days + days) * 10) / 10;
      const el = $('#preview-time');
      const card = $('#meter-time-card');
      if (el) {
        el.textContent = `→ ${fmtDays(next)}${next <= 0 ? ' ⚠️' : ''}`;
        el.className = 'meter-preview active ' + (next <= 0 ? 'bad' : days > 0 ? 'good' : '');
      }
      if (card && next <= 0) card.classList.add('preview-danger');
    }
    if (fun) {
      const next = Math.max(0, Math.round(r.fun + fun));
      const el = $('#preview-fun');
      if (el) {
        el.textContent = `→ ${next} pt`;
        el.className = 'meter-preview active good';
      }
    }
  }

  function bindCardPreview(el, delta) {
    if (!el) return;
    el.addEventListener('mouseenter', () => previewHudDelta(delta));
    el.addEventListener('focus', () => previewHudDelta(delta));
    el.addEventListener('mouseleave', clearHudPreview);
    el.addEventListener('blur', clearHudPreview);
  }

  function renderDangerBanner(r) {
    if (!r) return '';
    const bad = [];
    if (r.budget < 0) bad.push(`Budget (${fmtEuro(r.budget)})`);
    if (r.earths <= 0) bad.push(`Aardes (${fmtNum(r.earths, 2)})`);
    if (r.days <= 0) bad.push(`Dooms Clock (${fmtDays(r.days)})`);
    if (!bad.length) return '';
    return `
      <div class="callout-banner danger-zone">
        <span>⚠️</span>
        <span><strong>Gevarenzone (${bad.join(' · ')}):</strong> Je ligt op Game Over-koers! Kies nu zo goedkoop en groen mogelijk — alleen een meevaller (Quiz, Gamechanger of RED Button) kan je nog redden.</span>
      </div>
    `;
  }

  /* ---------- Stat Mutation + HUD Juice ---------- */
  function applyDelta({ money = 0, co2 = 0, days = 0, fun = 0, label = '' }) {
    clearHudPreview();
    const r = appState.run;
    r.budget = Math.round(r.budget + money);
    r.earths = Math.round((r.earths + co2) * 100) / 100;
    r.days = Math.round((r.days + days) * 10) / 10;
    r.fun = Math.max(0, Math.round(r.fun + fun));

    if (label) {
      r.log.push({ label, money, co2, days, fun });
    }

    updateHud({ money, co2, days, fun });
  }

  function showFloatingDelta(elId, cardId, value, formatted, positiveIsGood = true) {
    if (!value) return;
    const el = $(elId);
    const card = $(cardId);
    if (!el || !card) return;
    const isGood = positiveIsGood ? value > 0 : value < 0;
    el.textContent = formatted;
    el.className = 'floating-delta ' + (isGood ? 'show-pos' : 'show-neg');
    card.classList.remove('pulse-good', 'pulse-bad');
    void card.offsetWidth;
    card.classList.add(isGood ? 'pulse-good' : 'pulse-bad');
  }

  function updateHud(deltas = null) {
    clearHudPreview();
    const r = appState.run;
    const hud = $('#game-hud');
    if (!r) {
      hud.classList.add('hidden');
      return;
    }
    hud.classList.remove('hidden');

    $('#hud-avatar').textContent = r.avatar;
    $('#hud-player-name').textContent = appState.mode === 'teams'
      ? `${r.playerName} (Beurt ${r.teamIndex + 1}/2)`
      : r.playerName;
    $('#hud-dog-tag').textContent = r.dogWithMe
      ? `🐶 ${r.dogName} reist mee!`
      : `🐶 Hondje: ${r.dogName}`;

    // Stepper
    const activeMajor = Math.floor(r.step);
    $$('#step-stepper .step-pill').forEach(p => {
      const s = Number(p.dataset.step);
      p.classList.toggle('done', s < activeMajor);
      p.classList.toggle('active', s === activeMajor);
    });

    // Budget
    const budgetEl = $('#hud-budget-val');
    budgetEl.textContent = fmtEuro(r.budget);
    budgetEl.classList.toggle('danger', r.budget < 0);
    const bPct = Math.max(0, Math.min(100, (r.budget / DATA.config.startBudget) * 100));
    const bBar = $('#hud-budget-bar');
    bBar.style.width = `${bPct}%`;
    bBar.className = 'meter-fill fill-budget' + (bPct < 20 ? ' critical' : bPct < 45 ? ' low' : '');

    // CO2 / Aardes (4 slots)
    const co2El = $('#hud-co2-val');
    co2El.textContent = `${fmtNum(r.earths, 2)} / 4,0`;
    co2El.classList.toggle('danger', r.earths <= 0);
    const earthsWrap = $('#hud-earths');
    const clamped = Math.max(0, r.earths);
    const toneClass = r.earths <= 0.75 ? 'danger' : r.earths <= 1.75 ? 'warn' : '';
    let earthHtml = '';
    for (let i = 0; i < 4; i++) {
      const fill = Math.max(0, Math.min(1, clamped - i)) * 100;
      earthHtml += `<div class="earth-slot"><div class="earth-slot-fill ${toneClass}" style="width:${fill}%"></div></div>`;
    }
    earthsWrap.innerHTML = earthHtml;

    // Dooms Clock
    const timeEl = $('#hud-time-val');
    timeEl.textContent = fmtDays(r.days);
    timeEl.classList.toggle('danger', r.days <= 0);
    const tPct = Math.max(0, Math.min(100, (r.days / DATA.config.startDays) * 100));
    const tBar = $('#hud-time-bar');
    tBar.style.width = `${tPct}%`;
    tBar.className = 'meter-fill fill-time' + (tPct < 20 ? ' critical' : tPct < 45 ? ' low' : '');

    // Fun
    $('#hud-fun-val').textContent = `${r.fun} pt`;
    const fPct = Math.max(0, Math.min(100, (r.fun / DATA.config.maxFunDisplay) * 100));
    $('#hud-fun-bar').style.width = `${fPct}%`;

    // Mission strip
    $('#hud-mission-title').textContent = `${r.mission.emoji} ${r.mission.title}`;
    $('#hud-mission-reqs').innerHTML = r.mission.reqs.map(req => {
      const ok = req.check(r);
      return `<span class="req-chip ${ok ? 'met' : ''}">${ok ? '✓' : '○'} ${escapeHtml(req.label)}</span>`;
    }).join('');

    if (deltas) {
      if (deltas.money) {
        showFloatingDelta('#delta-budget', '#meter-budget-card', deltas.money,
          `${deltas.money > 0 ? '+' : ''}${fmtEuro(deltas.money)}`);
      }
      if (deltas.co2) {
        showFloatingDelta('#delta-co2', '#meter-co2-card', deltas.co2,
          `${deltas.co2 > 0 ? '+' : ''}${fmtNum(deltas.co2, 2)} 🌍`);
      }
      if (deltas.days) {
        showFloatingDelta('#delta-time', '#meter-time-card', deltas.days,
          `${deltas.days > 0 ? '+' : ''}${fmtNum(deltas.days, 1)}d`);
      }
      if (deltas.fun) {
        showFloatingDelta('#delta-fun', '#meter-fun-card', deltas.fun,
          `${deltas.fun > 0 ? '+' : ''}${deltas.fun} ⭐`);
      }
    }
  }

  /* =========================================================
     SCREENS
     ========================================================= */

  function renderBadgeGridHtml(highlightIds = [], freshIds = []) {
    const unlocked = getUnlockedBadges();
    return `
      <div class="badge-grid">
        ${(DATA.achievements || []).map(a => {
          const has = !!unlocked[a.id];
          const hi = highlightIds.includes(a.id);
          const isNew = freshIds.includes(a.id);
          return `
            <div class="badge-tile ${has ? 'unlocked' : 'locked'} ${hi ? 'earned-now' : ''} ${isNew ? 'is-new' : ''}" title="${escapeHtml(a.desc)}">
              ${isNew ? '<span class="badge-new">NIEUW!</span>' : ''}
              <span class="badge-emoji">${has ? a.emoji : '🔒'}</span>
              <strong>${escapeHtml(a.title)}</strong>
              <small>${escapeHtml(a.desc)}</small>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderHofListHtml(highlightPos = 0) {
    const hof = getHallOfFame();
    if (!hof.length) {
      return `<p class="hof-empty">Nog geen scores op dit apparaat. Speel een reis en claim plek #1! 🥇</p>`;
    }
    const medals = ['🥇', '🥈', '🥉'];
    return `
      <ol class="hof-list">
        ${hof.map((e, i) => `
          <li class="${highlightPos === i + 1 ? 'me' : ''}">
            <span class="hof-pos">${medals[i] || `#${i + 1}`}</span>
            <span class="hof-name">${escapeHtml(e.avatar || '')} ${escapeHtml(e.name)}<small>${escapeHtml(e.dest || '')} • ${escapeHtml(e.date || '')}</small></span>
            <span class="hof-rank rank-${escapeHtml(e.rank)}">${escapeHtml(e.rank)}</span>
            <span class="hof-score">${e.score}</span>
          </li>
        `).join('')}
      </ol>
    `;
  }

  function renderTrophyRoomHtml() {
    const total = (DATA.achievements || []).length;
    const have = Object.keys(getUnlockedBadges()).length;
    const activeDests = getActiveDestinations();
    const visited = getVisitedDestinations();
    const visitedCount = activeDests.filter(d => visited[d.id]).length;
    return `
      <section class="stage-card trophy-room">
        <div class="trophy-col">
          <div class="step-header" style="margin-bottom:10px;">
            <div>
              <span class="step-kicker">Verzamel ze allemaal</span>
              <h2 class="step-title">🏅 Badges <span class="count-chip">${have}/${total}</span></h2>
            </div>
          </div>
          <div class="badge-progress"><div style="width:${total ? (have / total) * 100 : 0}%"></div></div>
          ${renderBadgeGridHtml()}
        </div>
        <div class="trophy-col">
          <div class="step-header" style="margin-bottom:10px;">
            <div>
              <span class="step-kicker">Top 10 op dit apparaat</span>
              <h2 class="step-title">🏆 Hall of Fame</h2>
            </div>
          </div>
          ${renderHofListHtml()}
        </div>
        <div class="trophy-stamps">
          <div class="step-header" style="margin-bottom:8px;">
            <div>
              <span class="step-kicker">Stempelboek • Geldige reizen</span>
              <h3 class="step-title" style="font-size:18px;">🛂 Bezochte bestemmingen <span class="count-chip">${visitedCount}/${activeDests.length}</span></h3>
            </div>
          </div>
          <div class="stamp-book-grid">
            ${activeDests.map(d => {
              const rank = visited[d.id];
              return `
                <div class="stamp-pill ${rank ? 'is-visited' : ''}" title="${escapeHtml(d.name)} (${escapeHtml(d.country)})${rank ? ` — Beste rang: ${rank}` : ' — Nog niet bezocht'}">
                  <span class="stamp-emoji">${d.emoji}</span>
                  <span class="stamp-name">${escapeHtml(d.name)}</span>
                  ${rank ? `<span class="stamp-rank rank-${escapeHtml(rank)}">${escapeHtml(rank)}</span>` : '<span class="stamp-dot">○</span>'}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </section>
    `;
  }

  function renderStartScreen() {
    sceneToken++;
    endTour(false);
    appState.run = null;
    appState.teamResults = [];
    appState.currentTeamIndex = 0;
    updateHud();

    const stage = $('#game-stage');
    const s = appState.setup;
    const activeDests = getActiveDestinations();
    const visited = getVisitedDestinations();
    const visitedCount = activeDests.filter(d => visited[d.id]).length;
    const activeMission = DATA.missions.find(m => m.id === s.missionId) || DATA.missions[0];

    stage.innerHTML = `
      <section class="stage-card">
        <div class="hero-grid">
          <div class="hero-copy">
            <div class="hero-kicker">✈ MBO College Airport • Duurzaamheidsgame${appState.classicOnly ? ' (Klassieke 6)' : ''}</div>
            <h2 class="hero-heading">Plan de slimste reis — <span>red je budget én de planeet.</span></h2>
            <p class="hero-sub">
              Jij start met <strong>€5.000 budget</strong>, <strong>4,0 aardes</strong> (CO₂-ruimte) en <strong>24 vakantiedagen</strong>.
              Maak 5 slimme keuzes, blijf met alle meters boven nul en haal een hoge rang op je Reispaspoort!
            </p>
            <div class="quick-guide-strip" aria-label="Zo werkt het in 3 stappen">
              <div class="qg-head">
                <strong>👋 Nieuw? Zo speel je in 30 seconden:</strong>
                <button type="button" class="qg-link" id="btn-open-help-inline">❓ Volledige uitleg</button>
              </div>
              <ol class="qg-steps">
                <li><strong>Plan in 5 klikken:</strong> bestemming, vervoer, hondje, verblijf &amp; activiteit.</li>
                <li><strong>Blijf boven nul:</strong> houd 💶 geld, 🌍 aardes en ⏱️ dagen boven 0 (anders Game Over).</li>
                <li><strong>Haal je doel:</strong> scoor ⭐ Belevenis &amp; lever je Reispaspoort in voor Canvas.</li>
              </ol>
            </div>
            <div class="hero-stats-row">
              <div class="hero-stat">
                <strong>${activeDests.length} Bestemmingen</strong>
                <span>${appState.classicOnly ? 'Originele spelopzet' : 'Van Maastricht tot Tokio'}</span>
              </div>
              <div class="hero-stat">
                <strong>${DATA.missions.length} Missies &amp; Balie</strong>
                <span>Eigen doel of klantadvies</span>
              </div>
              <div class="hero-stat">
                <strong>Canvas-klaar</strong>
                <span>Reispaspoort &amp; 2-Teams</span>
              </div>
            </div>
            <div class="hero-visual">
              <img src="assets/img/hero.webp" alt="Illustratie van jonge reizigers met rugzakken voor een wereldkaart" loading="eager" />
              <span class="hero-visual-tag">🏅 ${Object.keys(getUnlockedBadges()).length}/${(DATA.achievements || []).length} badges • 🛂 ${visitedCount}/${activeDests.length} stempels</span>
            </div>
          </div>

          <div class="setup-box">
            <h2>Stel je spel in</h2>
            <div class="mode-toggle">
              <button type="button" class="mode-btn ${appState.mode === 'solo' ? 'selected' : ''}" data-mode="solo">
                <strong>👤 Solo (Canvas)</strong>
                <span>Individueel + Reispaspoort</span>
              </button>
              <button type="button" class="mode-btn ${appState.mode === 'teams' ? 'selected' : ''}" data-mode="teams">
                <strong>👥 2 Teams (Klas)</strong>
                <span>Team 1 vs Team 2 battle</span>
              </button>
            </div>

            ${appState.mode === 'solo' ? `
              <div class="team-inputs-grid">
                <label class="field">
                  <span>Jouw naam / teamnaam</span>
                  <input id="inp-t1" type="text" maxlength="28" value="${escapeHtml(s.team1Name)}" />
                </label>
                <label class="field">
                  <span>Naam van je hondje 🐶</span>
                  <input id="inp-dog" type="text" maxlength="18" value="${escapeHtml(s.dogName)}" />
                </label>
              </div>
              <div class="field">
                <span>Kies avatar</span>
                <div class="avatar-picker">
                  ${DATA.avatars.map(a => `
                    <button type="button" class="avatar-opt ${s.avatar1 === a.emoji ? 'selected' : ''}" data-team="1" data-avatar="${a.emoji}" title="${a.label}">
                      ${a.emoji}
                    </button>
                  `).join('')}
                </div>
              </div>
            ` : `
              <div class="team-inputs-grid">
                <label class="field">
                  <span>Naam Team 1</span>
                  <input id="inp-t1" type="text" maxlength="24" value="${escapeHtml(s.team1Name)}" />
                </label>
                <label class="field">
                  <span>Naam Team 2</span>
                  <input id="inp-t2" type="text" maxlength="24" value="${escapeHtml(s.team2Name)}" />
                </label>
              </div>
              <label class="field">
                <span>Naam van jullie team-hondje 🐶</span>
                <input id="inp-dog" type="text" maxlength="18" value="${escapeHtml(s.dogName)}" />
              </label>
              <div class="team-avatars-grid">
                <div class="field">
                  <span>Avatar Team 1</span>
                  <div class="avatar-picker compact">
                    ${DATA.avatars.map(a => `
                      <button type="button" class="avatar-opt ${s.avatar1 === a.emoji ? 'selected' : ''}" data-team="1" data-avatar="${a.emoji}" title="${a.label}">
                        ${a.emoji}
                      </button>
                    `).join('')}
                  </div>
                </div>
                <div class="field">
                  <span>Avatar Team 2</span>
                  <div class="avatar-picker compact">
                    ${DATA.avatars.map(a => `
                      <button type="button" class="avatar-opt ${s.avatar2 === a.emoji ? 'selected' : ''}" data-team="2" data-avatar="${a.emoji}" title="${a.label}">
                        ${a.emoji}
                      </button>
                    `).join('')}
                  </div>
                </div>
              </div>
            `}

            <div class="setup-mission-pill" id="setup-mission-preview">
              <div class="smp-text">
                <small>Gekozen reisdoel:</small>
                <strong id="smp-title">${activeMission.emoji} ${escapeHtml(activeMission.title)}</strong>
              </div>
              <button type="button" class="btn-ghost-sm" id="btn-jump-missions">Wijzig ↓</button>
            </div>

            <label class="relaxed-toggle">
              <input id="chk-relaxed-quiz" type="checkbox" ${s.relaxedQuiz ? 'checked' : ''} />
              <span><strong>🐢 Rustige quiz</strong> <small>(geen 12-sec. timer, op eigen tempo lezen)</small></span>
            </label>

            <button id="btn-start-game" type="button" class="btn-primary btn-lg">
              🚀 Start de reis!
            </button>
          </div>
        </div>
      </section>

      <section class="stage-card" id="mission-section">
        <div class="step-header" style="margin-bottom: 6px;">
          <div>
            <span class="step-kicker">Kies een persoonlijke missie of een Balie-opdracht voor een klant</span>
            <h2 class="step-title">🎯 Wat is jouw reisdoel?</h2>
            <p class="step-subtitle">Een missie geeft richting en +350 bonuspunten — speel je voor het eerst? Kies dan gerust <strong>Vrije Reis</strong> om rustig te oefenen!</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="btn-pick-freeplay" type="button" class="btn-secondary btn-sm">🌱 Eerste keer? Vrije Reis</button>
            <button id="btn-random-mission" type="button" class="btn-secondary btn-sm">🎲 Verrassingsmissie</button>
          </div>
        </div>

        <div class="mission-picker-grid">
          ${DATA.missions.map(m => `
            <button type="button" class="mission-card ${m.isClient ? 'is-client' : ''} ${s.missionId === m.id ? 'selected' : ''}" data-mission="${m.id}">
              <div class="mission-card-top">
                <span class="mission-card-emoji">${m.emoji}</span>
                <span class="mission-diff ${m.isClient ? 'client-badge' : ''}">${m.isClient ? '💼 ' : ''}${escapeHtml(m.difficulty)}</span>
              </div>
              <h3>${escapeHtml(m.title)}</h3>
              <p>${escapeHtml(m.desc)}</p>
            </button>
          `).join('')}
        </div>
      </section>

      ${renderTrophyRoomHtml()}
    `;

    const syncMissionPreview = (missionId) => {
      const m = DATA.missions.find(x => x.id === missionId) || DATA.missions[0];
      const titleEl = $('#smp-title', stage);
      if (titleEl && m) titleEl.textContent = `${m.emoji} ${m.title}`;
      $$('.mission-card', stage).forEach(c => c.classList.toggle('selected', c.dataset.mission === m.id));
    };

    $('#btn-open-help-inline', stage)?.addEventListener('click', () => {
      AUDIO.click();
      $('#modal-help')?.classList.remove('hidden');
    });

    $('#btn-jump-missions', stage)?.addEventListener('click', () => {
      AUDIO.click();
      $('#mission-section', stage)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    $('#chk-relaxed-quiz', stage)?.addEventListener('change', e => {
      appState.setup.relaxedQuiz = !!e.target.checked;
      AUDIO.click();
    });

    $$('.mode-btn', stage).forEach(btn => {
      btn.addEventListener('click', () => {
        AUDIO.click();
        appState.mode = btn.dataset.mode;
        renderStartScreen();
      });
    });

    $$('.avatar-opt', stage).forEach(btn => {
      btn.addEventListener('click', () => {
        AUDIO.click();
        const team = btn.dataset.team === '2' ? '2' : '1';
        if (team === '2') appState.setup.avatar2 = btn.dataset.avatar;
        else appState.setup.avatar1 = btn.dataset.avatar;
        $$(`.avatar-opt[data-team="${team}"]`, stage).forEach(b => b.classList.toggle('selected', b === btn));
      });
    });

    $$('.mission-card', stage).forEach(card => {
      card.addEventListener('click', () => {
        AUDIO.click();
        appState.setup.missionId = card.dataset.mission;
        syncMissionPreview(card.dataset.mission);
      });
    });

    $('#btn-pick-freeplay', stage)?.addEventListener('click', () => {
      AUDIO.click();
      appState.setup.missionId = 'freeplay';
      syncMissionPreview('freeplay');
      showToast('🌱 Vrije Reis gekozen — geen extra missie-eisen, ideaal om te starten!');
    });

    $('#btn-random-mission', stage).addEventListener('click', () => {
      AUDIO.flip();
      const pool = DATA.missions.filter(m => m.id !== 'freeplay');
      const pick = pool[Math.floor(Math.random() * pool.length)];
      appState.setup.missionId = pick.id;
      syncMissionPreview(pick.id);
      showToast(`🎯 Missie getrokken: ${pick.title}!`);
    });

    $('#btn-start-game', stage).addEventListener('click', () => {
      const t1 = ($('#inp-t1', stage)?.value || '').trim();
      const t2 = ($('#inp-t2', stage)?.value || '').trim();
      const dog = ($('#inp-dog', stage)?.value || '').trim();
      appState.setup.team1Name = t1 || 'Team Amsterdam';
      if (t2) appState.setup.team2Name = t2;
      appState.setup.dogName = dog || 'Bowie';

      AUDIO.travel();
      appState.currentTeamIndex = 0;
      appState.teamResults = [];
      appState.run = createFreshRun(0);
      updateHud();
      renderStep1Destination();
    });
  }

  /* ---------- STEP 1: BESTEMMING ---------- */
  const DEST_ZONES = [
    { id: 'near',   emoji: '🚲', label: 'Dichtbij', hint: 'NL & buren' },
    { id: 'europe', emoji: '🚆', label: 'Europa',   hint: 'Treinafstand' },
    { id: 'world',  emoji: '✈️', label: 'Wereld',   hint: 'Verre reizen' }
  ];

  function renderStep1Destination() {
    const r = appState.run;
    r.step = 1;
    updateHud();

    const activeDests = getActiveDestinations();
    const visited = getVisitedDestinations();
    const zoneOf = MAP.zoneOf || (d => d.region === 'WORLD' ? 'world' : d.region === 'NL' ? 'near' : 'europe');
    const countIn = zone => activeDests.filter(d => zoneOf(d) === zone).length;
    const availableZones = DEST_ZONES.filter(z => countIn(z.id) > 0);
    if (!availableZones.some(z => z.id === appState.destZone)) {
      appState.destZone = availableZones[0]?.id || 'near';
    }

    const stage = $('#game-stage');
    stage.innerHTML = `
      <section class="stage-card">
        <div class="step-header">
          <div>
            <span class="step-kicker">Stap 1 van 6 • Bestemming kiezen</span>
            <h2 class="step-title">Waar gaat de reis naartoe?</h2>
            <p class="step-subtitle">Kies eerst dichtbij, Europa of de wereld. Klik dan op een pin op de kaart of op een kaart hieronder. Let op je missie-eisen!</p>
          </div>
        </div>
        <div class="zone-bar">
          <div class="zone-tabs" role="tablist" aria-label="Filter bestemmingen">
            ${availableZones.map(z => `
              <button type="button" class="zone-tab" role="tab" data-zone="${z.id}" aria-selected="false">
                <span class="zone-tab-emoji">${z.emoji}</span>
                <span class="zone-tab-text"><strong>${z.label}</strong><small>${z.hint}</small></span>
                <span class="zone-tab-count">${countIn(z.id)}</span>
              </button>
            `).join('')}
          </div>
          <button type="button" class="btn-secondary btn-sm zone-random" id="btn-random-dest" title="Kies een willekeurige bestemming">🎲 Verras me</button>
        </div>
        <div id="map-slot"></div>
      </section>

      <section class="stage-card">
        <div class="choices-grid" id="dest-grid" role="tabpanel"></div>
      </section>
    `;

    const selectDest = (destId) => {
      const dest = activeDests.find(d => d.id === destId) || DATA.destinations.find(d => d.id === destId);
      if (!dest) return;
      if (appState.tourActive) endTour(true);
      pushRunSnapshot(1);
      AUDIO.coin();
      r.destination = dest;
      applyDelta({
        fun: dest.baseFun,
        label: `Bestemming: ${dest.emoji} ${dest.name}`
      });
      renderStep2Transport();
    };

    const renderCards = (zone) => {
      const grid = $('#dest-grid', stage);
      grid.innerHTML = activeDests.filter(d => zoneOf(d) === zone).map(d => {
        const regionLabel = d.region === 'NL' ? 'Nederland' : d.region === 'EU' ? 'Europa' : 'Buiten Europa';
        const tagCls = d.region === 'NL' ? 'eco' : d.region === 'EU' ? 'blue' : 'warn';
        const prevRank = visited[d.id];
        return `
          <button type="button" class="choice-card has-media" data-dest="${d.id}">
            ${d.image ? `<div class="choice-media" style="background-image:url('${d.image}')"><span class="choice-media-emoji">${d.emoji}</span>${prevRank ? `<span class="choice-visited-badge">✓ Rang ${escapeHtml(prevRank)}</span>` : ''}</div>` : ''}
            <div class="choice-card-top">
              <span class="choice-emoji">${d.emoji}</span>
              <span class="choice-tag ${tagCls}">${regionLabel}</span>
            </div>
            <h3 class="choice-title">${escapeHtml(d.name)} <small style="font-weight:600;color:var(--roc-muted)">(${escapeHtml(d.country)})</small></h3>
            <p class="choice-desc">${escapeHtml(d.tagline)}</p>
            <div class="choice-metrics">
              <span class="metric-pill fun">+${d.baseFun} ⭐ Belevenis</span>
              <span class="metric-pill">${d.transport.length} vervoersopties</span>
            </div>
          </button>
        `;
      }).join('');
      $$('.choice-card', grid).forEach(card => {
        const dest = activeDests.find(d => d.id === card.dataset.dest);
        if (dest) bindCardPreview(card, { fun: dest.baseFun });
        card.addEventListener('click', () => selectDest(card.dataset.dest));
      });
      decorateKeyHints();
    };

    const showZone = (zone) => {
      appState.destZone = zone;
      $$('.zone-tab', stage).forEach(tab => {
        const on = tab.dataset.zone === zone;
        tab.classList.toggle('active', on);
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      MAP.render($('#map-slot', stage), {
        selectedId: null,
        interactive: true,
        view: zone,
        destinations: activeDests,
        visitedIds: visited,
        onSelect: selectDest
      });
      renderCards(zone);
    };

    $$('.zone-tab', stage).forEach(tab => {
      tab.addEventListener('click', () => {
        if (tab.dataset.zone === appState.destZone) return;
        AUDIO.flip();
        showZone(tab.dataset.zone);
      });
    });

    $('#btn-random-dest', stage).addEventListener('click', () => {
      const pick = activeDests[Math.floor(Math.random() * activeDests.length)];
      AUDIO.whoosh(0.4);
      showZone(zoneOf(pick));
      const card = $(`.choice-card[data-dest="${pick.id}"]`, stage);
      if (card) {
        card.classList.add('random-pick');
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      const pin = $(`.map-pin-group[data-dest-id="${pick.id}"]`, stage);
      if (pin) pin.classList.add('random-pick');
    });

    showZone(appState.destZone);
    startTour(false);
  }

  /* ---------- STEP 2: VERVOER ---------- */
  function renderStep2Transport() {
    const r = appState.run;
    const d = r.destination;
    r.step = 2;
    updateHud();

    const stage = $('#game-stage');
    stage.innerHTML = `
      <section class="stage-card">
        <div class="step-header">
          <div>
            <span class="step-kicker">Stap 2 van 6 • Vervoer naar ${escapeHtml(d.name)}</span>
            <h2 class="step-title">Hoe reis je naar ${escapeHtml(d.name)}?</h2>
            <p class="step-subtitle">Kies slim tussen snelheid (Dooms Clock), kosten (€) en CO₂-uitstoot (aardes). Zweef over een optie voor live meter-preview!</p>
          </div>
          ${r.history.length ? '<button type="button" class="btn-secondary btn-sm btn-step-back" id="btn-step-back">← Stap terug</button>' : ''}
        </div>
        <div id="map-slot"></div>
      </section>

      <section class="stage-card">
        ${renderDangerBanner(r)}
        ${d.id === 'berlijn' ? `
          <div class="callout-banner eco">
            <span>💡</span>
            <span><strong>Berlijn Fiets-bonus:</strong> Ga je 7 dagen op de fiets? Dan betaal je in Stap 3 veel minder verblijfskosten (bijv. Camping €350 i.p.v. €1.500)!</span>
          </div>
        ` : ''}
        <div class="choices-grid ${d.transport.length === 4 ? 'cols-4' : ''}">
          ${d.transport.map(t => {
            const co2Cls = t.co2 <= 0.25 ? 'co2-low' : t.co2 <= 1.0 ? 'co2-mid' : 'co2-high';
            return `
              <button type="button" class="choice-card ${t.co2 <= 0.25 ? 'highlight-eco' : ''}" data-transport="${t.id}">
                <div class="choice-card-top">
                  <span class="choice-emoji">${t.emoji}</span>
                  <span class="choice-tag ${t.tagType || ''}">${escapeHtml(t.tag)}</span>
                </div>
                <h3 class="choice-title">${escapeHtml(t.name)}</h3>
                <p class="choice-desc">${escapeHtml(t.desc)}</p>
                <div class="choice-metrics">
                  <span class="metric-pill cost">-${fmtEuro(t.cost)}</span>
                  <span class="metric-pill ${co2Cls}">-${fmtNum(t.co2, 2)} 🌍</span>
                  <span class="metric-pill time">⏱️ ${escapeHtml(t.timeLabel)}</span>
                  <span class="metric-pill fun">+${t.fun} ⭐</span>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </section>
    `;

    MAP.render($('#map-slot', stage), {
      selectedId: d.id,
      destinations: getActiveDestinations(),
      interactive: false
    });

    $('#btn-step-back', stage)?.addEventListener('click', undoLastStep);

    $$('.choice-card', stage).forEach(card => {
      const t = d.transport.find(x => x.id === card.dataset.transport);
      if (t) bindCardPreview(card, { money: -t.cost, co2: -t.co2, days: -t.days, fun: t.fun });
      card.addEventListener('click', () => {
        if (!t) return;
        pushRunSnapshot(2);
        AUDIO.travel();
        r.transport = t;
        applyDelta({
          money: -t.cost,
          co2: -t.co2,
          days: -t.days,
          fun: t.fun,
          label: `Vervoer: ${t.emoji} ${t.name} (${t.timeLabel})`
        });
        renderDogDilemma();
      });
    });
  }

  /* ---------- DILEMMA 1: HET HONDJE ---------- */
  function renderDogDilemma() {
    const r = appState.run;
    const d = r.destination;
    r.step = 2.5;
    updateHud();

    const hotelCost = 250;
    const takeCost = d.dogExtraCost;
    const takeCo2 = d.dogExtraCo2;
    const takeStressDays = d.region === 'WORLD' ? -1.0 : -0.5;

    const stage = $('#game-stage');
    stage.innerHTML = `
      <section class="stage-card">
        ${r.history.length ? '<div style="display:flex;justify-content:flex-end;margin-bottom:6px;"><button type="button" class="btn-secondary btn-sm btn-step-back" id="btn-step-back">← Ander vervoer kiezen</button></div>' : ''}
        ${renderDangerBanner(r)}
        <div class="dilemma-stage">
          <div class="dilemma-hero-icon">🐶</div>
          <span class="step-kicker">Dilemma onderweg • Jouw maatje ${escapeHtml(r.dogName)}</span>
          <h2 class="step-title">Wat doe je met ${escapeHtml(r.dogName)}?</h2>
          <p class="step-subtitle" style="max-width:54ch;margin:0 auto 18px;">
            Je staat op het punt te vertrekken naar <strong>${escapeHtml(d.name)}</strong> met de <strong>${escapeHtml(r.transport.name)}</strong>.
            ${escapeHtml(r.dogName)} kijkt je met grote puppy-ogen aan…
          </p>

          <div class="choices-grid cols-2">
            <button type="button" class="choice-card" id="dog-take">
              <div class="choice-card-top">
                <span class="choice-emoji">🐕‍🦺</span>
                <span class="choice-tag blue">Samen op avontuur</span>
              </div>
              <h3 class="choice-title">${escapeHtml(r.dogName)} gaat mee!</h3>
              <p class="choice-desc">
                Gezelligste reis ooit en extra veel belevenis-punten! Wel extra reiskosten en wat extra geregel onderweg.
              </p>
              <div class="choice-metrics">
                <span class="metric-pill cost">-${fmtEuro(takeCost)}</span>
                ${takeCo2 > 0 ? `<span class="metric-pill co2-mid">-${fmtNum(takeCo2, 2)} 🌍</span>` : `<span class="metric-pill co2-low">0,00 🌍</span>`}
                <span class="metric-pill time">${fmtNum(takeStressDays, 1)} dag</span>
                <span class="metric-pill fun">+18 ⭐</span>
              </div>
            </button>

            <button type="button" class="choice-card highlight-eco" id="dog-hotel">
              <div class="choice-card-top">
                <span class="choice-emoji">🏨</span>
                <span class="choice-tag eco">5★ Hondenhotel AMS</span>
              </div>
              <h3 class="choice-title">Boek het Hondenhotel</h3>
              <p class="choice-desc">
                ${escapeHtml(r.dogName)} wordt verwend in Amsterdam zonder reisstress of extra CO₂. Jij reist lichter en sneller!
              </p>
              <div class="choice-metrics">
                <span class="metric-pill cost">-${fmtEuro(hotelCost)}</span>
                <span class="metric-pill co2-low">0,00 🌍</span>
                <span class="metric-pill time">+0,5 dag</span>
                <span class="metric-pill fun">+6 ⭐</span>
              </div>
            </button>
          </div>
        </div>
      </section>
    `;

    $('#btn-step-back', stage)?.addEventListener('click', undoLastStep);

    const takeBtn = $('#dog-take', stage);
    const hotelBtn = $('#dog-hotel', stage);
    bindCardPreview(takeBtn, { money: -takeCost, co2: -takeCo2, days: takeStressDays, fun: 18 });
    bindCardPreview(hotelBtn, { money: -hotelCost, co2: 0, days: 0.5, fun: 6 });

    takeBtn.addEventListener('click', () => {
      pushRunSnapshot(2.5);
      AUDIO.good();
      r.dogWithMe = true;
      applyDelta({
        money: -takeCost,
        co2: -takeCo2,
        days: takeStressDays,
        fun: 18,
        label: `Dilemma: 🐶 ${r.dogName} mee op reis`
      });
      renderTravelCutscene();
    });

    hotelBtn.addEventListener('click', () => {
      pushRunSnapshot(2.5);
      AUDIO.click();
      r.dogWithMe = false;
      applyDelta({
        money: -hotelCost,
        co2: 0,
        days: 0.5,
        fun: 6,
        label: `Dilemma: 🏨 ${r.dogName} in Hondenhotel`
      });
      renderTravelCutscene();
    });
  }

  /* ---------- REIS-CUTSCENE (na vervoer + hondje-dilemma) ---------- */
  function renderTravelCutscene() {
    const r = appState.run;
    const d = r.destination;
    const t = r.transport;
    r.step = 2.75;
    updateHud();
    const token = ++sceneToken;

    const dur = Math.min(4.2, 2.2 + (t.days || 0) * 0.25);
    const flavors = (DATA.travelFlavor && DATA.travelFlavor[t.id]) || ['Onderweg…'];
    const vehicle = `${t.emoji}${r.dogWithMe ? '🐶' : ''}`;

    const stage = $('#game-stage');
    stage.innerHTML = `
      <section class="stage-card cutscene-card">
        <div class="cutscene-head">
          <div>
            <span class="step-kicker">Onderweg • ${escapeHtml(t.name)}${r.dogWithMe ? ` met ${escapeHtml(r.dogName)}` : ''}</span>
            <h2 class="step-title"><span class="cutscene-vehicle">${vehicle}</span> Amsterdam → ${escapeHtml(d.name)}</h2>
          </div>
          <button id="btn-skip-cutscene" type="button" class="btn-secondary btn-sm">Overslaan ⏭</button>
        </div>

        <div id="map-slot" class="cutscene-map"></div>

        <div class="cutscene-stats">
          <div class="cs-stat"><span>💶 Reiskosten</span><strong id="cs-cost">€ 0</strong></div>
          <div class="cs-stat"><span>🌍 CO₂</span><strong id="cs-co2">0,00</strong></div>
          <div class="cs-stat"><span>⏱️ Reistijd</span><strong id="cs-time">0%</strong></div>
        </div>
        <div class="cutscene-progress"><div id="cs-bar"></div></div>
        <p id="cs-flavor" class="cutscene-flavor">${escapeHtml(flavors[0])}</p>

        <div id="cs-arrive" class="cutscene-arrive hidden">
          <div class="arrive-stamp">📍 AANGEKOMEN IN ${escapeHtml(d.name.toUpperCase())}!</div>
          <button id="btn-cs-continue" type="button" class="btn-primary btn-lg">🏨 Inchecken →</button>
        </div>
      </section>
    `;

    MAP.render($('#map-slot', stage), {
      selectedId: d.id,
      transportEmoji: t.emoji,
      dogIncluded: r.dogWithMe,
      interactive: false,
      animateOnce: true,
      duration: dur,
      compact: true
    });

    AUDIO.travel();
    AUDIO.whoosh(Math.min(2.2, dur * 0.7));

    let done = false;
    const proceed = () => {
      if (done || token !== sceneToken) return;
      done = true;
      sceneToken++;
      AUDIO.click();
      renderStep3Stay();
    };

    const start = performance.now();
    let flavorIdx = 0;
    let lastFlavor = start;
    let arrived = false;

    const frame = (now) => {
      if (token !== sceneToken) return;
      const p = Math.min(1, (now - start) / (dur * 1000));
      const eased = 1 - Math.pow(1 - p, 2);
      $('#cs-cost', stage).textContent = fmtEuro(Math.round(t.cost * eased));
      $('#cs-co2', stage).textContent = fmtNum(t.co2 * eased, 2);
      $('#cs-time', stage).textContent = p < 1 ? `${Math.round(p * 100)}%` : t.timeLabel;
      $('#cs-bar', stage).style.width = `${p * 100}%`;
      if (now - lastFlavor > 1300 && flavors.length > 1) {
        lastFlavor = now;
        flavorIdx = (flavorIdx + 1) % flavors.length;
        const fl = $('#cs-flavor', stage);
        fl.classList.remove('pop');
        void fl.offsetWidth;
        fl.textContent = flavors[flavorIdx];
        fl.classList.add('pop');
      }
      if (p < 1) {
        requestAnimationFrame(frame);
      } else if (!arrived) {
        arrived = true;
        AUDIO.good();
        $('#btn-skip-cutscene', stage).classList.add('hidden');
        $('#cs-arrive', stage).classList.remove('hidden');
        setTimeout(proceed, 3200);
      }
    };
    requestAnimationFrame(frame);

    $('#btn-skip-cutscene', stage).addEventListener('click', proceed);
    $('#btn-cs-continue', stage).addEventListener('click', proceed);
  }

  /* ---------- STEP 3: VERBLIJF ---------- */
  function renderStep3Stay() {
    const r = appState.run;
    const d = r.destination;
    const isBerlinBike = d.id === 'berlijn' && r.transport.id === 'fiets';
    r.step = 3;
    updateHud();

    const stage = $('#game-stage');
    stage.innerHTML = `
      <section class="stage-card">
        <div class="step-header">
          <div>
            <span class="step-kicker">Stap 3 van 6 • Accommodatie in ${escapeHtml(d.name)}</span>
            <h2 class="step-title">Waar ga je slapen?</h2>
            <p class="step-subtitle">Let op: het <strong>Luxe Eco-Hotel (Greenkey)</strong> is duur, maar stoot net zo weinig CO₂ uit als kamperen!</p>
          </div>
          ${r.history.length ? '<button type="button" class="btn-secondary btn-sm btn-step-back" id="btn-step-back">← Stap terug</button>' : ''}
        </div>
        <div id="map-slot"></div>
      </section>

      <section class="stage-card">
        ${renderDangerBanner(r)}
        ${isBerlinBike ? `
          <div class="callout-banner eco">
            <span>🚲</span>
            <span><strong>Fietskorting actief!</strong> Omdat je 7 dagen naar Berlijn fietst, betaal je de lagere verblijfstarieven uit de tabel.</span>
          </div>
        ` : ''}
        <div class="choices-grid cols-4">
          ${DATA.stayMeta.map(meta => {
            const st = d.stay[meta.id];
            const cost = (isBerlinBike && st.bikeCost !== undefined) ? st.bikeCost : st.cost;
            const co2Cls = st.co2 <= 0.25 ? 'co2-low' : st.co2 <= 0.5 ? 'co2-mid' : 'co2-high';
            return `
              <button type="button" class="choice-card ${st.co2 <= 0.25 ? 'highlight-eco' : ''}" data-stay="${meta.id}">
                <div class="choice-card-top">
                  <span class="choice-emoji">${meta.emoji}</span>
                  <span class="choice-tag ${meta.tagType}">${escapeHtml(meta.tag)}</span>
                </div>
                <h3 class="choice-title">${escapeHtml(meta.name)}</h3>
                <p class="choice-desc">${escapeHtml(meta.desc)}</p>
                <div class="choice-metrics">
                  <span class="metric-pill cost">-${fmtEuro(cost)}</span>
                  <span class="metric-pill ${co2Cls}">-${fmtNum(st.co2, 2)} 🌍</span>
                  <span class="metric-pill fun">+${st.fun} ⭐</span>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </section>
    `;

    MAP.render($('#map-slot', stage), {
      selectedId: d.id,
      transportEmoji: r.transport.emoji,
      dogIncluded: r.dogWithMe,
      destinations: getActiveDestinations(),
      interactive: false
    });

    $('#btn-step-back', stage)?.addEventListener('click', undoLastStep);

    $$('.choice-card', stage).forEach(card => {
      const meta = DATA.stayMeta.find(m => m.id === card.dataset.stay);
      const st = d.stay[meta.id];
      const cost = (isBerlinBike && st.bikeCost !== undefined) ? st.bikeCost : st.cost;
      bindCardPreview(card, { money: -cost, co2: -st.co2, fun: st.fun });
      card.addEventListener('click', () => {
        AUDIO.coin();
        r.stay = { ...meta, cost, co2: st.co2, fun: st.fun };
        applyDelta({
          money: -cost,
          co2: -st.co2,
          fun: st.fun,
          label: `Verblijf: ${meta.emoji} ${meta.name}`
        });
        renderGamechangerEvent();
      });
    });
  }

  /* ---------- GAMECHANGER EVENT (3D Flip Card) ---------- */
  function pickGamechanger(run) {
    // Give custom Gamechangers priority (65% chance when custom cards exist) so students see their cards!
    if (customGamechangers.length > 0 && Math.random() < 0.65) {
      return {
        ...customGamechangers[Math.floor(Math.random() * customGamechangers.length)],
        isCustom: true
      };
    }
    // Filter standaardkaarten op context (bijv. geen 'Koffer kwijt' op de fiets, geen 'Hittegolf' op skivakantie)
    const eligibleDefaults = DATA.defaultGamechangers.filter(gc => {
      if (typeof gc.when !== 'function') return true;
      try { return !!gc.when(run); } catch (_) { return true; }
    });
    const pool = [...(eligibleDefaults.length ? eligibleDefaults : DATA.defaultGamechangers), ...customGamechangers];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return { ...picked, isCustom: customGamechangers.some(c => c.id === picked.id) };
  }

  function renderGamechangerEvent() {
    const r = appState.run;
    r.step = 3.5;
    updateHud();

    const gc = pickGamechanger(r);
    const isPositive = (gc.money || 0) + (gc.co2 || 0) * 400 + (gc.days || 0) * 100 >= 0;

    const stage = $('#game-stage');
    stage.innerHTML = `
      <section class="stage-card">
        <div class="dilemma-stage">
          <span class="step-kicker">Onverwachte Wending • Fase 3 Gamechanger</span>
          <h2 class="step-title">🃏 Trek een Gamechanger-kaart!</h2>
          <p class="step-subtitle">Op reis loopt niet alles volgens plan. Klik op de kaart om te zien wat jou overkomt!</p>

          <div class="gc-deck-wrap">
            <div id="gc-card" class="gc-flip-card" role="button" tabindex="0" aria-label="Klik om Gamechanger om te draaien">
              <div class="gc-face gc-front">
                <span class="gc-front-badge">Airport Gamechanger</span>
                <div class="gc-front-icon">🃏</div>
                <strong style="font-family:var(--font-display);font-size:18px;">KLIK OM TE TREKKEN</strong>
                <span style="font-size:12px;opacity:0.8;">Positief of negatief effect op geld, CO₂ &amp; tijd</span>
              </div>
              <div class="gc-face gc-back ${isPositive ? 'positive' : 'negative'}">
                <span class="choice-tag ${isPositive ? 'eco' : 'warn'}">
                  ${gc.isCustom ? '✨ Eigen Gamechanger' : (isPositive ? 'Meevaller!' : 'Tegenvaller!')}
                </span>
                <div class="gc-back-icon">${escapeHtml(gc.icon || '⚡')}</div>
                <h3>${escapeHtml(gc.title)}</h3>
                <p>${escapeHtml(gc.desc)}</p>
                <div class="gc-effects-row">
                  ${gc.money ? `<span class="metric-pill ${gc.money > 0 ? 'co2-low' : 'co2-high'}">${gc.money > 0 ? '+' : ''}${fmtEuro(gc.money)}</span>` : ''}
                  ${gc.co2 ? `<span class="metric-pill ${gc.co2 > 0 ? 'co2-low' : 'co2-high'}">${gc.co2 > 0 ? '+' : ''}${fmtNum(gc.co2, 2)} 🌍</span>` : ''}
                  ${gc.days ? `<span class="metric-pill time">${gc.days > 0 ? '+' : ''}${fmtNum(gc.days, 1)}d</span>` : ''}
                  ${gc.fun ? `<span class="metric-pill fun">${gc.fun > 0 ? '+' : ''}${gc.fun} ⭐</span>` : ''}
                </div>
              </div>
            </div>
          </div>

          <div id="gc-continue-wrap" class="hidden" style="margin-top:16px;">
            <button id="btn-after-gc" type="button" class="btn-primary btn-lg">🧠 Verder naar de Klimaatquiz →</button>
          </div>
        </div>
      </section>
    `;

    let flipped = false;
    const cardEl = $('#gc-card', stage);
    const flip = () => {
      if (flipped) return;
      flipped = true;
      AUDIO.flip();
      cardEl.classList.add('flipped');
      setTimeout(() => {
        if (isPositive) AUDIO.good(); else AUDIO.bad();
        r.gamechanger = gc;
        applyDelta({
          money: gc.money || 0,
          co2: gc.co2 || 0,
          days: gc.days || 0,
          fun: gc.fun || 0,
          label: `Gamechanger: ${gc.icon || '🃏'} ${gc.title}`
        });
        $('#gc-continue-wrap', stage).classList.remove('hidden');
      }, 380);
    };

    cardEl.addEventListener('click', flip);
    cardEl.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        flip();
      }
    });

    $('#btn-after-gc', stage).addEventListener('click', () => {
      AUDIO.click();
      renderClimateQuiz();
    });
  }

  /* ---------- KLIMAATQUIZ (tussen Gamechanger en Vermaak) ---------- */
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function selectQuizQuestions(r, pool, count) {
    if (seenQuizIdx.size >= pool.length - 1) seenQuizIdx.clear();
    const runTags = new Set(['stay']);
    if (r.transport) {
      if (r.transport.id.startsWith('vliegtuig')) runTags.add('flight');
      if (r.transport.id === 'trein') runTags.add('train');
      if (r.transport.id === 'deelauto') runTags.add('car');
      if (r.transport.id === 'fiets') runTags.add('bike');
    }
    if (r.destination) {
      if (r.destination.zone) runTags.add(r.destination.zone);
      if (['texel', 'ardennen', 'alpen', 'noorwegen', 'ijsland', 'tanzania', 'bali'].includes(r.destination.id)) {
        runTags.add('nature');
      } else {
        runTags.add('city');
      }
    }
    const indexed = pool.map((q, idx) => {
      const tags = q.tags || [];
      const matchScore = tags.reduce((acc, tg) => acc + (runTags.has(tg) ? 1 : 0), 0);
      return { q, idx, matchScore, unseen: !seenQuizIdx.has(idx) };
    });
    const unseen = shuffle(indexed.filter(x => x.unseen));
    const candidates = unseen.length >= count ? unseen : shuffle(indexed);
    const chosen = [];
    // Probeer de 1e vraag te matchen op het thema van de huidige reis
    const matched = candidates.filter(x => x.matchScore > 0);
    if (matched.length) chosen.push(matched[0]);
    for (const c of candidates) {
      if (chosen.length >= count) break;
      if (!chosen.includes(c)) chosen.push(c);
    }
    chosen.forEach(c => seenQuizIdx.add(c.idx));
    return chosen.map(c => c.q);
  }

  function renderClimateQuiz() {
    const r = appState.run;
    const pool = DATA.quiz || [];
    const cfg = DATA.quizConfig || { perRun: 2, seconds: 12, fastSeconds: 4, rewardMoney: 100, rewardFun: 8, fastBonusFun: 4 };
    if (!pool.length) {
      renderStep4Entertainment();
      return;
    }
    r.step = 3.75;
    updateHud();
    const questions = selectQuizQuestions(r, pool, Math.min(cfg.perRun, pool.length));
    let qIdx = 0;

    const showIntro = () => {
      const relaxed = !!appState.setup.relaxedQuiz;
      const stage = $('#game-stage');
      stage.innerHTML = `
        <section class="stage-card quiz-intro-card">
          <div class="dilemma-hero-icon">🧠</div>
          <span class="step-kicker">Bonusronde • ${questions.length} korte vragen</span>
          <h2 class="step-title">Klaar voor de Klimaatquiz?</h2>
          <p class="step-subtitle" style="max-width:54ch;margin:0 auto 14px;">
            Test je kennis over duurzaam reizen! Elk goed antwoord levert direct <strong>+${fmtEuro(cfg.rewardMoney)}</strong> en <strong>+${cfg.rewardFun} ⭐ Belevenis</strong> op.
            Fout antwoord? Geen straf — je leert meteen iets bij!
          </p>

          <div class="quiz-mode-switch" role="group" aria-label="Kies tempo van de quiz">
            <button type="button" class="qm-btn ${!relaxed ? 'active' : ''}" data-qmode="timed">
              <strong>⏱️ Met timer (${cfg.seconds} sec.)</strong>
              <span>+⚡ ${cfg.fastBonusFun} ⭐ bonus als je binnen ${cfg.fastSeconds} sec. antwoordt</span>
            </button>
            <button type="button" class="qm-btn ${relaxed ? 'active' : ''}" data-qmode="relaxed">
              <strong>🐢 Zonder tijdsdruk</strong>
              <span>Rustig lezen op je eigen tempo (geen tijdslimiet)</span>
            </button>
          </div>

          <button id="btn-quiz-start" type="button" class="btn-primary btn-lg">🧠 Start de quiz →</button>
        </section>
      `;

      $$('.qm-btn', stage).forEach(btn => {
        btn.addEventListener('click', () => {
          AUDIO.click();
          appState.setup.relaxedQuiz = btn.dataset.qmode === 'relaxed';
          $$('.qm-btn', stage).forEach(b => b.classList.toggle('active', b === btn));
        });
      });

      $('#btn-quiz-start', stage).addEventListener('click', () => {
        AUDIO.click();
        showQuestion();
      });
    };

    const showQuestion = () => {
      const token = ++sceneToken;
      const relaxed = !!appState.setup.relaxedQuiz;
      const q = questions[qIdx];
      const opts = shuffle(q.options.map((text, i) => ({ text, correct: i === q.answer })));
      r.quizTotal += 1;

      const stage = $('#game-stage');
      stage.innerHTML = `
        <section class="stage-card quiz-card">
          <div class="quiz-head">
            <div>
              <span class="step-kicker">Klimaatquiz • Vraag ${qIdx + 1} van ${questions.length}${relaxed ? ' • 🐢 Rustige modus' : ''}</span>
              <h2 class="step-title">🧠 ${escapeHtml(q.q)}</h2>
            </div>
            ${relaxed ? `
              <div class="quiz-timer is-relaxed" id="quiz-timer" title="Geen tijdsdruk — neem rustig je tijd">
                <span class="qt-relaxed-icon">🐢</span>
              </div>
            ` : `
              <div class="quiz-timer" id="quiz-timer" aria-live="polite">
                <svg viewBox="0 0 44 44" aria-hidden="true">
                  <circle cx="22" cy="22" r="19" class="qt-bg" />
                  <circle cx="22" cy="22" r="19" class="qt-fg" id="qt-ring" pathLength="100" />
                </svg>
                <span id="qt-num">${cfg.seconds}</span>
              </div>
            `}
          </div>
          <p class="step-subtitle">
            Goed = <strong>+${fmtEuro(cfg.rewardMoney)}</strong> &amp; <strong>+${cfg.rewardFun} ⭐</strong>
            ${relaxed ? ' • 🐢 Neem rustig je tijd om te lezen' : ` • binnen ${cfg.fastSeconds} sec. = <strong>⚡ +${cfg.fastBonusFun} extra</strong>`}
          </p>

          <div class="choices-grid quiz-options">
            ${opts.map((o, i) => `
              <button type="button" class="choice-card quiz-option" data-opt="${i}">
                <span class="quiz-letter">${'ABC'[i] || i + 1}</span>
                <span class="quiz-text">${escapeHtml(o.text)}</span>
              </button>
            `).join('')}
          </div>

          <div id="quiz-feedback" class="quiz-feedback hidden"></div>
        </section>
      `;

      const started = performance.now();
      let answered = false;
      const ring = $('#qt-ring', stage);
      const num = $('#qt-num', stage);
      let lastSec = cfg.seconds;
      let timer = null;

      if (!relaxed) {
        timer = setInterval(() => {
          if (token !== sceneToken || answered) { clearInterval(timer); return; }
          const elapsed = (performance.now() - started) / 1000;
          const left = Math.max(0, cfg.seconds - elapsed);
          if (ring) ring.style.strokeDashoffset = `${100 - (left / cfg.seconds) * 100}`;
          const sec = Math.ceil(left);
          if (sec !== lastSec) {
            lastSec = sec;
            if (num) num.textContent = sec;
            if (sec <= 3 && sec > 0) {
              AUDIO.tick(880);
              $('#quiz-timer', stage)?.classList.add('urgent');
            }
          }
          if (left <= 0) {
            clearInterval(timer);
            answer(-1);
          }
        }, 100);
      }

      const answer = (optIdx) => {
        if (answered || token !== sceneToken) return;
        answered = true;
        if (timer) clearInterval(timer);
        const elapsed = (performance.now() - started) / 1000;
        const chosen = opts[optIdx];
        const correct = !!(chosen && chosen.correct);
        const fast = !relaxed && correct && elapsed <= cfg.fastSeconds;

        $$('.quiz-option', stage).forEach((btn, i) => {
          btn.disabled = true;
          if (opts[i].correct) btn.classList.add('is-correct');
          else if (i === optIdx) btn.classList.add('is-wrong');
        });

        if (correct) {
          r.quizCorrect += 1;
          if (fast) r.quizFast += 1;
          AUDIO.good();
          applyDelta({
            money: cfg.rewardMoney,
            fun: cfg.rewardFun + (fast ? cfg.fastBonusFun : 0),
            label: `Klimaatquiz: ✅ Vraag ${qIdx + 1} goed${fast ? ' ⚡ (snel!)' : ''}`
          });
        } else {
          AUDIO.bad();
          r.log.push({ label: `Klimaatquiz: ${optIdx < 0 ? '⏰ Tijd op' : '❌ Fout'} bij vraag ${qIdx + 1}`, money: 0, co2: 0, days: 0, fun: 0 });
        }

        const isLast = qIdx >= questions.length - 1;
        const fb = $('#quiz-feedback', stage);
        fb.className = `quiz-feedback ${correct ? 'good' : 'bad'}`;
        fb.innerHTML = `
          <div class="quiz-verdict">${correct ? (fast ? '⚡ Bliksemsnel én goed!' : '✅ Goed zo!') : (optIdx < 0 ? '⏰ Tijd is op!' : '❌ Helaas, fout!')}</div>
          <p>💡 ${escapeHtml(q.explain)}</p>
          <button id="btn-quiz-next" type="button" class="btn-primary">${isLast ? '🎉 Verder naar Vermaak →' : 'Volgende vraag →'}</button>
        `;
        $('#btn-quiz-next', stage).addEventListener('click', () => {
          AUDIO.click();
          if (isLast) {
            sceneToken++;
            renderStep4Entertainment();
          } else {
            qIdx += 1;
            showQuestion();
          }
        });
        $('#btn-quiz-next', stage).focus({ preventScroll: true });
      };

      $$('.quiz-option', stage).forEach(btn => {
        btn.addEventListener('click', () => answer(Number(btn.dataset.opt)));
      });
    };

    showIntro();
  }

  /* ---------- STEP 4: VERMAAK ---------- */
  function renderStep4Entertainment() {
    const r = appState.run;
    const d = r.destination;
    r.step = 4;
    updateHud();

    const stage = $('#game-stage');
    stage.innerHTML = `
      <section class="stage-card">
        ${d.image ? `
          <div class="dest-banner" style="background-image:url('${d.image}')">
            <div class="dest-banner-text">
              <span>${d.emoji} Welkom in</span>
              <strong>${escapeHtml(d.name)}</strong>
            </div>
          </div>
        ` : ''}
        ${renderDangerBanner(r)}
        <div class="step-header">
          <div>
            <span class="step-kicker">Stap 4 van 6 • Activiteiten in ${escapeHtml(d.name)}</span>
            <h2 class="step-title">Wat ga je doen op bestemming?</h2>
            <p class="step-subtitle">Kies je hoofdactiviteit. Avontuur in de natuur kost 0,0 aardes, Fun levert de meeste belevenis op!</p>
          </div>
        </div>

        <div class="choices-grid">
          ${DATA.entertainmentMeta.map(meta => {
            const ent = d.entertainment[meta.id];
            const co2Cls = ent.co2 === 0 ? 'co2-low' : ent.co2 <= 0.25 ? 'co2-mid' : 'co2-high';
            return `
              <button type="button" class="choice-card ${ent.co2 === 0 ? 'highlight-eco' : ''}" data-ent="${meta.id}">
                <div class="choice-card-top">
                  <span class="choice-emoji">${meta.emoji}</span>
                  <span class="choice-tag ${meta.tagType}">${escapeHtml(meta.tag)}</span>
                </div>
                <h3 class="choice-title">${escapeHtml(meta.name)}</h3>
                <p class="choice-desc"><strong>In ${escapeHtml(d.name)}:</strong> ${escapeHtml(ent.detail)}</p>
                <div class="choice-metrics">
                  <span class="metric-pill cost">-${fmtEuro(ent.cost)}</span>
                  <span class="metric-pill ${co2Cls}">-${fmtNum(ent.co2, 2)} 🌍</span>
                  <span class="metric-pill fun">+${ent.fun} ⭐</span>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </section>
    `;

    $$('.choice-card', stage).forEach(card => {
      const meta = DATA.entertainmentMeta.find(m => m.id === card.dataset.ent);
      const ent = d.entertainment[meta.id];
      bindCardPreview(card, { money: -ent.cost, co2: -ent.co2, fun: ent.fun });
      card.addEventListener('click', () => {
        AUDIO.coin();
        r.entertainment = { ...meta, ...ent };
        applyDelta({
          money: -ent.cost,
          co2: -ent.co2,
          fun: ent.fun,
          label: `Vermaak: ${meta.emoji} ${meta.name}`
        });
        renderStep5RedButton();
      });
    });
  }

  /* ---------- STEP 5: DE RED BUTTON ---------- */
  function renderStep5RedButton() {
    const r = appState.run;
    r.step = 5;
    updateHud();

    const stage = $('#game-stage');
    stage.innerHTML = `
      <section class="stage-card">
        ${renderDangerBanner(r)}
        <div class="red-button-stage">
          <span class="step-kicker">Stap 5 van 6 • Optioneel risico</span>
          <h2 class="step-title">🚨 De RED Button — Durf je te gokken?</h2>
          <p class="step-subtitle" style="max-width:56ch;">
            Een onbekende <strong>gratis lokale gids</strong> biedt aan om je alle geheime shortcuts van <strong>${escapeHtml(r.destination.name)}</strong> te laten zien.
            Lukt het, dan win je extra dagen &amp; punten… maar er is 35% kans op beroving!
          </p>
          <p class="red-coach-hint">💡 <strong>Tip:</strong> Je bent niet verplicht om te drukken. Sta je er al goed voor? Dan is <em>Veilig spelen</em> hieronder vaak de slimste keuze!</p>

          <div class="odds-bar" aria-label="Kansverdeling">
            <div class="odds-seg odds-win">45% Jackpot (+4d, +€200, +25⭐)</div>
            <div class="odds-seg odds-mid">20% Omweg (+1d)</div>
            <div class="odds-seg odds-lose">35% Beroving (-€650, -3d)</div>
          </div>

          <div class="red-btn-pedestal">
            <button id="btn-red-press" class="big-red-btn" type="button">
              <span>RED BUTTON</span>
              <small>DRUK OP EIGEN RISICO</small>
            </button>
          </div>

          <div id="roulette-readout" class="roulette-readout">
            <span>🎲 Druk op de rode knop óf kies veilig voor de eindstreep</span>
          </div>

          <div id="red-actions" style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
            <button id="btn-skip-red" type="button" class="btn-secondary">🛡️ Speel op veilig (geen risico)</button>
          </div>
        </div>
      </section>
    `;

    const redBtn = $('#btn-red-press', stage);
    const skipBtn = $('#btn-skip-red', stage);
    const readout = $('#roulette-readout', stage);
    const actionsWrap = $('#red-actions', stage);

    skipBtn.addEventListener('click', () => {
      AUDIO.click();
      r.redButtonResult = { type: 'skip', label: 'Veilig gespeeld (RED Button overgeslagen)' };
      r.log.push({ label: 'RED Button: 🛡️ Veilig gespeeld', money: 0, co2: 0, days: 0, fun: 0 });
      finalizeRun();
    });

    redBtn.addEventListener('click', () => {
      redBtn.disabled = true;
      skipBtn.classList.add('hidden');

      const frames = [
        '🧭 Lokale gids gevonden…',
        '⚡ Shortcut door de stad…',
        '👀 Verdachte steeg linksaf…',
        '🎉 Geheim uitzichtpunt?!',
        '🚨 Pas op je rugzak…',
        '🧭 Lokale gids gevonden…'
      ];

      let tick = 0;
      const totalTicks = 16;
      const timer = setInterval(() => {
        AUDIO.tick(420 + (tick % 4) * 90);
        readout.textContent = frames[tick % frames.length];
        tick++;
        if (tick >= totalTicks) {
          clearInterval(timer);
          const roll = Math.random();
          let outcome;
          if (roll < 0.45) {
            outcome = {
              type: 'win',
              text: '🏆 JACKPOT! De lokale gids was briljant: +4 dagen, +€200 bespaard & +25 Belevenis!',
              money: 200, co2: 0.25, days: 4.0, fun: 25,
              log: 'RED Button: 🏆 Jackpot Lokale Gids'
            };
            AUDIO.win();
            readout.className = 'roulette-readout win';
          } else if (roll < 0.65) {
            outcome = {
              type: 'mid',
              text: '😅 Kleine omweg, maar wel gezellig! +1 dag & +10 Belevenis.',
              money: 0, co2: 0, days: 1.0, fun: 10,
              log: 'RED Button: 😅 Gezellige omweg'
            };
            AUDIO.good();
            readout.className = 'roulette-readout mid';
          } else {
            outcome = {
              type: 'lose',
              text: '🚨 BEROOFD! De gids ging er met je geld vandoor: -€650, -3 dagen & -10 Belevenis!',
              money: -650, co2: 0, days: -3.0, fun: -10,
              log: 'RED Button: 🚨 Beroofd!'
            };
            AUDIO.bad();
            readout.className = 'roulette-readout lose';
          }

          readout.textContent = outcome.text;
          r.redButtonResult = outcome;
          applyDelta({
            money: outcome.money,
            co2: outcome.co2,
            days: outcome.days,
            fun: outcome.fun,
            label: outcome.log
          });

          actionsWrap.innerHTML = `<button id="btn-to-passport" type="button" class="btn-primary btn-lg">🛂 Bekijk mijn Reispaspoort →</button>`;
          $('#btn-to-passport', stage).addEventListener('click', () => {
            AUDIO.click();
            finalizeRun();
          });
        }
      }, 95);
    });
  }

  /* ---------- KLIMAATCOACH & CONCRETE CO2-VERGELIJKING ---------- */
  function buildClimateCoach(r, s) {
    const usedEarths = Math.max(0, Math.round((DATA.config.startEarths - s.earths) * 100) / 100);
    // 1 aarde ≈ 600 kg CO2 (indicatieve spelverhouding: 2,0 aardes vlucht ≈ 1.200 kg, 0,25 aarde trein ≈ 150 kg)
    const kgCo2 = Math.round(usedEarths * 600);
    const carKm = Math.round(kgCo2 / 0.19);
    const treesYear = Math.max(0, Math.round(kgCo2 / 22));

    const tips = [];
    const d = r.destination;
    const t = r.transport;

    // 1. Vervoer-alternatief vergelijken op dezelfde bestemming
    if (d && t) {
      const greener = d.transport
        .filter(alt => alt.id !== t.id && alt.co2 < t.co2 && alt.days <= Math.max(2.0, t.days))
        .sort((a, b) => a.co2 - b.co2)[0];
      if (greener) {
        const savedCo2 = Math.round((t.co2 - greener.co2) * 100) / 100;
        const savedKg = Math.round(savedCo2 * 600);
        const diffEuro = t.cost - greener.cost;
        const costNote = diffEuro > 0
          ? ` én ${fmtEuro(diffEuro)} goedkoper uitgeweest`
          : diffEuro < 0
            ? ` (voor ${fmtEuro(-diffEuro)} extra)`
            : ' (voor dezelfde prijs)';
        tips.push(`🚆 Wat als… Met <strong>${escapeHtml(greener.name)}</strong> naar ${escapeHtml(d.name)} had je <strong>${fmtNum(savedCo2, 2)} aarde</strong> (≈ ${savedKg.toLocaleString('nl-NL')} kg CO₂) bespaard${costNote}.`);
      }
    }

    // 2. Verblijf-tip als gekozen voor Local (0,75 aarde)
    if (r.stay && r.stay.id === 'local' && d && d.stay) {
      tips.push(`🏨 Verblijf-tip: Een <strong>Hotel Local</strong> kost 0,75 aarde. Met een <strong>Homestay</strong> (0,50) of <strong>Luxe Greenkey</strong> (0,25) bespaar je flink uitstoot op bestemming.`);
    }

    // 3. Game Over oorzaak of compliment bij groene topreis
    if (!s.valid) {
      const reasons = [];
      if (s.budget < 0) reasons.push(`budget (${fmtEuro(s.budget)})`);
      if (s.earths <= 0) reasons.push(`aardes (${fmtNum(s.earths, 2)})`);
      if (s.days <= 0) reasons.push(`Dooms Clock (${fmtDays(s.days)})`);
      tips.unshift(`🚨 Game Over door ${reasons.join(' en ')}. Probeer een bestemming dichterbij, trein i.p.v. tussenstop-vlucht, of goedkoper verblijf.`);
    } else if (!s.missionDone && s.missionId !== 'freeplay') {
      const missed = r.mission.reqs.filter(req => !req.check(r)).map(req => req.label);
      if (missed.length) {
        tips.push(`🎯 Missie net gemist op: <strong>${escapeHtml(missed.join(', '))}</strong> — met die +350 bonuspunten klim je direct richting Rang S!`);
      }
    } else if (tips.length === 0) {
      tips.push(`🌟 Topadvies! Deze reis heeft een sterke balans tussen budget, plezier en uitstoot — zo zou je hem ook aan een klant aan de balie kunnen adviseren.`);
    }

    return {
      co2Stats: { usedEarths, kgCo2, carKm, treesYear },
      tips: tips.slice(0, 2)
    };
  }

  /* ---------- FINAL SCORE CALCULATION & PASSPORT ---------- */
  function finalizeRun() {
    const r = appState.run;
    // Sustainability effect on Dooms Clock (from Spelopzet.docx: "duurzaamheid beïnvloedt de klok")
    if (r.earths >= 2.5) {
      applyDelta({ days: 1.5, label: 'Klimaatklok-bonus: 🌱 Supergroene reis (+1,5 dag)' });
    } else if (r.earths < 0.75) {
      applyDelta({ days: -1.5, label: 'Klimaatklok-straf: 🌡️ Hoge CO₂-uitstoot (-1,5 dag)' });
    }

    r.step = 6;
    updateHud();

    const valid = r.budget >= 0 && r.earths > 0 && r.days > 0;
    const missionDone = r.mission.reqs.every(req => req.check(r));

    // Score formula: balanced across Sustainability, Budget, Time, Fun + Mission Bonus
    let totalScore = 0;
    if (valid) {
      totalScore += Math.round(r.earths * 160);         // max ~640
      totalScore += Math.round(r.budget / 12);          // max ~415
      totalScore += Math.round(r.days * 12);            // max ~300
      totalScore += Math.round(r.fun * 4.5);            // max ~450
      if (missionDone && r.mission.id !== 'freeplay') totalScore += 350;
    } else {
      totalScore = Math.max(0, Math.round(r.fun * 2));
    }

    let rank = 'F';
    if (valid) {
      if (totalScore >= 1350 && (missionDone || r.mission.id === 'freeplay')) rank = 'S';
      else if (totalScore >= 1050) rank = 'A';
      else if (totalScore >= 780) rank = 'B';
      else rank = 'C';
    }

    const verifyCode = computeVerifyCode(
      r.playerName, r.destination.id, r.transport.id, r.stay.id, r.entertainment.id, totalScore
    );

    const visitedMap = valid
      ? recordVisitedDestination(r.destination.id, rank)
      : getVisitedDestinations();

    const summary = {
      playerName: r.playerName,
      avatar: r.avatar,
      dogName: r.dogName,
      dogWithMe: r.dogWithMe,
      missionTitle: r.mission.title,
      missionDone,
      isClientMission: !!r.mission.isClient,
      destination: r.destination.name,
      destRegion: r.destination.region,
      transport: r.transport.name,
      transportId: r.transport.id,
      stay: r.stay.name,
      stayId: r.stay.id,
      entertainment: r.entertainment.name,
      entId: r.entertainment.id,
      budget: r.budget,
      earths: r.earths,
      days: r.days,
      fun: r.fun,
      valid,
      totalScore,
      rank,
      verifyCode,
      destId: r.destination.id,
      destImage: r.destination.image || '',
      missionId: r.mission.id,
      redType: r.redButtonResult ? r.redButtonResult.type : 'skip',
      quizCorrect: r.quizCorrect,
      quizTotal: r.quizTotal,
      quizFast: r.quizFast,
      visitedCount: Object.keys(visitedMap).length,
      log: [...r.log]
    };

    const coach = buildClimateCoach(r, summary);
    summary.co2Stats = coach.co2Stats;
    summary.coachTips = coach.tips;

    const badgeResult = awardBadges(summary);
    summary.badgesEarned = badgeResult.earned;
    summary.badgesNew = badgeResult.fresh;
    summary.hofPos = addToHallOfFame(summary);

    appState.teamResults[r.teamIndex] = summary;

    if (valid) {
      AUDIO.win();
      fireConfetti();
    } else {
      AUDIO.fail();
    }

    renderPassportScreen(summary);
  }

  function buildMemeSvg(meme) {
    return `
      <svg viewBox="0 0 460 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeHtml(meme.title)}">
        <rect width="460" height="280" fill="${meme.bg}" />
        <rect x="0" y="0" width="460" height="8" fill="${meme.accent}" />
        <circle cx="230" cy="142" r="72" fill="${meme.accent}" opacity="0.18" />
        <text x="230" y="48" text-anchor="middle" fill="#FFFFFF" font-family="Montserrat, Impact, sans-serif" font-size="18" font-weight="900" letter-spacing="0.5">${escapeHtml(meme.topText)}</text>
        <text x="230" y="156" text-anchor="middle" font-size="62">${meme.emoji}</text>
        <rect x="24" y="214" width="412" height="44" rx="10" fill="${meme.accent}" />
        <text x="230" y="242" text-anchor="middle" fill="#FFFFFF" font-family="Montserrat, Impact, sans-serif" font-size="18" font-weight="900">${escapeHtml(meme.bottomText)}</text>
      </svg>
    `;
  }

  function buildCanvasReportText(s, reflection = '') {
    const lines = [
      `=== MBO College Airport — Reisbureau van de Toekomst ===`,
      `Speler/Team: ${s.playerName} (Hondje: ${s.dogName}${s.dogWithMe ? ' — mee op reis' : ' — in hondenhotel'})`,
      `Missie: ${s.missionTitle} (${s.missionDone ? 'GEHAALD' : 'NIET GEHAALD'})`,
      `Keuzes: ${s.destination} | ${s.transport} | ${s.stay} | ${s.entertainment}`,
      `Resultaat: Budget ${fmtEuro(s.budget)} | Aardes ${fmtNum(s.earths, 2)}/4,0 (≈ ${s.co2Stats ? s.co2Stats.kgCo2.toLocaleString('nl-NL') : 0} kg CO₂) | Dooms Clock ${fmtDays(s.days)} | Belevenis ${s.fun} pt`,
      `Klimaatquiz: ${s.quizCorrect}/${s.quizTotal} goed | Badges deze reis: ${(s.badgesEarned || []).length}`,
      `Eindscore: ${s.totalScore} punten — Rang ${s.rank} (${s.valid ? 'Geldige reis' : 'Game Over'})`,
      `Verificatiecode: ${s.verifyCode}`
    ];
    const cleanRef = (reflection || '').trim();
    if (cleanRef) {
      lines.push(`Reflectie: ${cleanRef}`);
    }
    return lines.join('\n');
  }

  // Logo vooraf laden zodat het in de PNG-download getekend kan worden
  const collegeLogo = new Image();
  collegeLogo.src = 'assets/img/mbo-college-airport.png';

  function downloadPassportPng(s) {
    const drawAndDownload = (coverImg) => {
      const c = document.createElement('canvas');
      c.width = 960;
      c.height = 600;
      const ctx = c.getContext('2d');

      // Card background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 960, 600);

      // Top banner (met optionele bestemmingsillustratie + donkere gradient)
      ctx.fillStyle = '#1A1D23';
      ctx.fillRect(0, 0, 960, 122);
      if (coverImg && coverImg.complete && coverImg.naturalWidth) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, 960, 122);
        ctx.clip();
        const scale = Math.max(960 / coverImg.naturalWidth, 122 / coverImg.naturalHeight);
        const dw = coverImg.naturalWidth * scale;
        const dh = coverImg.naturalHeight * scale;
        ctx.drawImage(coverImg, (960 - dw) / 2, (122 - dh) / 2, dw, dh);
        const grad = ctx.createLinearGradient(0, 0, 960, 0);
        grad.addColorStop(0, 'rgba(26,29,35,0.95)');
        grad.addColorStop(0.6, 'rgba(26,29,35,0.78)');
        grad.addColorStop(1, 'rgba(26,29,35,0.52)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 960, 122);
        ctx.restore();
      }
      ctx.fillStyle = '#ED1A3B';
      ctx.fillRect(0, 118, 960, 8);

      // MBO College Airport logo (vooraf geladen)
      if (collegeLogo.complete && collegeLogo.naturalWidth) {
        ctx.drawImage(collegeLogo, 26, 26, 68, 68);
      }

      ctx.textAlign = 'left';
      ctx.fillStyle = '#FF8B9D';
      ctx.font = '800 14px Montserrat, sans-serif';
      ctx.fillText('MBO COLLEGE AIRPORT • REISPASPOORT', 108, 50);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 28px Montserrat, sans-serif';
      ctx.fillText(`${s.playerName}  →  ${s.destination}`, 108, 88);

      // Rank Stamp
      ctx.save();
      ctx.translate(874, 62);
      ctx.rotate(-0.14);
      ctx.fillStyle = s.valid ? '#00A66C' : '#ED1A3B';
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 34px Montserrat, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(s.rank, 0, 12);
      ctx.restore();

      // 4 Stat boxes
      const stats = [
        { label: 'BUDGET OVER', val: fmtEuro(s.budget), bad: s.budget < 0 },
        { label: 'AARDES OVER', val: `${fmtNum(s.earths, 2)} / 4,0`, bad: s.earths <= 0 },
        { label: 'DOOMS CLOCK', val: fmtDays(s.days), bad: s.days <= 0 },
        { label: 'BELEVENIS', val: `${s.fun} pt`, bad: false }
      ];
      stats.forEach((st, idx) => {
        const x = 32 + idx * 228;
        ctx.fillStyle = '#F3F5F8';
        ctx.fillRect(x, 148, 212, 86);
        ctx.fillStyle = '#5C6470';
        ctx.font = '700 13px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(st.label, x + 16, 176);
        ctx.fillStyle = st.bad ? '#ED1A3B' : '#1A1D23';
        ctx.font = '900 24px Montserrat, sans-serif';
        ctx.fillText(st.val, x + 16, 214);
      });

      // Details
      ctx.fillStyle = '#1A1D23';
      ctx.font = '800 18px Montserrat, sans-serif';
      ctx.fillText(`Missie: ${s.missionTitle} — ${s.missionDone ? 'GEHAALD ✓' : 'NIET GEHAALD'}`, 32, 276);

      ctx.fillStyle = '#2E333D';
      ctx.font = '600 15px sans-serif';
      ctx.fillText(`Vervoer: ${s.transport}   |   Verblijf: ${s.stay}   |   Vermaak: ${s.entertainment}`, 32, 312);
      const co2Txt = s.co2Stats ? `≈ ${s.co2Stats.kgCo2.toLocaleString('nl-NL')} kg CO₂ (${s.co2Stats.carKm.toLocaleString('nl-NL')} autokm)` : '';
      ctx.fillText(`Hondje: ${s.dogName} (${s.dogWithMe ? 'Mee op reis' : 'Hondenhotel'})   |   Quiz: ${s.quizCorrect}/${s.quizTotal} goed   |   ${co2Txt}`, 32, 344);

      // Earned badges strip
      const badgeEmojis = (s.badgesEarned || [])
        .map(id => (DATA.achievements || []).find(a => a.id === id))
        .filter(Boolean)
        .map(a => `${a.emoji} ${a.title}`);
      ctx.fillStyle = '#4B5563';
      ctx.font = '700 14px sans-serif';
      const badgeLine = badgeEmojis.length
        ? `Badges (${badgeEmojis.length}): ${badgeEmojis.slice(0, 5).join('  ·  ')}${badgeEmojis.length > 5 ? `  +${badgeEmojis.length - 5}` : ''}`
        : 'Badges deze reis: geen';
      ctx.fillText(badgeLine, 32, 378);

      // Score bar
      ctx.fillStyle = '#1A1D23';
      ctx.fillRect(32, 408, 896, 86);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 30px Montserrat, sans-serif';
      ctx.fillText(`Eindscore: ${s.totalScore} punten`, 56, 460);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#94A3B8';
      ctx.font = '700 16px monospace';
      ctx.fillText(`Canvas-code: ${s.verifyCode}`, 904, 458);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#5C6470';
      ctx.font = '600 13px sans-serif';
      ctx.fillText('Reisbureau van de Toekomst — MBO College Airport', 32, 548);

      try {
        const link = document.createElement('a');
        link.download = `MCA-Reispaspoort-${s.playerName.replace(/\s+/g, '-')}.png`;
        link.href = c.toDataURL('image/png');
        link.click();
        showToast('📥 Reispaspoort gedownload als PNG!');
      } catch (_) {
        showToast('Downloaden geblokkeerd door browser — gebruik Kopieer Canvas-rapport.');
      }
    };

    if (s.destImage) {
      const img = new Image();
      img.onload = () => drawAndDownload(img);
      img.onerror = () => drawAndDownload(null);
      img.src = s.destImage;
    } else {
      drawAndDownload(null);
    }
  }

  function renderPassportScreen(s) {
    const meme = DATA.getMemeForResult(s);
    const isTeam1Of2 = appState.mode === 'teams' && appState.currentTeamIndex === 0;
    const isTeam2Of2 = appState.mode === 'teams' && appState.currentTeamIndex === 1;
    const co2 = s.co2Stats || { usedEarths: 0, kgCo2: 0, carKm: 0, treesYear: 0 };

    const stage = $('#game-stage');
    stage.innerHTML = `
      <section class="stage-card">
        <div class="passport-grid">
          <div class="passport-book">
            <div class="passport-top ${s.destImage ? 'has-cover' : ''}" ${s.destImage ? `style="background-image:linear-gradient(90deg, rgba(26,29,35,0.94) 0%, rgba(26,29,35,0.72) 55%, rgba(26,29,35,0.35) 100%), url('${s.destImage}')"` : ''}>
              <div class="passport-top-left">
                <img class="passport-college-logo" src="assets/img/mbo-college-airport.png" alt="MBO College Airport" />
                <span style="font-size:28px;">${s.avatar}</span>
                <div>
                  <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#FF8B9D;text-transform:uppercase;">MBO College Airport • Reispaspoort</div>
                  <div style="font-family:var(--font-display);font-size:20px;font-weight:900;">${escapeHtml(s.playerName)} → ${escapeHtml(s.destination)}</div>
                </div>
              </div>
              <div id="rank-stamp" class="passport-rank-stamp rank-${s.rank} stamp-pending" title="Eindrang">${s.rank}</div>
            </div>

            <div class="passport-body">
              <div class="score-hero ${s.valid ? '' : 'is-fail'}">
                <div>
                  <span class="score-hero-label">${s.valid ? 'Eindscore' : 'Game Over — troostpunten'}</span>
                  <strong class="score-hero-num"><span id="score-count">0</span><small> pt</small></strong>
                </div>
                <div class="score-hero-side">
                  ${s.hofPos ? `<span class="hof-chip">🏆 #${s.hofPos} in Hall of Fame</span>` : ''}
                  <span class="quiz-chip">🧠 Quiz ${s.quizCorrect}/${s.quizTotal}${s.quizFast ? ' ⚡' : ''}</span>
                </div>
              </div>
              <div class="callout-banner ${s.valid ? 'eco' : ''}" style="margin:0;${!s.valid ? 'background:var(--roc-red-soft);border-color:#F5B7C1;border-left-color:var(--roc-red);color:var(--roc-red-deeper);' : ''}">
                <span>${s.valid ? '🏆' : '🚨'}</span>
                <span>
                  ${s.valid
                    ? (s.missionDone ? `Missie "${escapeHtml(s.missionTitle)}" GEHAALD (+350 bonus)!` : `Geldige reis, maar missie "${escapeHtml(s.missionTitle)}" nét niet gehaald.`)
                    : 'Game Over! Je bent door je budget, aardes of Dooms Clock heen gegaan.'}
                </span>
              </div>

              <div class="passport-summary-grid">
                <div class="p-stat ${s.budget < 0 ? 'bad' : 'good'}">
                  <strong>${fmtEuro(s.budget)}</strong>
                  <span>Budget over</span>
                </div>
                <div class="p-stat ${s.earths <= 0 ? 'bad' : 'good'}">
                  <strong>${fmtNum(s.earths, 2)}</strong>
                  <span>Aardes over</span>
                </div>
                <div class="p-stat ${s.days <= 0 ? 'bad' : ''}">
                  <strong>${fmtDays(s.days)}</strong>
                  <span>Dooms Clock</span>
                </div>
                <div class="p-stat">
                  <strong>${s.fun} pt</strong>
                  <span>Belevenis</span>
                </div>
              </div>

              <div class="coach-box">
                <div class="coach-head">
                  <strong>🌱 Klimaatcoach &amp; CO₂-impact</strong>
                  <span class="coach-co2-pill">≈ ${co2.kgCo2.toLocaleString('nl-NL')} kg CO₂ · 🚗 ${co2.carKm.toLocaleString('nl-NL')} km · 🌳 ${co2.treesYear} bomen/jaar</span>
                </div>
                <ul class="coach-tips">
                  ${(s.coachTips || []).map(tip => `<li>${tip}</li>`).join('')}
                </ul>
              </div>

              <div>
                <div style="font-family:var(--font-display);font-size:12px;font-weight:800;text-transform:uppercase;color:var(--roc-muted);margin-bottom:6px;">
                  Reislogboek • Code: <code>${s.verifyCode}</code>
                </div>
                <ul class="journey-log">
                  ${s.log.map(item => `
                    <li>
                      <span>${escapeHtml(item.label)}</span>
                      <span style="font-size:11px;font-weight:700;color:var(--roc-muted);white-space:nowrap;">
                        ${item.money ? `${item.money > 0 ? '+' : ''}${fmtEuro(item.money)} ` : ''}
                        ${item.co2 ? `${item.co2 > 0 ? '+' : ''}${fmtNum(item.co2, 2)}🌍 ` : ''}
                        ${item.days ? `${item.days > 0 ? '+' : ''}${fmtNum(item.days, 1)}d ` : ''}
                        ${item.fun ? `${item.fun > 0 ? '+' : ''}${item.fun}⭐` : ''}
                      </span>
                    </li>
                  `).join('')}
                </ul>
              </div>
            </div>
          </div>

          <div class="meme-card-box">
            <div class="meme-svg-wrap">${buildMemeSvg(meme)}</div>
            <div class="meme-caption">
              <h3>${escapeHtml(meme.title)}</h3>
              <p>${escapeHtml(meme.subtitle)}</p>

              <label class="reflection-field">
                <span>✍️ Korte reflectie voor Canvas (optioneel)</span>
                <textarea id="passport-reflection" rows="2" maxlength="320" placeholder="Waarom koos je dit vervoer &amp; verblijf, en wat zou je een klant aan de balie adviseren?"></textarea>
              </label>

              <div class="passport-actions">
                <button id="btn-copy-canvas" type="button" class="btn-dark btn-sm">📋 Kopieer Canvas-rapport</button>
                <button id="btn-dl-png" type="button" class="btn-secondary btn-sm">📥 Download Paspoort (PNG)</button>
                <button id="btn-toggle-report" type="button" class="btn-ghost-sm">👁️ Toon tekst</button>
              </div>
              <div id="canvas-report-fallback" class="report-fallback hidden">
                <small>Selecteer en kopieer met <kbd>Ctrl+C</kbd> / <kbd>⌘C</kbd> als direct kopiëren geblokkeerd is in Canvas:</small>
                <textarea id="canvas-report-text" rows="7" readonly></textarea>
              </div>
            </div>
          </div>
        </div>

        <div class="passport-badges">
          <div class="step-header" style="margin-bottom:10px;">
            <div>
              <span class="step-kicker">Badges deze reis: ${s.badgesEarned.length}${s.badgesNew.length ? ` • <span style="color:var(--roc-red);">${s.badgesNew.length} NIEUW!</span>` : ''}</span>
              <h3 class="step-title" style="font-size:20px;">🏅 Jouw badgecollectie (${Object.keys(getUnlockedBadges()).length}/${(DATA.achievements || []).length})</h3>
            </div>
          </div>
          ${renderBadgeGridHtml(s.badgesEarned, s.badgesNew)}
        </div>

        <div class="passport-actions" style="margin-top:18px;justify-content:space-between;border-top:1px solid var(--roc-border);padding-top:16px;">
          ${isTeam1Of2 ? `
            <button id="btn-next-team" type="button" class="btn-primary btn-lg">
              👥 Geef door aan ${escapeHtml(appState.setup.team2Name)} →
            </button>
          ` : isTeam2Of2 ? `
            <button id="btn-vs-finale" type="button" class="btn-eco btn-lg">
              🏆 Bekijk Team 1 vs Team 2 Winnaar! →
            </button>
          ` : `
            <button id="btn-play-again" type="button" class="btn-primary btn-lg">
              🔄 Nieuwe reis plannen
            </button>
          `}
          <button id="btn-back-home" type="button" class="btn-secondary">🏠 Terug naar startscherm</button>
        </div>
      </section>
    `;

    // Score telt op, daarna klapt de rang-stempel erop
    const countEl = $('#score-count', stage);
    const stampEl = $('#rank-stamp', stage);
    const target = s.totalScore;
    const countDur = Math.min(1800, 600 + target * 0.6);
    const t0 = performance.now();
    let lastTick = 0;
    const countFrame = (now) => {
      if (!countEl.isConnected) return;
      const p = Math.min(1, (now - t0) / countDur);
      const eased = 1 - Math.pow(1 - p, 3);
      countEl.textContent = Math.round(target * eased);
      if (now - lastTick > 90 && p < 1) {
        lastTick = now;
        AUDIO.tick(500 + p * 700);
      }
      if (p < 1) {
        requestAnimationFrame(countFrame);
      } else {
        stampEl.classList.remove('stamp-pending');
        stampEl.classList.add('stamp-in');
        AUDIO.stamp();
        if (s.badgesNew.length) {
          setTimeout(() => AUDIO.badge(), 300);
          setTimeout(() => showToast(`🏅 Nieuwe badge${s.badgesNew.length > 1 ? 's' : ''}: ${s.badgesNew.map(id => {
            const a = DATA.achievements.find(x => x.id === id);
            return a ? `${a.emoji} ${a.title}` : id;
          }).join(', ')}`), 450);
        }
      }
    };
    requestAnimationFrame(countFrame);

    const reflInput = $('#passport-reflection', stage);
    const fallbackWrap = $('#canvas-report-fallback', stage);
    const fallbackArea = $('#canvas-report-text', stage);

    const syncReportText = () => {
      const txt = buildCanvasReportText(s, reflInput ? reflInput.value : '');
      if (fallbackArea) fallbackArea.value = txt;
      return txt;
    };
    reflInput?.addEventListener('input', syncReportText);

    $('#btn-toggle-report', stage)?.addEventListener('click', () => {
      syncReportText();
      fallbackWrap.classList.toggle('hidden');
      if (!fallbackWrap.classList.contains('hidden')) {
        fallbackArea.focus();
        fallbackArea.select();
      }
    });

    $('#btn-copy-canvas', stage).addEventListener('click', () => {
      const txt = syncReportText();
      const showFallback = () => {
        fallbackWrap.classList.remove('hidden');
        fallbackArea.focus();
        fallbackArea.select();
        showToast('📋 Tekst geselecteerd — druk op Ctrl+C / ⌘C om te kopiëren!');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(
          () => showToast('📋 Canvas-rapport gekopieerd! Plak direct in je Canvas-inlevervak.'),
          showFallback
        );
      } else {
        showFallback();
      }
    });

    $('#btn-dl-png', stage).addEventListener('click', () => downloadPassportPng(s));

    $('#btn-back-home', stage).addEventListener('click', () => {
      AUDIO.click();
      renderStartScreen();
    });

    if (isTeam1Of2) {
      $('#btn-next-team', stage).addEventListener('click', () => {
        AUDIO.click();
        renderTeamHandoverScreen(s);
      });
    } else if (isTeam2Of2) {
      $('#btn-vs-finale', stage).addEventListener('click', () => {
        AUDIO.win();
        fireConfetti();
        renderTeamsFinale();
      });
    } else {
      $('#btn-play-again', stage).addEventListener('click', () => {
        AUDIO.travel();
        appState.run = createFreshRun(0);
        updateHud();
        renderStep1Destination();
      });
    }
  }

  /* ---------- 2-TEAMS WISSELSCHERM ---------- */
  function renderTeamHandoverScreen(team1Summary) {
    const stage = $('#game-stage');
    stage.innerHTML = `
      <section class="stage-card handover-card">
        <div class="handover-avatars">
          <span>${team1Summary.avatar}</span>
          <span class="handover-vs">VS</span>
          <span>${appState.setup.avatar2}</span>
        </div>
        <span class="step-kicker">2-Teams Klasbattle • Wissel van team</span>
        <h2 class="step-title">Geef het scherm door aan ${escapeHtml(appState.setup.team2Name)}!</h2>
        <p class="step-subtitle" style="max-width:52ch;margin:0 auto 18px;">
          <strong>${escapeHtml(team1Summary.playerName)}</strong> zette een score neer van
          <strong>${team1Summary.totalScore} punten (Rang ${team1Summary.rank})</strong> in ${escapeHtml(team1Summary.destination)}.
          Kunnen jullie dat verbeteren met dezelfde missie?
        </p>
        <button id="btn-start-team2" type="button" class="btn-primary btn-lg">
          🚀 Start beurt van ${escapeHtml(appState.setup.team2Name)} →
        </button>
      </section>
    `;

    $('#btn-start-team2', stage).addEventListener('click', () => {
      AUDIO.travel();
      appState.currentTeamIndex = 1;
      appState.run = createFreshRun(1);
      updateHud();
      renderStep1Destination();
    });
  }

  /* ---------- 2-TEAMS HEAD-TO-HEAD FINALE ---------- */
  function renderTeamsFinale() {
    const [t1, t2] = appState.teamResults;
    const t1Wins = t1.totalScore > t2.totalScore;
    const tie = t1.totalScore === t2.totalScore;

    const stage = $('#game-stage');
    stage.innerHTML = `
      <section class="stage-card" style="text-align:center;">
        <span class="step-kicker">MBO College Airport • Klasbattle Uitslag</span>
        <h2 class="step-title" style="font-size:30px;">
          ${tie ? '🤝 Gelijkspel!' : `🏆 ${escapeHtml(t1Wins ? t1.playerName : t2.playerName)} wint de Reisbattle!`}
        </h2>
        <p class="step-subtitle">Vergelijk jullie duurzaamheid, budget, Dooms Clock en missieresultaat.</p>

        <div class="vs-grid" style="text-align:left;">
          ${[t1, t2].map((t, idx) => {
            const isWinner = !tie && ((idx === 0 && t1Wins) || (idx === 1 && !t1Wins));
            return `
              <div class="vs-card ${isWinner ? 'winner' : ''}">
                ${isWinner ? '<span class="winner-ribbon">🏆 Winnaar</span>' : ''}
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
                  <div>
                    <div style="font-size:24px;">${t.avatar} <strong>${escapeHtml(t.playerName)}</strong></div>
                    <div style="font-size:13px;color:var(--roc-muted);">${escapeHtml(t.destination)} • ${escapeHtml(t.transport)} • ${escapeHtml(t.stay)}</div>
                  </div>
                  <div class="passport-rank-stamp rank-${t.rank}" style="width:46px;height:46px;font-size:20px;">${t.rank}</div>
                </div>
                <div style="font-family:var(--font-display);font-size:28px;font-weight:900;margin-bottom:10px;">
                  ${t.totalScore} punten
                </div>
                <div class="passport-summary-grid" style="grid-template-columns:repeat(2,1fr);">
                  <div class="p-stat ${t.budget < 0 ? 'bad' : 'good'}"><strong>${fmtEuro(t.budget)}</strong><span>Budget</span></div>
                  <div class="p-stat ${t.earths <= 0 ? 'bad' : 'good'}"><strong>${fmtNum(t.earths, 2)}</strong><span>Aardes</span></div>
                  <div class="p-stat ${t.days <= 0 ? 'bad' : ''}"><strong>${fmtDays(t.days)}</strong><span>Dooms Clock</span></div>
                  <div class="p-stat"><strong>${t.fun} pt</strong><span>Belevenis</span></div>
                </div>
                <div style="margin-top:10px;font-size:13px;font-weight:700;">
                  Missie: ${t.missionDone ? '✅ Gehaald' : '❌ Niet gehaald'} • Quiz: ${t.quizCorrect}/${t.quizTotal}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="passport-actions" style="justify-content:center;">
          <button id="btn-copy-battle" type="button" class="btn-dark">📋 Kopieer Klasuitslag</button>
          <button id="btn-rematch" type="button" class="btn-primary btn-lg">🔄 Rematch spelen</button>
          <button id="btn-finale-home" type="button" class="btn-secondary">🏠 Terug naar startscherm</button>
        </div>
      </section>
    `;

    $('#btn-copy-battle', stage).addEventListener('click', () => {
      const winnerLine = tie ? 'Gelijkspel!' : `Winnaar: ${t1Wins ? t1.playerName : t2.playerName}`;
      const txt = [
        '=== MBO College Airport — Klasbattle Uitslag ===',
        `Missie: ${t1.missionTitle} | ${winnerLine}`,
        `1. ${t1.playerName}: ${t1.totalScore} pt (Rang ${t1.rank}) — ${t1.destination} (${t1.transport}, ${t1.stay}) | Budget ${fmtEuro(t1.budget)} | Aardes ${fmtNum(t1.earths, 2)}`,
        `2. ${t2.playerName}: ${t2.totalScore} pt (Rang ${t2.rank}) — ${t2.destination} (${t2.transport}, ${t2.stay}) | Budget ${fmtEuro(t2.budget)} | Aardes ${fmtNum(t2.earths, 2)}`
      ].join('\n');
      navigator.clipboard?.writeText(txt).then(
        () => showToast('📋 Klasuitslag gekopieerd!'),
        () => showToast('Kopiëren geblokkeerd door browser.')
      );
    });

    $('#btn-rematch', stage).addEventListener('click', () => {
      AUDIO.travel();
      appState.currentTeamIndex = 0;
      appState.teamResults = [];
      appState.run = createFreshRun(0);
      updateHud();
      renderStep1Destination();
    });

    $('#btn-finale-home', stage).addEventListener('click', () => {
      AUDIO.click();
      renderStartScreen();
    });
  }

  /* =========================================================
     MODALS: Gamechanger Workshop & Docent/Canvas Info
     ========================================================= */

  function renderCustomGcList() {
    const list = $('#gc-custom-list');
    updateGcBadge();
    if (!customGamechangers.length) {
      list.innerHTML = `<p style="font-size:13px;color:var(--roc-muted);margin:4px 0;">Nog geen eigen Gamechangers toegevoegd. Voeg er hierboven één toe!</p>`;
      return;
    }
    list.innerHTML = customGamechangers.map(gc => `
      <div class="gc-item">
        <div>
          <strong>${escapeHtml(gc.icon)} ${escapeHtml(gc.title)}</strong>
          <div style="font-size:12px;color:var(--roc-muted);">${escapeHtml(gc.desc)}</div>
          <div style="font-size:11px;font-weight:700;margin-top:3px;">
            €${gc.money >= 0 ? '+' : ''}${gc.money} · ${gc.co2 >= 0 ? '+' : ''}${gc.co2} 🌍 · ${gc.days >= 0 ? '+' : ''}${gc.days}d · ${gc.fun >= 0 ? '+' : ''}${gc.fun}⭐
          </div>
        </div>
        <button type="button" class="btn-ghost-danger" data-del-gc="${gc.id}">Verwijder</button>
      </div>
    `).join('');

    $$('[data-del-gc]', list).forEach(btn => {
      btn.addEventListener('click', () => {
        customGamechangers = customGamechangers.filter(c => c.id !== btn.dataset.delGc);
        saveCustomGamechangers();
        renderCustomGcList();
      });
    });
  }

  function renderTeacherTables() {
    const wrap = $('#teacher-tables-container');
    if (!wrap) return;
    const dests = getActiveDestinations();
    wrap.innerHTML = `
      <h4 style="margin:0 0 6px;">Vervoer (Kosten / CO₂ / Tijd)</h4>
      <table class="data-table">
        <thead><tr><th>Bestemming</th><th>Vervoeropties</th></tr></thead>
        <tbody>
          ${dests.map(d => `
            <tr>
              <td><strong>${d.emoji} ${escapeHtml(d.name)}</strong></td>
              <td>${d.transport.map(t => `${t.emoji} ${t.name}: ${fmtEuro(t.cost)}, ${fmtNum(t.co2, 2)} aarde, ${t.timeLabel}`).join(' · ')}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <h4 style="margin:0 0 6px;">Verblijf &amp; Vermaak</h4>
      <table class="data-table">
        <thead><tr><th>Bestemming</th><th>Camping (0,25)</th><th>Homestay (0,50)</th><th>Local (0,75)</th><th>Luxe Greenkey (0,25)</th><th>Cultuur / Fun / Avontuur</th></tr></thead>
        <tbody>
          ${dests.map(d => `
            <tr>
              <td><strong>${escapeHtml(d.name)}</strong></td>
              <td>${fmtEuro(d.stay.camping.cost)}${d.stay.camping.bikeCost ? ` (🚲 ${fmtEuro(d.stay.camping.bikeCost)})` : ''}</td>
              <td>${fmtEuro(d.stay.homestay.cost)}${d.stay.homestay.bikeCost ? ` (🚲 ${fmtEuro(d.stay.homestay.bikeCost)})` : ''}</td>
              <td>${fmtEuro(d.stay.local.cost)}${d.stay.local.bikeCost ? ` (🚲 ${fmtEuro(d.stay.local.bikeCost)})` : ''}</td>
              <td>${fmtEuro(d.stay.luxe.cost)}</td>
              <td>${fmtEuro(d.entertainment.cultuur.cost)} / ${fmtEuro(d.entertainment.fun.cost)} / ${fmtEuro(d.entertainment.avontuur.cost)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  /* ---------- Wire Global Chrome Controls ---------- */
  function initChrome() {
    $('#btn-sound').addEventListener('click', () => {
      const m = AUDIO.toggleMute();
      $('#sound-icon').textContent = m ? '🔇' : '🔊';
      showToast(m ? '🔇 Geluid uitgeschakeld' : '🔊 Geluid ingeschakeld');
    });

    $('#btn-fullscreen').addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });

    $('#btn-restart-inline').addEventListener('click', () => {
      AUDIO.click();
      renderStartScreen();
    });

    // Modals open/close
    $('#btn-help')?.addEventListener('click', () => {
      AUDIO.click();
      $('#modal-help')?.classList.remove('hidden');
    });

    $('#btn-start-tour')?.addEventListener('click', () => {
      AUDIO.click();
      $('#modal-help')?.classList.add('hidden');
      if (!appState.run) {
        appState.currentTeamIndex = 0;
        appState.teamResults = [];
        appState.run = createFreshRun(0);
        updateHud();
        renderStep1Destination();
      }
      startTour(true);
    });

    $('#btn-gamechangers').addEventListener('click', () => {
      AUDIO.click();
      renderCustomGcList();
      $('#modal-gc').classList.remove('hidden');
    });

    $('#btn-teacher').addEventListener('click', () => {
      AUDIO.click();
      renderTeacherTables();
      $('#modal-teacher').classList.remove('hidden');
    });

    $$('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        $(`#${btn.dataset.closeModal}`).classList.add('hidden');
      });
    });

    $$('.modal-backdrop').forEach(bd => {
      bd.addEventListener('click', e => {
        if (e.target === bd) bd.classList.add('hidden');
      });
    });

    // Info tabs
    $$('.info-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        $$('.info-tab').forEach(t => t.classList.toggle('active', t === tab));
        $$('.tab-content').forEach(c => c.classList.toggle('active', c.id === tab.dataset.tab));
      });
    });

    $('#btn-copy-embed').addEventListener('click', () => {
      const code = $('#canvas-embed-code').textContent;
      navigator.clipboard?.writeText(code).then(
        () => showToast('📋 Canvas iframe-code gekopieerd!'),
        () => showToast('Selecteer en kopieer de code handmatig.')
      );
    });

    // Hall of Fame / badges / stempelboek resetten (docent)
    $('#btn-reset-hof')?.addEventListener('click', () => {
      if (!confirm('Weet je zeker dat je de Hall of Fame op dit apparaat wilt wissen?')) return;
      lsWrite(LS_HOF, []);
      showToast('🗑️ Hall of Fame gewist.');
      if (!appState.run) renderStartScreen();
    });
    $('#btn-reset-badges')?.addEventListener('click', () => {
      if (!confirm('Weet je zeker dat je alle verzamelde badges op dit apparaat wilt wissen?')) return;
      lsWrite(LS_BADGES, {});
      showToast('🗑️ Badges gewist.');
      if (!appState.run) renderStartScreen();
    });
    $('#btn-reset-visited')?.addEventListener('click', () => {
      if (!confirm('Weet je zeker dat je alle bezochte bestemmingen uit het stempelboek wilt wissen?')) return;
      lsWrite(LS_VISITED, {});
      showToast('🗑️ Stempelboek gewist.');
      if (!appState.run) renderStartScreen();
    });

    // Docent verificatiecode-checker
    $('#btn-verify-report')?.addEventListener('click', () => {
      const input = $('#verify-report-input')?.value || '';
      const res = verifyCanvasReportText(input);
      const box = $('#verify-result');
      if (!box) return;
      box.className = `verify-result ${res.ok ? 'is-ok' : 'is-bad'}`;
      box.innerHTML = res.ok
        ? `<strong>✅ Geldige verificatiecode!</strong><p>${escapeHtml(res.detail)}</p>`
        : `<strong>⚠️ Controle mislukt</strong><p>${escapeHtml(res.reason)}</p>`;
      if (res.ok) AUDIO.good(); else AUDIO.bad();
    });
    $('#btn-verify-clear')?.addEventListener('click', () => {
      const inp = $('#verify-report-input');
      const box = $('#verify-result');
      if (inp) inp.value = '';
      if (box) box.className = 'verify-result hidden';
    });

    // Gamechanger Form
    $('#gc-form').addEventListener('submit', e => {
      e.preventDefault();
      const title = $('#gc-title').value.trim();
      const desc = $('#gc-desc').value.trim();
      if (!title || !desc) return;
      customGamechangers.push({
        id: 'custom_' + Date.now().toString(36),
        icon: $('#gc-icon').value,
        title,
        desc,
        money: Number($('#gc-money').value) || 0,
        co2: Number($('#gc-co2').value) || 0,
        days: Number($('#gc-time').value) || 0,
        fun: Number($('#gc-fun').value) || 0
      });
      saveCustomGamechangers();
      renderCustomGcList();
      e.target.reset();
      AUDIO.good();
      showToast(`🃏 "${title}" toegevoegd aan het speldeck!`);
    });

    $('#btn-clear-gc').addEventListener('click', () => {
      customGamechangers = [];
      saveCustomGamechangers();
      renderCustomGcList();
      showToast('Eigen Gamechangers gewist.');
    });

    $('#btn-share-gc').addEventListener('click', () => {
      if (!customGamechangers.length) {
        showToast('Voeg eerst minstens 1 eigen Gamechanger toe!');
        return;
      }
      const encoded = encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(customGamechangers)))));
      const base = window.location.origin === 'null'
        ? 'https://meuwsene-rocva.github.io/Travelgame/'
        : `${window.location.origin}${window.location.pathname}`;
      const shareUrl = `${base}#gc=${encoded}`;
      navigator.clipboard?.writeText(shareUrl).then(
        () => showToast('🔗 Deelbare link met eigen Gamechangers gekopieerd!'),
        () => showToast('Link gegenereerd — gebruik hem als iframe src in Canvas!')
      );
    });
  }

  /* ---------- Sneltoetsen 1-9 + nummer-badges op keuzekaarten ---------- */
  function decorateKeyHints() {
    const cards = $$('#game-stage .choice-card').filter(c => !c.disabled);
    cards.forEach((card, i) => {
      if (i > 9) return; // 1-9 en 0 voor de 10e kaart
      const keyNum = String((i + 1) % 10);
      let hint = card.querySelector(':scope > .key-hint');
      if (!hint) {
        hint = document.createElement('span');
        hint.className = 'key-hint';
        hint.setAttribute('aria-hidden', 'true');
        card.appendChild(hint);
      }
      hint.textContent = keyNum;
      hint.title = `Sneltoets ${keyNum}`;
    });
  }

  function initKeyboard() {
    const stage = $('#game-stage');
    new MutationObserver(() => {
      decorateKeyHints();
      // Nieuw scherm? Scroll terug naar boven (handig op mobiel en in de Canvas-iframe)
      if (window.scrollY > 140) window.scrollTo({ top: 0, behavior: 'smooth' });
    }).observe(stage, { childList: true });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        $$('.modal-backdrop:not(.hidden)').forEach(m => m.classList.add('hidden'));
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) || '';
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || (e.target && e.target.isContentEditable)) return;
      if (e.key === 'Tab' || /^[0-9]$/.test(e.key)) {
        document.body.classList.add('kb-hints');
      }
      if ($$('.modal-backdrop').some(m => !m.classList.contains('hidden'))) return;
      if (!/^[0-9]$/.test(e.key)) return;
      const cards = $$('#game-stage .choice-card').filter(c => !c.disabled);
      const card = cards[e.key === '0' ? 9 : Number(e.key) - 1];
      if (card) {
        e.preventDefault();
        card.classList.add('key-pressed');
        card.click();
      }
    });
  }

  function applyUrlPresets() {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('set') === 'classic') appState.classicOnly = true;
      if (params.get('timer') === 'off' || params.get('relaxed') === '1') {
        appState.setup.relaxedQuiz = true;
      }
      const mode = params.get('mode');
      if (mode === 'solo' || mode === 'teams') appState.mode = mode;
      const mission = params.get('mission');
      if (mission && DATA.missions.some(m => m.id === mission)) {
        appState.setup.missionId = mission;
      }
      const zone = params.get('zone');
      if (zone && DEST_ZONES.some(z => z.id === zone)) {
        appState.destZone = zone;
      }
      if (params.get('autostart') === '1') {
        appState.currentTeamIndex = 0;
        appState.teamResults = [];
        appState.run = createFreshRun(0);
        updateHud();
        renderStep1Destination();
        return true;
      }
    } catch (_) {}
    return false;
  }

  /* ---------- Boot ---------- */
  loadCustomGamechangers();
  initChrome();
  initKeyboard();
  if (!applyUrlPresets()) {
    renderStartScreen();
  }
})();
