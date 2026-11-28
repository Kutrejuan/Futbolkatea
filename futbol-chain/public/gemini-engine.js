/**
 * AA Epailearen Motor Optimizatua (Kontsulta 1 partida bakoitzeko):
 * 1. Wikipedia API Publikoa (100% Doakoa eta mugarik gabea): 2025/26 eta 2026/27ko plantillak denbora errealean deskargatzen ditu.
 * 2. Gemini API Dei Bakarra: Ez du Google Search Grounding kuota garestirik kontsumitzen, datuak Wikipediatik zuzenean jasotzen dituelako.
 *    Gainera, modelo batek kuota muga (429) gainditzen badu, kuota independentea duen hurrengo modelora jotzen du.
 */

// Modelo bakoitzak kuota kontagailu INDEPENDENTEA du Google AI Studio-ko doako planean
export const GEMINI_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-3-flash-preview',
  'gemini-3.0-flash'
];

// Cache txiki bat jokalari beraren Wikipedia fitxa bi aldiz ez deskargatzeko
const wikiCache = new Map();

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

      const extract = (pageObj.extract || '').slice(0, 750);
      const rawWikitext = pageObj?.revisions?.[0]?.['*'] || '';

      const clubLines = rawWikitext
        .split('\n')
        .filter((line) =>
          /^\s*\|\s*(currentclub|club|clubs\d+|years\d+|nationalteam\d+|nationalyears\d+|equipo|clubes|años|selección)/i.test(
            line
          )
        )
        .map((line) => line.replace(/\[\[|\]\]/g, '').trim())
        .slice(0, 30)
        .join(' | ');

      return `[${lang.toUpperCase()} Wiki - ${topHit.title}]: ${extract}\nInfobox: ${clubLines}`;
    } catch (_) {
      return '';
    }
  };

  const [enInfo, esInfo] = await Promise.all([
    fetchWikiLang('en', cleanName),
    fetchWikiLang('es', cleanName)
  ]);

  const result = `=== DATU EGUNERATUAK (2026): "${cleanName}" ===\n${enInfo}\n${esInfo}`.trim();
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
${liveContext}
--------------------------------------------------------------------------------

⚠️ AGINDU KRITIKOA (LEHENTASUNA GOIKO WIKIPEDIAKO DATU EGUNERATUEI):
1. Zure barne-entrenamenduko memoria zaharra da! GOIKO "DENBORA ERREALEAN INTERNETETIK DESKARGATUTAKO DATUAK" atalean agertzen diren klubak eta urteak (2025, 2026, currentclub, clubs1, clubs2...) EGIA ABSOLUTUA dira.
2. Goiko datuetan ikusten baduzu bi jokalarik klub bera dutela (adib. "Barcelona", "Real Sociedad", "Inter Miami"...) 2025ean edo 2026an (edo beste edozein urtetan solapatzen direla), BALIOZKOA ("valid": true) da!
3. ZUZENKETA FONETIKOA / ORTOGRAFIKOA:
   - Erabiltzaileak izen bat gaizki idatzi, abizena bakarrik jarri edo ahotsez esan dezake (adib: "mesi", "guedes", "casiyas", "txabi alonso"). Identifikatu beti katea baliozko egiten duen benetako futbolaria eta itzuli bere izen-abizen ofizialak "correctedChain" zerrendan.
4. TALDEKIDE IZATEAREN ARAUA:
   - Bi futbolarik baliozko katebegia osatzen dute baldin eta:
     a) Klub ofizial bereko LEHEN TALDEKO plantillan denboraldi edo urte berean bat egin bazuten (iraganean EDO 2024/25, 2025/26 zein 2026/27 denboraldietan).
     b) Edo SELEKZIO NAZIONAL ABSOLUTU berean urte/garai berean bat egin bazuten.
5. BIDERIK MOTZENA (OPTIMAL PATH):
   - Bilatu zein izango zen katerik MOTZENA (tarteko urrats gutxien dituena) "${startPlayer}" eta "${endPlayer}" lotzeko (goiko 2025/26 eta 2026/27ko plantillak ere kontuan hartuz).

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
      "period": "Bat egindako denboraldiak edo urteak (adib: 2025-orain edo 2004-2015)",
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

export async function callGeminiVerification(chain, apiKey) {
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY gakoa falta da.');
  }

  // 1. Deskargatu denbora errealean jokalarien 2026ko Wikipedia/Infobox fitxaketak (0 kuota gastatzen du)
  const liveContext = await gatherChainLiveContext(chain);
  const prompt = buildVerifyPrompt(chain, liveContext);

  let lastError = null;

  // Modelo bakoitzarekin dei BAKARRA egiten dugu; 429 (kuota) ematen badu bakarrik pasatzen da hurrengo modelora
  for (const model of GEMINI_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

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
          throw new Error('Geminiren API Gakoa ez da baliozkoa. Egiaztatu Google AI Studio-n.');
        }

        // Modelo hori ez badago edo kuota (429) amaitu bazaio, hurrengo modeloa probatu
        lastError = new Error(msg);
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
      lastError = err;
    }
  }

  throw lastError || new Error('Ezin izan da Gemini API-arekin konektatu.');
}
