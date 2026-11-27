/**
 * AI Epailearen logika partekatua (Gemini API + Google Search Grounding)
 * Euskarazko azalpenak eta egiaztapenak itzultzen ditu.
 */

export const GEMINI_MODELS = [
  'gemini-3.0-flash',
  'gemini-3-flash-preview',
  'gemini-2.5-flash'
];

export function buildVerifyPrompt(chain) {
  const formattedChain = chain.map((name, idx) => `${idx + 1}. "${name}"`).join(' -> ');
  const startPlayer = chain[0];
  const endPlayer = chain[chain.length - 1];
  const currentYear = new Date().getFullYear();

  return `Nazioarteko futbolaren historian eta gaur egungo (${currentYear} urteko) plantilletan (Transfermarkt, BDFutbol, MLS, FIFA, UEFA) aditua den VAR epailea zara.
Zure eginkizuna erabiltzaile batek osatutako "Futbolarien Katea" egiaztatzea da, eta hasierako jokalariaren eta amaierakoaren arteko biderik motzena aurkitzea.
GARRANTZITSUA: Testu, azalpen eta iruzkin guztiak EUSKARAZ idatzi behar dituzu.

JOKALARIAK PROPOSATUTAKO KATEA:
${formattedChain}

EGIAZTAPEN ARAU ZORROTZAK ETA GOOGLE SEARCH BEHARRA:
1. DERRIGORREZKO BILAKETA INTERNETEN (2024-${currentYear} FITXAKETAK):
   - Zure barne-memoria zaharkituta egon daiteke azken denboraldietako fitxaketekin (MLS / Inter Miami, Saudi Pro League, Europako azken merkatuak...).
   - EDOZEIN bikote "false" (ez zirela taldekide izan) gisa markatu aurretik, DERRIGORREZ bilatu behar duzu Google Search-en bi jokalari horien izenak elkarrekin eta egungo haien klubak (${currentYear}ra arte). Adibidez, bi jokalari gaur egun Inter Miamin, Al-Nassr-en edo beste edozein klubetan batera badaude, BALIOZKOA da!
2. ZUZENKETA FONETIKOA / ORTOGRAFIKOA:
   - Erabiltzaileak izen bat gaizki idatzi edo ahotsez esan dezake (adib: "mesi", "casiyas", "txabi alonso", "de bruin", "ibraimovic"). Identifikatu beti benetako futbolaria eta itzuli bere izen ofizial zuzendua "correctedChain" zerrendan.
3. TALDEKIDE IZATEAREN ARAUA:
   - Ondoz ondoko bi futbolarik (A Jokalaria eta B Jokalaria) baliozko katebegia osatzen dute baldin eta:
     a) Klub ofizial bereko LEHEN TALDEKO plantillan denboraldi edo urte berean bat egin bazuten (iraganean EDO gaur egun ${currentYear}an).
     b) Edo SELEKZIO NAZIONAL ABSOLUTU berean urte/garai berean deituta egon edo jokatu bazuten.
4. BIDERIK MOTZENA (OPTIMAL PATH):
   - Bilatu zein izango zen katerik MOTZENA (tarteko urrats gutxien dituena) "${startPlayer}" eta "${endPlayer}" lotzeko.
   - Jokalariaren katea dagoeneko baliozkoa bada eta urrats kopuru minimoa badu (adibidez, tarteko katebegi 1 eta bi jokalari nagusiek inoiz elkarrekin jokatu ez badute), goraipatu jokalaria biderik motzena aurkitu duelako!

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
      "period": "Bat egindako urte zehatzak (adib: 2026-orain edo 2004-2015)",
      "explanation": "Azalpen laburra EUSKARAZ elkarrekin egon ziren edo dauden garaiari buruz, edo zergatik EZ zuten bat egin azaltzeko"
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
        "period": "Urteak"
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
    throw new Error('Ezin izan da AI epailearen JSON erantzuna interpretatu.');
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
      .filter((name) => name.includes('gemini') && name.includes('flash') && !name.includes('image') && !name.includes('tts'));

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
  const prompt = buildVerifyPrompt(chain);

  const candidateModels = await discoverAvailableFlashModels(apiKey);

  // Lehenengo saiakera guztiak Google Search Grounding AKTIBATUTA (modelo guztietan),
  // ziurtatzeko azken fitxaketak interneten bilatzen dituela.
  const searchAttempts = candidateModels.slice(0, 4).map((model) => ({ model, useSearch: true }));
  const fallbackAttempts = candidateModels.slice(0, 2).map((model) => ({ model, useSearch: false }));
  const attempts = [...searchAttempts, ...fallbackAttempts];

  let firstMeaningfulError = null;
  let lastError = null;

  for (const attempt of attempts) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${attempt.model}:generateContent?key=${encodeURIComponent(apiKey)}`;

      const body = {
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
        body.tools = [{ google_search: {} }];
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
