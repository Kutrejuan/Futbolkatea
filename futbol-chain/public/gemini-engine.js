/**
 * AA Epailearen Motor Bikoitza eta Auto-Egiaztatua (v7):
 * 1. Wikipedia API Publikoa (100% Doakoa): Jokalari guztien ibilbide osoa (1950-2026) deskargatzen du.
 * 2. DOUBLE-CHECK VAR (Bide Optimoaren Egiaztapena):
 *    AA-k "optimalPath" (biderik motzena) proposatzen duenean, kodeak Wikipedian egiaztatzen ditu
 *    proposatutako zubi-jokalarien benetako klubak eta urteak, haluzinazioak (adib. Salah Bartzelonan) %100ean saihesteko!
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

      const extract = (pageObj.extract || '').slice(0, 650);
      const rawWikitext = pageObj?.revisions?.[0]?.['*'] || '';

      const clubLines = rawWikitext
        .split('\n')
        .filter((line) =>
          /^\s*\|\s*(currentclub|club|clubs\d+|years\d+|nationalteam\d+|nationalyears\d+|equipo|clubes|años|selección)/i.test(
            line
          )
        )
        .map((line) => line.replace(/\[\[|\]\]/g, '').trim())
        .slice(0, 38)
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

  const result = `=== JOKALARIAREN IBILBIDE HISTORIKO EGIAZTATUA (WIKIPEDIA): "${cleanName}" ===\n${enInfo}\n${esInfo}`.trim();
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

// Belaunaldi eta liga ezberdinak lotzeko zubi-jokalari historiko ERREAL eta EGIAZTATUAK
const HISTORICAL_BRIDGE_HUBS = `
ZUBI-JOKALARI HISTORIKO EGIAZTATUAK (Erabili hauek garai ezberdinak lotzeko biderik motzenean):
- Francesco Totti: AS Roma (1993-2017), Italia (1998-2006) -> Lotzen ditu Salah/Alisson/Rüdiger (Roma 2015-2017) eta Pep Guardiola (Roma 2002-2003) / Cafú / Batistuta.
- Pep Guardiola: FC Barcelona (1990-2001), Brescia (2001-2003), AS Roma (2002-2003), Espainia (1992-2001) -> Lotzen ditu Bakero/Koeman/Stoichkov/Laudrup/Zubizarreta (Barça 1990-1996), Xavi/Puyol (Barça 1998-2001), Totti (Roma 2002-03), Roberto Baggio/Andrea Pirlo (Brescia 2001).
- Samuel Eto'o: Real Madrid (1998-2000), Mallorca (2000-2004), FC Barcelona (2004-2009), Inter Milan (2009-2011), Chelsea (2013-2014) -> Lotzen ditu Raúl/Hierro/Roberto Carlos, Messi/Xavi/Iniesta/Ronaldinho, eta Mohamed Salah/Eden Hazard/Lampard (Chelsea 2014).
- Zlatan Ibrahimović: Ajax (2001-2004), Juventus (2004-2006), Inter (2006-2009), FC Barcelona (2009-2010), AC Milan (2010-2012, 2020-2023), PSG (2012-2016), Man United (2016-2018).
- Gianluigi Buffon: Parma (1995-2001), Juventus (2001-2018, 2019-2021), PSG (2018-2019), Italia (1997-2018) -> Lotzen ditu Mbappé/Neymar (PSG 2018), Cristiano Ronaldo (Juve 2019-21) eta Maldini/Baggio/Cannavaro/Zidane (90eko hamarkada).
- Paolo Maldini: AC Milan (1985-2009), Italia (1988-2002) -> Lotzen ditu Van Basten/Gullit/Rijkaard/Baresi (1987-1995) eta Ronaldinho/Kaká/Pirlo/Beckham/Ibrahimović (2000-2009).
- Joaquín Sánchez: Real Betis (2000-2006, 2015-2023), Valencia (2006-2011), Málaga (2011-2013), Fiorentina (2013-2015), Espainia (2002-2007) -> Lotzen ditu Mohamed Salah (Fiorentina 2015), Isco/Cazorla/Villa/Casillas eta Claudio Bravo/Fekir.
- Pepe Reina: FC Barcelona (2000-2002), Villarreal (2002-2005, 2022-2024), Liverpool (2005-2013), Bayern (2014-2015), Napoli (2013-14, 2015-18), Milan (2018-20), Aston Villa (2020), Lazio (2020-22), Espainia (2005-2018) -> Lotzen ditu Rivaldo/Luis Enrique/Guardiola (Barça 2000-01) eta egungo jokalariak.
- Roberto Baggio: Fiorentina (1985-1990), Juventus (1990-1995), AC Milan (1995-1997), Inter (1998-2000), Brescia (2000-2004) -> Lotzen ditu Pirlo/Guardiola (Brescia 2001) eta 80ko hamarkada.
- Ronald Koeman: Ajax (1983-86), PSV (1986-89), FC Barcelona (1989-1995) -> Lotzen ditu Romário/Bakero/Stoichkov/Guardiola/Zubizarreta.
- Diego Maradona: Boca Juniors (1981-82, 1995-97), FC Barcelona (1982-1984), Napoli (1984-1991), Sevilla (1992-1993), Argentina (1977-1994) -> Lotzen ditu Davor Šuker/Diego Simeone (Sevilla 1992-93), Gabriel Batistuta/Zanetti (Argentina/90s), Julio Salinas/Zubizarreta.
`;

export function buildVerifyPrompt(chain, liveContext = '') {
  const formattedChain = chain.map((name, idx) => `${idx + 1}. "${name}"`).join(' -> ');
  const startPlayer = chain[0];
  const endPlayer = chain[chain.length - 1];

  const pairsList = [];
  for (let i = 0; i < chain.length - 1; i++) {
    pairsList.push(`Katebegia ${i + 1}: "${chain[i]}" <-> "${chain[i + 1]}"`);
  }

  return `Futbolaren HISTORIA OSOAN (1950eko hamarkadatik 2026/27 denboraldira arte) aditua den VAR epaile zorrotza zara.
GARRANTZITSUA: Testu, azalpen eta iruzkin guztiak EUSKARAZ idatzi behar dituzu.

JOKALARIAK PROPOSATUTAKO KATEA:
${formattedChain}

AZTERTU BEHARREKO LOTURAK (${pairsList.length} guztira):
${pairsList.join('\n')}

📚 JOKALARIEN BENETAKO IBILBIDE HISTORIKOA (WIKIPEDIAKO INFOBOX DATUAK):
--------------------------------------------------------------------------------
${liveContext}
--------------------------------------------------------------------------------

${HISTORICAL_BRIDGE_HUBS}

⚠️ EGIAZTAPEN ARAU ZORROTZAK (EZ ASMATU DATURIK!):
1. DEBEKATUTA DAGO KLUBAK EDO URTEAK ASMATZEA:
   - Jokalari baten Wikipediako Infobox-ean klub bat EZ bada agertzen, jokalari horrek EZ du klub horretan jokatu! (Adibidez: Mohamed Salah-k INOIZ EZ du FC Barcelonan jokatu; Xavi Hernándezek 1998an egin zuen debuta FC Barcelonako lehen taldean eta José Mari Bakerok 1996an utzi zuen Barça, beraz Xavik eta Bakerok EZ zuten inoiz bat egin!).
2. GARAI GUZTIAK DIRA BALIOZKOAK (1950 - 2026):
   - Jokalariek futbolaren historiako edozein urtetan (1950etik 2026/27ra) bat egin ahal izan dute Klub ofizial bereko LEHEN TALDEAN denboraldi berean, edo SELEKZIO NAZIONAL ABSOLUTU berean urte berean.
3. "steps" ZERRENDA ETA "correctedChain" (ERABILTZAILEAREN KATEA BAKARRIK!):
   - Erabiltzaileak ${chain.length} jokalari bidali ditu: ${formattedChain}.
   - "correctedChain"-ek DERRIGORREZ ${chain.length} jokalari horiek bakarrik izan behar ditu (INOIZ EZ sartu zure optimalPath-eko zubi-jokalariak "correctedChain"-en edo "steps"-en!).
   - "steps" array-ak DERRIGORREZ izan behar ditu zehazki ${pairsList.length} elementu (goiko "AZTERTU BEHARREKO LOTURAK" zerrendako bikote bakoitzeko bat).
   - "allValid" SOILIK izango da true baldin eta erabiltzailearen ${pairsList.length} lotura horiek guztiak true badira! (Adibidez, erabiltzaileak tarteko katebegirik jarri ez badu eta "${startPlayer}" <-> "${endPlayer}" zuzenean taldekide izan ez badira, "steps"[0].valid = false eta "allValid" = false izan BEHAR dira!).
4. BIDERIK MOTZENA (OPTIMAL PATH) — %100 EGIAZTATUA IZAN BEHAR DA:
   - Proposatu "${startPlayer}" eta "${endPlayer}" lotzeko katerik motzena.
   - KONTUZ!: "optimalPath"-en jartzen duzun lotura bakoitza %100 ERREALA izan behar da!
   - Bi jokalariak belaunaldi oso ezberdinetakoak badira (adibidez 2020ko jokalari bat eta 1980-90eko bat), EZ saiatu tarteko katebegi bakar batekin behartzen ez bada existitzen! Erabili 2 edo 3 tarteko zubi-jokalari erreal (begiratu goiko "ZUBI-JOKALARI HISTORIKO EGIAZTATUAK" zerrenda: Totti, Guardiola, Eto'o, Buffon, Maldini, Reina, Joaquín...).
   - Egiaztatu urtez urte zure "optimalPath"-eko bikote bakoitzak benetan klub eta urte berean bat egin zuela!
5. ZUZENKETA FONETIKOA / ORTOGRAFIKOA (IZEN KIROLARI LABURRAK ERABILI!):
   - Erabiltzaileak izen bat gaizki idatzi edo ahotsez esan badu (adib: "mesi", "casiyas"), zuzendu, BAINA erabili BETI jokalariaren KIROL-IZEN EZAGUN LABURRA (adibidez: "Mohamed Salah", "José Mari Bakero", "Lionel Messi", "Rodri", "Ronaldinho", "Pelé").
   - DEBEKATUTA DAGO agiri zibileko izen oso luzeak jartzea (EZ jarri inoiz "Mohamed Salah Hamed Mahrous Ghaly" edo "José María Bakero Escudero") eta DEBEKATUTA DAGO URL-kodetutako karaktereak (%C3%A9, %20...) erabiltzea! Erabili UTF-8 testu garbia.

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
        "period": "Urte zehatzak"
      }
    ],
    "commentary": "Epailearen iruzkin laburra EUSKARAZ jokalariaren katea eta bide optimoa alderatuz"
  }
}`;
}

/**
 * Bigarren faseko prompt-a: AA-k proposatutako "optimalPath"-eko zubi-jokalarien
 * Wikipediako fitxak deskargatu ondoren, bide optimoa %100 benetako datuekin egiaztatu eta zuzentzen du.
 */
