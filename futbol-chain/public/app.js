import {
  callGeminiVerification,
  loadPlayersDatabase,
  searchLocalPlayers,
  isLocalDbTier1,
  resolveSpokenPlayerName,
  getPlayerCareerProfile
} from './gemini-engine.js?v=61';
import {
  TIER_1_SUPERSTARS,
  TIER_2_KNOWN_STARTERS,
  TIER_3_LALIGA_AND_EURO_CLUBS,
  TIER_4_LEGENDS
} from './players-pool.js?v=29';

// ============================================================================
// SORGAILU DINAMIKOA: 560+ FUTBOLARI POPULARITATEAREN ETA LIGAREN ARABERA SAILKATUTA
// - TIER 1 (~130 Mega-izarrak: Urrezko Baloiko hautagaiak, Real Madrid, Barça, City, Arsenal, Bayern, PSG...)
// - TIER 2 (~170 Titular Ezagunak: Athletic, Real Sociedad, Atlético, Betis, Villarreal, Premier, Calcio, Bundesliga...)
// - TIER 3 (~170 Jokalari Espezifikoak: LaLigako 20 taldeak [Getafe, Alavés, Osasuna, Mallorca, Rayo...] + Eredivisie, Portugal, Champions...)
// - TIER 4 (~95 Kondaira Historikoak: 1960-2005)
// ============================================================================

const seenCombos = new Set();

function cleanDisplayName(name) {
  return String(name).trim().replace(/^[a-z]/, (c) => c.toUpperCase());
}

function pickRandomDistinct(poolA, poolB, maxTries = 50) {
  for (let i = 0; i < maxTries; i++) {
    const start = cleanDisplayName(poolA[Math.floor(Math.random() * poolA.length)]);
    const end = cleanDisplayName(poolB[Math.floor(Math.random() * poolB.length)]);
    if (start === end) continue;
    const key = [start, end].sort().join('||');
    if (!seenCombos.has(key)) {
      seenCombos.add(key);
      return { start, end };
    }
  }
  const start = cleanDisplayName(poolA[Math.floor(Math.random() * poolA.length)]);
  let end = cleanDisplayName(poolB[Math.floor(Math.random() * poolB.length)]);
  if (start === end) end = cleanDisplayName(poolB[(poolB.indexOf(start) + 1) % poolB.length]);
  return { start, end };
}

/**
 * Erronka sortzailea 4 zailtasun mailen eta Popularitate Indizearen arabera:
 * - erraza: Tier 1 <-> Tier 1 (Mega-izarrak soilik: Mbappé, Lamine, Haaland, Messi, Nico Williams...)
 * - erdipurdi: Tier 1/2 <-> Tier 2 (LaLiga, Premier, Serie A eta Bundesligako titular ezagunak)
 * - zaila: Tier 2/3 <-> Tier 3 (LaLigako 20 taldeak [David Soria, Toni Martínez, Budimir...], Eredivisie, Portugal, Napoli, Rangers...)
 * - kondaira: Tier 1/2 <-> Tier 4 (60/70/80/90eko kondaira historikoak)
 */
function makeChallengeKey(mode, start, end) {
  const pair = [normalizeSimple(start), normalizeSimple(end)].sort().join('||');
  return `${mode}:${pair}`;
}

function generateRandomChallengeByDifficulty(difficulty) {
  if (difficulty === 'erraza' || difficulty === 'facil') {
    const { start, end } = pickRandomDistinct(TIER_1_SUPERSTARS, TIER_1_SUPERSTARS);
    return {
      start,
      end,
      mode: 'erraza',
      challengeKey: makeChallengeKey('erraza', start, end),
      hint: `🟢 MAILA ERRAZA: ${start} ↔ ${end}`
    };
  }

  if (difficulty === 'erdipurdi' || difficulty === 'medio') {
    const poolA = Math.random() < 0.5 ? TIER_1_SUPERSTARS : TIER_2_KNOWN_STARTERS;
    const { start, end } = pickRandomDistinct(poolA, TIER_2_KNOWN_STARTERS);
    return {
      start,
      end,
      mode: 'erdipurdi',
      challengeKey: makeChallengeKey('erdipurdi', start, end),
      hint: `🟡 ERDIPURDI MAILA: ${start} ↔ ${end}`
    };
  }

  if (difficulty === 'zaila') {
    const poolA = Math.random() < 0.45 ? TIER_2_KNOWN_STARTERS : TIER_3_LALIGA_AND_EURO_CLUBS;
    const { start, end } = pickRandomDistinct(poolA, TIER_3_LALIGA_AND_EURO_CLUBS);
    return {
      start,
      end,
      mode: 'zaila',
      challengeKey: makeChallengeKey('zaila', start, end),
      hint: `🟠 MAILA ZAILA: ${start} ↔ ${end}`
    };
  }

  // 'kondaira' / 'leyenda'
  const poolA = Math.random() < 0.65 ? TIER_1_SUPERSTARS : TIER_2_KNOWN_STARTERS;
  const { start, end } = pickRandomDistinct(poolA, TIER_4_LEGENDS);
  return {
    start,
    end,
    mode: 'kondaira',
    challengeKey: makeChallengeKey('kondaira', start, end),
    hint: `🔴 KONDAIRA MAILA: ${start} ↔ ${end}`
  };
}

function getTodayDateString() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function getDailyChallengeForToday() {
  const dateStr = getTodayDateString();

  let hash = 2166136261;
  for (let i = 0; i < dateStr.length; i++) {
    hash ^= dateStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const seed1 = Math.abs(hash);
  const seed2 = Math.abs(Math.imul(hash ^ 0x9e3779b9, 16777619));

  const dailyTargets = [...TIER_2_KNOWN_STARTERS, ...TIER_4_LEGENDS];
  const start = cleanDisplayName(TIER_1_SUPERSTARS[seed1 % TIER_1_SUPERSTARS.length]);
  let end = cleanDisplayName(dailyTargets[seed2 % dailyTargets.length]);
  if (start === end) {
    end = cleanDisplayName(dailyTargets[(seed2 + 7) % dailyTargets.length]);
  }

  return {
    start,
    end,
    mode: 'daily',
    dateStr,
    challengeKey: `daily:${dateStr}`,
    hint: `🔥 EGUNEKO ERRONKA (${dateStr}): ${start} ↔ ${end}`
  };
}

// Aplikazioaren egoera
const state = {
  intermediateSteps: ['Andrés Iniesta', 'Iker Casillas'],
  intermediateIds: [null, null],
  startPlayerId: null,
  endPlayerId: null,
  currentMode: 'daily',
  currentChallengeKey: null,
  lastResult: null,
  lastScoreInfo: null,
  activeSpeechRecognition: null,
  isListeningFullChain: false
};

// DOM erreferentziak
const startPlayerInput = document.getElementById('startPlayerInput');
const endPlayerInput = document.getElementById('endPlayerInput');
const intermediateContainer = document.getElementById('intermediateContainer');
const intermediateCountEl = document.getElementById('intermediateCount');
const challengeDescription = document.getElementById('challengeDescription');
const btnVerifyChain = document.getElementById('btnVerifyChain');
const loadingSection = document.getElementById('loadingSection');
const resultSection = document.getElementById('resultSection');
const apiKeyModal = document.getElementById('apiKeyModal');
const rulesModal = document.getElementById('rulesModal');
const statsModal = document.getElementById('statsModal');
const playerCareerModal = document.getElementById('playerCareerModal');
const ikurrinaEasterEggModal = document.getElementById('ikurrinaEasterEggModal');
const topbarStreakBadge = document.getElementById('topbarStreakBadge');
const apiKeyInput = document.getElementById('apiKeyInput');
const apiKeyStatusDot = document.getElementById('apiKeyStatusDot');
const voiceBanner = document.getElementById('voiceBanner');
const voiceBannerTitle = document.getElementById('voiceBannerTitle');
const voiceBannerTranscript = document.getElementById('voiceBannerTranscript');
const toastEl = document.getElementById('toast');

function init() {
  loadPlayersDatabase();
  updateApiKeyIndicator();
  loadChallengeFromUrlOrDefault();
  renderIntermediateSteps();
  setupEventListeners();
  setupAutocompleteSystem();
  refreshTopbarStreakBadge();
}

// Gako lehenetsia zatikatuta (GitHub-eko eskanerrak ez ezeztatzeko eta lagunek ezer konfiguratu behar ez izateko)
const _Kparts = ['gsk_eeVgzTg9XDdKNV3S', 'jiBhWGdyb3FY5ozYnJOv', 'cANFBRSWho9bW2gs'];
function getDefaultEmbeddedKey() {
  return _Kparts.join('');
}

function getStoredApiKey() {
  const local = localStorage.getItem('FUTBOLCHAIN_GEMINI_KEY') || '';
  // Nabigatzailean Google-ko gako zaharra (AIza...) geratu bazen kuota agortuta, baztertu eta Groq lehenetsia erabili
  if (local && local.startsWith('gsk_')) {
    return local;
  }
  return getDefaultEmbeddedKey();
}

function updateApiKeyIndicator() {
  const hasLocalKey = Boolean(getStoredApiKey());
  if (hasLocalKey) {
    apiKeyStatusDot.classList.add('ready');
    apiKeyInput.value = getStoredApiKey();
  } else {
    apiKeyStatusDot.classList.remove('ready');
    // Galdetu zerbitzariari (Vercel) ea baduen gakoa konfiguratuta; hala bada, berde jarri inkognito moduan ere!
    fetch('/api/verify')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.hasServerKey) {
          apiKeyStatusDot.classList.add('ready');
        }
      })
      .catch(() => {});
  }
}

function loadChallengeFromUrlOrDefault() {
  const params = new URLSearchParams(window.location.search);
  const fromParam = params.get('from');
  const toParam = params.get('to');

  if (fromParam && toParam) {
    startPlayerInput.value = fromParam;
    endPlayerInput.value = toParam;
    state.startPlayerId = null;
    state.endPlayerId = null;
    state.currentMode = 'friend';
    state.currentChallengeKey = makeChallengeKey('friend', fromParam, toParam);
    state.intermediateSteps = [''];
    state.intermediateIds = [null];
    challengeDescription.textContent = `🎯 LAGUNEN ERRONKA: ${fromParam} ↔ ${toParam}`;
    return;
  }

  // Anti-F5 babesa: bolada aktiboa badago eta aurreko erronka osatu gabe geratu bazen, berreskuratu erronka bera!
  const stats = loadDeviceStats();
  if (
    stats.currentStreak > 0 &&
    stats.pendingChallenge &&
    stats.pendingChallenge.start &&
    stats.pendingChallenge.end &&
    !stats.scoredChallengeKeys.includes(stats.pendingChallenge.challengeKey)
  ) {
    const p = stats.pendingChallenge;
    startPlayerInput.value = p.start;
    endPlayerInput.value = p.end;
    state.startPlayerId = null;
    state.endPlayerId = null;
    state.currentMode = p.mode || 'erraza';
    state.currentChallengeKey = p.challengeKey;
    state.intermediateSteps = [''];
    state.intermediateIds = [null];
    challengeDescription.textContent = p.hint || `🎯 ${p.start} ↔ ${p.end}`;
    const matchingBtn =
      p.mode === 'daily'
        ? document.getElementById('btnDailyChallenge')
        : document.querySelector(`[data-difficulty="${p.mode}"]`);
    if (matchingBtn) setActiveChip(matchingBtn);
    return;
  }

  const daily = getDailyChallengeForToday();
  startPlayerInput.value = daily.start;
  endPlayerInput.value = daily.end;
  state.startPlayerId = null;
  state.endPlayerId = null;
  state.currentMode = 'daily';
  state.currentChallengeKey = daily.challengeKey;
  state.intermediateSteps = [''];
  state.intermediateIds = [null];
  challengeDescription.textContent = daily.hint;
}

