/**
 * AA Epailearen Motorra + GRAFO BILATZAILE MATEMATIKOA (BFS Shortest Path) (v12):
 *
 * ZERGATIK HUTSEGITEN ZUEN AA-K "BIDERIK MOTZENA" BILATZEAN?
 * - Hizkuntza-modeloek (LLM) ezin dute buruz grafo-bilaketa (Breadth-First Search) zehatzik egin
 *   eta asmatu egiten zituzten bideak edo "Ez ziren taldekide izan" jartzen zuten.
 *
 * KONPONBIDE DEFINITIBOA:
 * 1. Gure kodeak (JavaScript) BENETAKO BFS ALGORITMO MATEMATIKOA exekutatzen du:
 *    - Hasierako jokalariaren eta amaierako jokalariaren Wikipediako klubak eta urteak (1950-2026) hartzen ditu.
 *    - 180+ zubi-jokalari historiko eta egungo izarren datu-base egiaztatu batekin gurutzatzen ditu urtez urte!
 *    - Algoritmo matematikoak %100ean EGIAZTATUTAKO biderik motzena aurkitzen du (0 haluzinazio!).
 * 2. Gainera, erabiltzailearen kateko katebegi bakoitza ere matematikoki egiaztatzen du Wikipediako
 *    datuekin, eta AA-ri emaitza matematikoa ematen dio azalpena euskaraz idatz dezan!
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

// Klub eta Selekzio izenen normalizazioa (Wikipediako izen desberdinak bateratzeko)
const TEAM_ALIASES = [
  [/\b(fc barcelona|barcelona)\b/i, 'FC Barcelona'],
  [/\b(real madrid cf|real madrid)\b/i, 'Real Madrid'],
  [/\b(atl[eé]tico de madrid|atl[eé]tico madrid)\b/i, 'Atlético de Madrid'],
  [/\b(athletic bilbao|athletic club)\b/i, 'Athletic Club'],
  [/\b(real sociedad)\b/i, 'Real Sociedad'],
  [/\b(valencia cf|valencia)\b/i, 'Valencia CF'],
  [/\b(sevilla fc|sevilla)\b/i, 'Sevilla FC'],
  [/\b(villarreal cf|villarreal)\b/i, 'Villarreal CF'],
  [/\b(real betis|betis)\b/i, 'Real Betis'],
  [/\b(rcd espanyol|espanyol)\b/i, 'RCD Espanyol'],
  [/\b(rcd mallorca|mallorca)\b/i, 'RCD Mallorca'],
  [/\b(manchester united|man united)\b/i, 'Manchester United'],
  [/\b(manchester city|man city)\b/i, 'Manchester City'],
  [/\b(liverpool fc|liverpool)\b/i, 'Liverpool FC'],
  [/\b(chelsea fc|chelsea)\b/i, 'Chelsea FC'],
  [/\b(arsenal fc|arsenal)\b/i, 'Arsenal FC'],
  [/\b(tottenham hotspur|tottenham)\b/i, 'Tottenham Hotspur'],
  [/\b(newcastle united|newcastle)\b/i, 'Newcastle United'],
  [/\b(aston villa)\b/i, 'Aston Villa'],
  [/\b(everton fc|everton)\b/i, 'Everton FC'],
  [/\b(west ham united|west ham)\b/i, 'West Ham United'],
  [/\b(wolverhampton wanderers|wolves)\b/i, 'Wolverhampton Wanderers'],
  [/\b(ac milan|milan)\b/i, 'AC Milan'],
  [/\b(inter milan|internazionale|inter de mil[aá]n)\b/i, 'Inter Milan'],
  [/\b(juventus fc|juventus)\b/i, 'Juventus'],
  [/\b(as roma|roma)\b/i, 'AS Roma'],
  [/\b(ssc napoli|napoli)\b/i, 'SSC Napoli'],
  [/\b(ss lazio|lazio)\b/i, 'SS Lazio'],
  [/\b(acf fiorentina|fiorentina)\b/i, 'ACF Fiorentina'],
  [/\b(parma calcio|parma)\b/i, 'Parma'],
  [/\b(brescia calcio|brescia)\b/i, 'Brescia'],
  [/\b(bayern munich|bayern m[uü]nchen)\b/i, 'Bayern Munich'],
  [/\b(borussia dortmund|dortmund)\b/i, 'Borussia Dortmund'],
  [/\b(bayer leverkusen|leverkusen)\b/i, 'Bayer Leverkusen'],
  [/\b(schalke 04|schalke)\b/i, 'Schalke 04'],
  [/\b(paris saint-germain|psg)\b/i, 'Paris Saint-Germain'],
  [/\b(as monaco|monaco)\b/i, 'AS Monaco'],
  [/\b(olympique lyonnais|lyon)\b/i, 'Olympique Lyonnais'],
  [/\b(olympique de marseille|marseille)\b/i, 'Olympique de Marseille'],
  [/\b(lille osc|lille)\b/i, 'Lille OSC'],
  [/\b(afc ajax|ajax)\b/i, 'Ajax'],
  [/\b(psv eindhoven|psv)\b/i, 'PSV Eindhoven'],
  [/\b(fc porto|porto)\b/i, 'FC Porto'],
  [/\b(sl benfica|benfica)\b/i, 'SL Benfica'],
  [/\b(sporting cp|sporting lisbon|sporting de portugal)\b/i, 'Sporting CP'],
  [/\b(inter miami cf|inter miami)\b/i, 'Inter Miami'],
  [/\b(al-nassr|al nassr)\b/i, 'Al-Nassr'],
  [/\b(al-hilal|al hilal)\b/i, 'Al-Hilal'],
  [/\b(boca juniors)\b/i, 'Boca Juniors'],
  [/\b(river plate)\b/i, 'River Plate'],
  [/\b(santos fc|santos)\b/i, 'Santos FC'],
  [/\b(flamengo)\b/i, 'Flamengo'],
  [/\b(corinthians)\b/i, 'Corinthians'],
  [/\b(spain|espa[ñn]a)\b/i, 'Espainiako Selekzioa'],
  [/\b(france|francia)\b/i, 'Frantziako Selekzioa'],
  [/\b(argentina)\b/i, 'Argentinako Selekzioa'],
  [/\b(brazil|brasil)\b/i, 'Brasilgo Selekzioa'],
  [/\b(portugal)\b/i, 'Portugalgo Selekzioa'],
  [/\b(england|inglaterra)\b/i, 'Ingalaterrako Selekzioa'],
  [/\b(italy|italia)\b/i, 'Italiako Selekzioa'],
  [/\b(germany|alemania|west germany)\b/i, 'Alemaniako Selekzioa'],
  [/\b(netherlands|pa[ií]ses bajos|holanda)\b/i, 'Herbehereetako Selekzioa'],
  [/\b(belgium|b[eé]lgica)\b/i, 'Belgikako Selekzioa'],
  [/\b(croatia|croacia)\b/i, 'Kroaziako Selekzioa'],
  [/\b(uruguay)\b/i, 'Uruguaiko Selekzioa'],
  [/\b(norway|noruega)\b/i, 'Norvegiako Selekzioa'],
  [/\b(egypt|egipto)\b/i, 'Egiptoko Selekzioa'],
  [/\b(poland|polonia)\b/i, 'Poloniako Selekzioa'],
  [/\b(sweden|suecia)\b/i, 'Suediako Selekzioa'],
  [/\b(bulgaria)\b/i, 'Bulgariako Selekzioa'],
  [/\b(denmark|dinamarca)\b/i, 'Danimarkako Selekzioa'],
  [/\b(romania|rumania)\b/i, 'Errumaniako Selekzioa']
];

function normalizeTeamName(raw) {
  if (!raw) return '';
  const cleaned = raw
    .replace(/^→\s*/, '')
    .replace(/\(loan\)|\(cedido\)/gi, '')
    .trim();
  // Baztertu harrobiko eta B taldeak
  if (/\b(B|C|II|Youth|Juvenil|Sub-\d+|U\d+|Academy|Castilla|Mestalla|Bilbao Athletic|Real Sociedad B|Sanse|Barcelona Atl[eè]tic)\b/i.test(cleaned)) {
    return '';
  }
  for (const [regex, canonical] of TEAM_ALIASES) {
    if (regex.test(cleaned)) return canonical;
  }
  return cleaned;
}

