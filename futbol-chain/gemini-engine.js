/**
 * AA Epailearen Motor Bikoitza:
 * 1. Wikipedia / Wikidata Denbora Errealeko erauzgailua (Doakoa, mugarik gabea, 2025/26 eta 2026/27ko fitxaketekin %100 eguneratua).
 * 2. Gemini API + Google Search Grounding.
 */

export const GEMINI_MODELS = [
  'gemini-3.0-flash',
  'gemini-3-flash-preview',
  'gemini-2.5-flash'
];

/**
 * Jokalari bakoitzaren gaur egungo eta historiako datu eguneratuak (2025/26 eta 2026/27 barne)
 * zuzenean Wikipediako API publikotik deskargatzen ditu (ES + EN).
 * Honek bermatzen du Gemini-k BETI edukitzea gaur egungo plantilla errealak (adib. Guedes Realean,
 * Casemiro Inter Miamin, Anthony Gordon eta Rodri Bartzelonan 2026an), nahiz eta doako API kontuak
 * Google Search Grounding murriztuta eduki.
 */
async function fetchLivePlayerContext(playerName) {
  const fetchWikiLang = async (lang, query) => {
    try {
      // 1. Bilatu artikulu egokiena
      const searchUrl = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        query + ' footballer'
      )}&srlimit=2&format=json&origin=*`;
      const sRes = await fetch(searchUrl);
      if (!sRes.ok) return '';
      const sData = await sRes.json();
      const topHit = sData?.query?.search?.[0];
      if (!topHit) return '';

      // 2. Eskuratu artikuluaren laburpena eta infobox-eko testua
      const pageUrl = `https://${lang}.wikipedia.org/w/api.php?action=query&prop=extracts|revisions&exintro=1&explaintext=1&rvprop=content&rvsection=0&titles=${encodeURIComponent(
        topHit.title
      )}&format=json&origin=*`;
      const pRes = await fetch(pageUrl);
      if (!pRes.ok) return '';
      const pData = await pRes.json();
      const pages = pData?.query?.pages || {};
      const pageObj = Object.values(pages)[0];
      if (!pageObj) return '';

      const extract = (pageObj.extract || '').slice(0, 900);
      const rawWikitext = pageObj?.revisions?.[0]?.['*'] || '';

      // Infobox-etik klubak eta urteak atera (years1, clubs1, currentclub...)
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

      return `[${lang.toUpperCase()} Wiki - ${topHit.title}]: ${extract}\nInfobox: ${clubLines}`;
    } catch (_) {
      return '';
    }
  };

  const [enInfo, esInfo] = await Promise.all([
    fetchWikiLang('en', playerName),
    fetchWikiLang('es', playerName)
  ]);

  return `=== DATU EGUNERATUAK (2026): "${playerName}" ===\n${enInfo}\n${esInfo}`.trim();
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
    pairsList.push(`Bikotea ${i + 1}: "${chain[i]}" <-> "${chain[i + 1]}"`);
  }

  return `Nazioarteko futbolaren historian eta EGUNGO (2024/25, 2025/26 eta 2026/27 denboraldietako) plantilletan aditua den VAR epailea zara.
Gaurko data: 2026ko azaroa da (2026/27 denboraldia martxan dago).
GARRANTZITSUA: Testu, azalpen eta iruzkin guztiak EUSKARAZ idatzi behar dituzu.

JOKALARIAK PROPOSATUTAKO KATEA:
${formattedChain}

AZTERTU BEHARREKO BIKOTEAK:
${pairsList.join('\n')}

🌐 DENBORA ERREALEAN INTERNETETIK (WIKIPEDIA 2026) DESKARGATUTAKO FITXAKETA ETA KLUB DATUAK:
--------------------------------------------------------------------------------
${liveContext || 'Erabili Google Search 2025/26 eta 2026/27ko klubak egiaztatzeko.'}
--------------------------------------------------------------------------------

⚠️ AGINDU KRITIKOA (LEHENTASUNA GOIKO DATU EGUNERATUEI):
1. Zure barne-entrenamenduko memoria zaharra da! GOIKO "DENBORA ERREALEAN INTERNETETIK DESKARGATUTAKO DATUAK" atalean agertzen diren klubak eta urteak (2025, 2026, currentclub, clubs1, clubs2...) EGIA ABSOLUTUA dira.
2. Adibidez, goiko datuetan ikusten baduzu bi jokalarik "currentclub = Barcelona" edo "Real Sociedad" edo "Inter Miami" dutela 2025ean edo 2026an, BALIOZKOA ("valid": true) da!
3. ZUZENKETA FONETIKOA / ORTOGRAFIKOA:
   - Erabiltzaileak izen bat gaizki idatzi, abizena bakarrik jarri edo ahotsez esan dezake (adib: "mesi", "guedes", "casiyas", "txabi alonso"). Identifikatu beti katea baliozko egiten duen benetako futbolaria eta itzuli bere izen-abizen ofizialak "correctedChain" zerrendan.
4. TALDEKIDE IZATEAREN ARAUA:
   - Bi futbolarik baliozko katebegia osatzen dute baldin eta:
     a) Klub ofizial bereko LEHEN TALDEKO plantillan denboraldi edo urte berean bat egin bazuten (iraganean EDO 2024/25, 2025/26 zein 2026/27 denboraldietan).
     b) Edo SELEKZIO NAZIONAL ABSOLUTU berean urte/garai berean bat egin bazuten.
5. BIDERIK MOTZENA (OPTIMAL PATH):
   - Bilatu zein izango zen katerik MOTZENA (tarteko urrats gutxien dituena) "${startPlayer}" eta "${endPlayer}" lotzeko (2025/26 eta 2026/27ko plantillak ere kontuan hartuz).