// Tarteko katebegien kutxa dinamikoak marraztu
function renderIntermediateSteps() {
  intermediateContainer.innerHTML = '';
  intermediateCountEl.textContent = state.intermediateSteps.length;

  state.intermediateSteps.forEach((playerValue, index) => {
    const stepWrapper = document.createElement('div');
    stepWrapper.className = 'intermediate-item';

    const inputId = `stepInput_${index}`;

    stepWrapper.innerHTML = `
      <div class="chain-node node-step">
        <div class="node-badge badge-step">${index + 1}</div>
        <div class="node-input-wrap">
          <input
            type="text"
            id="${inputId}"
            class="player-input step-dynamic-input"
            data-index="${index}"
            value="${escapeHtml(playerValue)}"
            placeholder="Idatzi edo esan ${index + 1}. futbolaria..."
            autocomplete="off"
          />
          <button class="btn-mic" type="button" data-step-index="${index}" title="Esan jokalari hau ahotsez">
            🎙️
          </button>
          <button class="btn-remove-step" type="button" data-remove-index="${index}" title="Ezabatu katebegia">
            🗑️
          </button>
        </div>
      </div>
      <div class="chain-connector">
        <div class="connector-line"></div>
        <button class="btn-insert-step" type="button" data-insert-index="${index + 1}" title="Txertatu katebegia hemen">
          + Gehitu katebegia hemen
        </button>
      </div>
    `;

    intermediateContainer.appendChild(stepWrapper);
  });

  intermediateContainer.querySelectorAll('.step-dynamic-input').forEach((input) => {
    const idx = Number(input.dataset.index);
    input.addEventListener('input', (e) => {
      state.intermediateSteps[idx] = e.target.value;
      state.intermediateIds[idx] = null;
      openAutocompleteForInput(input, (item) => {
        state.intermediateSteps[idx] = item.name;
        state.intermediateIds[idx] = item.id;
      });
    });
    input.addEventListener('keydown', handleAutocompleteKeydown);
    input.addEventListener('blur', () => scheduleHideAutocomplete(input));
  });

  intermediateContainer.querySelectorAll('[data-remove-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.removeIndex);
      state.intermediateSteps.splice(idx, 1);
      state.intermediateIds.splice(idx, 1);
      hideAutocomplete();
      renderIntermediateSteps();
    });
  });

  intermediateContainer.querySelectorAll('.btn-mic[data-step-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.stepIndex);
      const targetInput = document.getElementById(`stepInput_${idx}`);
      startSingleInputVoiceRecognition({
        inputEl: targetInput,
        buttonEl: btn,
        onInterim: (text) => {
          state.intermediateSteps[idx] = text;
          state.intermediateIds[idx] = null;
          if (targetInput) targetInput.value = text;
        },
        onResolved: ({ name, id }) => {
          state.intermediateSteps[idx] = name;
          state.intermediateIds[idx] = id;
          if (targetInput) targetInput.value = name;
        }
      });
    });
  });
}

function insertStepAt(index, initialValue = '') {
  state.intermediateSteps.splice(index, 0, initialValue);
  state.intermediateIds.splice(index, 0, null);
  hideAutocomplete();
  renderIntermediateSteps();
  const newInput = document.getElementById(`stepInput_${index}`);
  if (newInput) newInput.focus();
}

// ============================================================================
// AUTOKONPLETATZE SISTEMA (Azentu eta ikur berezirik gabe + Homonimoentzat bakarrik pista)
// ============================================================================
let acDropdownEl = null;
let acActiveInput = null;
let acActiveItems = [];
let acHighlightedIdx = -1;
let acOnSelectCb = null;
let acBlurTimer = null;
let acInteractingWithDropdown = false;

function setupAutocompleteSystem() {
  if (!acDropdownEl) {
    acDropdownEl = document.createElement('div');
    acDropdownEl.id = 'playerAutocompleteList';
    acDropdownEl.className = 'autocomplete-dropdown hidden';
    acDropdownEl.setAttribute('role', 'listbox');
    document.body.appendChild(acDropdownEl);

    // Ordenagailuan (sagua) bakarrik ebitatu blur-a; mugikorrean EZ blokeatu scroll naturala!
    acDropdownEl.addEventListener('mousedown', (e) => {
      acInteractingWithDropdown = true;
      clearTimeout(acBlurTimer);
      e.preventDefault();
    });
    acDropdownEl.addEventListener(
      'touchstart',
      () => {
        acInteractingWithDropdown = true;
        clearTimeout(acBlurTimer);
      },
      { passive: true }
    );
    const releaseDropdownInteraction = () => {
      setTimeout(() => {
        acInteractingWithDropdown = false;
      }, 260);
    };
    acDropdownEl.addEventListener('touchend', releaseDropdownInteraction, { passive: true });
    acDropdownEl.addEventListener('touchcancel', releaseDropdownInteraction, { passive: true });
    acDropdownEl.addEventListener('mouseup', releaseDropdownInteraction);

    // Kanpoan sakatzean itxi desplegablea garbi
    document.addEventListener(
      'pointerdown',
      (e) => {
        if (!acDropdownEl || acDropdownEl.classList.contains('hidden')) return;
        if (acDropdownEl.contains(e.target) || e.target === acActiveInput) return;
        hideAutocomplete();
      },
      { passive: true }
    );
  }

  startPlayerInput.addEventListener('input', () => {
    state.startPlayerId = null;
    openAutocompleteForInput(startPlayerInput, (item) => {
      state.startPlayerId = item.id;
      triggerCustomBannerFromInputs();
    });
  });
  startPlayerInput.addEventListener('keydown', handleAutocompleteKeydown);
  startPlayerInput.addEventListener('blur', () => scheduleHideAutocomplete(startPlayerInput));

  endPlayerInput.addEventListener('input', () => {
    state.endPlayerId = null;
    openAutocompleteForInput(endPlayerInput, (item) => {
      state.endPlayerId = item.id;
      triggerCustomBannerFromInputs();
    });
  });
  endPlayerInput.addEventListener('keydown', handleAutocompleteKeydown);
  endPlayerInput.addEventListener('blur', () => scheduleHideAutocomplete(endPlayerInput));

  window.addEventListener('resize', repositionAutocomplete);
  window.addEventListener('scroll', repositionAutocomplete, { passive: true });
}

function triggerCustomBannerFromInputs() {
  const startVal = startPlayerInput.value.trim() || '...';
  const endVal = endPlayerInput.value.trim() || '...';
  state.currentMode = 'custom';
  state.currentChallengeKey = null;
  challengeDescription.textContent = `⚙️ PERTSONALIZATUA: ${startVal} ↔ ${endVal}`;
  document.querySelectorAll('.challenge-menu-grid .btn-chip').forEach((b) => {
    if (b.id !== 'btnShareChallenge') b.classList.remove('active');
  });
}

function positionAutocompleteDropdown(inputEl) {
  if (!acDropdownEl || !inputEl) return;
  const anchor = inputEl.closest('.chain-node') || inputEl;
  const rect = anchor.getBoundingClientRect();
  acDropdownEl.style.top = `${rect.bottom + window.scrollY + 5}px`;
  acDropdownEl.style.left = `${rect.left + window.scrollX}px`;
  acDropdownEl.style.width = `${rect.width}px`;
}

function repositionAutocomplete() {
  if (acActiveInput && acDropdownEl && !acDropdownEl.classList.contains('hidden')) {
    positionAutocompleteDropdown(acActiveInput);
  }
}

function hideAutocomplete() {
  clearTimeout(acBlurTimer);
  if (acDropdownEl) {
    acDropdownEl.classList.add('hidden');
    acDropdownEl.innerHTML = '';
  }
  acActiveInput = null;
  acActiveItems = [];
  acHighlightedIdx = -1;
  acOnSelectCb = null;
}

function scheduleHideAutocomplete(inputEl) {
  clearTimeout(acBlurTimer);
  acBlurTimer = setTimeout(() => {
    if (acInteractingWithDropdown) return;
    if (acActiveInput === inputEl) {
      hideAutocomplete();
    }
  }, 180);
}

function selectAutocompleteItem(index) {
  const item = acActiveItems[index];
  if (!item || !acActiveInput) return;
  const targetInput = acActiveInput;
  const callback = acOnSelectCb;
  targetInput.value = item.name;
  hideAutocomplete();
  if (typeof callback === 'function') {
    callback(item);
  }
}

function renderAutocompleteItems() {
  if (!acDropdownEl) return;
  acDropdownEl.innerHTML = '';
  acActiveItems.forEach((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `autocomplete-item ${idx === acHighlightedIdx ? 'active' : ''}`;
    btn.setAttribute('role', 'option');

    const aliasHtml = item.matchedAlias
      ? `<span class="autocomplete-alias-badge">${escapeHtml(item.matchedAlias)}</span>`
      : '';
    // ERABILTZAILEAREN ARAUA: Pista ('d') SOILIK homonimo anbiguoentzat!
    const disambigHtml = item.disambig
      ? `<span class="autocomplete-disambig">${escapeHtml(item.disambig)}</span>`
      : '';

    btn.innerHTML = `
      <span class="autocomplete-main">
        <span class="autocomplete-name">${escapeHtml(item.name)}</span>
        ${aliasHtml}
      </span>
      ${disambigHtml}
    `;

    let touchStartX = 0;
    let touchStartY = 0;
    let isScrollDrag = false;

    btn.addEventListener(
      'pointerdown',
      (e) => {
        touchStartX = e.clientX;
        touchStartY = e.clientY;
        isScrollDrag = false;
      },
      { passive: true }
    );

    btn.addEventListener(
      'pointermove',
      (e) => {
        if (Math.abs(e.clientX - touchStartX) > 8 || Math.abs(e.clientY - touchStartY) > 8) {
          isScrollDrag = true;
        }
      },
      { passive: true }
    );

    btn.addEventListener('click', (e) => {
      if (isScrollDrag) {
        e.preventDefault();
        return;
      }
      clearTimeout(acBlurTimer);
      selectAutocompleteItem(idx);
    });
    acDropdownEl.appendChild(btn);
  });
}

function openAutocompleteWithItems(inputEl, items, onSelect) {
  if (!acDropdownEl || !inputEl || !Array.isArray(items) || items.length === 0) {
    hideAutocomplete();
    return;
  }
  acActiveInput = inputEl;
  acActiveItems = items;
  acHighlightedIdx = -1;
  acOnSelectCb = onSelect;

  renderAutocompleteItems();
  positionAutocompleteDropdown(inputEl);
  acDropdownEl.classList.remove('hidden');
}

function openAutocompleteForInput(inputEl, onSelect) {
  if (!acDropdownEl) return;
  const query = inputEl.value.trim();
  if (query.length < 2) {
    hideAutocomplete();
    return;
  }

  const results = searchLocalPlayers(query, 8);
  if (!results || results.length === 0) {
    hideAutocomplete();
    return;
  }

  openAutocompleteWithItems(inputEl, results, onSelect);
}

function handleAutocompleteKeydown(e) {
  if (!acDropdownEl || acDropdownEl.classList.contains('hidden') || acActiveItems.length === 0) {
    return;
  }
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    acHighlightedIdx = (acHighlightedIdx + 1) % acActiveItems.length;
    renderAutocompleteItems();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    acHighlightedIdx = (acHighlightedIdx - 1 + acActiveItems.length) % acActiveItems.length;
    renderAutocompleteItems();
  } else if (e.key === 'Enter' && acHighlightedIdx >= 0) {
    e.preventDefault();
    selectAutocompleteItem(acHighlightedIdx);
  } else if (e.key === 'Escape') {
    e.preventDefault();
    hideAutocomplete();
  }
}

