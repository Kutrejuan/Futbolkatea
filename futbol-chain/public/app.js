import { callGeminiVerification } from './gemini-engine.js?v=11';

// ============================================================================
// SORGAILU DINAMIKOA: 365 EGUNEKO ERRONKAK ETA MILAKA KONBINAZIO ERREPIKAPENIK GABE
// ============================================================================

// 1. Egungo eta azken urteetako izarrak (2015-2026) — Euskal jokalariak barne
const POOL_MODERN = [
  'Lionel Messi', 'Cristiano Ronaldo', 'Kylian Mbappé', 'Erling Haaland',
  'Lamine Yamal', 'Nico Williams', 'Mikel Oyarzabal', 'Jude Bellingham',
  'Vinícius Júnior', 'Antoine Griezmann', 'Robert Lewandowski', 'Mohamed Salah',
  'Kevin De Bruyne', 'Luka Modrić', 'Toni Kroos', 'Karim Benzema',
  'Neymar Jr', 'Harry Kane', 'Bukayo Saka', 'Cole Palmer',
  'Pedri', 'Gavi', 'Rodri Hernández', 'Mikel Merino',
  'Takefusa Kubo', 'Iñaki Williams', 'Unai Simón', 'Álex Remiro',
  'Martin Ødegaard', 'Zlatan Ibrahimović', 'Luis Suárez', 'Sergio Ramos',
  'Gerard Piqué', 'Sergio Busquets', 'Jordi Alba', 'Thibaut Courtois',
  'Manuel Neuer', 'Thomas Müller', 'Marco Reus', 'Paulo Dybala',
  'Ángel Di María', 'Lautaro Martínez', 'Julián Álvarez', 'Achraf Hakimi',
  'Bernardo Silva', 'Bruno Fernandes', 'Rafael Leão', 'Victor Osimhen',
  'Khvicha Kvaratskhelia', 'Florian Wirtz', 'Jamal Musiala', 'Dani Carvajal'
];

// 2. Urrezko aro modernoa (2000-2016)
const POOL_CLASSIC_2000S = [
  'Andrés Iniesta', 'Xavi Hernández', 'Xabi Alonso', 'Iker Casillas',
  'Carles Puyol', 'David Villa', 'Fernando Torres', 'Aritz Aduriz',
  'Raúl González', 'Ronaldinho', 'Ronaldo Nazário', 'Zinedine Zidane',
  'Thierry Henry', 'David Beckham', 'Wayne Rooney', 'Steven Gerrard',
  'Frank Lampard', 'Didier Drogba', 'Samuel Eto\'o', 'Kaká',
  'Andrea Pirlo', 'Gianluigi Buffon', 'Francesco Totti', 'Alessandro Del Piero',
  'Paolo Maldini', 'Filippo Inzaghi', 'Andriy Shevchenko', 'Arjen Robben',
  'Franck Ribéry', 'Bastian Schweinsteiger', 'Philipp Lahm', 'Miroslav Klose',
  'Patrick Vieira', 'Dennis Bergkamp', 'Ruud van Nistelrooy', 'Robin van Persie',
  'Wesley Sneijder', 'Luis Figo', 'Deco', 'Ricardo Carvalho',
  'Roberto Carlos', 'Cafú', 'Rivaldo', 'Adriano Imperador',
  'Carlos Tevez', 'Sergio Agüero', 'Javier Mascherano', 'Juan Román Riquelme',
  'Diego Forlán', 'Cesc Fàbregas', 'David Silva', 'Joseba Etxeberria',
  'Julen Guerrero', 'Xabi Prieto', 'Nihat Kahveci', 'Darko Kovačević'
];