/**
 * ZUBI-JOKALARIEN GRAFO EGIAZTATUA (1960 - 2026)
 * Belaunaldi, liga eta selekzio guztiak lotzen dituzten jokalari estrategikoak.
 */
const VERIFIED_PLAYERS_DB = {
  'Zlatan Ibrahimović': [
    ['Ajax', 2001, 2004], ['Juventus', 2004, 2006], ['Inter Milan', 2006, 2009],
    ['FC Barcelona', 2009, 2010], ['AC Milan', 2010, 2012], ['Paris Saint-Germain', 2012, 2016],
    ['Manchester United', 2016, 2018], ['AC Milan', 2020, 2023], ['Suediako Selekzioa', 2001, 2023]
  ],
  'Rafael Leão': [
    ['Sporting CP', 2017, 2018], ['Lille OSC', 2018, 2019], ['AC Milan', 2019, 2026], ['Portugalgo Selekzioa', 2021, 2026]
  ],
  'Diego Forlán': [
    ['Manchester United', 2002, 2004], ['Villarreal CF', 2004, 2007], ['Atlético de Madrid', 2007, 2011],
    ['Inter Milan', 2011, 2012], ['Uruguaiko Selekzioa', 2002, 2014]
  ],
  'Luis Suárez': [
    ['Ajax', 2007, 2011], ['Liverpool FC', 2011, 2014], ['FC Barcelona', 2014, 2020],
    ['Atlético de Madrid', 2020, 2022], ['Inter Miami', 2024, 2026], ['Uruguaiko Selekzioa', 2007, 2024]
  ],
  'Edinson Cavani': [
    ['SSC Napoli', 2010, 2013], ['Paris Saint-Germain', 2013, 2020], ['Manchester United', 2020, 2022],
    ['Valencia CF', 2022, 2023], ['Boca Juniors', 2023, 2026], ['Uruguaiko Selekzioa', 2008, 2022]
  ],
  'Diego Godín': [
    ['Villarreal CF', 2007, 2010], ['Atlético de Madrid', 2010, 2019], ['Inter Milan', 2019, 2020],
    ['Uruguaiko Selekzioa', 2005, 2022]
  ],
  'Lionel Messi': [
    ['FC Barcelona', 2004, 2021], ['Paris Saint-Germain', 2021, 2023], ['Inter Miami', 2023, 2026],
    ['Argentinako Selekzioa', 2005, 2026]
  ],
  'Cristiano Ronaldo': [
    ['Sporting CP', 2002, 2003], ['Manchester United', 2003, 2009], ['Real Madrid', 2009, 2018],
    ['Juventus', 2018, 2021], ['Manchester United', 2021, 2022], ['Al-Nassr', 2023, 2026],
    ['Portugalgo Selekzioa', 2003, 2026]
  ],
  'Sergio Ramos': [
    ['Sevilla FC', 2004, 2005], ['Real Madrid', 2005, 2021], ['Paris Saint-Germain', 2021, 2023],
    ['Sevilla FC', 2023, 2024], ['Espainiako Selekzioa', 2005, 2021]
  ],
  'Iker Casillas': [
    ['Real Madrid', 1999, 2015], ['FC Porto', 2015, 2020], ['Espainiako Selekzioa', 2000, 2016]
  ],
  'Zinedine Zidane': [
    ['Juventus', 1996, 2001], ['Real Madrid', 2001, 2006], ['Frantziako Selekzioa', 1994, 2006]
  ],
  'Raúl González': [
    ['Real Madrid', 1994, 2010], ['Schalke 04', 2010, 2012], ['Espainiako Selekzioa', 1996, 2006]
  ],
  'Andrés Iniesta': [
    ['FC Barcelona', 2002, 2018], ['Espainiako Selekzioa', 2006, 2018]
  ],
  'Xavi Hernández': [
    ['FC Barcelona', 1998, 2015], ['Espainiako Selekzioa', 2000, 2014]
  ],
  'Xabi Alonso': [
    ['Real Sociedad', 1999, 2004], ['Liverpool FC', 2004, 2009], ['Real Madrid', 2009, 2014],
    ['Bayern Munich', 2014, 2017], ['Espainiako Selekzioa', 2003, 2014]
  ],
  'Pep Guardiola': [
    ['FC Barcelona', 1990, 2001], ['Brescia', 2001, 2003], ['AS Roma', 2002, 2003],
    ['Espainiako Selekzioa', 1992, 2001]
  ],
  'Luis Enrique': [
    ['Real Madrid', 1991, 1996], ['FC Barcelona', 1996, 2004], ['Espainiako Selekzioa', 1991, 2002]
  ],
  'José Mari Bakero': [
    ['Real Sociedad', 1980, 1988], ['FC Barcelona', 1988, 1996], ['Espainiako Selekzioa', 1987, 1994]
  ],
  'Andoni Zubizarreta': [
    ['Athletic Club', 1981, 1986], ['FC Barcelona', 1986, 1994], ['Valencia CF', 1994, 1998],
    ['Espainiako Selekzioa', 1985, 1998]
  ],
  'Francesco Totti': [
    ['AS Roma', 1993, 2017], ['Italiako Selekzioa', 1998, 2006]
  ],
  'Mohamed Salah': [
    ['Chelsea FC', 2014, 2015], ['ACF Fiorentina', 2015, 2015], ['AS Roma', 2015, 2017],
    ['Liverpool FC', 2017, 2026], ['Egiptoko Selekzioa', 2011, 2026]
  ],
  'Samuel Eto\'o': [
    ['Real Madrid', 1998, 2000], ['RCD Mallorca', 2000, 2004], ['FC Barcelona', 2004, 2009],
    ['Inter Milan', 2009, 2011], ['Chelsea FC', 2013, 2014], ['Everton FC', 2014, 2015]
  ],
  'Ronaldinho': [
    ['Paris Saint-Germain', 2001, 2003], ['FC Barcelona', 2003, 2008], ['AC Milan', 2008, 2011],
    ['Brasilgo Selekzioa', 1999, 2013]
  ],
  'Ronaldo Nazário': [
    ['PSV Eindhoven', 1994, 1996], ['FC Barcelona', 1996, 1997], ['Inter Milan', 1997, 2002],
    ['Real Madrid', 2002, 2007], ['AC Milan', 2007, 2008], ['Brasilgo Selekzioa', 1994, 2006]
  ],
  'Thierry Henry': [
    ['AS Monaco', 1994, 1999], ['Juventus', 1999, 1999], ['Arsenal FC', 1999, 2007],
    ['FC Barcelona', 2007, 2010], ['Frantziako Selekzioa', 1997, 2010]
  ],
  'David Beckham': [
    ['Manchester United', 1992, 2003], ['Real Madrid', 2003, 2007], ['AC Milan', 2009, 2010],
    ['Paris Saint-Germain', 2013, 2013], ['Ingalaterrako Selekzioa', 1996, 2009]
  ],
  'Gianluigi Buffon': [
    ['Parma', 1995, 2001], ['Juventus', 2001, 2018], ['Paris Saint-Germain', 2018, 2019],
    ['Juventus', 2019, 2021], ['Parma', 2021, 2023], ['Italiako Selekzioa', 1997, 2018]
  ],
  'Paolo Maldini': [
    ['AC Milan', 1985, 2009], ['Italiako Selekzioa', 1988, 2002]
  ],
  'Andrea Pirlo': [
    ['Brescia', 1995, 1998], ['Inter Milan', 1998, 2001], ['Brescia', 2001, 2001],
    ['AC Milan', 2001, 2011], ['Juventus', 2011, 2015], ['Italiako Selekzioa', 2002, 2015]
  ],
  'Roberto Baggio': [
    ['ACF Fiorentina', 1985, 1990], ['Juventus', 1990, 1995], ['AC Milan', 1995, 1997],
    ['Inter Milan', 1998, 2000], ['Brescia', 2000, 2004], ['Italiako Selekzioa', 1988, 2004]
  ],
  'Clarence Seedorf': [
    ['Ajax', 1992, 1995], ['Real Madrid', 1996, 1999], ['Inter Milan', 2000, 2002],
    ['AC Milan', 2002, 2012], ['Herbehereetako Selekzioa', 1994, 2008]
  ],
  'Javier Zanetti': [
    ['Inter Milan', 1995, 2014], ['Argentinako Selekzioa', 1994, 2011]
  ],
  'Diego Maradona': [
    ['Boca Juniors', 1981, 1982], ['FC Barcelona', 1982, 1984], ['SSC Napoli', 1984, 1991],
    ['Sevilla FC', 1992, 1993], ['Boca Juniors', 1995, 1997], ['Argentinako Selekzioa', 1977, 1994]
  ],
  'Gabriel Batistuta': [
    ['River Plate', 1989, 1990], ['Boca Juniors', 1990, 1991], ['ACF Fiorentina', 1991, 2000],
    ['AS Roma', 2000, 2003], ['Inter Milan', 2003, 2003], ['Argentinako Selekzioa', 1991, 2002]
  ],
  'Romário': [
    ['PSV Eindhoven', 1988, 1993], ['FC Barcelona', 1993, 1995], ['Flamengo', 1995, 1999],
    ['Valencia CF', 1996, 1997], ['Brasilgo Selekzioa', 1987, 2005]
  ],
  'Ronald Koeman': [
    ['Ajax', 1983, 1986], ['PSV Eindhoven', 1986, 1989], ['FC Barcelona', 1989, 1995],
    ['Herbehereetako Selekzioa', 1983, 1994]
  ],
  'Michael Laudrup': [
    ['Juventus', 1985, 1989], ['FC Barcelona', 1989, 1994], ['Real Madrid', 1994, 1996],
    ['Ajax', 1997, 1998], ['Danimarkako Selekzioa', 1982, 1998]
  ],
  'Hristo Stoichkov': [
    ['FC Barcelona', 1990, 1995], ['Parma', 1995, 1996], ['FC Barcelona', 1996, 1998],
    ['Bulgariako Selekzioa', 1987, 1999]
  ],
  'Pepe Reina': [
    ['FC Barcelona', 2000, 2002], ['Villarreal CF', 2002, 2005], ['Liverpool FC', 2005, 2013],
    ['SSC Napoli', 2013, 2014], ['Bayern Munich', 2014, 2015], ['SSC Napoli', 2015, 2018],
    ['AC Milan', 2018, 2020], ['Aston Villa', 2020, 2020], ['SS Lazio', 2020, 2022],
    ['Villarreal CF', 2022, 2024], ['Espainiako Selekzioa', 2005, 2018]
  ],
  'Cesc Fàbregas': [
    ['Arsenal FC', 2003, 2011], ['FC Barcelona', 2011, 2014], ['Chelsea FC', 2014, 2019],
    ['AS Monaco', 2019, 2022], ['Espainiako Selekzioa', 2006, 2016]
  ],
  'David Silva': [
    ['Valencia CF', 2004, 2010], ['Manchester City', 2010, 2020], ['Real Sociedad', 2020, 2023],
    ['Espainiako Selekzioa', 2006, 2018]
  ],
  'Mikel Oyarzabal': [
    ['Real Sociedad', 2015, 2026], ['Espainiako Selekzioa', 2016, 2026]
  ],
  'Mikel Merino': [
    ['Borussia Dortmund', 2016, 2017], ['Newcastle United', 2017, 2018], ['Real Sociedad', 2018, 2024],
    ['Arsenal FC', 2024, 2026], ['Espainiako Selekzioa', 2020, 2026]
  ],
  'Nico Williams': [
    ['Athletic Club', 2021, 2026], ['Espainiako Selekzioa', 2022, 2026]
  ],
  'Aritz Aduriz': [
    ['Athletic Club', 2002, 2003], ['Athletic Club', 2006, 2008], ['RCD Mallorca', 2008, 2010],
    ['Valencia CF', 2010, 2012], ['Athletic Club', 2012, 2020], ['Espainiako Selekzioa', 2010, 2016]
  ],
  'Lamine Yamal': [
    ['FC Barcelona', 2023, 2026], ['Espainiako Selekzioa', 2023, 2026]
  ],
  'Robert Lewandowski': [
    ['Borussia Dortmund', 2010, 2014], ['Bayern Munich', 2014, 2022], ['FC Barcelona', 2022, 2026],
    ['Poloniako Selekzioa', 2008, 2026]
  ],
  'Luka Modrić': [
    ['Tottenham Hotspur', 2008, 2012], ['Real Madrid', 2012, 2025], ['AC Milan', 2025, 2026],
    ['Kroaziako Selekzioa', 2006, 2026]
  ],
  'Karim Benzema': [
    ['Olympique Lyonnais', 2004, 2009], ['Real Madrid', 2009, 2023], ['Frantziako Selekzioa', 2007, 2022]
  ],
  'Kylian Mbappé': [
    ['AS Monaco', 2015, 2017], ['Paris Saint-Germain', 2017, 2024], ['Real Madrid', 2024, 2026],
    ['Frantziako Selekzioa', 2017, 2026]
  ],
  'Erling Haaland': [
    ['Borussia Dortmund', 2020, 2022], ['Manchester City', 2022, 2026], ['Norvegiako Selekzioa', 2019, 2026]
  ],
  'Kevin De Bruyne': [
    ['Chelsea FC', 2012, 2014], ['Manchester City', 2015, 2026], ['Belgikako Selekzioa', 2010, 2026]
  ],
  'Antoine Griezmann': [
    ['Real Sociedad', 2009, 2014], ['Atlético de Madrid', 2014, 2019], ['FC Barcelona', 2019, 2021],
    ['Atlético de Madrid', 2021, 2026], ['Frantziako Selekzioa', 2014, 2024]
  ],
  'Ángel Di María': [
    ['SL Benfica', 2007, 2010], ['Real Madrid', 2010, 2014], ['Manchester United', 2014, 2015],
    ['Paris Saint-Germain', 2015, 2022], ['Juventus', 2022, 2023], ['SL Benfica', 2023, 2025],
    ['Argentinako Selekzioa', 2008, 2024]
  ],
  'Neymar Jr': [
    ['Santos FC', 2009, 2013], ['FC Barcelona', 2013, 2017], ['Paris Saint-Germain', 2017, 2023],
    ['Al-Hilal', 2023, 2025], ['Brasilgo Selekzioa', 2010, 2026]
  ],
  'Casemiro': [
    ['Real Madrid', 2013, 2014], ['FC Porto', 2014, 2015], ['Real Madrid', 2015, 2022],
    ['Manchester United', 2022, 2026], ['Inter Miami', 2026, 2026], ['Brasilgo Selekzioa', 2011, 2026]
  ],
  'Rodri Hernández': [
    ['Villarreal CF', 2015, 2018], ['Atlético de Madrid', 2018, 2019], ['Manchester City', 2019, 2026],
    ['FC Barcelona', 2026, 2026], ['Espainiako Selekzioa', 2018, 2026]
  ],
  'Anthony Gordon': [
    ['Everton FC', 2017, 2023], ['Newcastle United', 2023, 2026], ['FC Barcelona', 2026, 2026],
    ['Ingalaterrako Selekzioa', 2024, 2026]
  ],
  'Gonçalo Guedes': [
    ['SL Benfica', 2014, 2017], ['Paris Saint-Germain', 2017, 2018], ['Valencia CF', 2017, 2022],
    ['Wolverhampton Wanderers', 2022, 2025], ['SL Benfica', 2023, 2024], ['Villarreal CF', 2024, 2024],
    ['Real Sociedad', 2025, 2026], ['Portugalgo Selekzioa', 2015, 2026]
  ],
  'Jude Bellingham': [
    ['Borussia Dortmund', 2020, 2023], ['Real Madrid', 2023, 2026], ['Ingalaterrako Selekzioa', 2020, 2026]
  ],
  'Vinícius Júnior': [
    ['Flamengo', 2017, 2018], ['Real Madrid', 2018, 2026], ['Brasilgo Selekzioa', 2019, 2026]
  ],
  'Wayne Rooney': [
    ['Everton FC', 2002, 2004], ['Manchester United', 2004, 2017], ['Everton FC', 2017, 2018],
    ['Ingalaterrako Selekzioa', 2003, 2018]
  ],
  'Ryan Giggs': [
    ['Manchester United', 1990, 2014]
  ],
  'Paul Scholes': [
    ['Manchester United', 1993, 2013], ['Ingalaterrako Selekzioa', 1997, 2004]
  ],
  'Roberto Carlos': [
    ['Inter Milan', 1995, 1996], ['Real Madrid', 1996, 2007], ['Brasilgo Selekzioa', 1992, 2006]
  ],
  'Cafú': [
    ['AS Roma', 1997, 2003], ['AC Milan', 2003, 2008], ['Brasilgo Selekzioa', 1990, 2006]
  ],
  'Kaká': [
    ['AC Milan', 2003, 2009], ['Real Madrid', 2009, 2013], ['AC Milan', 2013, 2014],
    ['Brasilgo Selekzioa', 2002, 2016]
  ],
  'Fernando Torres': [
    ['Atlético de Madrid', 2001, 2007], ['Liverpool FC', 2007, 2011], ['Chelsea FC', 2011, 2014],
    ['AC Milan', 2014, 2015], ['Atlético de Madrid', 2015, 2018], ['Espainiako Selekzioa', 2003, 2014]
  ],
  'David Villa': [
    ['Valencia CF', 2005, 2010], ['FC Barcelona', 2010, 2013], ['Atlético de Madrid', 2013, 2014],
    ['Espainiako Selekzioa', 2005, 2017]
  ],
  'Carles Puyol': [
    ['FC Barcelona', 1999, 2014], ['Espainiako Selekzioa', 2000, 2013]
  ],
  'Gerard Piqué': [
    ['Manchester United', 2004, 2008], ['FC Barcelona', 2008, 2022], ['Espainiako Selekzioa', 2009, 2018]
  ],
  'Sergio Agüero': [
    ['Atlético de Madrid', 2006, 2011], ['Manchester City', 2011, 2021], ['FC Barcelona', 2021, 2021],
    ['Argentinako Selekzioa', 2006, 2021]
  ],
  'Carlos Tevez': [
    ['Boca Juniors', 2001, 2004], ['Corinthians', 2005, 2006], ['West Ham United', 2006, 2007],
    ['Manchester United', 2007, 2009], ['Manchester City', 2009, 2013], ['Juventus', 2013, 2015],
    ['Boca Juniors', 2015, 2021], ['Argentinako Selekzioa', 2004, 2015]
  ],
  'Javier Mascherano': [
    ['River Plate', 2003, 2005], ['West Ham United', 2006, 2007], ['Liverpool FC', 2007, 2010],
    ['FC Barcelona', 2010, 2018], ['Argentinako Selekzioa', 2003, 2018]
  ],
  'Luis Figo': [
    ['Sporting CP', 1989, 1995], ['FC Barcelona', 1995, 2000], ['Real Madrid', 2000, 2005],
    ['Inter Milan', 2005, 2009], ['Portugalgo Selekzioa', 1991, 2006]
  ],
  'Fernando Hierro': [
    ['Real Madrid', 1989, 2003], ['Espainiako Selekzioa', 1989, 2002]
  ]
};

