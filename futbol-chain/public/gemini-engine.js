/**
 * AA Epailearen Motor Bikoitza eta Kuota-Babestua (v6):
 * - FUTBOLAREN HISTORIA OSOA (1950eko hamarkadatik 2026/27 denboraldira arte: Pelé, Cruyff, Bakero, Maradona, Messi, Yamal...).
 * - Wikipedia API Publikoa (100% Doakoa) + AA-ren ezagutza historiko osoa.
 */

export const GEMINI_FREE_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-3-flash-preview',
  'gemini-1.5-flash'
];

export const GROQ_FALLBACK_MODELS = [
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
  'meta-llama/llama-4-scout-17b-16e-instruct',
  'meta-llama/llama-4-maverick-17b-128e-instruct',
  'qwen/qwen3-32b',
  'llama-3.1-8b-instant'
];

const wikiCache = new Map();
let cachedGroqModels = null;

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
      if (!sRes.ok) return '';
      const sData = await sRes.json();
      const topHit = sData?.query?.search?.[0];
      if (!topHit) return '';

      const pageUrl = `https://${lang}.wikipedia.org/w/api.php?action=query&prop=extracts|revisions&exintro=1&explaintext=1&rvprop=content&rvsection=0&titles=${encodeURIComponent(
        topHit.title
      )}&format=json&origin=*`;
      const pRes = await fetch(pageUrl);
      if (!pRes.ok) return '';
      const pData = await pRes.json();
      const pages = pData?.query?.pages || {};
      const pageObj = Object.values(pages)[0];
      if (!pageObj) return '';

      const extract = (pageObj.extract || '').slice(0, 700);
      const rawWikitext = pageObj?.revisions?.[0]?.['*'] || '';

      const clubLines = rawWikitext
        .split('\n')
        .filter((line) =>
          /^\s*\|\s*(currentclub|club|clubs\d+|years\d+|nationalteam\d+|nationalyears\d+|equipo|clubes|años|selección)/i.test(
            line
          )
        )
        .map((line) => line.replace(/\[\[|\]\]/g, '').trim())
        .slice(0, 35)
        .join(' | ');

      return `[${lang.toUpperCase()} Wiki - ${topHit.title}]: ${extract}\nIbilbide osoa (Infobox): ${clubLines}`;
    } catch (_) {
      return '';
    }
  };

  const [enInfo, esInfo] = await Promise.all([
    fetchWikiLang('en', cleanName),
    fetchWikiLang('es', cleanName)
  ]);

  const result = `=== JOKALARIAREN IBILBIDE HISTORIKO OSOA (1950-2026): "${cleanName}" ===\n${enInfo}\n${esInfo}`.trim();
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

  return `Futbolaren HISTORIA OSOAN (1950eko hamarkadatik —Pelé, Di Stéfano, Cruyff, Maradona, Bakero, Zidane— gaur egungo 2026/27 denboraldira arte) aditua den VAR epailea zara.
GARRANTZITSUA: Testu, azalpen eta iruzkin guztiak EUSKARAZ idatzi behar dituzu.

JOKALARIAK PROPOSATUTAKO KATEA:
${formattedChain}

AZTERTU BEHARREKO LOTURAK (${pairsList.length} guztira):
${pairsList.join('\n')}

📚 JOKALARIEN IBILBIDE HISTORIKO OSOA (WIKIPEDIAKO INFOBOX DATUAK, 1950-2026):
--------------------------------------------------------------------------------
${liveContext}
--------------------------------------------------------------------------------

⚠️ EGIAZTAPEN ARAUAK (HISTORIA OSOA: 1950etik 2026ra):
1. GARAI GUZTIAK DIRA BALIOZKOAK (1950 - 2026):
   - Jokalariek FUTBOLAREN HISTORIAKO EDOZEIN URTETAN (60ko, 70eko, 80ko, 90eko, 2000ko, 2010eko hamarkadetan EDO 2020-2026 bitartean) bat egin ahal izan dute!
   - EZ mugatu azken denboraldietara! Konbinatu zure ezagutza historiko osoa eta goiko Wikipediako ibilbide-datuak (Infobox-eko years1/clubs1... eta baita 2025/2026ko currentclub ere).
2. TALDEKIDE IZATEAREN ARAUA:
   - Ondoz ondoko bi futbolarik baliozko katebegia osatzen dute baldin eta:
     a) Klub ofizial bereko LEHEN TALDEKO plantillan denboraldi edo urte berean bat egin bazuten (historiako edozein urtetan, 1950etik 2026ra).
     b) Edo SELEKZIO NAZIONAL ABSOLUTU berean urte/garai berean bat egin bazuten.
3. "steps" ZERRENDA DERRIGORREZKOA DA:
   - "steps" array-ak DERRIGORREZ izan behar ditu ${pairsList.length} elementu (bikote bakoitzeko bat, nahiz eta katea 2 jokalarikoa izan eta tarteko katebegirik ez egon!). Inoiz ez utzi "steps" hutsik!
4. BIDERIK MOTZENA (OPTIMAL PATH) — BELAUNALDI EZBERDINEN ARTEKO ZUBIAK:
   - Bilatu zein den katerik MOTZENA "${startPlayer}" eta "${endPlayer}" lotzeko futbolaren historia osoan zehar (1950-2026).
   - Bi jokalariak garai ezberdinetakoak badira (adibidez, Mohamed Salah [2010-2026] eta José Mari Bakero [1980-1997]), bilatu belaunaldiak lotzen dituzten "zubi-jokalari" errealak!
     * Adibidez, Salah -> Pepe Reina (Liverpool/Erroma) edo Zlatan Ibrahimović / Dani Alves -> Pep Guardiola edo Rivaldo edo Luis Enrique (FC Barcelona 1990s) -> José Mari Bakero (FC Barcelona 1988-1996).
   - INOIZ EZ esan ez dagoela loturarik bi jokalari ezagunen artean! Ia futbolari guztiak lotu daitezke 1, 2 edo 3 tarteko katebegirekin historia osoa (1950-2026) erabiliz.
5. ZUZENKETA FONETIKOA / ORTOGRAFIKOA:
   - Erabiltzaileak izen bat gaizki idatzi, abizena bakarrik jarri edo ahotsez esan dezake (adib: "mesi", "guedes", "rodrig hernandez", "gordon", "casiyas"). Identifikatu beti benetako futbolaria eta itzuli bere izen-abizen ofizialak "correctedChain" zerrendan.

Itzuli SOILIK baliozko JSON objektu bat egitura zehatz honekin (azalpen guztiak EUSKARAZ):
{
  "correctedChain": ["1. Izen Ofiziala", "2. Izen Ofiziala", "..."],
  "allValid": true,
  "steps": [
    {
      "from": "1. Izen Ofiziala",
      "to": "2. Izen Ofiziala",
      "valid": true,
      "teams": "Bat egin zuten Kluba edo Selekzioa (edo 'Ez ziren taldekide izan')",
      "period": "Bat egindako urteak (adib: 1988-1996, 2004-2015 edo 2025-orain)",
      "explanation": "Azalpen laburra EUSKARAZ elkarrekin egon ziren garaiari buruz, edo zergatik EZ zuten bat egin azaltzeko"
    }
  ],
  "optimalPath": {
    "chain": ["Hasierako Izen Ofiziala", "1. Katebegi Optimoa", "2. Katebegi Optimoa", "Amaierako Izen Ofiziala"],
    "stepsCount": 3,
    "steps": [
      {
        "from": "Hasierako Izen Ofiziala",
        "to": "1. Katebegi Optimoa",
        "teams": "Kluba edo Selekzioa",
        "period": "Urteak"
      },
      {
        "from": "1. Katebegi Optimoa",
        "to": "2. Katebegi Optimoa",
        "teams": "Kluba edo Selekzioa",
        "period": "Urteak"
      },
      {
        "from": "2. Katebegi Optimoa",
        "to": "Amaierako Izen Ofiziala",
        "teams": "Kluba edo Selekzioa",
        "period": "Urteak"
      }
    ],
    "commentary": "Epailearen iruzkin laburra EUSKARAZ jokalariaren katea eta bide optimoa alderatuz"
  }
}`;
}

