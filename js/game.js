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

  /* ---------- Global App State ---------- */
  const appState = {
    mode: 'solo', // 'solo' | 'teams'
    setup: {
      team1Name: 'Team Amsterdam',
      team2Name: 'Team Wereldreizigers',
      avatar1: '🎒',
      avatar2: '🧭',
      dogName: 'Bowie',
      missionId: 'influencer'
    },
    currentTeamIndex: 0, // 0 or 1
    teamResults: [],
    run: null // active player run state
  };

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
      log: []
    };
  }

  /* ---------- Stat Mutation + HUD Juice ---------- */
  function applyDelta({ money = 0, co2 = 0, days = 0, fun = 0, label = '' }) {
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

  function renderStartScreen() {
    appState.run = null;
    appState.teamResults = [];
    appState.currentTeamIndex = 0;
    updateHud();

    const stage = $('#game-stage');
    const s = appState.setup;

    stage.innerHTML = `
      <section class="stage-card">
        <div class="hero-grid">
          <div class="hero-copy">
            <div class="hero-kicker">× ROC van Amsterdam • Interactieve Duurzaamheidsgame</div>
            <h2 class="hero-heading">Plan de slimste reis — <span>red je budget én de planeet.</span></h2>
            <p class="hero-sub">
              Jij start met <strong>€5.000</strong>, <strong>4,0 aardes</strong> aan CO₂-ruimte en <strong>24 dagen</strong> op de Dooms Clock.
              Voltooi je missiekaart, overleef onverwachte Gamechangers en durf jij op de <strong>RED Button</strong> te drukken?
            </p>
            <div class="hero-stats-row">
              <div class="hero-stat">
                <strong>6 Bestemmingen</strong>
                <span>Texel tot Rio &amp; Dubai</span>
              </div>
              <div class="hero-stat">
                <strong>Dilemma's &amp; Kaarten</strong>
                <span>Hondje, Gamechangers &amp; RED</span>
              </div>
              <div class="hero-stat">
                <strong>Canvas-klaar</strong>
                <span>Reispaspoort &amp; 2-Teams</span>
              </div>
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
            `}

            <div class="field">
              <span>Kies avatar ${appState.mode === 'teams' ? '(Team 1)' : ''}</span>
              <div class="avatar-picker">
                ${DATA.avatars.map(a => `
                  <button type="button" class="avatar-opt ${s.avatar1 === a.emoji ? 'selected' : ''}" data-avatar="${a.emoji}" title="${a.label}">
                    ${a.emoji}
                  </button>
                `).join('')}
              </div>
            </div>

            <button id="btn-start-game" type="button" class="btn-primary btn-lg">
              🚀 Start de reis!
            </button>
          </div>
        </div>
      </section>

      <section class="stage-card">
        <div class="step-header" style="margin-bottom: 6px;">
          <div>
            <span class="step-kicker">Kies of trek een missiekaart</span>
            <h2 class="step-title">🎯 Wat is jouw reisdoel?</h2>
            <p class="step-subtitle">Een missie geeft richting en extra eindpunten — zo is er niet één standaard winnende route!</p>
          </div>
          <button id="btn-random-mission" type="button" class="btn-secondary btn-sm">🎲 Verrassingsmissie</button>
        </div>

        <div class="mission-picker-grid">
          ${DATA.missions.map(m => `
            <button type="button" class="mission-card ${s.missionId === m.id ? 'selected' : ''}" data-mission="${m.id}">
              <div class="mission-card-top">
                <span class="mission-card-emoji">${m.emoji}</span>
                <span class="mission-diff">${escapeHtml(m.difficulty)}</span>
              </div>
              <h3>${escapeHtml(m.title)}</h3>
              <p>${escapeHtml(m.desc)}</p>
            </button>
          `).join('')}
        </div>
      </section>
    `;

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
        appState.setup.avatar1 = btn.dataset.avatar;
        $$('.avatar-opt', stage).forEach(b => b.classList.toggle('selected', b === btn));
      });
    });

    $$('.mission-card', stage).forEach(card => {
      card.addEventListener('click', () => {
        AUDIO.click();
        appState.setup.missionId = card.dataset.mission;
        $$('.mission-card', stage).forEach(c => c.classList.toggle('selected', c === card));
      });
    });

    $('#btn-random-mission', stage).addEventListener('click', () => {
      AUDIO.flip();
      const pool = DATA.missions.filter(m => m.id !== 'freeplay');
      const pick = pool[Math.floor(Math.random() * pool.length)];
      appState.setup.missionId = pick.id;
      $$('.mission-card', stage).forEach(c => c.classList.toggle('selected', c.dataset.mission === pick.id));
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
  function renderStep1Destination() {
    const r = appState.run;
    r.step = 1;
    updateHud();

    const stage = $('#game-stage');
    stage.innerHTML = `
      <section class="stage-card">
        <div class="step-header">
          <div>
            <span class="step-kicker">Stap 1 van 6 • Bestemming kiezen</span>
            <h2 class="step-title">Waar gaat de reis naartoe?</h2>
            <p class="step-subtitle">Klik direct op een pin op de wereldkaart of kies een kaart hieronder. Let op je missie-eisen!</p>
          </div>
        </div>
        <div id="map-slot"></div>
      </section>

      <section class="stage-card">
        <div class="choices-grid">
          ${DATA.destinations.map(d => {
            const regionLabel = d.region === 'NL' ? 'Nederland' : d.region === 'EU' ? 'Europa' : 'Buiten Europa';
            const tagCls = d.region === 'NL' ? 'eco' : d.region === 'EU' ? 'blue' : 'warn';
            return `
              <button type="button" class="choice-card" data-dest="${d.id}">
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
          }).join('')}
        </div>
      </section>
    `;

    const selectDest = (destId) => {
      const dest = DATA.destinations.find(d => d.id === destId);
      if (!dest) return;
      AUDIO.coin();
      r.destination = dest;
      applyDelta({
        fun: dest.baseFun,
        label: `Bestemming: ${dest.emoji} ${dest.name}`
      });
      renderStep2Transport();
    };

    MAP.render($('#map-slot', stage), {
      selectedId: null,
      interactive: true,
      onSelect: selectDest
    });

    $$('.choice-card', stage).forEach(card => {
      card.addEventListener('click', () => selectDest(card.dataset.dest));
    });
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
            <p class="step-subtitle">Kies slim tussen snelheid (Dooms Clock), kosten (€) en CO₂-uitstoot (aardes).</p>
          </div>
        </div>
        <div id="map-slot"></div>
      </section>

      <section class="stage-card">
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
      interactive: false
    });

    $$('.choice-card', stage).forEach(card => {
      card.addEventListener('click', () => {
        const t = d.transport.find(x => x.id === card.dataset.transport);
        if (!t) return;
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

    $('#dog-take', stage).addEventListener('click', () => {
      AUDIO.good();
      r.dogWithMe = true;
      applyDelta({
        money: -takeCost,
        co2: -takeCo2,
        days: takeStressDays,
        fun: 18,
        label: `Dilemma: 🐶 ${r.dogName} mee op reis`
      });
      renderStep3Stay();
    });

    $('#dog-hotel', stage).addEventListener('click', () => {
      AUDIO.click();
      r.dogWithMe = false;
      applyDelta({
        money: -hotelCost,
        co2: 0,
        days: 0.5,
        fun: 6,
        label: `Dilemma: 🏨 ${r.dogName} in Hondenhotel`
      });
      renderStep3Stay();
    });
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
        </div>
        <div id="map-slot"></div>
      </section>

      <section class="stage-card">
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
      interactive: false
    });

    $$('.choice-card', stage).forEach(card => {
      card.addEventListener('click', () => {
        const meta = DATA.stayMeta.find(m => m.id === card.dataset.stay);
        const st = d.stay[meta.id];
        const cost = (isBerlinBike && st.bikeCost !== undefined) ? st.bikeCost : st.cost;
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
  function pickGamechanger() {
    // Give custom Gamechangers priority (65% chance when custom cards exist) so students see their cards!
    if (customGamechangers.length > 0 && Math.random() < 0.65) {
      return {
        ...customGamechangers[Math.floor(Math.random() * customGamechangers.length)],
        isCustom: true
      };
    }
    const pool = [...DATA.defaultGamechangers, ...customGamechangers];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return { ...picked, isCustom: customGamechangers.some(c => c.id === picked.id) };
  }

  function renderGamechangerEvent() {
    const r = appState.run;
    r.step = 3.5;
    updateHud();

    const gc = pickGamechanger();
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
                <span class="gc-front-badge">ROCvA Gamechanger</span>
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
            <button id="btn-after-gc" type="button" class="btn-primary btn-lg">Verder naar Vermaak →</button>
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
      renderStep4Entertainment();
    });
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
      card.addEventListener('click', () => {
        const meta = DATA.entertainmentMeta.find(m => m.id === card.dataset.ent);
        const ent = d.entertainment[meta.id];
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
        <div class="red-button-stage">
          <span class="step-kicker">Stap 5 van 6 • Risico-Keuze (Push Your Luck)</span>
          <h2 class="step-title">🚨 De RED Button — Durf je te gokken?</h2>
          <p class="step-subtitle" style="max-width:56ch;">
            Een onbekende <strong>gratis lokale gids</strong> biedt aan om je alle geheime shortcuts van <strong>${escapeHtml(r.destination.name)}</strong> te laten zien.
            Lukt het, dan win je gigantisch veel tijd &amp; punten… maar er is een écht risico op beroving!
          </p>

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

    // Verification code for Canvas submission
    const codeSeed = `${r.playerName}|${r.destination.id}|${r.transport.id}|${r.stay.id}|${r.entertainment.id}|${totalScore}`;
    let hash = 0;
    for (let i = 0; i < codeSeed.length; i++) {
      hash = ((hash << 5) - hash + codeSeed.charCodeAt(i)) | 0;
    }
    const verifyCode = 'ROCVA-' + Math.abs(hash).toString(36).toUpperCase().slice(0, 6);

    const summary = {
      playerName: r.playerName,
      avatar: r.avatar,
      dogName: r.dogName,
      dogWithMe: r.dogWithMe,
      missionTitle: r.mission.title,
      missionDone,
      destination: r.destination.name,
      destRegion: r.destination.region,
      transport: r.transport.name,
      transportId: r.transport.id,
      stay: r.stay.name,
      entertainment: r.entertainment.name,
      budget: r.budget,
      earths: r.earths,
      days: r.days,
      fun: r.fun,
      valid,
      totalScore,
      rank,
      verifyCode,
      log: [...r.log]
    };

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

  function buildCanvasReportText(s) {
    return [
      `=== ROC van Amsterdam — Reisbureau van de Toekomst ===`,
      `Speler/Team: ${s.playerName} (Hondje: ${s.dogName}${s.dogWithMe ? ' — mee op reis' : ' — in hondenhotel'})`,
      `Missie: ${s.missionTitle} (${s.missionDone ? 'GEHAALD' : 'NIET GEHAALD'})`,
      `Keuzes: ${s.destination} | ${s.transport} | ${s.stay} | ${s.entertainment}`,
      `Resultaat: Budget ${fmtEuro(s.budget)} | Aardes ${fmtNum(s.earths, 2)}/4,0 | Dooms Clock ${fmtDays(s.days)} | Belevenis ${s.fun} pt`,
      `Eindscore: ${s.totalScore} punten — Rang ${s.rank} (${s.valid ? 'Geldige reis' : 'Game Over'})`,
      `Verificatiecode: ${s.verifyCode}`
    ].join('\n');
  }

  function downloadPassportPng(s) {
    const c = document.createElement('canvas');
    c.width = 960;
    c.height = 560;
    const ctx = c.getContext('2d');

    // Card background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 960, 560);

    // ROCvA Top banner
    ctx.fillStyle = '#1A1D23';
    ctx.fillRect(0, 0, 960, 108);
    ctx.fillStyle = '#ED1A3B';
    ctx.fillRect(0, 104, 960, 8);

    // XXX block
    ctx.fillStyle = '#ED1A3B';
    ctx.fillRect(32, 22, 46, 62);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 18px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('×', 55, 42);
    ctx.fillText('×', 55, 59);
    ctx.fillText('×', 55, 76);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ED1A3B';
    ctx.font = '800 14px Montserrat, sans-serif';
    ctx.fillText('ROC VAN AMSTERDAM • REISPASPOORT', 96, 44);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 28px Montserrat, sans-serif';
    ctx.fillText(`${s.playerName}  →  ${s.destination}`, 96, 80);

    // Rank Stamp
    ctx.save();
    ctx.translate(860, 56);
    ctx.rotate(-0.14);
    ctx.fillStyle = s.valid ? '#00A66C' : '#ED1A3B';
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.fill();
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
      ctx.fillRect(x, 136, 212, 86);
      ctx.fillStyle = '#5C6470';
      ctx.font = '700 13px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(st.label, x + 16, 164);
      ctx.fillStyle = st.bad ? '#ED1A3B' : '#1A1D23';
      ctx.font = '900 24px Montserrat, sans-serif';
      ctx.fillText(st.val, x + 16, 202);
    });

    // Details
    ctx.fillStyle = '#1A1D23';
    ctx.font = '800 18px Montserrat, sans-serif';
    ctx.fillText(`Missie: ${s.missionTitle} — ${s.missionDone ? 'GEHAALD ✓' : 'NIET GEHAALD'}`, 32, 266);

    ctx.fillStyle = '#2E333D';
    ctx.font = '600 16px sans-serif';
    ctx.fillText(`Vervoer: ${s.transport}   |   Verblijf: ${s.stay}   |   Vermaak: ${s.entertainment}`, 32, 304);
    ctx.fillText(`Hondje: ${s.dogName} (${s.dogWithMe ? 'Mee op reis' : '5★ Hondenhotel Amsterdam'})`, 32, 336);

    // Score bar
    ctx.fillStyle = '#1A1D23';
    ctx.fillRect(32, 376, 896, 86);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 30px Montserrat, sans-serif';
    ctx.fillText(`Eindscore: ${s.totalScore} punten`, 56, 428);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 16px monospace';
    ctx.fillText(`Canvas-code: ${s.verifyCode}`, 904, 426);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#5C6470';
    ctx.font = '600 13px sans-serif';
    ctx.fillText('Reisbureau van de Toekomst — ROC van Amsterdam', 32, 515);

    const link = document.createElement('a');
    link.download = `ROCvA-Reispaspoort-${s.playerName.replace(/\s+/g, '-')}.png`;
    link.href = c.toDataURL('image/png');
    link.click();
    showToast('📥 Reispaspoort gedownload als PNG!');
  }

  function renderPassportScreen(s) {
    const meme = DATA.getMemeForResult(s);
    const isTeam1Of2 = appState.mode === 'teams' && appState.currentTeamIndex === 0;
    const isTeam2Of2 = appState.mode === 'teams' && appState.currentTeamIndex === 1;

    const stage = $('#game-stage');
    stage.innerHTML = `
      <section class="stage-card">
        <div class="passport-grid">
          <div class="passport-book">
            <div class="passport-top">
              <div class="passport-top-left">
                <span style="font-size:28px;">${s.avatar}</span>
                <div>
                  <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#FF8B9D;text-transform:uppercase;">ROC van Amsterdam • Reispaspoort</div>
                  <div style="font-family:var(--font-display);font-size:20px;font-weight:900;">${escapeHtml(s.playerName)} → ${escapeHtml(s.destination)}</div>
                </div>
              </div>
              <div class="passport-rank-stamp rank-${s.rank}" title="Eindrang">${s.rank}</div>
            </div>

            <div class="passport-body">
              <div class="callout-banner ${s.valid ? 'eco' : ''}" style="margin:0;${!s.valid ? 'background:var(--roc-red-soft);border-color:#F5B7C1;border-left-color:var(--roc-red);color:var(--roc-red-deeper);' : ''}">
                <span>${s.valid ? '🏆' : '🚨'}</span>
                <span>
                  <strong>Eindscore: ${s.totalScore} punten</strong> —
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
              <div class="passport-actions">
                <button id="btn-copy-canvas" type="button" class="btn-dark btn-sm">📋 Kopieer Canvas-rapport</button>
                <button id="btn-dl-png" type="button" class="btn-secondary btn-sm">📥 Download Paspoort (PNG)</button>
              </div>
            </div>
          </div>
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

    $('#btn-copy-canvas', stage).addEventListener('click', () => {
      const txt = buildCanvasReportText(s);
      navigator.clipboard?.writeText(txt).then(
        () => showToast('📋 Canvas-rapport gekopieerd! Plak direct in je Canvas-inlevervak.'),
        () => showToast('Kopiëren geblokkeerd — download het PNG-paspoort!')
      );
    });

    $('#btn-dl-png', stage).addEventListener('click', () => downloadPassportPng(s));

    $('#btn-back-home', stage).addEventListener('click', () => {
      AUDIO.click();
      renderStartScreen();
    });

    if (isTeam1Of2) {
      $('#btn-next-team', stage).addEventListener('click', () => {
        AUDIO.travel();
        appState.currentTeamIndex = 1;
        appState.run = createFreshRun(1);
        updateHud();
        renderStep1Destination();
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

  /* ---------- 2-TEAMS HEAD-TO-HEAD FINALE ---------- */
  function renderTeamsFinale() {
    const [t1, t2] = appState.teamResults;
    const t1Wins = t1.totalScore > t2.totalScore;
    const tie = t1.totalScore === t2.totalScore;

    const stage = $('#game-stage');
    stage.innerHTML = `
      <section class="stage-card" style="text-align:center;">
        <span class="step-kicker">ROC van Amsterdam • Klasbattle Uitslag</span>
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
                  Missie: ${t.missionDone ? '✅ Gehaald' : '❌ Niet gehaald'}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="passport-actions" style="justify-content:center;">
          <button id="btn-rematch" type="button" class="btn-primary btn-lg">🔄 Rematch spelen</button>
          <button id="btn-finale-home" type="button" class="btn-secondary">🏠 Terug naar startscherm</button>
        </div>
      </section>
    `;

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
    const dests = DATA.destinations;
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

  /* ---------- Boot ---------- */
  loadCustomGamechangers();
  initChrome();
  renderStartScreen();
})();