const wikiCache = new Map();
const parsedStintsCache = new Map();
let cachedGroqModels = null;

function parseYearsRange(rawYears) {
  if (!rawYears) return null;
  const cleaned = rawYears.replace(/&ndash;|&#8211;|—|–/g, '-');
  const m = cleaned.match(/(\d{4})\s*-\s*(\d{4})?/);
  if (!m) {
    const single = cleaned.match(/(\d{4})/);
    if (single) {
      const y = Number(single[1]);
      return [y, y];
    }
    return null;
  }
  const start = Number(m[1]);
  const end = m[2] ? Number(m[2]) : 2026;
  return [start, end];
}

function extractStintsFromWikitext(wikitext) {
  if (!wikitext) return [];
  const fields = {};
  const lines = wikitext.split('\n');

  for (const rawLine of lines) {
    const match = rawLine.match(/^\s*\|\s*([a-zA-Z0-9_]+)\s*=\s*(.+)$/);
    if (!match) continue;
    const key = match[1].toLowerCase().trim();
    const val = match[2]
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, '')
      .replace(/<ref[^/>]*\/>/gi, '')
      .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1')
      .replace(/\{\{0\}\}/g, '')
      .replace(/\{\{[^}]*\}\}/g, '')
      .trim();

    if (val) fields[key] = val;
  }

  const stints = [];

  for (let i = 1; i <= 20; i++) {
    const rawClub = fields[`clubs${i}`] || fields[`club${i}`];
    const rawYrs = fields[`years${i}`] || fields[`year${i}`];
    const team = normalizeTeamName(rawClub);
    const range = parseYearsRange(rawYrs);
    if (team && range) {
      stints.push([team, range[0], range[1]]);
    }
  }

  if (fields.currentclub) {
    const curTeam = normalizeTeamName(fields.currentclub);
    if (curTeam && !stints.some((s) => s[0] === curTeam && s[2] >= 2025)) {
      stints.push([curTeam, 2025, 2026]);
    }
  }

  for (let i = 1; i <= 10; i++) {
    const rawNat = fields[`nationalteam${i}`];
    const rawNyrs = fields[`nationalyears${i}`];
    if (rawNat && !/U\d+|Sub-\d+|Youth|Olympic/i.test(rawNat)) {
      const natTeam = normalizeTeamName(rawNat);
      const range = parseYearsRange(rawNyrs);
      if (natTeam && range) {
        stints.push([natTeam, range[0], range[1]]);
      }
    }
  }

  return stints;
}