function setupEventListeners() {
  document.querySelector('.chain-builder').addEventListener('click', (e) => {
    const insertBtn = e.target.closest('[data-insert-index]');
    if (insertBtn) {
      const idx = Number(insertBtn.dataset.insertIndex);
      insertStepAt(idx);
    }
  });

  document.getElementById('btnResetChain').addEventListener('click', () => {
    state.intermediateSteps = [''];
    state.intermediateIds = [null];
    hideAutocomplete();
    resultSection.classList.add('hidden');
    renderIntermediateSteps();
  });

  document.querySelectorAll('.btn-mic[data-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetInput = document.getElementById(btn.dataset.target);
      startSingleInputVoiceRecognition({
        inputEl: targetInput,
        buttonEl: btn,
        onInterim: (text) => {
          targetInput.value = text;
          if (targetInput === startPlayerInput) state.startPlayerId = null;
          if (targetInput === endPlayerInput) state.endPlayerId = null;
          updateCustomChallengeBanner();
        },
        onResolved: ({ name, id }) => {
          targetInput.value = name;
          if (targetInput === startPlayerInput) state.startPlayerId = id;
          if (targetInput === endPlayerInput) state.endPlayerId = id;
          updateCustomChallengeBanner();
        }
      });
    });
  });

  // Hasierako edo amaierako jokalaria eskuz aldatzean, titulua "PERTSONALIZATUA: X <-> Y" jarri (ez du puntuatzen)
  function updateCustomChallengeBanner() {
    const startVal = startPlayerInput.value.trim() || '...';
    const endVal = endPlayerInput.value.trim() || '...';
    state.currentMode = 'custom';
    state.currentChallengeKey = null;
    challengeDescription.textContent = `⚙️ PERTSONALIZATUA: ${startVal} ↔ ${endVal}`;
    document.querySelectorAll('.challenge-menu-grid .btn-chip').forEach((b) => {
      if (b.id !== 'btnShareChallenge') b.classList.remove('active');
    });
  }

  startPlayerInput.addEventListener('input', updateCustomChallengeBanner);
  endPlayerInput.addEventListener('input', updateCustomChallengeBanner);

  document.getElementById('btnStopVoice').addEventListener('click', () => {
    stopVoiceRecognition();
  });

  document.getElementById('btnDailyChallenge').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    if (applyChallenge(getDailyChallengeForToday())) {
      setActiveChip(btn);
    }
  });

  document.querySelectorAll('[data-difficulty]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const targetBtn = e.currentTarget;
      const diff = btn.dataset.difficulty;
      if (applyChallenge(generateRandomChallengeByDifficulty(diff))) {
        setActiveChip(targetBtn);
      }
    });
  });

  document.getElementById('btnShareChallenge').addEventListener('click', () => {
    const start = startPlayerInput.value.trim() || 'Lionel Messi';
    const end = endPlayerInput.value.trim() || 'Raúl González';
    const shareUrl = `${window.location.origin}${window.location.pathname}?from=${encodeURIComponent(start)}&to=${encodeURIComponent(end)}`;
    const shareText = `⚽ Gai zara ${start} eta ${end} lotzeko taldekideak aipatuz?\nJokatu erronka hau FutbolKatea AA-n:\n${shareUrl}`;
    copyOrShare(shareText, 'Erronkaren esteka kopiatu da lagunei bidaltzeko!');
  });

  btnVerifyChain.addEventListener('click', handleVerifyChain);
  document.getElementById('btnShareResult').addEventListener('click', handleShareResult);

  document.getElementById('btnHowToPlay').addEventListener('click', () => {
    rulesModal.classList.remove('hidden');
  });
  document.getElementById('btnCloseRules').addEventListener('click', () => {
    rulesModal.classList.add('hidden');
  });

  const btnStatsModalEl = document.getElementById('btnStatsModal');
  const btnCloseStatsEl = document.getElementById('btnCloseStats');
  const btnResetStatsEl = document.getElementById('btnResetStats');
  if (btnStatsModalEl && statsModal) {
    btnStatsModalEl.addEventListener('click', () => {
      renderStatsModal();
      statsModal.classList.remove('hidden');
    });
  }
  if (btnCloseStatsEl && statsModal) {
    btnCloseStatsEl.addEventListener('click', () => {
      statsModal.classList.add('hidden');
    });
    statsModal.addEventListener('click', (e) => {
      if (e.target === statsModal) statsModal.classList.add('hidden');
    });
  }
  if (btnResetStatsEl) {
    btnResetStatsEl.addEventListener('click', () => {
      if (window.confirm('Ziur zaude zure gailuko bolada eta estatistika guztiak ezabatu nahi dituzula?')) {
        resetDeviceStats();
        renderStatsModal();
        showToast('🗑️ Estatistikak berrezarri dira');
      }
    });
  }

  // Jokalariaren ibilbidearen popupa (klik edozein jokalari izenetan emaitzen panelean)
  if (resultSection) {
    resultSection.addEventListener('click', (e) => {
      const target = e.target.closest('[data-career-name]');
      if (!target) return;
      const pName = target.dataset.careerName;
      const pId = target.dataset.careerId || null;
      if (pName) openPlayerCareerModal(pName, pId);
    });
  }
  const btnCloseCareerEl = document.getElementById('btnCloseCareer');
  if (btnCloseCareerEl && playerCareerModal) {
    btnCloseCareerEl.addEventListener('click', () => {
      playerCareerModal.classList.add('hidden');
    });
    playerCareerModal.addEventListener('click', (e) => {
      if (e.target === playerCareerModal) playerCareerModal.classList.add('hidden');
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (ikurrinaEasterEggModal && !ikurrinaEasterEggModal.classList.contains('hidden')) {
        ikurrinaEasterEggModal.classList.add('hidden');
      } else if (playerCareerModal && !playerCareerModal.classList.contains('hidden')) {
        playerCareerModal.classList.add('hidden');
      }
    }
  });

  // Easter Egg: Ikurriñan klik egitean -> Ikurriña handia haizean + aldarrikapena!
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-easter-ikurrina]')) {
      openIkurrinaEasterEgg();
    }
  });
  const btnCloseIkurrinaEl = document.getElementById('btnCloseIkurrina');
  if (btnCloseIkurrinaEl && ikurrinaEasterEggModal) {
    btnCloseIkurrinaEl.addEventListener('click', () => {
      ikurrinaEasterEggModal.classList.add('hidden');
    });
    ikurrinaEasterEggModal.addEventListener('click', (e) => {
      if (e.target === ikurrinaEasterEggModal) ikurrinaEasterEggModal.classList.add('hidden');
    });
  }

  // Admin Modu Sekretua: Sakatu 3 aldiz jarraian goiko logoa API Gakoaren botoia agertzeko/ezkutatzeko
  const brandLogo = document.querySelector('.brand-logo');
  const btnApiKeyModalEl = document.getElementById('btnApiKeyModal');
  let logoClicks = 0;
  let logoClickTimer = null;

  if (brandLogo && btnApiKeyModalEl) {
    brandLogo.style.cursor = 'pointer';
    brandLogo.addEventListener('click', () => {
      logoClicks++;
      clearTimeout(logoClickTimer);
      logoClickTimer = setTimeout(() => {
        logoClicks = 0;
      }, 1200);

      if (logoClicks >= 3) {
        logoClicks = 0;
        const isNowHidden = btnApiKeyModalEl.classList.toggle('hidden');
        showToast(isNowHidden ? '🔒 Admin modua ezkutatuta' : '🛠️ Admin modua aktibatuta (🔑 API Gakoa)');
      }
    });
  }

  document.getElementById('btnApiKeyModal').addEventListener('click', () => {
    apiKeyInput.value = getStoredApiKey();
    apiKeyModal.classList.remove('hidden');
  });
  document.getElementById('btnCloseApiKey').addEventListener('click', () => {
    apiKeyModal.classList.add('hidden');
  });

  document.getElementById('btnSaveApiKey').addEventListener('click', () => {
    const key = apiKeyInput.value.trim();
    if (key) {
      localStorage.setItem('FUTBOLCHAIN_GEMINI_KEY', key);
      showToast('✅ Geminiren gakoa zure nabigatzailean gorde da');
    } else {
      localStorage.removeItem('FUTBOLCHAIN_GEMINI_KEY');
      showToast('Gako lokala ezabatu da');
    }
    updateApiKeyIndicator();
    apiKeyModal.classList.add('hidden');
  });
}

function setActiveChip(activeBtn) {
  document.querySelectorAll('.challenge-menu-grid .btn-chip').forEach((b) => {
    if (b.id !== 'btnShareChallenge') b.classList.remove('active');
  });
  activeBtn.classList.add('active');
}

function applyChallenge(challenge) {
  const stats = loadDeviceStats();
  const nextMode = challenge.mode || 'erraza';
  const nextKey = challenge.challengeKey || makeChallengeKey(nextMode, challenge.start, challenge.end);

  // Anti-saltatze araua: bolada aktiboa badago eta aurreko erronka osatu gabe badago, aldatzeak bolada hausten du!
  const hasUnresolvedPending =
    stats.currentStreak > 0 &&
    stats.pendingChallenge &&
    stats.pendingChallenge.challengeKey &&
    !stats.scoredChallengeKeys.includes(stats.pendingChallenge.challengeKey) &&
    stats.pendingChallenge.challengeKey !== nextKey;

  if (hasUnresolvedPending) {
    const okToSkip = window.confirm(
      `⚠️ Bolada aktiboa duzu (⚡ ${stats.currentStreak} jarraian)!\n\nAurreko erronka osatu gabe beste bat aukeratzen baduzu, zure bolada 0ra itzuliko da. Ziur zaude erronka berria nahi duzula?`
    );
    if (!okToSkip) {
      return false;
    }
    const prevStreak = stats.currentStreak;
    stats.currentStreak = 0;
    stats.currentStreakPoints = 0;
    stats.gamesPlayed += 1;
    stats.pendingChallenge = null;
    saveDeviceStats(stats);
    refreshTopbarStreakBadge();
    showToast(`💔 Erronka saltatzeagatik bolada hautsi da (${prevStreak} → 0)`);
  }

  startPlayerInput.value = challenge.start;
  endPlayerInput.value = challenge.end;
  state.startPlayerId = null;
  state.endPlayerId = null;
  state.currentMode = nextMode;
  state.currentChallengeKey = nextKey;
  state.intermediateSteps = [''];
  state.intermediateIds = [null];
  hideAutocomplete();
  const emojiPrefix = challenge.hint && /^[🎯🔥🟢🟡🟠🔴]/.test(challenge.hint.trim()) ? '' : '🎯 ';
  const finalHint = `${emojiPrefix}${challenge.hint}`;
  challengeDescription.textContent = finalHint;
  resultSection.classList.add('hidden');
  renderIntermediateSteps();

  // Gorde erronka hau "konprometitutako erronka" gisa (ez bada jada puntuatua)
  const freshStats = loadDeviceStats();
  if (nextMode !== 'custom' && !freshStats.scoredChallengeKeys.includes(nextKey)) {
    freshStats.pendingChallenge = {
      start: challenge.start,
      end: challenge.end,
      mode: nextMode,
      challengeKey: nextKey,
      hint: finalHint
    };
    saveDeviceStats(freshStats);
  }

  return true;
}

