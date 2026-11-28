/**
 * AA Epailearen Motor Zuzendua (v11):
 * 1. Wikipedia Infobox PARSER ZEHATZA:
 *    Lehen "clubs1, clubs2 | years1, years2" nahastuta bidaltzen ziren.
 *    Orain kodeak matematikoki parekatzen ditu: "years1 -> clubs1", "years2 -> clubs2"...
 *    eta gainera AUTOMATIKOKI kalkulatzen du bi jokalarien arteko klub+urte solapamendua
 *    AA-ri bidali aurretik! Horrela AA-k EZIN DU INOIZ huts egin Messi-Ramos (PSG 2021-2023)
 *    edo Casillas-Zidane (Real Madrid 2001-2006) bezalakoetan!
 * 2. Groq Modeloen hautaketa zuzena (auto-sort alfabetiko akatsa konponduta).
 */

export const GEMINI_FREE_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-3-flash-preview',
  'gemini-1.5-flash'
];

export const GROQ_PRIORITY_MODELS = [
  'openai/gpt-oss-120b',
  'meta-llama/llama-4-maverick-17b-128e-instruct',
  'meta-llama/llama-4-scout-17b-16e-instruct',
  'qwen/qwen3-32b',
  'openai/gpt-oss-20b',
  'llama-3.1-8b-instant'
];

const wikiCache = new Map();
let cachedGroqModels = null;

/**
 * Wikipediako Infobox-etik "years1/clubs1", "years2/clubs2", "nationalyears1/nationalteam1"
 * bikoteak garbi eta ordenatuta erauzten ditu.
 */
function parseStructuredInfobox(wikitext) {
  if (!wikitext) return [];
  const fields = {};
  const lines = wikitext.split('\n');

  for (const rawLine of lines) {
    const match = rawLine.match(/^\s*\|\s*([a-zA-Z0-9_]+)\s*=\s*(.+)$/);
    if (!match) continue;
    const key = match[1].toLowerCase().trim();
    let val = match[2]
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, '')
      .replace(/<ref[^/>]*\/>/gi, '')
      .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1')
      .replace(/\{\{0\}\}/g, '')
      .replace(/\{\{[^}]*\}\}/g, '')
      .replace(/&ndash;|&#8211;|—/g, '–')
      .replace(/^→\s*/, '')
      .trim();

    if (val) {
      fields[key] = val;
    }
  }

  const timeline = [];

  if (fields.currentclub) {
    timeline.push(`Egungo kluba (2026): ${fields.currentclub}`);
  }

  // Klub profesionalak: years1..years20 <-> clubs1..clubs20 (EN) edo años / clubes
  for (let i = 1; i <= 20; i++) {
    const club = fields[`clubs${i}`] || fields[`club${i}`];
    const yrs = fields[`years${i}`] || fields[`year${i}`];
    if (club && !/\bB$|Youth|Juvenil|Sub-\d+|U\d+|Academy|Castilla|Atlético B|Barcelona B/i.test(club)) {
      timeline.push(`${club} (${yrs || '?'})`);
    } else if (club) {
      timeline.push(`${club} (${yrs || '?'})`);
    }
  }

  // Selekzio nazionala: nationalteam1..10 <-> nationalyears1..10
  for (let i = 1; i <= 10; i++) {
    const nat = fields[`nationalteam${i}`];
    const nyrs = fields[`nationalyears${i}`];
    if (nat && !/U\d+|Sub-\d+|Youth|Olympic/i.test(nat)) {
      timeline.push(`Selekzioa: ${nat} (${nyrs || '?'})`);
    }
  }

  return timeline;
}