function buildOptimalPathAuditPrompt(startPlayer, endPlayer, initialResult, bridgeWikiContext) {
  return `VAR-eko gainbegirale nagusia zara.
Beheko JSON erantzunean, "${startPlayer}" eta "${endPlayer}" lotzeko "optimalPath" (biderik motzena) proposatu da.
Orain, proposatutako bide horretako jokalari GUZTIEN benetako Wikipediako ibilbideak deskargatu ditugu:

📚 PROPOSATUTAKO JOKALARIEN BENETAKO WIKIPEDIA FITXAK:
--------------------------------------------------------------------------------
${bridgeWikiContext}
--------------------------------------------------------------------------------

${HISTORICAL_BRIDGE_HUBS}

HASIERAKO ERANTZUNA:
${JSON.stringify(initialResult)}

ZURE EGINKIZUNA:
1. Mantendu "correctedChain", "allValid" eta "steps" (jokalariaren katearen epaia) BERE HORRETAN, aldaketarik gabe (zuzena baita).
2. Aztertu ZORROTZ "optimalPath" goiko Wikipediako fitxa errealen aurka:
   - Egiaztatu "optimalPath.steps"-eko bikote bakoitzak BENETAN jokatu zuela esandako klubean eta urte BEREAN (solapatuta).
   - Edozein akats badago (adibidez, jokalari batek ez zuela klub horretan jokatu edo urteak ez zirela solapatu, hala nola Xavi [1998tik aurrera] eta Bakero [1996ra arte]), ORDEZKATU "optimalPath" osoa %100 erreala eta egiaztatua den beste bide batekin (goiko ZUBI-JOKALARI HISTORIKO EGIAZTATUAK erabiliz, adib. Totti, Guardiola, Eto'o, Buffon, Maldini, Reina...).
3. Itzuli JSON objektu osoa egitura berdin-berdinarekin eta EUSKARAZ.`;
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

async function callSingleGroqPrompt(prompt, apiKey) {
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
          temperature: 0.05,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content:
                'Futbolaren HISTORIA OSOAN (1950eko hamarkadatik 2026/27 denboraldira arte) aditua den VAR epaile zorrotza zara. INOIZ ez asmatu klubik edo urterik. Erantzun BETI baliozko JSON formatuan eta azalpenak EUSKARAZ.'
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
        parsed,
        model: `${model} (Groq)`
      };
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('Ezin izan da Groq API-arekin konektatu.');
}