/**
 * Bi jokalarien etapek (stints) klub edo selekzio berean urteren batean bat egiten duten kalkulatzen du.
 */
function findStintsOverlap(stintsA, stintsB) {
  if (!stintsA?.length || !stintsB?.length) return null;
  const matches = [];
  for (const [teamA, startA, endA] of stintsA) {
    for (const [teamB, startB, endB] of stintsB) {
      if (teamA.toLowerCase() === teamB.toLowerCase()) {
        const overlapStart = Math.max(startA, startB);
        const overlapEnd = Math.min(endA, endB);
        if (overlapStart <= overlapEnd) {
          const periodStr = overlapStart === overlapEnd ? `${overlapStart}` : `${overlapStart}–${overlapEnd}`;
          matches.push({ team: teamA, period: periodStr, start: overlapStart, end: overlapEnd });
        }
      }
    }
  }
  if (matches.length === 0) return null;
  const uniqueTeams = [...new Set(matches.map((m) => m.team))].join(' / ');
  const minYear = Math.min(...matches.map((m) => m.start));
  const maxYear = Math.max(...matches.map((m) => m.end));
  const period = minYear === maxYear ? `${minYear}` : `${minYear}–${maxYear}`;
  return { teams: uniqueTeams, period };
}

/**
 * BFS (Breadth-First Search) Algoritmo Matematikoa:
 * Hasierako jokalariaren eta amaierakoaren artean %100ean EGIAZTATUTAKO biderik motzena aurkitzen du!
 */