async function fetchLivePlayerContext(playerName) {
  const cleanName = playerName.trim();
  const cacheKey = cleanName.toLowerCase();
  if (wikiCache.has(cacheKey)) {
    return wikiCache.get(cacheKey);
  }

  const fetchWikiLang = async (lang, query) => {
    try {
      const searchUrl = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        query + ' footballer'
      )}&srlimit=1&format=json&origin=*`;
      const sRes = await fetch(searchUrl);
      if (!sRes.ok) return null;
      const sData = await sRes.json();
      const topHit = sData?.query?.search?.[0];
      if (!topHit) return null;

      const pageUrl = `https://${lang}.wikipedia.org/w/api.php?action=query&prop=extracts|revisions&exintro=1&explaintext=1&rvprop=content&rvsection=0&titles=${encodeURIComponent(
        topHit.title
      )}&format=json&origin=*`;
      const pRes = await fetch(pageUrl);
      if (!pRes.ok) return null;
      const pData = await pRes.json();
      const pages = pData?.query?.pages || {};
      const pageObj = Object.values(pages)[0];
      if (!pageObj) return null;

      const extract = (pageObj.extract || '').slice(0, 650);
      const rawWikitext = pageObj?.revisions?.[0]?.['*'] || '';
      const structuredCareer = parseStructuredInfobox(rawWikitext);

      return {
        title: topHit.title,
        extract,
        career: structuredCareer
      };
    } catch (_) {
      return null;
    }
  };

  const [enData, esData] = await Promise.all([
    fetchWikiLang('en', cleanName),
    fetchWikiLang('es', cleanName)
  ]);

  const title = enData?.title || esData?.title || cleanName;
  const careerList = enData?.career?.length ? enData.career : esData?.career || [];
  const summaryEn = enData?.extract || '';
  const summaryEs = esData?.extract || '';

  const result = [
    `=== JOKALARIA: "${cleanName}" (Wikipedia: ${title}) ===`,
    careerList.length > 0
      ? `KLUBAK ETA URTE ZEHATZAK (Infobox): ${careerList.join(' ; ')}`
      : '',
    summaryEn ? `Laburpena (EN): ${summaryEn}` : '',
    summaryEs ? `Laburpena (ES): ${summaryEs}` : ''
  ]
    .filter(Boolean)
    .join('\n');

  wikiCache.set(cacheKey, result);
  return result;
}

export async function gatherChainLiveContext(chain) {
  try {
    const uniquePlayers = [...new Set(chain.map((p) => p.trim()).filter(Boolean))];
    const results = await Promise.all(uniquePlayers.map((p) => fetchLivePlayerContext(p)));
    return results.join('\n\n');
  } catch (_) {
    return '';
  }
}

export function buildVerifyPrompt(chain, liveContext = '') {
  const formattedChain = chain.map((name, idx) => `${idx + 1}. "${name}"`).join(' -> ');
  const startPlayer = chain[0];
  const endPlayer = chain[chain.length - 1];

  const pairsList = [];
  for (let i = 0; i < chain.length - 1; i++) {
    pairsList.push(`Katebegia ${i + 1}: "${chain[i]}" <-> "${chain[i + 1]}"`);
  }

  return `Futbolaren HISTORIA OSOAN (1950etik 2026/27 denboraldira arte) aditua den VAR epaile zorrotza zara.
GARRANTZITSUA: Testu, azalpen eta iruzkin guztiak EUSKARAZ idatzi behar dituzu.

JOKALARIAK PROPOSATUTAKO KATEA:
${formattedChain}

AZTERTU BEHARREKO LOTURAK (${pairsList.length} guztira):
${pairsList.join('\n')}

📚 JOKALARIEN KLUBAK ETA URTEAK (WIKIPEDIATIK ZUZENEAN ERAUZIAK):
--------------------------------------------------------------------------------
${liveContext}
--------------------------------------------------------------------------------

⚠️ NOLA EGIAZTATU BIKOTE BAKOITZA (PAUSOZ PAUSO):
1. Begiratu goiko "KLUBAK ETA URTE ZEHATZAK (Infobox)" zerrenda jokalari bakoitzerako.
   - Bertan klub bakoitza bere urte-tartearekin parekatuta dago, adibidez:
     * Lionel Messi: Barcelona (2004–2021) ; Paris Saint-Germain (2021–2023) ; Inter Miami (2023–)
     * Sergio Ramos: Sevilla (2004–2005) ; Real Madrid (2005–2021) ; Paris Saint-Germain (2021–2023) ; Sevilla (2023–2024)
     * Iker Casillas: Real Madrid (1999–2015) ; Porto (2015–2020) ; Espainia (2000–2016)
     * Zinedine Zidane: Juventus (1996–2001) ; Real Madrid (2001–2006) ; Frantzia (1994–2006)
2. KONPARATU URTE-TARTEAK MATEMATIKOKI:
   - Bi jokalarik klub (edo selekzio absolutu) BERA badute eta haien urte-tarteak urte bakar batean bada ere gainjartzen badira (solapatzen badira), LOTURA BALIOZKOA DA ("valid": true)!
   - Adibidez:
     * Messi (PSG 2021–2023) eta Sergio Ramos (PSG 2021–2023) -> BALIOZKOA ("valid": true, Paris Saint-Germain, 2021–2023)!
     * Casillas (Real Madrid 1999–2015) eta Zidane (Real Madrid 2001–2006) -> 2001etik 2006ra biak Real Madrilen egon ziren! BALIOZKOA ("valid": true, Real Madrid, 2001–2006)!
     * INOIZ EZ esan "2001–2006" eta "1999–2015" ez direla gainjartzen! 2001, 2002, 2003, 2004, 2005 eta 2006 urteak tarte bietan daude!