export function extractJsonFromText(text) {
  if (!text) throw new Error('AAren erantzuna hutsik dago');
  const cleaned = text.trim();
  try {
    return JSON.parse(cleaned);
  } catch (_) {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const jsonCandidate = cleaned.slice(firstBrace, lastBrace + 1);
      return JSON.parse(jsonCandidate);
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
    if (!res.ok) return GROQ_FALLBACK_MODELS;
    const data = await res.json();
    const available = (data.data || [])
      .map((m) => m.id)
      .filter(
        (id) =>
          id &&
          !id.includes('whisper') &&
          !id.includes('guard') &&
          !id.includes('tts') &&
          !id.includes('PlayAI') &&
          !id.includes('vision')
      );

    available.sort((a, b) => {
      const score = (id) => {
        if (id === 'openai/gpt-oss-120b') return 100;
        if (id.includes('120b') || id.includes('70b')) return 95;
        if (id.includes('llama-4')) return 90;
        if (id.includes('qwen')) return 85;
        if (id.includes('gpt-oss-20b')) return 80;
        if (id.includes('llama-3')) return 75;
        return 50;
      };
      return score(b) - score(a);
    });

    if (available.length > 0) {
      cachedGroqModels = available;
      return available;
    }
  } catch (_) {}
  return GROQ_FALLBACK_MODELS;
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
          temperature: 0.1,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content:
                'Futbolaren HISTORIA OSOAN (1950eko hamarkadatik 2026/27 denboraldira arte) aditua den VAR epailea zara. Erantzun BETI baliozko JSON formatuan eta azalpenak EUSKARAZ. Erabili bai zure ezagutza historiko osoa (60ko, 70eko, 80ko, 90eko, 2000ko, 2010eko hamarkadak) eta bai erabiltzaileak emandako Wikipediako datu eguneratuak (2025/26 eta 2026/27).'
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

  // 1. Deskargatu denbora errealean jokalarien ibilbide osoa (1950-2026) Wikipediatik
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
          temperature: 0.1,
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