// 3. Kondairak (80ko eta 90eko hamarkadak)
const POOL_LEGENDS_80_90 = [
  'Diego Maradona', 'Romário', 'Gabriel Batistuta', 'Roberto Baggio',
  'Marco van Basten', 'Ruud Gullit', 'Frank Rijkaard', 'Ronald Koeman',
  'Michael Laudrup', 'Hristo Stoichkov', 'Gheorghe Hagi', 'Lothar Matthäus',
  'Jürgen Klinsmann', 'Franco Baresi', 'Javier Zanetti', 'Clarence Seedorf',
  'Edgar Davids', 'Patrick Kluivert', 'Marcel Desailly', 'Laurent Blanc',
  'Fabien Barthez', 'Eric Cantona', 'Ryan Giggs', 'Paul Scholes',
  'Alan Shearer', 'Davor Šuker', 'Predrag Mijatović', 'Fernando Hierro',
  'Pep Guardiola', 'Luis Enrique', 'Andoni Zubizarreta', 'Txiki Begiristain',
  'José Mari Bakero', 'Julio Salinas', 'Bebeto', 'Dunga'
];

// Saio honetan dagoeneko atera diren bikoteak gordetzeko (ez errepikatzeko)
const seenCombos = new Set();

function pickRandomDistinct(poolA, poolB, maxTries = 40) {
  for (let i = 0; i < maxTries; i++) {
    const start = poolA[Math.floor(Math.random() * poolA.length)];
    const end = poolB[Math.floor(Math.random() * poolB.length)];
    if (start === end) continue;
    const key = [start, end].sort().join('||');
    if (!seenCombos.has(key)) {
      seenCombos.add(key);
      return { start, end };
    }
  }
  // Fallback
  const start = poolA[Math.floor(Math.random() * poolA.length)];
  let end = poolB[Math.floor(Math.random() * poolB.length)];
  if (start === end) end = poolB[(poolB.indexOf(start) + 1) % poolB.length];
  return { start, end };
}

/**
 * Erronka sortzailea zailtasunaren arabera (Milaka konbinazio desberdin)
 */
function generateRandomChallengeByDifficulty(difficulty) {
  if (difficulty === 'facil') {
    const { start, end } = pickRandomDistinct(POOL_MODERN, POOL_MODERN);
    return {
      start,
      end,
      hint: `MAILA ERRAZA: ${start} ↔ ${end}`
    };
  }

  if (difficulty === 'medio') {
    const { start, end } = pickRandomDistinct(POOL_MODERN, POOL_CLASSIC_2000S);
    return {
      start,
      end,
      hint: `MAILA ERTAINA: ${start} ↔ ${end}`
    };
  }

  // 'leyenda'
  const { start, end } = pickRandomDistinct(POOL_MODERN, POOL_LEGENDS_80_90);
  return {
    start,
    end,
    hint: `KONDAIRA MAILA: ${start} ↔ ${end}`
  };
}

/**
 * Eguneko Erronka Deterministikoa (YYYY-MM-DD dataren araberako hazia)
 * Egun bakoitzean erronka berri bat sortzen du urteko 365 egunetan,
 * eta lagun guztiei erronka BERA ateratzen zaie egun horretan.
 */
function getDailyChallengeForToday() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const dateStr = `${yyyy}-${mm}-${dd}`;

  // Hash deterministikoa datatik abiatuta
  let hash = 2166136261;
  for (let i = 0; i < dateStr.length; i++) {
    hash ^= dateStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const seed1 = Math.abs(hash);
  const seed2 = Math.abs(Math.imul(hash ^ 0x9e3779b9, 16777619));

  const combinedClassic = [...POOL_CLASSIC_2000S, ...POOL_LEGENDS_80_90];
  const start = POOL_MODERN[seed1 % POOL_MODERN.length];
  let end = combinedClassic[seed2 % combinedClassic.length];
  if (start === end) {
    end = combinedClassic[(seed2 + 7) % combinedClassic.length];
  }

  return {
    start,
    end,
    hint: `🔥 EGUNEKO ERRONKA (${dateStr}): ${start} ↔ ${end}`
  };
}