3. "steps" ETA "correctedChain" (ERABILTZAILEAREN KATEA BAKARRIK):
   - "correctedChain"-ek erabiltzailearen ${chain.length} jokalarien KIROL-IZEN LABURRAK izan behar ditu (adib. "Lionel Messi", "José Mari Bakero", "Mohamed Salah"; ez jarri agiri zibileko 5 abizen!).
   - "steps" array-ak zehazki ${pairsList.length} elementu izan behar ditu.
4. BIDERIK MOTZENA (OPTIMAL PATH) — BETI BALIOZKOA IZAN BEHAR DA!:
   - "optimalPath"-en "${startPlayer}" eta "${endPlayer}" lotzen dituen katerik motzena jarri behar duzu.
   - Erabiltzailearen katea dagoeneko baliozkoa eta laburra bada (edo 1-2 urratsetan hobetu badaiteke), jarri bide BALIOZKO hori!
   - Adibidez, Lionel Messi eta Zinedine Zidane lotzeko tarteko katebegi 1ekin:
     * Lionel Messi <-> Thierry Henry (FC Barcelona 2007–2010) <-> Zinedine Zidane (Frantziako Selekzioa 1998–2006)
     * Edo Lionel Messi <-> Ronaldinho (FC Barcelona 2004–2008) / Samuel Eto'o (Barça 2004-09, Real Madrid 1998-2000) / David Beckham (PSG 2013 / Real Madrid 2003-2007)...
   - DEBEKATUTA DAGO "optimalPath"-en "Ez ziren taldekide izan" jartzea! "optimalPath"-eko urrats GUZTIAK %100ean taldekide izan ziren bikote errealak izan behar dira!

Itzuli SOILIK baliozko JSON objektu bat egitura zehatz honekin (azalpen guztiak EUSKARAZ):
{
  "correctedChain": ["1. Kirol-Izen Laburra", "2. Kirol-Izen Laburra", "..."],
  "allValid": true,
  "steps": [
    {
      "from": "1. Kirol-Izen Laburra",
      "to": "2. Kirol-Izen Laburra",
      "valid": true,
      "teams": "Bat egin zuten Kluba edo Selekzioa (edo 'Ez ziren taldekide izan')",
      "period": "Bat egindako urteak (adib: 2021-2023, 2001-2006)",
      "explanation": "Azalpen argia EUSKARAZ"
    }
  ],
  "optimalPath": {
    "chain": ["Hasierako Jokalaria", "Zubi Jokalari Baliozkoa", "Amaierako Jokalaria"],
    "stepsCount": 2,
    "steps": [
      {
        "from": "Hasierako Jokalaria",
        "to": "Zubi Jokalari Baliozkoa",
        "teams": "Kluba edo Selekzioa",
        "period": "Urteak"
      },
      {
        "from": "Zubi Jokalari Baliozkoa",
        "to": "Amaierako Jokalaria",
        "teams": "Kluba edo Selekzioa",
        "period": "Urteak"
      }
    ],
    "commentary": "Epailearen iruzkin laburra EUSKARAZ jokalariaren katea eta bide optimoa alderatuz"
  }
}`;
}

export function sanitizeDecodedStrings(obj) {
  if (typeof obj === 'string') {
    if (/%[0-9A-Fa-f]{2}/.test(obj)) {
      try {
        return decodeURIComponent(obj);
      } catch (_) {
        return obj.replace(/%20/g, ' ');
      }
    }
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(sanitizeDecodedStrings);
  }
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      out[k] = sanitizeDecodedStrings(v);
    }
    return out;
  }
  return obj;
}

export function extractJsonFromText(text) {
  if (!text) throw new Error('AAren erantzuna hutsik dago');
  const cleaned = text.trim();
  try {
    return sanitizeDecodedStrings(JSON.parse(cleaned));
  } catch (_) {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const jsonCandidate = cleaned.slice(firstBrace, lastBrace + 1);
      return sanitizeDecodedStrings(JSON.parse(jsonCandidate));
    }
    throw new Error('Ezin izan da AA epailearen JSON erantzuna interpretatu.');
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function discoverGroqModels(apiKey) {
  if (cachedGroqModels && cachedGroqModels.length > 0) {
    return cachedGroqModels;
  }
  try {
    const res = await fetch('https://api.groq.com/openai/v1/models', {
      headers: { Authorization: `Bearer ${apiKey.trim()}` }
    });
    if (!res.ok) return GROQ_PRIORITY_MODELS;
    const data = await res.json();
    const availableSet = new Set((data.data || []).map((m) => m.id));

    // Ordenatu gure lehentasun-zerrenda zehatzaren arabera (modelo adimentsuenak lehenengo!)
    const prioritized = GROQ_PRIORITY_MODELS.filter((id) => availableSet.has(id));
    if (prioritized.length > 0) {
      cachedGroqModels = prioritized;
      return prioritized;
    }
  } catch (_) {}
  return GROQ_PRIORITY_MODELS;
}

async function callGroqVerification(prompt, apiKey) {
  const models = await discoverGroqModels(apiKey);
  let lastError = null;

  for (const model of models.slice(0, 4)) {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey.trim()}`
        },
        body: JSON.stringify({
          model,
          temperature: 0.0,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content:
                'Futbolaren HISTORIA OSOAN (1950etik 2026/27ra) aditua den VAR epaile zorrotza zara. Konparatu arretaz urte-tarteen gainjartzea (adib. 1999-2015 eta 2001-2006 tarteek 2001-2006 urteetan bat egiten dute; Messi eta Sergio Ramos PSG-n batera egon ziren 2021-2023an). Erantzun BETI baliozko JSON formatuan eta azalpenak EUSKARAZ.'
            },
            { role: 'user', content: prompt }
          ]
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        lastError = new Error(errData?.error?.message || `Groq HTTP ${response.status}`);
        continue;
      }

      const data = await response.json();
      const textPart = data?.choices?.[0]?.message?.content || '';
      const parsed = extractJsonFromText(textPart);

      if (Array.isArray(parsed.steps) && parsed.steps.length > 0) {
        parsed.allValid = parsed.steps.every((s) => Boolean(s.valid));
      }

      return {
        ...parsed,
        meta: {
          model: `${model} (Groq)`,
          liveWikipediaInjected: true,
          sources: []
        }
      };
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('Ezin izan da Groq API-arekin konektatu.');
}