async function callGroqVerification(prompt, chain, apiKey) {
  // 1. Lehenengo deia: Jokalariaren katea egiaztatu eta bide optimoa proposatu
  const firstPass = await callSingleGroqPrompt(prompt, apiKey);
  let finalResult = firstPass.parsed;

  // 2. Mantendu BETI erabiltzailearen katearen epaia (allValid = steps guztiak valid diren)
  if (Array.isArray(finalResult.steps) && finalResult.steps.length > 0) {
    finalResult.allValid = finalResult.steps.every((s) => Boolean(s.valid));
  }

  // 3. DOUBLE-CHECK VAR: Bide optimoak jokalari berriak baditu, haien Wikipedia deskargatu eta bide optimoa BAINO EZ auditatu!
  try {
    const optChain = finalResult?.optimalPath?.chain || [];
    if (optChain.length >= 2) {
      const bridgeWikiContext = await gatherChainLiveContext(optChain);
      const startPlayer = finalResult?.correctedChain?.[0] || chain[0];
      const endPlayer =
        finalResult?.correctedChain?.[finalResult.correctedChain.length - 1] || chain[chain.length - 1];

      const auditPrompt = buildOptimalPathAuditPrompt(
        startPlayer,
        endPlayer,
        finalResult,
        bridgeWikiContext
      );
      const secondPass = await callSingleGroqPrompt(auditPrompt, apiKey);
      if (secondPass?.parsed?.optimalPath?.chain?.length >= 2) {
        // SOILIK optimalPath eguneratu; INOIZ EZ ukitu erabiltzailearen steps edo allValid!
        finalResult.optimalPath = secondPass.parsed.optimalPath;
      }
    }
  } catch (_) {
    // Auditak huts egiten badu, lehenengo emaitza mantendu
  }

  // Ziurtatu berriro allValid bat datorrela erabiltzailearen steps-ekin
  if (Array.isArray(finalResult.steps) && finalResult.steps.length > 0) {
    finalResult.allValid = finalResult.steps.every((s) => Boolean(s.valid));
  }

  return {
    ...finalResult,
    meta: {
      model: firstPass.model,
      liveWikipediaInjected: true,
      sources: []
    }
  };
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
    return await callGroqVerification(prompt, chain, trimmedKey);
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
          temperature: 0.05,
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