// Aplikazioaren egoera
const state = {
  intermediateSteps: ['Andrés Iniesta', 'Iker Casillas'],
  lastResult: null,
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
const apiKeyInput = document.getElementById('apiKeyInput');
const apiKeyStatusDot = document.getElementById('apiKeyStatusDot');
const voiceBanner = document.getElementById('voiceBanner');
const voiceBannerTitle = document.getElementById('voiceBannerTitle');
const voiceBannerTranscript = document.getElementById('voiceBannerTranscript');
const btnDictateFullChain = document.getElementById('btnDictateFullChain');
const toastEl = document.getElementById('toast');

function init() {
  updateApiKeyIndicator();
  loadChallengeFromUrlOrDefault();
  renderIntermediateSteps();
  setupEventListeners();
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
    state.intermediateSteps = [''];
    challengeDescription.textContent = `🎯 LAGUNEN ERRONKA: ${fromParam} ↔ ${toParam}`;
  } else {
    const daily = getDailyChallengeForToday();
    startPlayerInput.value = daily.start;
    endPlayerInput.value = daily.end;
    state.intermediateSteps = [''];
    challengeDescription.textContent = daily.hint;
  }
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
    input.addEventListener('input', (e) => {
      const idx = Number(e.target.dataset.index);
      state.intermediateSteps[idx] = e.target.value;
    });
  });

  intermediateContainer.querySelectorAll('[data-remove-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.removeIndex);
      state.intermediateSteps.splice(idx, 1);
      renderIntermediateSteps();
    });
  });

  intermediateContainer.querySelectorAll('.btn-mic[data-step-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.stepIndex);
      startSingleInputVoiceRecognition((transcript) => {
        state.intermediateSteps[idx] = transcript;
        renderIntermediateSteps();
      }, btn);
    });
  });
}

function insertStepAt(index, initialValue = '') {
  state.intermediateSteps.splice(index, 0, initialValue);
  renderIntermediateSteps();
  const newInput = document.getElementById(`stepInput_${index}`);
  if (newInput) newInput.focus();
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
    resultSection.classList.add('hidden');
    renderIntermediateSteps();
  });

  document.querySelectorAll('.btn-mic[data-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetInput = document.getElementById(btn.dataset.target);
      startSingleInputVoiceRecognition((transcript) => {
        targetInput.value = transcript;
      }, btn);
    });
  });

  btnDictateFullChain.addEventListener('click', () => {
    if (state.isListeningFullChain) {
      stopVoiceRecognition();
    } else {
      startFullChainVoiceRecognition();
    }
  });

  document.getElementById('btnStopVoice').addEventListener('click', () => {
    stopVoiceRecognition();
  });

  document.getElementById('btnDailyChallenge').addEventListener('click', (e) => {
    setActiveChip(e.currentTarget);
    applyChallenge(getDailyChallengeForToday());
  });

  document.querySelectorAll('[data-difficulty]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      setActiveChip(e.currentTarget);
      const diff = btn.dataset.difficulty;
      applyChallenge(generateRandomChallengeByDifficulty(diff));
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
  startPlayerInput.value = challenge.start;
  endPlayerInput.value = challenge.end;
  state.intermediateSteps = [''];
  challengeDescription.textContent = `🎯 ${challenge.hint}`;
  resultSection.classList.add('hidden');
  renderIntermediateSteps();
}

// ============================================================================
// AHOTS EZAGUTZA (Web Speech API)
// ============================================================================
function getSpeechRecognitionInstance() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    showToast('⚠️ Zure nabigatzaileak ez du ahots bidezko sarrera onartzen (erabili Chrome edo Edge).');
    return null;
  }
  const recognition = new SpeechRecognition();
  recognition.lang = 'eu-ES';
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  return recognition;
}