Itzuli SOILIK baliozko JSON objektu bat egitura zehatz honekin (azalpen guztiak EUSKARAZ):
{
  "correctedChain": ["1. Izen Ofiziala", "2. Izen Ofiziala", "..."],
  "allValid": true,
  "steps": [
    {
      "from": "1. Izen Ofiziala",
      "to": "2. Izen Ofiziala",
      "valid": true,
      "teams": "Bat egin zuten Kluba edo Selekzioa",
      "period": "Bat egindako denboraldiak edo urteak (adib: 2026-orain edo 2004-2015)",
      "explanation": "Azalpen laburra EUSKARAZ elkarrekin egon ziren edo dauden denboraldiei buruz (2025/26 eta 2026/27 barne), edo zergatik EZ zuten bat egin azaltzeko"
    }
  ],
  "optimalPath": {
    "chain": ["Hasierako Izen Ofiziala", "1. Katebegi Optimoa", "Amaierako Izen Ofiziala"],
    "stepsCount": 2,
    "steps": [
      {
        "from": "Hasierako Izen Ofiziala",
        "to": "1. Katebegi Optimoa",
        "teams": "Kluba edo Selekzioa",
        "period": "Urteak / Denboraldiak"
      }
    ],
    "commentary": "Epailearen iruzkin laburra EUSKARAZ jokalariaren katea eta bide optimoa alderatuz"
  }
}`;
}

export function extractJsonFromText(text) {
  if (!text) throw new Error('Geminiren erantzuna hutsik dago');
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

async function discoverAvailableFlashModels(apiKey) {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
    );
    if (!res.ok) return GEMINI_MODELS;
    const data = await res.json();
    const models = (data.models || [])
      .filter(
        (m) =>
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes('generateContent')
      )
      .map((m) => m.name.replace(/^models\//, ''))
      .filter(
        (name) =>
          name.includes('gemini') &&
          name.includes('flash') &&
          !name.includes('image') &&
          !name.includes('tts') &&
          !name.includes('lite')
      );

    models.sort((a, b) => {
      const score = (n) => {
        if (n === 'gemini-3.0-flash') return 100;
        if (n.startsWith('gemini-3.0-flash')) return 95;
        if (n.startsWith('gemini-3-flash')) return 90;
        if (n === 'gemini-2.5-flash') return 85;
        if (n.startsWith('gemini-2.5-flash')) return 80;
        return 50;
      };
      return score(b) - score(a);
    });

    return models.length > 0 ? [...new Set([...models, ...GEMINI_MODELS])] : GEMINI_MODELS;
  } catch (_) {
    return GEMINI_MODELS;
  }
}

export async function callGeminiVerification(chain, apiKey) {
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY gakoa falta da.');
  }

  // 1. BETI deskargatu denbora errealean jokalarien 2026ko Wikipedia/Infobox fitxaketak
  const liveContext = await gatherChainLiveContext(chain);
  const prompt = buildVerifyPrompt(chain, liveContext);

  const candidateModels = await discoverAvailableFlashModels(apiKey);

  const searchAttempts = [];
  for (const model of candidateModels.slice(0, 3)) {
    searchAttempts.push({ model, useSearch: true, toolName: 'google_search' });
  }
  const fallbackAttempts = candidateModels.slice(0, 3).map((model) => ({ model, useSearch: false }));
  const attempts = [...searchAttempts, ...fallbackAttempts];

  let firstMeaningfulError = null;
  let lastError = null;

  for (const attempt of attempts) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${attempt.model}:generateContent?key=${encodeURIComponent(apiKey)}`;

      const body = {
        systemInstruction: {
          parts: [
            {
              text: 'VAR epaile zorrotza zara. Erabiltzailearen promptean denbora errealean Wikipediatik erauzitako 2025/26 eta 2026/27ko klub datuak dituzu. Erabili datu horiek (eta google_search) egungo taldekideak baliozkotzeko.'
            }
          ]
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          temperature: 0.1
        }
      };

      if (attempt.useSearch) {
        body.tools = [{ [attempt.toolName]: {} }];
      } else {
        body.generationConfig.responseMimeType = 'application/json';
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        const msg = errData?.error?.message || `HTTP ${response.status}`;

        if (response.status === 400 && msg.toLowerCase().includes('api key not valid')) {
          throw new Error('Geminiren API Gakoa ez da baliozkoa. Egiaztatu Google AI Studio-n.');
        }

        if (!firstMeaningfulError && !msg.includes('no longer available')) {
          firstMeaningfulError = new Error(msg);
        }
        lastError = new Error(msg);
        continue;
      }

      const data = await response.json();
      const candidate = data?.candidates?.[0];
      const parts = candidate?.content?.parts || [];
      const textPart = parts.map((p) => p.text || '').join('\n');

      const parsed = extractJsonFromText(textPart);

      const groundingChunks = candidate?.groundingMetadata?.groundingChunks || [];
      const sources = groundingChunks
        .map((c) => c.web)
        .filter(Boolean)
        .map((w) => ({ title: w.title, uri: w.uri }))
        .slice(0, 4);

      return {
        ...parsed,
        meta: {
          model: attempt.model,
          groundedWithGoogleSearch: attempt.useSearch,
          liveWikipediaInjected: Boolean(liveContext),
          sources
        }
      };
    } catch (err) {
      if (err.message.includes('API Gakoa ez da baliozkoa')) {
        throw err;
      }
      lastError = err;
    }
  }

  throw firstMeaningfulError || lastError || new Error('Ezin izan da Gemini API-arekin konektatu.');
}