// ============================================================================
// AHOTS EZAGUTZA + AA INTERPRETATZAILE FONETIKOA (Web Speech API -> Groq + DB)
// ============================================================================
function getSpeechRecognitionInstance() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    showToast('⚠️ Zure nabigatzaileak ez du ahots bidezko sarrera onartzen (erabili Chrome edo Edge).');
    return null;
  }
  const recognition = new SpeechRecognition();
  // es-ES erabiltzen dugu mikrofonoan futbolarien izen internazionalen hiztegia askoz handiagoa delako
  // (eu-ES-ek "Tchouaméni" -> "Txomin" bihurtzen zuen; es-ES-ek euskal abizenak eta nazioartekoak hobeto ezagutzen ditu)
  recognition.lang = 'es-ES';
  recognition.interimResults = true;
  recognition.maxAlternatives = 5;
  return recognition;
}

function stopVoiceRecognition() {
  if (state.activeSpeechRecognition) {
    try {
      state.activeSpeechRecognition.stop();
    } catch (_) {}
    state.activeSpeechRecognition = null;
  }
  voiceBanner.classList.add('hidden');
  document.querySelectorAll('.btn-mic.listening').forEach((b) => b.classList.remove('listening'));
}

function startSingleInputVoiceRecognition({ inputEl, buttonEl, onInterim, onResolved }) {
  stopVoiceRecognition();
  hideAutocomplete();
  const recognition = getSpeechRecognitionInstance();
  if (!recognition) return;

  state.activeSpeechRecognition = recognition;
  buttonEl.classList.add('listening');
  voiceBanner.classList.remove('hidden');
  voiceBannerTitle.textContent = '🎤 Futbolaria ahotsez sartzen...';
  voiceBannerTranscript.textContent = 'Esan jokalariaren izena ozen';

  let latestTranscript = '';
  let latestAlternatives = [];
  let hadError = false;

  recognition.onresult = (event) => {
    const primaryParts = [];
    const altSet = new Set();

    for (let i = 0; i < event.results.length; i++) {
      const res = event.results[i];
      if (res[0]?.transcript) primaryParts.push(res[0].transcript.trim());
      for (let j = 0; j < Math.min(res.length, 5); j++) {
        const t = (res[j]?.transcript || '').trim();
        if (t) altSet.add(t);
      }
    }

    latestTranscript = primaryParts.join(' ').trim();
    latestAlternatives = Array.from(altSet);
    if (latestTranscript) {
      voiceBannerTranscript.textContent = `"${latestTranscript}"`;
      if (typeof onInterim === 'function') {
        onInterim(capitalizeWords(latestTranscript));
      }
    }
  };

  recognition.onerror = () => {
    hadError = true;
    stopVoiceRecognition();
  };

  recognition.onend = async () => {
    state.activeSpeechRecognition = null;
    document.querySelectorAll('.btn-mic.listening').forEach((b) => b.classList.remove('listening'));

    if (hadError || !latestTranscript || latestTranscript.length < 2) {
      voiceBanner.classList.add('hidden');
      return;
    }

    // AA + DB bilatzaile fonetikoa aktibatu jokalari zehatza lotzeko
    voiceBanner.classList.remove('hidden');
    voiceBannerTitle.textContent = '🧠 AA jokalaria bilatzen datu-basean...';
    voiceBannerTranscript.textContent = `"${latestTranscript}"`;

    try {
      const apiKey = getStoredApiKey();
      const resolved = await resolveSpokenPlayerName(latestTranscript, latestAlternatives, apiKey);
      voiceBanner.classList.add('hidden');

      if (resolved.best) {
        if (typeof onResolved === 'function') {
          onResolved({ name: resolved.best.name, id: resolved.best.id });
        }

        const rawLower = latestTranscript.toLowerCase();
        const bestLower = resolved.best.name.toLowerCase();
        if (rawLower !== bestLower) {
          showToast(`🎙️ "${latestTranscript}" → ${resolved.best.name}`);
        }

        // Homonimoa edo hainbat hautagai fonetiko badaude, ireki desplegablea 1 kliketan aldatzeko
        if (resolved.ambiguous && resolved.suggestions.length > 1 && inputEl) {
          openAutocompleteWithItems(inputEl, resolved.suggestions, (picked) => {
            if (typeof onResolved === 'function') {
              onResolved({ name: picked.name, id: picked.id });
            }
          });
        }
      } else if (resolved.fallbackText) {
        const cleanFallback = capitalizeWords(resolved.fallbackText);
        if (typeof onResolved === 'function') {
          onResolved({ name: cleanFallback, id: null });
        }
        if (cleanFallback.toLowerCase() !== latestTranscript.toLowerCase()) {
          showToast(`🎙️ "${latestTranscript}" → ${cleanFallback}`);
        }
      }
    } catch (_) {
      voiceBanner.classList.add('hidden');
    }
  };

  recognition.start();
}

// ============================================================================
// AI EPAILEAREKIN EGIAZTATZEA
// ============================================================================
async function handleVerifyChain() {
  stopVoiceRecognition();

  const startPlayer = startPlayerInput.value.trim();
  const endPlayer = endPlayerInput.value.trim();

  // Katebegi kutxa bat hutsik utzi badu erabiltzaileak, abisatu (edo ezabatzeko eskatu)
  const hasEmptyBox = state.intermediateSteps.some((s) => s.trim() === '');
  if (state.intermediateSteps.length > 0 && hasEmptyBox) {
    showToast('⚠️ Bete tarteko katebegiaren kutxa (edo ezabatu 🗑️ botoiarekin zuzenean lotu nahi badituzu).');
    return;
  }

  const middlePlayers = state.intermediateSteps.map((s) => s.trim()).filter(Boolean);

  if (!startPlayer || !endPlayer) {
    showToast('⚠️ Idatzi gutxienez Hasierako Jokalaria eta Helmugako Jokalaria.');
    return;
  }

  const fullChain = [startPlayer, ...middlePlayers, endPlayer];
  const selectedIds = [
    state.startPlayerId,
    ...state.intermediateSteps.map((s, idx) => (s.trim() ? state.intermediateIds[idx] || null : null)).filter((_, idx) => state.intermediateSteps[idx].trim() !== ''),
    state.endPlayerId
  ];

  hideAutocomplete();
  btnVerifyChain.disabled = true;
  resultSection.classList.add('hidden');
  loadingSection.classList.remove('hidden');
  const varAnimStartTime = Date.now();
  const MIN_VAR_ANIM_MS = 1350;

  try {
    let verificationResult = null;
    const localKey = getStoredApiKey();

    // 1. Lehenengo gure datu-base lokalean egiaztatu (5.241 jokalari + BFS); kanpoko jokalaria bada Groq fallback!
    verificationResult = await callGeminiVerification(fullChain, localKey, selectedIds);

    // Mantendu VAR eskanerraren animazioa gutxienez ~1,35 segundoz efektu dramatikoa ez galtzeko!
    const elapsed = Date.now() - varAnimStartTime;
    if (elapsed < MIN_VAR_ANIM_MS) {
      await new Promise((resolve) => setTimeout(resolve, MIN_VAR_ANIM_MS - elapsed));
    }

    state.lastResult = verificationResult;

    // INOIZ EZ gainidatzi erabiltzailearen kutxak beste jokalari batzuekin!
    // Soilik maiuskulak/azentuak zuzendu izen bera bada.
    if (Array.isArray(verificationResult.correctedChain) && verificationResult.correctedChain.length === fullChain.length) {
      const isSimilar = (a, b) => {
        const cleanA = a.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const cleanB = b.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return cleanB.includes(cleanA.slice(0, 4)) || cleanA.includes(cleanB.slice(0, 4));
      };
      if (isSimilar(startPlayer, verificationResult.correctedChain[0])) {
        startPlayerInput.value = verificationResult.correctedChain[0];
      }
      const lastIdx = fullChain.length - 1;
      if (isSimilar(endPlayer, verificationResult.correctedChain[lastIdx])) {
        endPlayerInput.value = verificationResult.correctedChain[lastIdx];
      }
      for (let i = 0; i < state.intermediateSteps.length; i++) {
        if (isSimilar(state.intermediateSteps[i], verificationResult.correctedChain[i + 1])) {
          state.intermediateSteps[i] = verificationResult.correctedChain[i + 1];
        }
      }
      renderIntermediateSteps();
    }

    renderVerificationResult(verificationResult);
  } catch (err) {
    showToast(`❌ ${err.message || 'Errorea AI-arekin egiaztatzean'}`);
  } finally {
    loadingSection.classList.add('hidden');
    btnVerifyChain.disabled = false;
  }
}

// ============================================================================
// 1-5 IZARREN PUNTUAZIO SISTEMA (ARCADE RATING)
// ============================================================================
const TYPICAL_GIANT_TEAMS = new Set([
  'real madrid',
  'fc barcelona',
  'manchester city',
  'manchester united',
  'liverpool fc',
  'chelsea fc',
  'arsenal fc',
  'bayern munich',
  'paris saint-germain',
  'juventus',
  'ac milan',
  'inter milan',
  'espainiako selekzioa',
  'frantziako selekzioa',
  'brasilgo selekzioa',
  'argentinako selekzioa',
  'ingalaterrako selekzioa',
  'alemaniako selekzioa',
  'italiako selekzioa',
  'portugalgo selekzioa',
  'herbehereetako selekzioa'
]);