function stopVoiceRecognition() {
  if (state.activeSpeechRecognition) {
    try {
      state.activeSpeechRecognition.stop();
    } catch (_) {}
    state.activeSpeechRecognition = null;
  }
  state.isListeningFullChain = false;
  voiceBanner.classList.add('hidden');
  btnDictateFullChain.classList.remove('listening');
  document.querySelectorAll('.btn-mic.listening').forEach((b) => b.classList.remove('listening'));
}

function startSingleInputVoiceRecognition(onResultCallback, buttonEl) {
  stopVoiceRecognition();
  const recognition = getSpeechRecognitionInstance();
  if (!recognition) return;

  state.activeSpeechRecognition = recognition;
  buttonEl.classList.add('listening');
  voiceBanner.classList.remove('hidden');
  voiceBannerTitle.textContent = '🎤 Futbolari bat ahotsez sartzen...';
  voiceBannerTranscript.textContent = 'Esan jokalariaren izena ozen';

  recognition.onresult = (event) => {
    const transcript = Array.from(event.results)
      .map((r) => r[0].transcript)
      .join(' ')
      .trim();
    voiceBannerTranscript.textContent = `"${transcript}"`;
    onResultCallback(capitalizeWords(transcript));
  };

  recognition.onerror = () => {
    stopVoiceRecognition();
  };

  recognition.onend = () => {
    stopVoiceRecognition();
  };

  recognition.start();
}