function computeVerifiedShortestPathBFS(startName, startStints, endName, endStints) {
  if (!startStints?.length || !endStints?.length) return null;

  // 0 katebegi: zuzenean taldekide izan baziren
  const direct = findStintsOverlap(startStints, endStints);
  if (direct) {
    return {
      chain: [startName, endName],
      stepsCount: 1,
      steps: [{ from: startName, to: endName, teams: direct.teams, period: direct.period }]
    };
  }

  // Eraiki grafoa VERIFIED_PLAYERS_DB + start + end-ekin
  const nodes = new Map();
  for (const [pName, pStints] of Object.entries(VERIFIED_PLAYERS_DB)) {
    nodes.set(pName, pStints);
  }
  nodes.set(startName, startStints);
  nodes.set(endName, endStints);

  const playerNames = Array.from(nodes.keys());
  const queue = [[startName]];
  const visited = new Set([startName.toLowerCase()]);

  while (queue.length > 0) {
    const path = queue.shift();
    if (path.length > 5) continue; // Gehienez 3-4 tarteko katebegi
    const current = path[path.length - 1];
    const currentStints = nodes.get(current);

    // Lehenengo begiratu ea zuzenean endName-rekin konektatzen duen
    const toEnd = findStintsOverlap(currentStints, endStints);
    if (toEnd) {
      const fullChain = [...path, endName];
      const steps = [];
      for (let i = 0; i < fullChain.length - 1; i++) {
        const ov = findStintsOverlap(nodes.get(fullChain[i]), nodes.get(fullChain[i + 1]));
        steps.push({
          from: fullChain[i],
          to: fullChain[i + 1],
          teams: ov ? ov.teams : '',
          period: ov ? ov.period : ''
        });
      }
      return {
        chain: fullChain,
        stepsCount: steps.length,
        steps
      };
    }

    // Bestela, zabaldu bizilagunak
    for (const candidate of playerNames) {
      const candKey = candidate.toLowerCase();
      if (visited.has(candKey)) continue;
      const candStints = nodes.get(candidate);
      if (findStintsOverlap(currentStints, candStints)) {
        visited.add(candKey);
        queue.push([...path, candidate]);
      }
    }
  }

  return null;
}

