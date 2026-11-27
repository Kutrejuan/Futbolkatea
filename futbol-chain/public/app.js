import { callGeminiVerification } from './gemini-engine.js';

// Zailtasunaren araberako erronken katalogoa (euskarazko pistekin eta euskal jokalarien erronkekin)
const CHALLENGES = {
  daily: [
    { start: 'Lionel Messi', end: 'Raúl González', hint: 'Erronka Klasikoa: Izar argentinarretik kapitain zuri historikora.' },
    { start: 'Nico Williams', end: 'Ronaldo Nazário', hint: 'Euskal Erronka: Lotu Athletic-eko izarra eta Fenomeno brasildarra.' },
    { start: 'Lamine Yamal', end: 'Zinedine Zidane', hint: 'Belaunaldi ezberdinak: Lotu egungo harribitxia eta Zizou.' },
    { start: 'Mikel Oyarzabal', end: 'Ronaldinho', hint: 'Realeko kapitainetik futbolaren irribarrera.' },
    { start: 'Erling Haaland', end: 'Xabi Alonso', hint: 'Aurrelari norvegiarretik Tolosako maisura.' },
    { start: 'Aritz Aduriz', end: 'Kylian Mbappé', hint: 'San Mameseko golegiletik egungo izarrera.' },
    { start: 'Jude Bellingham', end: 'Thierry Henry', hint: 'Birminghametik Highburyko erregera.' }
  ],
  facil: [
    { start: 'Lionel Messi', end: 'Cristiano Ronaldo', hint: 'Maila Erraza: Taldekide komun asko izan zituzten (Di María, Piqué, Dybala...).' },
    { start: 'Nico Williams', end: 'Antoine Griezmann', hint: 'Maila Erraza: Selekzio edo LaLigako zubi errazak.' },
    { start: 'Mikel Merino', end: 'Iker Casillas', hint: 'Maila Erraza: Espainiako Selekzioko belaunaldiak lotu.' },
    { start: 'Robert Lewandowski', end: 'Xabi Alonso', hint: 'Maila Erraza: Bayern Munich-en bidea oso laburra da.' }
  ],
  medio: [
    { start: 'Lamine Yamal', end: 'Aritz Aduriz', hint: 'Maila Ertaina: Lotu egungo belaunaldia eta Athletic-eko kondaira.' },
    { start: 'Erling Haaland', end: 'Carles Puyol', hint: 'Maila Ertaina: Borussia Dortmund / Man City-tik Guardiolaren Barçara.' },
    { start: 'Takefusa Kubo', end: 'Roberto Carlos', hint: 'Maila Ertaina: Realetik Real Madril historikora.' },
    { start: 'Bukayo Saka', end: 'Kaká', hint: 'Maila Ertaina: Egungo Arsenaletik 2007ko Urrezko Baloira.' }
  ],
  leyenda: [
    { start: 'Nico Williams', end: 'Diego Maradona', hint: 'Kondaira Maila: 2026tik 80/90eko hamarkadara. Ibilbide luzeko beteranoak beharko dituzu!' },
    { start: 'Mikel Oyarzabal', end: 'Gabriel Batistuta', hint: 'Kondaira Maila: Zubietatik 90eko Serie A-ko Batigol-era.' },
    { start: 'Erling Haaland', end: 'Romário', hint: 'Kondaira Maila: Norvegiatik 90eko aurrelari brasildar mitikora.' },
    { start: 'Lamine Yamal', end: 'Paolo Maldini', hint: 'Kondaira Maila: Egungo Barçatik Milaneko kapitain betikora.' }
  ]
};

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

function getStoredApiKey() {
  return localStorage.getItem('FUTBOLCHAIN_GEMINI_KEY') || '';
}

function updateApiKeyIndicator() {
  const hasLocalKey = Boolean(getStoredApiKey());
  if (hasLocalKey) {
    apiKeyStatusDot.classList.add('ready');
    apiKeyInput.value = getStoredApiKey();
  } else {
    apiKeyStatusDot.classList.remove('ready');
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
    challengeDescription.textContent = `🎯 Lagun batek partekatutako erronka: Lotu ${fromParam} eta ${toParam}.`;
  } else {
    startPlayerInput.value = 'Lionel Messi';
    endPlayerInput.value = 'Raúl González';
    state.intermediateSteps = ['Andrés Iniesta', 'Iker Casillas'];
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
        <div class="node-badge badge-step">${index + 1}. KATEBEGIA</div>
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
    const dayIndex = new Date().getDate() % CHALLENGES.daily.length;
    applyChallenge(CHALLENGES.daily[dayIndex]);
  });

  document.querySelectorAll('[data-difficulty]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      setActiveChip(e.currentTarget);
      const diff = btn.dataset.difficulty;
      const list = CHALLENGES[diff] || CHALLENGES.facil;
      const randomItem = list[Math.floor(Math.random() * list.length)];
      applyChallenge(randomItem);
    });
  });

  document.getElementById('btnShareChallenge').addEventListener('click', () => {
    const start = startPlayerInput.value.trim() || 'Lionel Messi';
    const end = endPlayerInput.value.trim() || 'Raúl González';
    const shareUrl = `${window.location.origin}${window.location.pathname}?from=${encodeURIComponent(start)}&to=${encodeURIComponent(end)}`;
    const shareText = `⚽ Gai zara ${start} eta ${end} lotzeko taldekideak aipatuz?\nJokatu erronka hau FutbolKatea AI-n:\n${shareUrl}`;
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
  document.querySelectorAll('.challenge-buttons .btn-chip').forEach((b) => {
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
    ? 'AI-aren VAR-ak talde edo selekzioetako kointzidentzia guztiak baieztatu ditu.'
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

  if (result.optimalPath && Array.isArray(result.optimalPath.chain)) {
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
  const text = `⚽ FutbolKatea AI\n${start} ➡️ ${end}\n⚽─${emojis}─🥅\n${statusText}\nUrrats gutxiagotan egin dezakezu?\n${shareUrl}`;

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