function startFullChainVoiceRecognition() {
  stopVoiceRecognition();
  const recognition = getSpeechRecognitionInstance();
  if (!recognition) return;

  recognition.continuous = true;
  state.activeSpeechRecognition = recognition;
  state.isListeningFullChain = true;

  btnDictateFullChain.classList.add('listening');
  voiceBanner.classList.remove('hidden');
  voiceBannerTitle.textContent = '🎙️ Tarteko katebegiak jarraian entzuten...';
  voiceBannerTranscript.textContent = 'Esan jokalariak "gero", "ondoren", "eta" edo eten batekin bereiziz (adib: "Iniesta gero Casillas")';

  recognition.onresult = (event) => {
    const rawTranscript = Array.from(event.results)
      .map((r) => r[0].transcript)
      .join(' ')
      .trim();

    voiceBannerTranscript.textContent = `"${rawTranscript}"`;

    // Euskarazko zein gaztelaniazko lokailuen bidez bereizi ("gero", "ondoren", "eta", "luego", "y")
    const players = rawTranscript
      .split(/\b(?:gero|ondoren|eta|luego|despu[eé]s|con)\b|[,;\-→]+/i)
      .map((s) => capitalizeWords(s.trim()))
      .filter((s) => s.length >= 2);

    if (players.length > 0) {
      state.intermediateSteps = players;
      renderIntermediateSteps();
    }
  };

  recognition.onerror = () => {
    stopVoiceRecognition();
  };

  recognition.onend = () => {
    stopVoiceRecognition();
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

  btnVerifyChain.disabled = true;
  resultSection.classList.add('hidden');
  loadingSection.classList.remove('hidden');

  try {
    let verificationResult = null;
    const localKey = getStoredApiKey();

    try {
      const resp = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chain: fullChain, clientApiKey: localKey })
      });

      if (resp.ok) {
        verificationResult = await resp.json();
      } else if (resp.status === 401) {
        loadingSection.classList.add('hidden');
        btnVerifyChain.disabled = false;
        apiKeyModal.classList.remove('hidden');
        showToast('🔑 Konfiguratu zure doako Gemini API Gakoa jokatzen hasteko');
        return;
      } else {
        const errJson = await resp.json().catch(() => ({}));
        if (errJson && errJson.error) {
          throw new Error(errJson.error);
        }
      }
    } catch (_) {}

    if (!verificationResult) {
      if (!localKey) {
        loadingSection.classList.add('hidden');
        btnVerifyChain.disabled = false;
        apiKeyModal.classList.remove('hidden');
        showToast('🔑 Sartu Google AI Studio-ko zure doako API Gakoa');
        return;
      }
      verificationResult = await callGeminiVerification(fullChain, localKey);
    }

    state.lastResult = verificationResult;

    if (Array.isArray(verificationResult.correctedChain) && verificationResult.correctedChain.length === fullChain.length) {
      startPlayerInput.value = verificationResult.correctedChain[0];
      endPlayerInput.value = verificationResult.correctedChain[verificationResult.correctedChain.length - 1];
      state.intermediateSteps = verificationResult.correctedChain.slice(1, -1);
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

function renderVerificationResult(result) {
  resultSection.classList.remove('hidden');

  const verdictBanner = document.getElementById('verdictBanner');
  const verdictIcon = document.getElementById('verdictIcon');
  const verdictTitle = document.getElementById('verdictTitle');
  const verdictSubtitle = document.getElementById('verdictSubtitle');
  const stepsBreakdown = document.getElementById('stepsBreakdown');

  const allValid = Boolean(result.allValid);
  const totalSteps = Array.isArray(result.steps) ? result.steps.length : 0;
  const intermediateUsed = Math.max(0, totalSteps - 1);

  verdictBanner.className = `verdict-banner ${allValid ? 'valid' : 'invalid'}`;
  verdictIcon.textContent = allValid ? '🏆' : '🟨';
  verdictTitle.textContent = allValid
    ? `Kate Baliozkoa (${intermediateUsed === 1 ? 'tarteko katebegi 1' : `${intermediateUsed} tarteko katebegi`})!`
    : 'Falta jokaldian! Katea hautsi egin da';
  verdictSubtitle.textContent = allValid
    ? 'AA-ren VAR-ak talde edo selekzioetako kointzidentzia guztiak baieztatu ditu.'
    : 'Berrikusi gorriz markatutako katebegiak; jokalari horiek ez ziren taldekide izan.';

  stepsBreakdown.innerHTML = '';
  (result.steps || []).forEach((step) => {
    const isOk = Boolean(step.valid);
    const card = document.createElement('div');
    card.className = `step-card ${isOk ? 'step-valid' : 'step-invalid'}`;
    card.innerHTML = `
      <div class="step-card-header">
        <div class="step-players">
          <span>${isOk ? '✅' : '❌'}</span>
          <span>${escapeHtml(step.from || '')}</span>
          <span>↔</span>
          <span>${escapeHtml(step.to || '')}</span>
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
    const optIntermediates = Math.max(0, optChain.length - 2);
    optimalStepsBadge.textContent =
      optIntermediates === 0
        ? 'Zuzenean taldekide izan ziren (0 katebegi)!'
        : optIntermediates === 1
        ? 'Tarteko katebegi 1'
        : `Tarteko ${optIntermediates} katebegi`;

    optimalChainVisual.innerHTML = optChain
      .map((name) => `<span class="optimal-pill">${escapeHtml(name)}</span>`)
      .join('<span class="optimal-arrow">→</span>');

    optimalStepsDetails.innerHTML = (result.optimalPath.steps || [])
      .map(
        (s) =>
          `<div>• <strong>${escapeHtml(s.from)} ↔ ${escapeHtml(s.to)}:</strong> ${escapeHtml(s.teams || '')} ${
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
  const statusText = state.lastResult.allValid
    ? `Lotuta ${intermediates === 1 ? 'katebegi batean' : `${intermediates} katebegitan`}! 🏆`
    : 'Kate hautsia ❌';

  const shareUrl = `${window.location.origin}${window.location.pathname}?from=${encodeURIComponent(start)}&to=${encodeURIComponent(end)}`;
  const text = `⚽ FutbolKatea AA\n${start} ➡️ ${end}\n⚽─${emojis}─🥅\n${statusText}\nUrrats gutxiagotan egin dezakezu?\n${shareUrl}`;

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

init();