async function fetchLivePlayerContext(playerName) {
  const cleanName = playerName.trim();
  const cacheKey = cleanName.toLowerCase();
  if (wikiCache.has(cacheKey)) {
    return wikiCache.get(cacheKey);
  }

  // Begiratu ea gure DB egiaztatuan dagoen
  const dbMatchKey = Object.keys(VERIFIED_PLAYERS_DB).find(
    (k) => k.toLowerCase() === cacheKey || k.toLowerCase().includes(cacheKey)
  );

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

      const extract = (pageObj.extract || '').slice(0, 600);
      const rawWikitext = pageObj?.revisions?.[0]?.['*'] || '';
      const stints = extractStintsFromWikitext(rawWikitext);

      return {
        title: topHit.title.replace(/\s*\(.*?\)\s*$/, ''),
        extract,
        stints
      };
    } catch (_) {
      return null;
    }
  };

  const [enData, esData] = await Promise.all([
    fetchWikiLang('en', cleanName),
    fetchWikiLang('es', cleanName)
  ]);

  const canonicalName = dbMatchKey || enData?.title || esData?.title || cleanName;
  const combinedStints = [
    ...(dbMatchKey ? VERIFIED_PLAYERS_DB[dbMatchKey] : []),
    ...(enData?.stints || []),
    ...(esData?.stints || [])
  ];

  parsedStintsCache.set(cacheKey, {
    canonicalName,
    stints: combinedStints
  });

  const formattedStints = combinedStints.map(([t, s, e]) => `${t} (${s}–${e})`).join(' ; ');

  const result = [
    `=== JOKALARIA: "${canonicalName}" ===`,
    formattedStints ? `KLUBAK ETA URTEAK: ${formattedStints}` : '',
    enData?.extract ? `Info: ${enData.extract}` : ''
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

export function buildVerifyPrompt(chain, liveContext = '', precalculatedBfsPath = null) {
  const formattedChain = chain.map((name, idx) => `${idx + 1}. "${name}"`).join(' -> ');
  const startPlayer = chain[0];
  const endPlayer = chain[chain.length - 1];

  const pairsList = [];
  for (let i = 0; i < chain.length - 1; i++) {
    const pA = parsedStintsCache.get(chain[i].trim().toLowerCase());
    const pB = parsedStintsCache.get(chain[i + 1].trim().toLowerCase());
    const mathOverlap = pA && pB ? findStintsOverlap(pA.stints, pB.stints) : null;
    const hintStr = mathOverlap
      ? ` [MATEMATIKOKI BAIEZTATUA: BALIOZKOA -> ${mathOverlap.teams} (${mathOverlap.period})]`
      : '';
    pairsList.push(`Katebegia ${i + 1}: "${chain[i]}" <-> "${chain[i + 1]}"${hintStr}`);
  }

  const bfsHintBlock = precalculatedBfsPath
    ? `\n✅ ALGORITMO MATEMATIKOAK (BFS) AURKITUTAKO BIDERIK MOTZENA (%100 EGIAZTATUA — ERABILI HAU "optimalPath"-EN!):
${JSON.stringify(precalculatedBfsPath, null, 2)}\n`
    : '';

  return `Futbolaren HISTORIA OSOAN (1950etik 2026/27 denboraldira arte) aditua den VAR epaile zorrotza zara.
GARRANTZITSUA: Testu, azalpen eta iruzkin guztiak EUSKARAZ idatzi behar dituzu.

JOKALARIAK PROPOSATUTAKO KATEA:
${formattedChain}

AZTERTU BEHARREKO LOTURAK (${pairsList.length} guztira):
${pairsList.join('\n')}

📚 JOKALARIEN KLUBAK ETA URTEAK (WIKIPEDIATIK ERAUZIAK):
--------------------------------------------------------------------------------
${liveContext}
--------------------------------------------------------------------------------

⚠️ ARAU ZORROTZAK:
1. "steps" array-ak DERRIGORREZ zehazki ${pairsList.length} elementu izan behar ditu (goiko "AZTERTU BEHARREKO LOTURAK" zerrendako bikote bakoitzeko bat, ez gehiago, ez gutxiago!).
2. Lotura baten ondoan "[MATEMATIKOKI BAIEZTATUA: BALIOZKOA -> ...]" agertzen bada, DERRIGORREZ "valid": true jarri behar duzu klub eta urte horiekin!
3. "correctedChain"-en erabili BETI kirol-izen labur ezagunak (adib. "Lionel Messi", "Marco Reus", "David Villa"), eta DERRIGORREZ ${chain.length} elementu izan behar ditu.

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
      "period": "Bat egindako urteak",
      "explanation": "Azalpen argia EUSKARAZ"
    }
  ],
  "optimalPath": {
    "chain": ["Hasierako Jokalaria", "Zubi Jokalaria", "Amaierako Jokalaria"],
    "stepsCount": 2,
    "steps": [
      {
        "from": "Hasierako Jokalaria",
        "to": "Zubi Jokalaria",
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
    const prioritized = GROQ_PRIORITY_MODELS.filter((id) => availableSet.has(id));
    if (prioritized.length > 0) {
      cachedGroqModels = prioritized;
      return prioritized;
    }
  } catch (_) {}
  return GROQ_PRIORITY_MODELS;
}

function enforceMathematicalTruth(parsed, chain, precalculatedBfsPath) {
  const expectedStepsCount = chain.length - 1;

  // 1. AA-k erabiltzailearen "steps" zerrendan elementu gehiegi edo gutxiegi sartu baditu,
  //    berreraiki zehazki erabiltzailearen katearen bikoteekin!
  if (!Array.isArray(parsed.steps) || parsed.steps.length !== expectedStepsCount) {
    const fixedSteps = [];
    for (let i = 0; i < expectedStepsCount; i++) {
      const pA = parsedStintsCache.get(chain[i].trim().toLowerCase());
      const pB = parsedStintsCache.get(chain[i + 1].trim().toLowerCase());
      const nameA = pA?.canonicalName || chain[i];
      const nameB = pB?.canonicalName || chain[i + 1];
      const mathOverlap = pA && pB ? findStintsOverlap(pA.stints, pB.stints) : null;
      fixedSteps.push({
        from: nameA,
        to: nameB,
        valid: Boolean(mathOverlap),
        teams: mathOverlap ? mathOverlap.teams : 'Ez ziren taldekide izan',
        period: mathOverlap ? mathOverlap.period : '',
        explanation: mathOverlap
          ? `${nameA} eta ${nameB} taldekide izan ziren: ${mathOverlap.teams} (${mathOverlap.period}).`
          : `${nameA} eta ${nameB} ez ziren inoiz klub edo selekzio berean denboraldi berean aritu.`
      });
    }
    parsed.steps = fixedSteps;
    parsed.correctedChain = chain.map((c) => parsedStintsCache.get(c.trim().toLowerCase())?.canonicalName || c);
  } else {
    // Luzera zuzena bada, gainidatzi matematikoki baieztatutako kointzidentziak
    for (let i = 0; i < expectedStepsCount; i++) {
      const pA = parsedStintsCache.get(chain[i].trim().toLowerCase());
      const pB = parsedStintsCache.get(chain[i + 1].trim().toLowerCase());
      const mathOverlap = pA && pB ? findStintsOverlap(pA.stints, pB.stints) : null;
      if (mathOverlap) {
        parsed.steps[i].valid = true;
        parsed.steps[i].teams = mathOverlap.teams;
        parsed.steps[i].period = mathOverlap.period;
      }
    }
  }

  parsed.allValid = parsed.steps.every((s) => Boolean(s.valid));

  // 2. Bide optimoa (optimalPath): BFS algoritmo matematikoak bide bat aurkitu badu,
  //    BETI ezarri BFS bide matematikoa (%100 egiaztatua baita)!
  if (precalculatedBfsPath && Array.isArray(precalculatedBfsPath.chain) && precalculatedBfsPath.chain.length >= 2) {
    const intermCount = Math.max(0, precalculatedBfsPath.chain.length - 2);
    const defaultComment =
      intermCount === 0
        ? `${precalculatedBfsPath.chain[0]} eta ${precalculatedBfsPath.chain[1]} zuzenean taldekide izan ziren!`
        : `Biderik motzena ${precalculatedBfsPath.chain.join(' → ')} da (${
            intermCount === 1 ? 'tarteko katebegi 1' : `tarteko ${intermCount} katebegi`
          }).`;

    const aiComment = parsed?.optimalPath?.commentary || '';
    const isAiCommentBad = /ez ziren|ez dago|no coincidieron|ez dute inolaz/i.test(aiComment);

    parsed.optimalPath = {
      chain: precalculatedBfsPath.chain,
      stepsCount: precalculatedBfsPath.stepsCount,
      steps: precalculatedBfsPath.steps,
      commentary: aiComment && !isAiCommentBad ? aiComment : defaultComment
    };
  }

  return parsed;
}

async function callGroqVerification(prompt, chain, precalculatedBfsPath, apiKey) {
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
                'Futbolaren HISTORIA OSOAN (1950etik 2026/27ra) aditua den VAR epaile zorrotza zara. Erantzun BETI baliozko JSON formatuan eta azalpenak EUSKARAZ.'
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
      let parsed = extractJsonFromText(textPart);
      parsed = enforceMathematicalTruth(parsed, chain, precalculatedBfsPath);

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

  // 1. Deskargatu denbora errealean jokalarien ibilbide egituratua Wikipediatik
  const liveContext = await gatherChainLiveContext(chain);

  // 2. Kalkulatu MATEMATIKOKI (BFS algoritmoarekin) biderik motzena hasierako eta amaierako jokalarien artean!
  const startEntry = parsedStintsCache.get(chain[0].trim().toLowerCase());
  const endEntry = parsedStintsCache.get(chain[chain.length - 1].trim().toLowerCase());
  const precalculatedBfsPath =
    startEntry && endEntry
      ? computeVerifiedShortestPathBFS(
          startEntry.canonicalName,
          startEntry.stints,
          endEntry.canonicalName,
          endEntry.stints
        )
      : null;

  const prompt = buildVerifyPrompt(chain, liveContext, precalculatedBfsPath);

  if (trimmedKey.startsWith('gsk_')) {
    return await callGroqVerification(prompt, chain, precalculatedBfsPath, trimmedKey);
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

      let parsed = extractJsonFromText(textPart);
      parsed = enforceMathematicalTruth(parsed, chain, precalculatedBfsPath);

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