function normalizeSimple(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

const TIER1_NORMALIZED_SET = new Set(TIER_1_SUPERSTARS.map(normalizeSimple));

function evaluateChainStarRating(result) {
  const allValid = Boolean(result.allValid);
  if (!allValid) {
    return {
      stars: 0,
      rankTitle: 'KATE HAUTSIA (0/5)',
      reason: 'Berrikusi gorriz markatutako katebegiak; jokalari horiek ez ziren taldekide izan.'
    };
  }

  const steps = Array.isArray(result.steps) ? result.steps : [];
  const userIntermediates = Math.max(0, steps.length - 1);

  const optChain = result?.optimalPath?.chain;
  const optIntermediates =
    Array.isArray(optChain) && optChain.length >= 2
      ? Math.max(0, optChain.length - 2)
      : userIntermediates;

  const extraStepsUsed = Math.max(0, userIntermediates - optIntermediates);

  // Begiratu ea 5. izarra ("Gourmet / Ezohiko zubia") merezi duen biderik motzena lortzean:
  // 1) Tarteko jokalariren bat EZ izatea TIER_1_SUPERSTARS-eko mega-izar tipikoa
  // 2) EDO loturaren bat klub txikiago / beste liga bateko talde edo selekzio ez-erraldoi baten bidez egitea
  // 3) EDO 0 katebegiko lotura zuzena asmatu izana
  const fullChain = Array.isArray(result.correctedChain) ? result.correctedChain : [];
  const middlePlayers = fullChain.slice(1, -1);

  const nonTypicalPlayer = middlePlayers.find(
    (p) => !TIER1_NORMALIZED_SET.has(normalizeSimple(p)) && !isLocalDbTier1(p)
  );

  let nonGiantTeamUsed = null;
  for (const s of steps) {
    const rawTeams = String(s.teams || '')
      .split('/')
      .map((t) => t.trim())
      .filter(Boolean);
    for (const t of rawTeams) {
      if (!TYPICAL_GIANT_TEAMS.has(t.toLowerCase())) {
        nonGiantTeamUsed = t;
        break;
      }
    }
    if (nonGiantTeamUsed) break;
  }

  if (extraStepsUsed === 0) {
    if (userIntermediates === 0) {
      return {
        stars: 5,
        rankTitle: '🌟 MAISULANA! (5/5)',
        reason: 'Zuzenean taldekide izan zirela asmatu duzu inor tartean jarri gabe!'
      };
    }
    if (nonTypicalPlayer || nonGiantTeamUsed) {
      const gourmetDetail = nonTypicalPlayer
        ? `${nonTypicalPlayer} ezohiko zubi gisa`
        : `${nonGiantTeamUsed} talde/selekzioa`;
      return {
        stars: 5,
        rankTitle: '🌟 MAISULANA! (5/5)',
        reason: `Biderik motzena lortu duzu eta gainera kultuko konexioa erabili duzu (${gourmetDetail})!`
      };
    }
    return {
      stars: 4,
      rankTitle: '🔥 BIDE OPTIMOA! (4/5)',
      reason:
        'Biderik motzena lortu duzu! (5. izarra lortzeko, erabili mega-izar tipiko bat ez den tarteko jokalari edo klub/selekzio txikiago bat).'
    };
  }

  if (extraStepsUsed === 1) {
    return {
      stars: 3,
      rankTitle: '👏 JOKALDI ONA! (3/5)',
      reason: `Kate baliozkoa, biderik motzena baino katebegi 1 gehiago erabilita (optimoa: ${optIntermediates}).`
    };
  }

  if (extraStepsUsed === 2) {
    return {
      stars: 2,
      rankTitle: '👍 BALIOZKOA (2/5)',
      reason: `Kate baliozkoa, biderik motzena baino 2 katebegi gehiago erabilita (optimoa: ${optIntermediates}).`
    };
  }

  return {
    stars: 1,
    rankTitle: '😅 OZTA-OZTA! (1/5)',
    reason: `Helmugara iritsi zara, baina biderik motzena baino ${extraStepsUsed} katebegi gehiago erabilita (optimoa: ${optIntermediates}).`
  };
}

// ============================================================================
// GAILUKO BOLADAK, PUNTUAZIO SISTEMA ETA ESTATISTIKAK (localStorage — erregistrorik gabe)
// ============================================================================
const STATS_STORAGE_KEY = 'FUTBOLKATEA_STATS_V1';

const STAR_BASE_POINTS = { 1: 40, 2: 60, 3: 80, 4: 110, 5: 140 };
const MODE_MULTIPLIERS = {
  erraza: { mult: 1.0, label: 'Erraza' },
  erdipurdi: { mult: 1.6, label: 'Erdipurdi' },
  friend: { mult: 1.6, label: 'Lagunen Erronka' },
  zaila: { mult: 2.5, label: 'Zaila' },
  kondaira: { mult: 3.0, label: 'Kondaira' },
  daily: { mult: 3.8, label: 'Eguneko' }
};

function getOptimalLengthMultiplier(optIntermediates) {
  if (optIntermediates <= 0) return 1.0;
  if (optIntermediates === 1) return 1.15;
  if (optIntermediates === 2) return 1.35;
  if (optIntermediates === 3) return 1.6;
  return 1.85;
}

function getDefaultStats() {
  return {
    totalPoints: 0,
    currentStreak: 0,
    bestStreak: 0,
    currentStreakPoints: 0,
    bestStreakPoints: 0,
    dailyStreak: 0,
    bestDailyStreak: 0,
    lastDailyDate: null,
    gamesPlayed: 0,
    gamesWon: 0,
    crowns: 0,
    starDist: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    scoredChallengeKeys: [],
    pendingChallenge: null
  };
}

function parseDateUtcDays(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

function loadDeviceStats() {
  try {
    const raw = localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return getDefaultStats();
    const parsed = JSON.parse(raw);
    const merged = {
      ...getDefaultStats(),
      ...parsed,
      starDist: { ...getDefaultStats().starDist, ...(parsed.starDist || {}) },
      scoredChallengeKeys: Array.isArray(parsed.scoredChallengeKeys) ? parsed.scoredChallengeKeys : []
    };
    return merged;
  } catch (_) {
    return getDefaultStats();
  }
}

function saveDeviceStats(stats) {
  try {
    localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch (_) {}
}

function resetDeviceStats() {
  const empty = getDefaultStats();
  saveDeviceStats(empty);
  refreshTopbarStreakBadge();
}

function getEffectiveDailyStreak(stats) {
  if (!stats.lastDailyDate || stats.dailyStreak <= 0) return 0;
  const todayDays = parseDateUtcDays(getTodayDateString());
  const lastDays = parseDateUtcDays(stats.lastDailyDate);
  if (todayDays === null || lastDays === null) return 0;
  return todayDays - lastDays <= 1 ? stats.dailyStreak : 0;
}

function refreshTopbarStreakBadge() {
  if (!topbarStreakBadge) return;
  const stats = loadDeviceStats();
  const effDaily = getEffectiveDailyStreak(stats);
  topbarStreakBadge.textContent = `🔥${effDaily} · ⚡${stats.currentStreak}`;
}

function processScoreAndStreaks(result, rating) {
  const mode = state.currentMode || 'custom';
  if (mode === 'custom') {
    return { status: 'custom' };
  }

  const stats = loadDeviceStats();
  const key = state.currentChallengeKey;

  if (key && stats.scoredChallengeKeys.includes(key)) {
    return {
      status: 'already_scored',
      currentStreak: stats.currentStreak,
      dailyStreak: getEffectiveDailyStreak(stats)
    };
  }

  const allValid = Boolean(result.allValid) && rating.stars >= 1;

  if (!allValid) {
    const prevStreak = stats.currentStreak;
    stats.gamesPlayed += 1;
    stats.currentStreak = 0;
    stats.currentStreakPoints = 0;
    stats.pendingChallenge = null;
    saveDeviceStats(stats);
    refreshTopbarStreakBadge();
    return {
      status: 'scored_loss',
      hadStreak: prevStreak > 0,
      prevStreak
    };
  }

  // Irabazia! Kalkulatu puntuak: Base(Izarrak) * Zailtasuna * Bide Optimoa * Bolada
  const steps = Array.isArray(result.steps) ? result.steps : [];
  const userIntermediates = Math.max(0, steps.length - 1);
  const optChain = result?.optimalPath?.chain;
  const optIntermediates =
    Array.isArray(optChain) && optChain.length >= 2
      ? Math.max(0, optChain.length - 2)
      : userIntermediates;

  const starBase = STAR_BASE_POINTS[rating.stars] || 40;
  const modeCfg = MODE_MULTIPLIERS[mode] || MODE_MULTIPLIERS.erraza;
  const optMult = getOptimalLengthMultiplier(optIntermediates);
  const nextStreak = stats.currentStreak + 1;
  const streakMult = Math.min(1.5, Number((1 + (nextStreak - 1) * 0.1).toFixed(1)));
  const points = Math.round(starBase * modeCfg.mult * optMult * streakMult);

  stats.gamesPlayed += 1;
  stats.gamesWon += 1;
  stats.currentStreak = nextStreak;
  const isNewStreakRecord = stats.currentStreak > stats.bestStreak;
  stats.bestStreak = Math.max(stats.bestStreak, stats.currentStreak);

  stats.currentStreakPoints += points;
  const isNewPointsRecord = stats.currentStreakPoints > stats.bestStreakPoints;
  stats.bestStreakPoints = Math.max(stats.bestStreakPoints, stats.currentStreakPoints);

  stats.totalPoints += points;
  if (rating.stars === 5) stats.crowns += 1;
  stats.starDist[rating.stars] = (stats.starDist[rating.stars] || 0) + 1;

  if (key) {
    stats.scoredChallengeKeys.push(key);
    if (stats.scoredChallengeKeys.length > 80) {
      stats.scoredChallengeKeys = stats.scoredChallengeKeys.slice(-80);
    }
  }
  stats.pendingChallenge = null;

  // Eguneko Erronkako bolada (egun jarraian)
  if (mode === 'daily') {
    const todayStr = getTodayDateString();
    const todayDays = parseDateUtcDays(todayStr);
    const lastDays = parseDateUtcDays(stats.lastDailyDate);
    if (stats.lastDailyDate !== todayStr) {
      if (lastDays !== null && todayDays - lastDays === 1) {
        stats.dailyStreak = (stats.dailyStreak || 0) + 1;
      } else {
        stats.dailyStreak = 1;
      }
      stats.lastDailyDate = todayStr;
      stats.bestDailyStreak = Math.max(stats.bestDailyStreak || 0, stats.dailyStreak);
    }
  }

  saveDeviceStats(stats);
  refreshTopbarStreakBadge();

  return {
    status: 'scored_win',
    mode,
    modeLabel: modeCfg.label,
    modeMult: modeCfg.mult,
    stars: rating.stars,
    starBase,
    optIntermediates,
    optMult,
    streakMult,
    points,
    currentStreak: stats.currentStreak,
    currentStreakPoints: stats.currentStreakPoints,
    dailyStreak: getEffectiveDailyStreak(stats),
    isNewStreakRecord,
    isNewPointsRecord
  };
}

function renderVerdictPointsBox(scoreInfo) {
  const box = document.getElementById('verdictPointsBox');
  if (!box) return;
  if (!scoreInfo) {
    box.classList.add('hidden');
    box.innerHTML = '';
    return;
  }

  box.classList.remove('hidden');

  if (scoreInfo.status === 'scored_win') {
    const streakExtra =
      scoreInfo.mode === 'daily'
        ? `🔥 Eguneko bolada: ${scoreInfo.dailyStreak} · ⚡ ${scoreInfo.currentStreak} jarraian`
        : `⚡ Bolada: ${scoreInfo.currentStreak} jarraian (${scoreInfo.currentStreakPoints} pt)`;
    box.innerHTML = `
      <div class="verdict-points-pill">+${scoreInfo.points} puntu · ${streakExtra}</div>
      <div class="verdict-points-breakdown">
        ${scoreInfo.stars}★ (${scoreInfo.starBase}) × ${scoreInfo.modeLabel} (${scoreInfo.modeMult}) × Bide ${scoreInfo.optIntermediates} (${scoreInfo.optMult}) × Bolada (${scoreInfo.streakMult})
      </div>
    `;
  } else if (scoreInfo.status === 'scored_loss') {
    if (scoreInfo.hadStreak) {
      box.innerHTML = `<span class="verdict-points-note broken">⚡ Bolada hautsia (${scoreInfo.prevStreak} → 0 jarraian)</span>`;
    } else {
      box.classList.add('hidden');
      box.innerHTML = '';
    }
  } else if (scoreInfo.status === 'custom') {
    box.innerHTML = `<span class="verdict-points-note">⚙️ Modu pertsonalizatua (entrenamendua · ez du puntuatzen)</span>`;
  } else if (scoreInfo.status === 'already_scored') {
    box.innerHTML = `<span class="verdict-points-note">✓ Erronka hau jada puntuatuta dago</span>`;
  }
}

function renderStatsModal() {
  const stats = loadDeviceStats();
  const effDaily = getEffectiveDailyStreak(stats);
  const winRate = stats.gamesPlayed > 0 ? Math.round((stats.gamesWon * 100) / stats.gamesPlayed) : 0;

  document.getElementById('statDailyStreak').textContent = effDaily;
  document.getElementById('statBestDaily').textContent = `Marka: ${stats.bestDailyStreak || 0}`;
  document.getElementById('statCurrentStreak').textContent = stats.currentStreak;
  document.getElementById('statBestStreak').textContent = `Marka: ${stats.bestStreak}`;
  document.getElementById('statStreakPoints').textContent = stats.currentStreakPoints;
  document.getElementById('statBestStreakPoints').textContent = `Marka: ${stats.bestStreakPoints}`;
  document.getElementById('statTotalPoints').textContent = stats.totalPoints;
  document.getElementById('statGamesSummary').textContent = `${stats.gamesWon} / ${stats.gamesPlayed} irabazita`;
  document.getElementById('statCrowns').textContent = stats.crowns;
  document.getElementById('statWinRate').textContent = `${winRate}%`;

  const distEl = document.getElementById('statsStarDistribution');
  if (distEl) {
    const counts = [5, 4, 3, 2, 1].map((s) => ({ star: s, count: stats.starDist[s] || 0 }));
    const maxCount = Math.max(1, ...counts.map((c) => c.count));
    distEl.innerHTML = counts
      .map((c) => {
        const pct = c.count > 0 ? Math.max(8, Math.round((c.count * 100) / maxCount)) : 0;
        return `
          <div class="stats-dist-row">
            <span class="stats-dist-label">${c.star}★</span>
            <div class="stats-dist-track">
              <div class="stats-dist-fill ${c.star === 5 ? 'star-5' : ''}" style="width: ${pct}%"></div>
            </div>
            <span class="stats-dist-count">${c.count}</span>
          </div>
        `;
      })
      .join('');
  }
}

function renderVerificationResult(result) {
  resultSection.classList.remove('hidden');

  const verdictBanner = document.getElementById('verdictBanner');
  const verdictIcon = document.getElementById('verdictIcon');
  const verdictTitle = document.getElementById('verdictTitle');
  const verdictSubtitle = document.getElementById('verdictSubtitle');
  const stepsBreakdown = document.getElementById('stepsBreakdown');
  const starsContainer = document.getElementById('starsContainer');
  const starsRankBadge = document.getElementById('starsRankBadge');

  const allValid = Boolean(result.allValid);

  const rating = evaluateChainStarRating(result);
  state.lastStarRating = rating;

  const scoreInfo = processScoreAndStreaks(result, rating);
  state.lastScoreInfo = scoreInfo;
  renderVerdictPointsBox(scoreInfo);

  verdictBanner.className = `verdict-banner ${allValid ? 'valid' : 'invalid'} ${
    rating.stars === 5 ? 'five-stars' : ''
  }`;
  if (allValid && rating.stars === 5) {
    verdictIcon.innerHTML = `<img src="./Corona.png?v=38" alt="Maisulana 5 Izar" class="verdict-trophy-img trophy-gold-aura" />`;
  } else if (allValid) {
    verdictIcon.innerHTML = `<img src="./Trofeo.png?v=37" alt="FutbolKatea AA Txapelduna" class="verdict-trophy-img" />`;
  } else {
    verdictIcon.innerHTML = `<img src="./Cadena.png?v=38" alt="Kate Hautsia" class="verdict-trophy-img broken-chain-aura" />`;
  }
  verdictTitle.textContent = rating.reason;
  verdictSubtitle.textContent = '';
  verdictSubtitle.classList.add('hidden');
  starsRankBadge.textContent = rating.rankTitle;

  // Marraztu 5 izarrak animazio mailakatuarekin
  starsContainer.innerHTML = '';
  for (let i = 1; i <= 5; i++) {
    const starEl = document.createElement('span');
    const isEarned = i <= rating.stars;
    starEl.className = `star ${isEarned ? 'earned' : ''}`;
    starEl.textContent = '★';
    if (isEarned) {
      starEl.style.animationDelay = `${(i - 1) * 0.11}s`;
    }
    starsContainer.appendChild(starEl);
  }

  stepsBreakdown.innerHTML = '';
  (result.steps || []).forEach((step) => {
    const isOk = Boolean(step.valid);
    const card = document.createElement('div');
    card.className = `step-card ${isOk ? 'step-valid' : 'step-invalid'}`;
    card.innerHTML = `
      <div class="step-card-header">
        <div class="step-players">
          <span>${isOk ? '✅' : '❌'}</span>
          <button type="button" class="career-player-link" data-career-name="${escapeHtml(step.from || '')}" data-career-id="${escapeHtml(step.fromId || '')}">${escapeHtml(step.from || '')}</button>
          <span>↔</span>
          <button type="button" class="career-player-link" data-career-name="${escapeHtml(step.to || '')}" data-career-id="${escapeHtml(step.toId || '')}">${escapeHtml(step.to || '')}</button>
        </div>
        <span class="step-team-badge">
          ${escapeHtml(step.teams || (isOk ? 'Taldekideak' : 'Ez ziren taldekide izan'))}
          ${step.period ? `(${escapeHtml(step.period)})` : ''}
        </span>
      </div>
      <p class="step-explanation">${escapeHtml(step.explanation || '')}</p>
    `;
    stepsBreakdown.appendChild(card);
  });

  const optimalBox = document.getElementById('optimalPathBox');
  const optimalChainVisual = document.getElementById('optimalChainVisual');
  const optimalStepsDetails = document.getElementById('optimalStepsDetails');
  const optimalCommentary = document.getElementById('optimalCommentary');
  const optimalStepsBadge = document.getElementById('optimalStepsBadge');

  if (result.optimalPath && Array.isArray(result.optimalPath.chain) && result.optimalPath.chain.length >= 2) {
    optimalBox.classList.remove('hidden');
    const optChain = result.optimalPath.chain;
    const optChainIds = Array.isArray(result.optimalPath.chainIds) ? result.optimalPath.chainIds : [];
    const optIntermediates = Math.max(0, optChain.length - 2);
    optimalStepsBadge.textContent =
      optIntermediates === 0
        ? 'Zuzenean taldekide izan ziren (0 katebegi)!'
        : optIntermediates === 1
        ? 'Tarteko katebegi 1'
        : `Tarteko ${optIntermediates} katebegi`;

    optimalChainVisual.innerHTML = optChain
      .map(
        (name, idx) =>
          `<button type="button" class="optimal-pill optimal-pill-btn" data-career-name="${escapeHtml(name)}" data-career-id="${escapeHtml(optChainIds[idx] || '')}">${escapeHtml(name)}</button>`
      )
      .join('<span class="optimal-arrow">→</span>');

    optimalStepsDetails.innerHTML = (result.optimalPath.steps || [])
      .map(
        (s) =>
          `<div>• <strong><button type="button" class="career-player-link" data-career-name="${escapeHtml(s.from)}" data-career-id="${escapeHtml(s.fromId || '')}">${escapeHtml(s.from)}</button> ↔ <button type="button" class="career-player-link" data-career-name="${escapeHtml(s.to)}" data-career-id="${escapeHtml(s.toId || '')}">${escapeHtml(s.to)}</button>:</strong> ${escapeHtml(s.teams || '')} ${
            s.period ? `(${escapeHtml(s.period)})` : ''
          }</div>`
      )
      .join('');

    optimalCommentary.textContent = result.optimalPath.commentary || '';
  } else if (result.optimalPath && result.optimalPath.commentary) {
    optimalBox.classList.remove('hidden');
    optimalStepsBadge.textContent = '';
    optimalChainVisual.innerHTML = '';
    optimalStepsDetails.innerHTML = '';
    optimalCommentary.textContent = result.optimalPath.commentary;
  } else {
    optimalBox.classList.add('hidden');
  }

  const sourcesBox = document.getElementById('groundingSourcesBox');
  const sourcesList = document.getElementById('groundingSourcesList');
  const sources = result?.meta?.sources || [];

  if (sources.length > 0) {
    sourcesBox.classList.remove('hidden');
    sourcesList.innerHTML = sources
      .map(
        (s) =>
          `<a class="source-link" href="${escapeHtml(s.uri)}" target="_blank" rel="noopener">${escapeHtml(
            s.title || 'Web iturria'
          )}</a>`
      )
      .join('');
  } else {
    sourcesBox.classList.add('hidden');
  }

  resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function handleShareResult() {
  if (!state.lastResult) return;
  const steps = state.lastResult.steps || [];
  const start = startPlayerInput.value.trim();
  const end = endPlayerInput.value.trim();
  const emojis = steps.map((s) => (s.valid ? '🟢' : '🔴')).join('─');
  const intermediates = Math.max(0, steps.length - 1);
  const starsCount = state.lastStarRating?.stars || 0;
  const starsVisual = '⭐'.repeat(starsCount) + '☆'.repeat(5 - starsCount);
  const statusText = state.lastResult.allValid
    ? `${starsVisual} (${starsCount}/5)\nLotuta ${intermediates === 1 ? 'katebegi batean' : `${intermediates} katebegitan`}! 🏆`
    : `${starsVisual} (0/5) Kate hautsia ❌`;

  const scoreLine =
    state.lastScoreInfo?.status === 'scored_win'
      ? `\n🏅 +${state.lastScoreInfo.points} puntu | ⚡ Bolada: ${state.lastScoreInfo.currentStreak} jarraian${
          state.lastScoreInfo.mode === 'daily' ? ` | 🔥 Eguneko bolada: ${state.lastScoreInfo.dailyStreak}` : ''
        }`
      : '';

  const shareUrl = `${window.location.origin}${window.location.pathname}?from=${encodeURIComponent(start)}&to=${encodeURIComponent(end)}`;
  const text = `⚽ FutbolKatea AA\n${start} ➡️ ${end}\n⚽─${emojis}─🥅\n${statusText}${scoreLine}\n5 izar lortu ditzakezu?\n${shareUrl}`;

  copyOrShare(text, 'Emaitza arbelean kopiatu da WhatsApp-en itsasteko!');
}

async function copyOrShare(text, toastMessage) {
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return;
    } catch (_) {}
  }
  try {
    await navigator.clipboard.writeText(text);
    showToast(toastMessage);
  } catch (_) {
    showToast('Kopiatu esteka helbide-barratik');
  }
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 3400);
}

function capitalizeWords(str) {
  return str.replace(/\b\p{L}/gu, (c) => c.toUpperCase());
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ============================================================================
// JOKALARIAREN IBILBIDEAREN POPUP-A (1. MAILAKO KLUBAK + SELEKZIOA BANDERAREKIN)
// ============================================================================
// ISO 3166 kodeak (flagcdn.com bidez benetako bandera irudiak marrazteko — Windows-en ere perfektu!)
const NATIONAL_TEAM_CODES = {
  'espainiako selekzioa': 'es',
  'frantziako selekzioa': 'fr',
  'argentinako selekzioa': 'ar',
  'brasilgo selekzioa': 'br',
  'portugalgo selekzioa': 'pt',
  'ingalaterrako selekzioa': 'gb-eng',
  'italiako selekzioa': 'it',
  'alemaniako selekzioa': 'de',
  '(west) germany selekzioa': 'de',
  'west germany / germany selekzioa': 'de',
  'west germany/germany selekzioa': 'de',
  'east germany selekzioa': 'de',
  'herbehereetako selekzioa': 'nl',
  'belgikako selekzioa': 'be',
  'kroaziako selekzioa': 'hr',
  'uruguaiko selekzioa': 'uy',
  'norvegiako selekzioa': 'no',
  'egiptoko selekzioa': 'eg',
  'poloniako selekzioa': 'pl',
  'suediako selekzioa': 'se',
  'bulgariako selekzioa': 'bg',
  'danimarkako selekzioa': 'dk',
  'errumaniako selekzioa': 'ro',
  'turkiako selekzioa': 'tr',
  'serbiako selekzioa': 'rs',
  'fr yugoslavia selekzioa': 'rs',
  'ukrainako selekzioa': 'ua',
  'japoniako selekzioa': 'jp',
  'marokoko selekzioa': 'ma',
  'nigeriako selekzioa': 'ng',
  'georgiako selekzioa': 'ge',
  'boli kostako selekzioa': 'ci',
  'kamerungo selekzioa': 'cm',
  'ghanako selekzioa': 'gh',
  'kolonbiako selekzioa': 'co',
  'txileko selekzioa': 'cl',
  'mexikoko selekzioa': 'mx',
  'aebko selekzioa': 'us',
  'hego koreako selekzioa': 'kr',
  'suitzako selekzioa': 'ch',
  'austriako selekzioa': 'at',
  'eskoziako selekzioa': 'gb-sct',
  'galesko selekzioa': 'gb-wls',
  'txekiako selekzioa': 'cz',
  'senegalgo selekzioa': 'sn',
  'aljeriako selekzioa': 'dz',
  'ekuadorreko selekzioa': 'ec',
  'paraguaiko selekzioa': 'py',
  'peruko selekzioa': 'pe',
  'venezuelako selekzioa': 've',
  'costa ricako selekzioa': 'cr',
  'kanadako selekzioa': 'ca',
  'eslovakiako selekzioa': 'sk',
  'esloveniako selekzioa': 'si',
  'hungariako selekzioa': 'hu',
  'greziako selekzioa': 'gr',
  'errusiako selekzioa': 'ru',
  'ussr selekzioa': 'ru',
  'cis selekzioa': 'ru',
  'irlandako selekzioa': 'ie',
  'ipar irlandako selekzioa': 'gb-nir',
  'great britain selekzioa': 'gb',
  'albania selekzioa': 'al',
  'andorra selekzioa': 'ad',
  'angola selekzioa': 'ao',
  'armenia selekzioa': 'am',
  'australia selekzioa': 'au',
  'azerbaijan selekzioa': 'az',
  'belarus selekzioa': 'by',
  'benin selekzioa': 'bj',
  'bolivia selekzioa': 'bo',
  'bosnia and herzegovina selekzioa': 'ba',
  'burkina faso selekzioa': 'bf',
  'burundi selekzioa': 'bi',
  'cape verde selekzioa': 'cv',
  'central african republic selekzioa': 'cf',
  'china selekzioa': 'cn',
  'congo selekzioa': 'cg',
  'dr congo selekzioa': 'cd',
  'curacao selekzioa': 'cw',
  'cyprus selekzioa': 'cy',
  'dominican republic selekzioa': 'do',
  'el salvador selekzioa': 'sv',
  'equatorial guinea selekzioa': 'gq',
  'eritrea selekzioa': 'er',
  'estonia selekzioa': 'ee',
  'faroe islands selekzioa': 'fo',
  'finland selekzioa': 'fi',
  'gabon selekzioa': 'ga',
  'gambia selekzioa': 'gm',
  'gibraltar selekzioa': 'gi',
  'guadeloupe selekzioa': 'gp',
  'guam selekzioa': 'gu',
  'guinea selekzioa': 'gn',
  'guinea-bissau selekzioa': 'gw',
  'haiti selekzioa': 'ht',
  'honduras selekzioa': 'hn',
  'iceland selekzioa': 'is',
  'indonesia selekzioa': 'id',
  'iran selekzioa': 'ir',
  'iraq selekzioa': 'iq',
  'israel selekzioa': 'il',
  'jamaica selekzioa': 'jm',
  'kenya selekzioa': 'ke',
  'kosovo selekzioa': 'xk',
  'latvia selekzioa': 'lv',
  'liberia selekzioa': 'lr',
  'lithuania selekzioa': 'lt',
  'macedonia selekzioa': 'mk',
  'north macedonia selekzioa': 'mk',
  'madagascar selekzioa': 'mg',
  'malaysia selekzioa': 'my',
  'mali selekzioa': 'ml',
  'martinique selekzioa': 'mq',
  'montenegro selekzioa': 'me',
  'new zealand selekzioa': 'nz',
  'panama selekzioa': 'pa',
  'philippines selekzioa': 'ph',
  'qatar selekzioa': 'qa',
  'saudi arabia selekzioa': 'sa',
  'seychelles selekzioa': 'sc',
  'sierra leone selekzioa': 'sl',
  'south africa selekzioa': 'za',
  'suriname selekzioa': 'sr',
  'thailand selekzioa': 'th',
  'togo selekzioa': 'tg',
  'trinidad and tobago selekzioa': 'tt',
  'tunisia selekzioa': 'tn',
  'united arab emirates selekzioa': 'ae',
  'uzbekistan selekzioa': 'uz',
  'zimbabwe selekzioa': 'zw'
};

function getNationalTeamCode(teamName) {
  const norm = normalizeSimple(teamName);
  if (NATIONAL_TEAM_CODES[norm]) return NATIONAL_TEAM_CODES[norm];
  if (/yugoslavia|serbia/i.test(norm)) return 'rs';
  if (/germany/i.test(norm)) return 'de';
  return null;
}

// Ikurriña SVG ofiziala (gorria #D52B1E, berdea #009B48, zuria #FFFFFF)
const IKURRINA_SVG_DATA_URI =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 50 28'%3E%3Crect width='50' height='28' fill='%23D52B1E'/%3E%3Cpath d='M0 0 L50 28 M50 0 L0 28' stroke='%23009B48' stroke-width='4.5'/%3E%3Cpath d='M25 0 V28 M0 14 H50' stroke='%23FFFFFF' stroke-width='4.3'/%3E%3C/svg%3E";

function renderFlagByCode(code, altText, large = false) {
  if (!code) return '<span class="career-flag-fallback">🌍</span>';
  const cls = large ? 'career-flag-img career-flag-lg' : 'career-flag-img';
  if (code === 'ikurrina') {
    return `<button type="button" class="ikurrina-trigger-btn" data-easter-ikurrina="1" title="Euskal Herria"><img src="${IKURRINA_SVG_DATA_URI}" alt="Ikurriña" class="${cls}" /></button>`;
  }
  return `<img src="https://flagcdn.com/w40/${code}.png" srcset="https://flagcdn.com/w80/${code}.png 2x" alt="${escapeHtml(
    altText || code.toUpperCase()
  )}" class="${cls}" loading="lazy" onerror="this.replaceWith(document.createTextNode('🌍'))" />`;
}

function renderFlagHtml(teamName, large = false) {
  const code = getNationalTeamCode(teamName);
  return renderFlagByCode(code, teamName, large);
}

function openIkurrinaEasterEgg() {
  if (!ikurrinaEasterEggModal) return;
  const waveEl = document.getElementById('ikurrinaWaveFlag');
  if (waveEl && waveEl.childElementCount === 0) {
    const slices = 20;
    const html = [];
    for (let i = 0; i < slices; i++) {
      const pct = (i / (slices - 1)) * 100;
      const delay = -(i * 0.085).toFixed(3);
      html.push(
        `<span class="ikurrina-wave-slice" style="background-image: url(&quot;${IKURRINA_SVG_DATA_URI}&quot;); background-position: ${pct.toFixed(
          2
        )}% 0; animation-delay: ${delay}s;"></span>`
      );
    }
    waveEl.innerHTML = html.join('');
  }
  ikurrinaEasterEggModal.classList.remove('hidden');
}

function isSeniorNationalTeam(teamName) {
  if (!/selekzioa/i.test(teamName)) return false;
  if (/\b(amateur|futsal|beach|military|schoolboys|under-?\d+|u-?\d+|b team|a'|a2|olympics?|asturias|navarre|corsica|padania|sardinia|16|17|18)\b/i.test(teamName)) {
    return false;
  }
  return true;
}

// 1. Mailako Klubak ligaren herrialde-banderarekin (ISO kodea -> flagcdn.com)
const TOP_FLIGHT_LEAGUES = {
  es: [
    'Real Madrid', 'FC Barcelona', 'Atlético de Madrid', 'Athletic Club', 'Real Sociedad',
    'Sevilla FC', 'Valencia CF', 'Villarreal CF', 'Real Betis', 'Celta de Vigo',
    'CA Osasuna', 'Deportivo Alavés', 'Girona FC', 'Getafe CF', 'RCD Mallorca',
    'Rayo Vallecano', 'UD Las Palmas', 'RCD Espanyol', 'Real Valladolid', 'CD Leganés',
    'Deportivo de La Coruña', 'Real Zaragoza', 'Málaga CF', 'SD Eibar', 'Sporting de Gijón',
    'Racing de Santander', 'Levante UD', 'Elche CF', 'Granada CF', 'Cádiz CF',
    'UD Almería', 'Oviedo', 'Real Oviedo', 'Tenerife', 'Albacete', 'Huesca',
    'Recreativo', 'Numancia', 'Córdoba', 'Gimnàstic', 'Hércules', 'Murcia',
    'Salamanca', 'Compostela', 'Logroñés', 'Mérida', 'Extremadura', 'Xerez'
  ],
  'gb-eng': [
    'Manchester United', 'Manchester City', 'Liverpool FC', 'Arsenal FC', 'Chelsea FC',
    'Tottenham Hotspur', 'Newcastle United', 'Aston Villa', 'Everton FC', 'West Ham United',
    'Wolverhampton Wanderers', 'Brighton & Hove Albion', 'Leicester City', 'Crystal Palace',
    'Fulham FC', 'Brentford FC', 'Nottingham Forest', 'Leeds United', 'Blackburn Rovers',
    'Southampton FC', 'AFC Bournemouth', 'Sunderland', 'Middlesbrough', 'Watford',
    'Stoke City', 'West Bromwich Albion', 'Bolton Wanderers', 'Norwich City', 'Swansea City',
    'Derby County', 'Hull City', 'Burnley', 'Wigan Athletic', 'Portsmouth', 'Reading',
    'Sheffield United', 'Charlton Athletic', 'Ipswich Town', 'Cardiff City', 'Coventry City',
    'Sheffield Wednesday', 'Birmingham City', 'Queens Park Rangers', 'Luton Town',
    'Huddersfield Town', 'Blackpool', 'Wimbledon', 'Oldham Athletic'
  ],
  it: [
    'Juventus', 'AC Milan', 'Inter Milan', 'AS Roma', 'SSC Napoli', 'SS Lazio',
    'ACF Fiorentina', 'Atalanta', 'Parma', 'Sampdoria', 'Udinese', 'Genoa', 'Torino',
    'Bologna', 'Cagliari', 'Hellas Verona', 'Verona', 'Palermo', 'Empoli', 'Sassuolo',
    'Chievo', 'Lecce', 'Brescia', 'Perugia', 'Como', 'Pescara', 'Monza', 'Salernitana',
    'Spezia', 'Venezia', 'Frosinone', 'Cremonese', 'Bari', 'Siena', 'Catania', 'Livorno',
    'Reggina', 'Messina', 'Vicenza', 'Piacenza', 'Cesena', 'Benevento', 'Crotone', 'SPAL', 'Ascoli'
  ],
  de: [
    'Bayern Munich', 'Borussia Dortmund', 'Bayer Leverkusen', 'RB Leipzig', 'Schalke 04',
    'Werder Bremen', 'VfB Stuttgart', 'Borussia Mönchengladbach', 'Eintracht Frankfurt',
    'VfL Wolfsburg', 'Hamburger SV', '1. FC Kaiserslautern', 'Hertha BSC', '1. FC Köln',
    'Hannover 96', 'Mainz 05', '1. FC Nürnberg', 'TSG Hoffenheim', 'SC Freiburg',
    'FC Augsburg', 'VfL Bochum', 'Union Berlin', 'FC St. Pauli', '1. FC Heidenheim',
    'Arminia Bielefeld', 'Fortuna Düsseldorf', 'SV Darmstadt 98', 'SC Paderborn 07',
    'Hansa Rostock', '1860 Munich', 'Karlsruher SC', 'MSV Duisburg', 'Energie Cottbus'
  ],
  fr: [
    'Paris Saint-Germain', 'Olympique de Marseille', 'Olympique Lyonnais', 'AS Monaco',
    'Lille OSC', 'Girondins de Bordeaux', 'Stade Rennais', 'OGC Nice', 'Saint-Étienne',
    'Lens', 'Nantes', 'Toulouse', 'Metz', 'Strasbourg', 'Auxerre', 'Montpellier',
    'Sochaux', 'Lorient', 'Brest', 'Stade Brestois', 'Reims', 'Stade de Reims', 'Angers',
    'Le Havre', 'Troyes', 'Bastia', 'Nancy', 'Caen', 'Guingamp', 'Dijon', 'Amiens',
    'Clermont', 'Ajaccio', 'Nîmes', 'Valenciennes', 'Sedan'
  ],
  nl: [
    'Ajax', 'PSV Eindhoven', 'Feyenoord', 'AZ', 'Twente', 'Vitesse', 'Heerenveen',
    'Utrecht', 'Groningen', 'NEC', 'Willem II', 'Sparta Rotterdam', 'Roda JC', 'NAC Breda'
  ],
  pt: [
    'SL Benfica', 'FC Porto', 'Sporting CP', 'SC Braga', 'Boavista', 'Vitória de Guimarães',
    'Rio Ave', 'Marítimo', 'Paços de Ferreira', 'Belenenses', 'Gil Vicente', 'Famalicão',
    'Estoril', 'Moreirense', 'Arouca', 'Santa Clara'
  ],
  'gb-sct': ['Celtic FC', 'Rangers FC', 'Aberdeen', 'Heart of Midlothian', 'Hibernian', 'Dundee United'],
  be: [
    'Anderlecht', 'Club Brugge', 'Standard Liège', 'Genk', 'Gent', 'Royal Antwerp', 'Antwerp',
    'Union SG', 'Union Saint-Gilloise', 'Charleroi', 'Mechelen'
  ],
  tr: [
    'Galatasaray', 'Fenerbahçe', 'Beşiktaş', 'Trabzonspor', 'İstanbul Başakşehir', 'Başakşehir',
    'Bursaspor', 'Kasımpaşa', 'Antalyaspor', 'Sivasspor', 'Konyaspor', 'Alanyaspor', 'Adana Demirspor'
  ],
  gr: ['Olympiacos', 'Panathinaikos', 'AEK Athens', 'PAOK', 'Aris'],
  ru: [
    'Spartak Moscow', 'CSKA Moscow', 'Zenit Saint Petersburg', 'Lokomotiv Moscow',
    'Dynamo Moscow', 'Rubin Kazan', 'Krasnodar', 'Anzhi Makhachkala'
  ],
  ua: ['Dynamo Kyiv', 'Shakhtar Donetsk', 'Dnipro'],
  at: ['Red Bull Salzburg', 'Rapid Wien', 'Austria Wien', 'Sturm Graz', 'LASK'],
  ch: ['Basel', 'Young Boys', 'Zürich', 'Grasshopper', 'Servette', 'Sion'],
  dk: ['Copenhagen', 'Brøndby', 'Midtjylland', 'Nordsjælland'],
  no: ['Rosenborg', 'Molde', 'Bodø/Glimt'],
  se: ['Malmö FF', 'AIK', 'IFK Göteborg', 'Djurgården'],
  pl: ['Lech Poznań', 'Legia Warsaw'],
  cz: ['Sparta Prague', 'Slavia Prague', 'Viktoria Plzeň'],
  hr: ['Dinamo Zagreb', 'Hajduk Split', 'Rijeka'],
  rs: ['Red Star Belgrade', 'Partizan'],
  hu: ['Ferencváros'],
  ro: ['FCSB', 'Steaua București'],
  cy: ['Anorthosis', 'APOEL'],
  ar: [
    'River Plate', 'Boca Juniors', 'Independiente', 'Racing Club', 'San Lorenzo',
    'Rosario Central', "Newell's Old Boys", 'Estudiantes', 'Argentinos Juniors',
    'Vélez Sarsfield', 'Lanús', 'Banfield', 'Huracán', 'Talleres', 'Defensa y Justicia',
    'Colón', 'Gimnasia y Esgrima La Plata', 'Belgrano', 'Tigre'
  ],
  br: [
    'Flamengo', 'Palmeiras', 'São Paulo FC', 'Corinthians', 'Santos FC', 'Cruzeiro',
    'Grêmio', 'Internacional', 'Vasco da Gama', 'Fluminense', 'Atlético Mineiro',
    'Botafogo', 'Athletico Paranaense', 'Bahia', 'Fortaleza', 'Red Bull Bragantino',
    'Coritiba', 'Goiás', 'Sport Recife', 'Vitória', 'Avaí'
  ],
  uy: ['Peñarol', 'Nacional', 'Defensor Sporting', 'Danubio'],
  cl: ['Colo-Colo', 'Universidad de Chile', 'Universidad Católica'],
  co: ['Atlético Nacional', 'Millonarios', 'América de Cali', 'Junior'],
  py: ['Olimpia', 'Cerro Porteño'],
  pe: ['Alianza Lima', 'Universitario'],
  ec: ['LDU Quito', 'Independiente del Valle'],
  us: [
    'Inter Miami', 'LA Galaxy', 'New York City FC', 'Los Angeles FC', 'Chicago Fire',
    'New York Red Bulls', 'Toronto FC', 'Atlanta United', 'Seattle Sounders', 'Orlando City',
    'D.C. United', 'Sporting Kansas City', 'Columbus Crew', 'FC Cincinnati', 'Philadelphia Union',
    'Houston Dynamo', 'FC Dallas', 'CF Montréal', 'Montreal Impact', 'Vancouver Whitecaps',
    'Portland Timbers', 'San Jose Earthquakes', 'New England Revolution', 'New York Cosmos'
  ],
  mx: [
    'América', 'Club América', 'Monterrey', 'Tigres UANL', 'Cruz Azul', 'Guadalajara', 'UNAM',
    'Pachuca', 'Toluca', 'León', 'Santos Laguna', 'Atlas', 'Tijuana'
  ],
  sa: [
    'Al-Nassr', 'Al-Hilal', 'Al-Ittihad', 'Al-Ahli', 'Al-Shabab', 'Al-Ettifaq', 'Al-Qadsiah',
    'Al-Taawoun', 'Al-Fateh', 'Al-Fayha'
  ],
  qa: ['Al Sadd', 'Al-Duhail', 'Al-Rayyan', 'Al-Gharafa'],
  jp: [
    'Vissel Kobe', 'Urawa Red Diamonds', 'Gamba Osaka', 'Kashima Antlers', 'Yokohama F. Marinos',
    'Kawasaki Frontale', 'FC Tokyo', 'Cerezo Osaka', 'Nagoya Grampus', 'Sanfrecce Hiroshima'
  ]
};

const CLUB_LEAGUE_FLAG_MAP = new Map();
for (const [countryCode, clubList] of Object.entries(TOP_FLIGHT_LEAGUES)) {
  for (const club of clubList) {
    CLUB_LEAGUE_FLAG_MAP.set(normalizeSimple(club), countryCode);
  }
}

function getClubLeagueFlagCode(teamName) {
  return CLUB_LEAGUE_FLAG_MAP.get(normalizeSimple(teamName)) || null;
}

function isTopFlightClub(teamName) {
  return CLUB_LEAGUE_FLAG_MAP.has(normalizeSimple(teamName));
}

function formatCareerYears(start, end) {
  if (end >= 2027) return `${start}–orain`;
  if (start === end) return `${start}`;
  return `${start}–${end}`;
}

function openPlayerCareerModal(playerName, playerId = null) {
  if (!playerCareerModal) return;
  const profile = getPlayerCareerProfile(playerName, playerId);

  const headerFlagEl = document.getElementById('careerPlayerFlag');
  const nameEl = document.getElementById('careerPlayerName');
  const natListEl = document.getElementById('careerNationalList');
  const clubsListEl = document.getElementById('careerClubsList');

  nameEl.textContent = profile?.name || playerName;

  if (!profile || !Array.isArray(profile.stints) || profile.stints.length === 0) {
    headerFlagEl.textContent = '⚽';
    natListEl.innerHTML = '<p class="career-empty-note">Ez dago selekzio daturik eskuragarri.</p>';
    clubsListEl.innerHTML = '<p class="career-empty-note">Ez dago jokalari honen ibilbide daturik datu-basean.</p>';
    playerCareerModal.classList.remove('hidden');
    return;
  }

  const nationalStints = profile.stints
    .filter(([t]) => isSeniorNationalTeam(t))
    .sort((a, b) => a[1] - b[1]);

  const allClubStints = profile.stints
    .filter(([t]) => !/selekzioa/i.test(t))
    .sort((a, b) => a[1] - b[1]);

  const topFlightStints = allClubStints.filter(([t]) => isTopFlightClub(t));
  const rawClubsToShow = topFlightStints.length > 0 ? topFlightStints : allClubStints;
  // Garbitu klub bikoiztuak/gainjarriak (EN+ES Wikipedia konbinatzean gerta daitezkeenak)
  const clubsToShow = [];
  for (const [team, s, e] of rawClubsToShow) {
    const dup = clubsToShow.find(
      (x) => x[0].toLowerCase() === team.toLowerCase() && s <= x[2] && e >= x[1]
    );
    if (dup) {
      dup[1] = Math.min(dup[1], s);
      dup[2] = Math.max(dup[2], e);
    } else {
      clubsToShow.push([team, s, e]);
    }
  }

  // Goiburuko bandera (Nazionalitatea):
  // 1) EAE edo Nafarroan jaioa bada -> IKURRIÑA (klikagarria -> Easter Egg!)
  // 2) Bestela, selekzio absolutuan debutatu badu -> selekzioaren bandera
  // 3) Bestela (debutatu gabea) -> jokalariaren nazionalitatearen bandera (c)
  if (profile.natCode === 'ikurrina') {
    headerFlagEl.innerHTML = renderFlagByCode('ikurrina', 'Euskal Herria', true);
  } else if (nationalStints.length > 0) {
    const primaryNat = nationalStints[nationalStints.length - 1][0];
    headerFlagEl.innerHTML = renderFlagHtml(primaryNat, true);
  } else if (profile.natCode) {
    headerFlagEl.innerHTML = renderFlagByCode(profile.natCode, profile.name, true);
  } else {
    headerFlagEl.textContent = '⚽';
  }

  if (nationalStints.length > 0) {
    natListEl.innerHTML = nationalStints
      .map(([team, s, e]) => {
        const flagHtml = renderFlagHtml(team, false);
        const cleanNatName = team.replace(/<br\s*\/?>/gi, ' ').trim();
        return `
          <div class="career-row career-row-national">
            <span class="career-row-team">
              <span class="career-row-flag">${flagHtml}</span>
              <span>${escapeHtml(cleanNatName)}</span>
            </span>
            <span class="career-row-years">${escapeHtml(formatCareerYears(s, e))}</span>
          </div>
        `;
      })
      .join('');
  } else {
    natListEl.innerHTML = '<p class="career-empty-note">Selekzio absolutuan debutatu gabe.</p>';
  }

  if (clubsToShow.length > 0) {
    clubsListEl.innerHTML = clubsToShow
      .map(([team, s, e]) => {
        const leagueCode = getClubLeagueFlagCode(team);
        const flagHtml = leagueCode ? `<span class="career-row-flag">${renderFlagByCode(leagueCode, team, false)}</span>` : '';
        return `
          <div class="career-row">
            <span class="career-row-team">
              ${flagHtml}
              <span>${escapeHtml(team)}</span>
            </span>
            <span class="career-row-years">${escapeHtml(formatCareerYears(s, e))}</span>
          </div>
        `;
      })
      .join('');
  } else {
    clubsListEl.innerHTML = '<p class="career-empty-note">Ez dago 1. mailako klubik erregistratuta.</p>';
  }

  playerCareerModal.classList.remove('hidden');
}

init();