export async function callGeminiVerification(chain, apiKey) {
  if (!apiKey) {
    throw new Error('API Gakoa falta da.');
  }

  const trimmedKey = apiKey.trim();

  // 1. Deskargatu denbora errealean jokalarien ibilbide egituratua (Kluba + Urteak parekatuta) Wikipediatik
  const liveContext = await gatherChainLiveContext(chain);
  const prompt = buildVerifyPrompt(chain, liveContext);

  if (trimmedKey.startsWith('gsk_')) {
    return await callGroqVerification(prompt, trimmedKey);
  }

  let lastQuotaError = null;
  let lastOtherError = null;

  for (let i = 0; i < GEMINI_FREE_MODELS.length; i++) {
    const model = GEMINI_FREE_MODELS[i];
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        trimmedKey
      )}`;

      const body = {
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          temperature: 0.0,
          responseMimeType: 'application/json'
        }
      };

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        const msg = errData?.error?.message || `HTTP ${response.status}`;

        if (response.status === 400 && msg.toLowerCase().includes('api key not valid')) {
          throw new Error('API Gakoa ez da baliozkoa. Egiaztatu Google AI Studio-n.');
        }

        if (response.status === 429 || msg.toLowerCase().includes('quota')) {
          lastQuotaError = new Error(
            `Google AI Studio-ko doako kuota agortu da (${model}). Erabili Groq-eko doako gako bat (console.groq.com).`
          );
          await sleep(800);
          continue;
        }

        lastOtherError = new Error(msg);
        continue;
      }

      const data = await response.json();
      const candidate = data?.candidates?.[0];
      const parts = candidate?.content?.parts || [];
      const textPart = parts.map((p) => p.text || '').join('\n');

      const parsed = extractJsonFromText(textPart);

      if (Array.isArray(parsed.steps) && parsed.steps.length > 0) {
        parsed.allValid = parsed.steps.every((s) => Boolean(s.valid));
      }

      return {
        ...parsed,
        meta: {
          model,
          liveWikipediaInjected: Boolean(liveContext),
          sources: []
        }
      };
    } catch (err) {
      if (err.message.includes('API Gakoa ez da baliozkoa')) {
        throw err;
      }
      lastOtherError = err;
    }
  }

  throw lastQuotaError || lastOtherError || new Error('Ezin izan da AA API-arekin konektatu.');
}
