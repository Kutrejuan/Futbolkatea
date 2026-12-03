/**
 * AA Epailearen Motorra + GRAFO MATEMATIKO OSOA (BFS Shortest Path) (v15):
 * - Jokoaren erronketako 150+ futbolari guztiak + zubi-jokalari nagusiak grafo matematikoan sartuta (Klubak + Selekzioak, 1960-2026).
 * - Wikipedia Infobox + Testu erauzgailu hobetua edozein jokalari gehigarritarako (Selekzio nazionalak EN/ES barne).
 * - 100% Deterministikoa: Biderik motzena BETI algoritmo matematikoak (BFS) kalkulatzen du, 0 haluzinazio.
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

const TEAM_ALIASES = [
  [/\b(fc barcelona|barcelona|barça)\b/i, 'FC Barcelona'],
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
  [/\b(celta de vigo|celta)\b/i, 'Celta de Vigo'],
  [/\b(real zaragoza|zaragoza)\b/i, 'Real Zaragoza'],
  [/\b(deportivo de la coru[ñn]a|deportivo la coru[ñn]a)\b/i, 'Deportivo de La Coruña'],
  [/\b(girona fc|girona)\b/i, 'Girona FC'],
  [/\b(ca osasuna|osasuna)\b/i, 'CA Osasuna'],
  [/\b(deportivo alav[eé]s|alav[eé]s)\b/i, 'Deportivo Alavés'],
  [/\b(getafe cf|getafe)\b/i, 'Getafe CF'],
  [/\b(rayo vallecano)\b/i, 'Rayo Vallecano'],
  [/\b(ud las palmas|las palmas)\b/i, 'UD Las Palmas'],
  [/\b(cd legan[eé]s|legan[eé]s)\b/i, 'CD Leganés'],
  [/\b(real valladolid|valladolid)\b/i, 'Real Valladolid'],
  [/\b(sd eibar|eibar)\b/i, 'SD Eibar'],
  [/\b(dynamo kyiv|dinamo de kiev)\b/i, 'Dynamo Kyiv'],
  [/\b(m[aá]laga cf|m[aá]laga)\b/i, 'Málaga CF'],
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
  [/\b(blackburn rovers)\b/i, 'Blackburn Rovers'],
  [/\b(southampton fc|southampton)\b/i, 'Southampton FC'],
  [/\b(inter miami cf|inter miami)\b/i, 'Inter Miami'],
  [/\b(inter milan|fc internazionale|internazionale|inter de mil[aá]n)\b|^inter$/i, 'Inter Milan'],
  [/\b(ac milan|a\.c\. milan)\b|^milan$/i, 'AC Milan'],
  [/\b(juventus fc|juventus)\b/i, 'Juventus'],
  [/\b(as roma|roma)\b/i, 'AS Roma'],
  [/\b(ssc napoli|napoli)\b/i, 'SSC Napoli'],
  [/\b(ss lazio|lazio)\b/i, 'SS Lazio'],
  [/\b(acf fiorentina|fiorentina)\b/i, 'ACF Fiorentina'],
  [/\b(parma calcio|parma)\b/i, 'Parma'],
  [/\b(brescia calcio|brescia)\b/i, 'Brescia'],
  [/\b(uc sampdoria|sampdoria)\b/i, 'Sampdoria'],
  [/\b(udinese calcio|udinese)\b/i, 'Udinese'],
  [/\b(bayern munich|bayern m[uü]nchen)\b/i, 'Bayern Munich'],
  [/\b(borussia dortmund|dortmund)\b/i, 'Borussia Dortmund'],
  [/\b(bayer leverkusen|leverkusen|bayer 04 leverkusen)\b/i, 'Bayer Leverkusen'],
  [/\b(schalke 04|schalke)\b/i, 'Schalke 04'],
  [/\b(werder bremen)\b/i, 'Werder Bremen'],
  [/\b(vfb stuttgart|stuttgart)\b/i, 'VfB Stuttgart'],
  [/\b(borussia m[öo]nchengladbach|m[öo]nchengladbach)\b/i, 'Borussia Mönchengladbach'],
  [/\b(kaiserslautern)\b/i, '1. FC Kaiserslautern'],
  [/\b(rb leipzig|leipzig)\b/i, 'RB Leipzig'],
  [/\b(paris saint-germain|psg)\b/i, 'Paris Saint-Germain'],
  [/\b(as monaco|monaco)\b/i, 'AS Monaco'],
  [/\b(olympique lyonnais|lyon)\b/i, 'Olympique Lyonnais'],
  [/\b(olympique de marseille|marseille)\b/i, 'Olympique de Marseille'],
  [/\b(girondins de bordeaux|bordeaux)\b/i, 'Girondins de Bordeaux'],
  [/\b(lille osc|lille)\b/i, 'Lille OSC'],
  [/\b(afc ajax|ajax)\b/i, 'Ajax'],
  [/\b(psv eindhoven|psv)\b/i, 'PSV Eindhoven'],
  [/\b(feyenoord)\b/i, 'Feyenoord'],
  [/\b(fc porto|porto)\b/i, 'FC Porto'],
  [/\b(sl benfica|benfica)\b/i, 'SL Benfica'],
  [/\b(sporting cp|sporting lisbon|sporting de portugal)\b/i, 'Sporting CP'],
  [/\b(galatasaray)\b/i, 'Galatasaray'],
  [/\b(fenerbah[çc]e)\b/i, 'Fenerbahçe'],
  [/\b(be[şs]ikta[şs])\b/i, 'Beşiktaş'],
  [/\b(la galaxy|los angeles galaxy)\b/i, 'LA Galaxy'],
  [/\b(new york city fc|nycfc)\b/i, 'New York City FC'],
  [/\b(al-nassr|al nassr)\b/i, 'Al-Nassr'],
  [/\b(al-hilal|al hilal)\b/i, 'Al-Hilal'],
  [/\b(al-ittihad|al ittihad)\b/i, 'Al-Ittihad'],
  [/\b(boca juniors)\b/i, 'Boca Juniors'],
  [/\b(river plate)\b/i, 'River Plate'],
  [/\b(santos fc|santos)\b/i, 'Santos FC'],
  [/\b(flamengo)\b/i, 'Flamengo'],
  [/\b(corinthians)\b/i, 'Corinthians'],
  [/\b(vasco da gama)\b/i, 'Vasco da Gama'],
  [/\b(fluminense)\b/i, 'Fluminense'],
  [/\b(palmeiras)\b/i, 'Palmeiras'],
  [/\b(s[ãa]o paulo fc|s[ãa]o paulo)\b/i, 'São Paulo FC'],
  [/\b(cruzeiro)\b/i, 'Cruzeiro'],
  [/\b(gr[êe]mio)\b/i, 'Grêmio'],
  [/\b(spain|espa[ñn]a|espainiako)\b/i, 'Espainiako Selekzioa'],
  [/\b(france|francia|frantziako)\b/i, 'Frantziako Selekzioa'],
  [/\b(argentina|argentinako)\b/i, 'Argentinako Selekzioa'],
  [/\b(brazil|brasil|brasilgo)\b/i, 'Brasilgo Selekzioa'],
  [/\b(portugal|portugalgo)\b/i, 'Portugalgo Selekzioa'],
  [/\b(england|inglaterra|ingalaterrako)\b/i, 'Ingalaterrako Selekzioa'],
  [/\b(italy|italia|italiako)\b/i, 'Italiako Selekzioa'],
  [/\b(germany|alemania|west germany|alemaniako)\b/i, 'Alemaniako Selekzioa'],
  [/\b(netherlands|pa[ií]ses bajos|holanda|herbehereetako)\b/i, 'Herbehereetako Selekzioa'],
  [/\b(belgium|b[eé]lgica|belgikako)\b/i, 'Belgikako Selekzioa'],
  [/\b(croatia|croacia|kroaziako)\b/i, 'Kroaziako Selekzioa'],
  [/\b(uruguay|uruguaiko)\b/i, 'Uruguaiko Selekzioa'],
  [/\b(norway|noruega|norvegiako)\b/i, 'Norvegiako Selekzioa'],
  [/\b(egypt|egipto|egiptoko)\b/i, 'Egiptoko Selekzioa'],
  [/\b(poland|polonia|poloniako)\b/i, 'Poloniako Selekzioa'],
  [/\b(sweden|suecia|suediako)\b/i, 'Suediako Selekzioa'],
  [/\b(bulgaria|bulgariako)\b/i, 'Bulgariako Selekzioa'],
  [/\b(denmark|dinamarca|danimarkako)\b/i, 'Danimarkako Selekzioa'],
  [/\b(romania|rumania|errumaniako)\b/i, 'Errumaniako Selekzioa'],
  [/\b(turkey|turqu[ií]a|turkiako)\b/i, 'Turkiako Selekzioa'],
  [/\b(serbia|yugoslavia|jugoslavia)\b/i, 'Serbia/Jugoslaviako Selekzioa'],
  [/\b(ukraine|ucrania|ukrainako)\b/i, 'Ukrainako Selekzioa'],
  [/\b(japan|jap[oó]n|japoniako)\b/i, 'Japoniako Selekzioa'],
  [/\b(morocco|marruecos|marokoko)\b/i, 'Marokoko Selekzioa'],
  [/\b(nigeria|nigeriako)\b/i, 'Nigeriako Selekzioa'],
  [/\b(georgia|georgiako)\b/i, 'Georgiako Selekzioa'],
  [/\b(ivory coast|costa de marfil)\b/i, 'Boli Kostako Selekzioa'],
  [/\b(cameroon|camer[uú]n)\b/i, 'Kamerungo Selekzioa'],
  [/\b(ghana)\b/i, 'Ghanako Selekzioa']
];

function normalizeTeamName(raw) {
  if (!raw) return '';
  const cleaned = raw
    .replace(/^→\s*/, '')
    .replace(/\(loan\)|\(cedido\)/gi, '')
    .trim();
  if (
    /\b(U-?\d{2}|Sub-?\d{2}|Youth|Juvenil|Academy|Castilla|Mestalla|Bilbao Athletic|Basconia|Real Sociedad B|Sanse|Barcelona Atl[eè]tic|Bar[çc]a Atl[eè]tic|Barcelona B|Real Madrid B|Real Madrid C|Sevilla Atl[eé]tico|Betis Deportivo|Promesas|Fortuna|Fabril|Vetusta|Jong Ajax|Jong PSV|Olympic)\b|\s(B|C|II|III)$/i.test(
      cleaned
    )
  ) {
    return '';
  }
  for (const [regex, canonical] of TEAM_ALIASES) {
    if (regex.test(cleaned)) return canonical;
  }
  return cleaned;
}

/**
 * DATU-BASE EGIAZTATUA: Erronka guztietako 150+ jokalariak eta zubi-jokalari nagusiak
 */
const VERIFIED_PLAYERS_DB = {
  // === POOL MODERN (2015-2026) ===
  'Lionel Messi': [['FC Barcelona', 2004, 2021], ['Paris Saint-Germain', 2021, 2023], ['Inter Miami', 2023, 2026], ['Argentinako Selekzioa', 2005, 2026]],
  'Cristiano Ronaldo': [['Sporting CP', 2002, 2003], ['Manchester United', 2003, 2009], ['Real Madrid', 2009, 2018], ['Juventus', 2018, 2021], ['Manchester United', 2021, 2022], ['Al-Nassr', 2023, 2026], ['Portugalgo Selekzioa', 2003, 2026]],
  'Kylian Mbappé': [['AS Monaco', 2015, 2017], ['Paris Saint-Germain', 2017, 2024], ['Real Madrid', 2024, 2026], ['Frantziako Selekzioa', 2017, 2026]],
  'Erling Haaland': [['Borussia Dortmund', 2020, 2022], ['Manchester City', 2022, 2026], ['Norvegiako Selekzioa', 2019, 2026]],
  'Lamine Yamal': [['FC Barcelona', 2023, 2026], ['Espainiako Selekzioa', 2023, 2026]],
  'Nico Williams': [['Athletic Club', 2021, 2026], ['Espainiako Selekzioa', 2022, 2026]],
  'Mikel Oyarzabal': [['Real Sociedad', 2015, 2026], ['Espainiako Selekzioa', 2016, 2026]],
  'Jude Bellingham': [['Borussia Dortmund', 2020, 2023], ['Real Madrid', 2023, 2026], ['Ingalaterrako Selekzioa', 2020, 2026]],
  'Vinícius Júnior': [['Flamengo', 2017, 2018], ['Real Madrid', 2018, 2026], ['Brasilgo Selekzioa', 2019, 2026]],
  'Antoine Griezmann': [['Real Sociedad', 2009, 2014], ['Atlético de Madrid', 2014, 2019], ['FC Barcelona', 2019, 2021], ['Atlético de Madrid', 2021, 2026], ['Frantziako Selekzioa', 2014, 2024]],
  'Robert Lewandowski': [['Borussia Dortmund', 2010, 2014], ['Bayern Munich', 2014, 2022], ['FC Barcelona', 2022, 2026], ['Poloniako Selekzioa', 2008, 2026]],
  'Mohamed Salah': [['Chelsea FC', 2014, 2015], ['ACF Fiorentina', 2015, 2015], ['AS Roma', 2015, 2017], ['Liverpool FC', 2017, 2026], ['Egiptoko Selekzioa', 2011, 2026]],
  'Kevin De Bruyne': [['Chelsea FC', 2012, 2014], ['Manchester City', 2015, 2026], ['Belgikako Selekzioa', 2010, 2026]],
  'Luka Modrić': [['Tottenham Hotspur', 2008, 2012], ['Real Madrid', 2012, 2025], ['AC Milan', 2025, 2026], ['Kroaziako Selekzioa', 2006, 2026]],
  'Toni Kroos': [['Bayern Munich', 2007, 2009], ['Bayer Leverkusen', 2009, 2010], ['Bayern Munich', 2010, 2014], ['Real Madrid', 2014, 2024], ['Alemaniako Selekzioa', 2010, 2024]],
  'Karim Benzema': [['Olympique Lyonnais', 2004, 2009], ['Real Madrid', 2009, 2023], ['Al-Ittihad', 2023, 2026], ['Frantziako Selekzioa', 2007, 2022]],
  'Neymar Jr': [['Santos FC', 2009, 2013], ['FC Barcelona', 2013, 2017], ['Paris Saint-Germain', 2017, 2023], ['Al-Hilal', 2023, 2025], ['Santos FC', 2025, 2026], ['Brasilgo Selekzioa', 2010, 2026]],
  'Harry Kane': [['Tottenham Hotspur', 2011, 2023], ['Bayern Munich', 2023, 2026], ['Ingalaterrako Selekzioa', 2015, 2026]],
  'Bukayo Saka': [['Arsenal FC', 2018, 2026], ['Ingalaterrako Selekzioa', 2020, 2026]],
  'Cole Palmer': [['Manchester City', 2020, 2023], ['Chelsea FC', 2023, 2026], ['Ingalaterrako Selekzioa', 2023, 2026]],
  'Pedri': [['FC Barcelona', 2020, 2026], ['Espainiako Selekzioa', 2021, 2026]],
  'Gavi': [['FC Barcelona', 2021, 2026], ['Espainiako Selekzioa', 2021, 2026]],
  'Rodri Hernández': [['Villarreal CF', 2015, 2018], ['Atlético de Madrid', 2018, 2019], ['Manchester City', 2019, 2026], ['FC Barcelona', 2026, 2026], ['Espainiako Selekzioa', 2018, 2026]],
  'Mikel Merino': [['Borussia Dortmund', 2016, 2017], ['Newcastle United', 2017, 2018], ['Real Sociedad', 2018, 2024], ['Arsenal FC', 2024, 2026], ['Espainiako Selekzioa', 2020, 2026]],
  'Takefusa Kubo': [['Real Mallorca', 2019, 2020], ['Villarreal CF', 2020, 2021], ['Real Sociedad', 2022, 2026], ['Japoniako Selekzioa', 2019, 2026]],
  'Iñaki Williams': [['Athletic Club', 2014, 2026], ['Ghanako Selekzioa', 2022, 2026]],
  'Unai Simón': [['Athletic Club', 2018, 2026], ['Espainiako Selekzioa', 2020, 2026]],
  'Álex Remiro': [['Athletic Club', 2016, 2019], ['Real Sociedad', 2019, 2026], ['Espainiako Selekzioa', 2023, 2026]],
  'Martin Ødegaard': [['Real Madrid', 2015, 2021], ['Real Sociedad', 2019, 2020], ['Arsenal FC', 2021, 2026], ['Norvegiako Selekzioa', 2014, 2026]],
  'Zlatan Ibrahimović': [['Ajax', 2001, 2004], ['Juventus', 2004, 2006], ['Inter Milan', 2006, 2009], ['FC Barcelona', 2009, 2010], ['AC Milan', 2010, 2012], ['Paris Saint-Germain', 2012, 2016], ['Manchester United', 2016, 2018], ['LA Galaxy', 2018, 2019], ['AC Milan', 2020, 2023], ['Suediako Selekzioa', 2001, 2023]],
  'Luis Suárez': [['Ajax', 2007, 2011], ['Liverpool FC', 2011, 2014], ['FC Barcelona', 2014, 2020], ['Atlético de Madrid', 2020, 2022], ['Inter Miami', 2024, 2026], ['Uruguaiko Selekzioa', 2007, 2024]],
  'Sergio Ramos': [['Sevilla FC', 2004, 2005], ['Real Madrid', 2005, 2021], ['Paris Saint-Germain', 2021, 2023], ['Sevilla FC', 2023, 2024], ['Espainiako Selekzioa', 2005, 2021]],
  'Gerard Piqué': [['Manchester United', 2004, 2008], ['Real Zaragoza', 2006, 2007], ['FC Barcelona', 2008, 2022], ['Espainiako Selekzioa', 2009, 2018]],
  'Sergio Busquets': [['FC Barcelona', 2008, 2023], ['Inter Miami', 2023, 2026], ['Espainiako Selekzioa', 2009, 2022]],
  'Jordi Alba': [['Valencia CF', 2009, 2012], ['FC Barcelona', 2012, 2023], ['Inter Miami', 2023, 2026], ['Espainiako Selekzioa', 2011, 2023]],
  'Thibaut Courtois': [['Atlético de Madrid', 2011, 2014], ['Chelsea FC', 2014, 2018], ['Real Madrid', 2018, 2026], ['Belgikako Selekzioa', 2011, 2026]],
  'Manuel Neuer': [['Schalke 04', 2006, 2011], ['Bayern Munich', 2011, 2026], ['Alemaniako Selekzioa', 2009, 2024]],
  'Thomas Müller': [['Bayern Munich', 2008, 2025], ['Alemaniako Selekzioa', 2010, 2024]],
  'Marco Reus': [['Borussia Mönchengladbach', 2009, 2012], ['Borussia Dortmund', 2012, 2024], ['LA Galaxy', 2024, 2026], ['Alemaniako Selekzioa', 2011, 2021]],
  'Paulo Dybala': [['Juventus', 2015, 2022], ['AS Roma', 2022, 2026], ['Argentinako Selekzioa', 2015, 2026]],
  'Ángel Di María': [['SL Benfica', 2007, 2010], ['Real Madrid', 2010, 2014], ['Manchester United', 2014, 2015], ['Paris Saint-Germain', 2015, 2022], ['Juventus', 2022, 2023], ['SL Benfica', 2023, 2025], ['Argentinako Selekzioa', 2008, 2024]],
  'Lautaro Martínez': [['Inter Milan', 2018, 2026], ['Argentinako Selekzioa', 2018, 2026]],
  'Julián Álvarez': [['River Plate', 2018, 2022], ['Manchester City', 2022, 2024], ['Atlético de Madrid', 2024, 2026], ['Argentinako Selekzioa', 2021, 2026]],
  'Achraf Hakimi': [['Real Madrid', 2017, 2018], ['Borussia Dortmund', 2018, 2020], ['Inter Milan', 2020, 2021], ['Paris Saint-Germain', 2021, 2026], ['Marokoko Selekzioa', 2016, 2026]],
  'Bernardo Silva': [['SL Benfica', 2013, 2014], ['AS Monaco', 2014, 2017], ['Manchester City', 2017, 2026], ['Portugalgo Selekzioa', 2015, 2026]],
  'Bruno Fernandes': [['Udinese', 2013, 2016], ['Sampdoria', 2016, 2017], ['Sporting CP', 2017, 2020], ['Manchester United', 2020, 2026], ['Portugalgo Selekzioa', 2017, 2026]],
  'Rafael Leão': [['Sporting CP', 2017, 2018], ['Lille OSC', 2018, 2019], ['AC Milan', 2019, 2026], ['Portugalgo Selekzioa', 2021, 2026]],
  'Victor Osimhen': [['Lille OSC', 2019, 2020], ['SSC Napoli', 2020, 2024], ['Galatasaray', 2024, 2026], ['Nigeriako Selekzioa', 2017, 2026]],
  'Khvicha Kvaratskhelia': [['SSC Napoli', 2022, 2025], ['Paris Saint-Germain', 2025, 2026], ['Georgiako Selekzioa', 2019, 2026]],
  'Florian Wirtz': [['Bayer Leverkusen', 2020, 2026], ['Alemaniako Selekzioa', 2021, 2026]],
  'Jamal Musiala': [['Bayern Munich', 2020, 2026], ['Alemaniako Selekzioa', 2021, 2026]],
  'Dani Carvajal': [['Bayer Leverkusen', 2012, 2013], ['Real Madrid', 2013, 2026], ['Espainiako Selekzioa', 2014, 2026]],
  'Kai Havertz': [['Bayer Leverkusen', 2016, 2020], ['Chelsea FC', 2020, 2023], ['Arsenal FC', 2023, 2026], ['Alemaniako Selekzioa', 2018, 2026]],
  'Mesut Özil': [['Schalke 04', 2006, 2008], ['Werder Bremen', 2008, 2010], ['Real Madrid', 2010, 2013], ['Arsenal FC', 2013, 2021], ['Fenerbahçe', 2021, 2022], ['Alemaniako Selekzioa', 2009, 2018]],
  'Casemiro': [['Real Madrid', 2013, 2014], ['FC Porto', 2014, 2015], ['Real Madrid', 2015, 2022], ['Manchester United', 2022, 2026], ['Inter Miami', 2026, 2026], ['Brasilgo Selekzioa', 2011, 2026]],
  'Anthony Gordon': [['Everton FC', 2017, 2023], ['Newcastle United', 2023, 2026], ['FC Barcelona', 2026, 2026], ['Ingalaterrako Selekzioa', 2024, 2026]],
  'Gonçalo Guedes': [['SL Benfica', 2014, 2017], ['Paris Saint-Germain', 2017, 2018], ['Valencia CF', 2017, 2022], ['Wolverhampton Wanderers', 2022, 2025], ['SL Benfica', 2023, 2024], ['Villarreal CF', 2024, 2024], ['Real Sociedad', 2025, 2026], ['Portugalgo Selekzioa', 2015, 2026]],
  'Marc-André ter Stegen': [['Borussia Mönchengladbach', 2010, 2014], ['FC Barcelona', 2014, 2026], ['Alemaniako Selekzioa', 2012, 2026]],
  'Aymeric Laporte': [['Athletic Club', 2012, 2018], ['Manchester City', 2018, 2023], ['Al-Nassr', 2023, 2026], ['Espainiako Selekzioa', 2021, 2026]],
  'Óscar de Marcos': [['Deportivo Alavés', 2008, 2009], ['Athletic Club', 2009, 2025]],
  'Iker Muniain': [['Athletic Club', 2009, 2024], ['San Lorenzo', 2024, 2026], ['Espainiako Selekzioa', 2012, 2019]],
  'Ander Herrera': [['Real Zaragoza', 2009, 2011], ['Athletic Club', 2011, 2014], ['Manchester United', 2014, 2019], ['Paris Saint-Germain', 2019, 2022], ['Athletic Club', 2022, 2025], ['Boca Juniors', 2025, 2026], ['Espainiako Selekzioa', 2016, 2017]],
  'Raúl García': [['CA Osasuna', 2004, 2007], ['Atlético de Madrid', 2007, 2011], ['CA Osasuna', 2011, 2012], ['Atlético de Madrid', 2012, 2015], ['Athletic Club', 2015, 2024]],
  'Yuri Berchiche': [['Real Sociedad', 2014, 2017], ['Paris Saint-Germain', 2017, 2018], ['Athletic Club', 2018, 2026]],
  'Iñigo Martínez': [['Real Sociedad', 2011, 2018], ['Athletic Club', 2018, 2023], ['FC Barcelona', 2023, 2026], ['Espainiako Selekzioa', 2013, 2023]],
  'Oihan Sancet': [['Athletic Club', 2019, 2026], ['Espainiako Selekzioa', 2023, 2026]],
  'Dani Vivian': [['Athletic Club', 2021, 2026], ['Espainiako Selekzioa', 2024, 2026]],
  'Gorka Guruzeta': [['Athletic Club', 2018, 2019], ['Athletic Club', 2022, 2026]],
  'Martín Zubimendi': [['Real Sociedad', 2019, 2026], ['Espainiako Selekzioa', 2021, 2026]],
  'Brais Méndez': [['Celta de Vigo', 2017, 2022], ['Real Sociedad', 2022, 2026]],
  'Robin Le Normand': [['Real Sociedad', 2018, 2024], ['Atlético de Madrid', 2024, 2026], ['Espainiako Selekzioa', 2023, 2026]],
  'Asier Illarramendi': [['Real Sociedad', 2010, 2013], ['Real Madrid', 2013, 2015], ['Real Sociedad', 2015, 2023], ['FC Dallas', 2023, 2025]],
  'Thomas Partey': [['Atlético de Madrid', 2015, 2020], ['Arsenal FC', 2020, 2025], ['Ghanako Selekzioa', 2016, 2026]],
  'Gabriel Martinelli': [['Arsenal FC', 2019, 2026], ['Brasilgo Selekzioa', 2022, 2026]],
  'Nacho Monreal': [['CA Osasuna', 2006, 2011], ['Málaga CF', 2011, 2013], ['Arsenal FC', 2013, 2019], ['Real Sociedad', 2019, 2022], ['Espainiako Selekzioa', 2009, 2018]],
  'César Azpilicueta': [['CA Osasuna', 2007, 2010], ['Olympique de Marseille', 2010, 2012], ['Chelsea FC', 2012, 2023], ['Atlético de Madrid', 2023, 2025], ['Espainiako Selekzioa', 2013, 2022]],
  'Javi Martínez': [['CA Osasuna', 2005, 2006], ['Athletic Club', 2006, 2012], ['Bayern Munich', 2012, 2021], ['Espainiako Selekzioa', 2010, 2014]],
  'Fernando Llorente': [['Athletic Club', 2005, 2013], ['Juventus', 2013, 2015], ['Sevilla FC', 2015, 2016], ['Swansea City', 2016, 2017], ['Tottenham Hotspur', 2017, 2019], ['SSC Napoli', 2019, 2021], ['Udinese', 2021, 2021], ['SD Eibar', 2021, 2022], ['Espainiako Selekzioa', 2008, 2013]],
  'Kepa Arrizabalaga': [['Athletic Club', 2016, 2018], ['Chelsea FC', 2018, 2023], ['Real Madrid', 2023, 2024], ['AFC Bournemouth', 2024, 2026], ['Espainiako Selekzioa', 2017, 2023]],
  'Dejan Kulusevski': [['Atalanta', 2019, 2019], ['Parma', 2019, 2020], ['Juventus', 2020, 2022], ['Tottenham Hotspur', 2022, 2026], ['Suediako Selekzioa', 2019, 2026]],

  // === POOL CLASSIC 2000S ===
  'Andrés Iniesta': [['FC Barcelona', 2002, 2018], ['Espainiako Selekzioa', 2006, 2018]],
  'Xavi Hernández': [['FC Barcelona', 1998, 2015], ['Espainiako Selekzioa', 2000, 2014]],
  'Xabi Alonso': [['Real Sociedad', 1999, 2004], ['Liverpool FC', 2004, 2009], ['Real Madrid', 2009, 2014], ['Bayern Munich', 2014, 2017], ['Espainiako Selekzioa', 2003, 2014]],
  'Iker Casillas': [['Real Madrid', 1999, 2015], ['FC Porto', 2015, 2020], ['Espainiako Selekzioa', 2000, 2016]],
  'Carles Puyol': [['FC Barcelona', 1999, 2014], ['Espainiako Selekzioa', 2000, 2013]],
  'David Villa': [['Real Zaragoza', 2003, 2005], ['Valencia CF', 2005, 2010], ['FC Barcelona', 2010, 2013], ['Atlético de Madrid', 2013, 2014], ['New York City FC', 2014, 2018], ['Espainiako Selekzioa', 2005, 2017]],
  'Fernando Torres': [['Atlético de Madrid', 2001, 2007], ['Liverpool FC', 2007, 2011], ['Chelsea FC', 2011, 2014], ['AC Milan', 2014, 2015], ['Atlético de Madrid', 2015, 2018], ['Espainiako Selekzioa', 2003, 2014]],
  'Aritz Aduriz': [['Athletic Club', 2002, 2003], ['Athletic Club', 2006, 2008], ['RCD Mallorca', 2008, 2010], ['Valencia CF', 2010, 2012], ['Athletic Club', 2012, 2020], ['Espainiako Selekzioa', 2010, 2016]],
  'Raúl González': [['Real Madrid', 1994, 2010], ['Schalke 04', 2010, 2012], ['Espainiako Selekzioa', 1996, 2006]],
  'Ronaldinho': [['Grêmio', 1998, 2001], ['Paris Saint-Germain', 2001, 2003], ['FC Barcelona', 2003, 2008], ['AC Milan', 2008, 2011], ['Flamengo', 2011, 2012], ['Brasilgo Selekzioa', 1999, 2013]],
  'Ronaldo Nazário': [['Cruzeiro', 1993, 1994], ['PSV Eindhoven', 1994, 1996], ['FC Barcelona', 1996, 1997], ['Inter Milan', 1997, 2002], ['Real Madrid', 2002, 2007], ['AC Milan', 2007, 2008], ['Corinthians', 2009, 2011], ['Brasilgo Selekzioa', 1994, 2006]],
  'Zinedine Zidane': [['Girondins de Bordeaux', 1992, 1996], ['Juventus', 1996, 2001], ['Real Madrid', 2001, 2006], ['Frantziako Selekzioa', 1994, 2006]],
  'Thierry Henry': [['AS Monaco', 1994, 1999], ['Juventus', 1999, 1999], ['Arsenal FC', 1999, 2007], ['FC Barcelona', 2007, 2010], ['Arsenal FC', 2012, 2012], ['Frantziako Selekzioa', 1997, 2010]],
  'David Beckham': [['Manchester United', 1992, 2003], ['Real Madrid', 2003, 2007], ['LA Galaxy', 2007, 2012], ['AC Milan', 2009, 2010], ['Paris Saint-Germain', 2013, 2013], ['Ingalaterrako Selekzioa', 1996, 2009]],
  'Wayne Rooney': [['Everton FC', 2002, 2004], ['Manchester United', 2004, 2017], ['Everton FC', 2017, 2018], ['Ingalaterrako Selekzioa', 2003, 2018]],
  'Steven Gerrard': [['Liverpool FC', 1998, 2015], ['LA Galaxy', 2015, 2016], ['Ingalaterrako Selekzioa', 2000, 2014]],
  'Frank Lampard': [['West Ham United', 1995, 2001], ['Chelsea FC', 2001, 2014], ['Manchester City', 2014, 2015], ['New York City FC', 2015, 2016], ['Ingalaterrako Selekzioa', 1999, 2014]],
  'Didier Drogba': [['Olympique de Marseille', 2003, 2004], ['Chelsea FC', 2004, 2012], ['Galatasaray', 2013, 2014], ['Chelsea FC', 2014, 2015], ['Boli Kostako Selekzioa', 2002, 2014]],
  'Samuel Eto\'o': [['Real Madrid', 1998, 2000], ['RCD Mallorca', 2000, 2004], ['FC Barcelona', 2004, 2009], ['Inter Milan', 2009, 2011], ['Chelsea FC', 2013, 2014], ['Everton FC', 2014, 2015], ['Sampdoria', 2015, 2015], ['Kamerungo Selekzioa', 1997, 2014]],
  'Kaká': [['São Paulo FC', 2001, 2003], ['AC Milan', 2003, 2009], ['Real Madrid', 2009, 2013], ['AC Milan', 2013, 2014], ['Brasilgo Selekzioa', 2002, 2016]],
  'Andrea Pirlo': [['Brescia', 1995, 1998], ['Inter Milan', 1998, 2001], ['Brescia', 2001, 2001], ['AC Milan', 2001, 2011], ['Juventus', 2011, 2015], ['New York City FC', 2015, 2017], ['Italiako Selekzioa', 2002, 2015]],
  'Gianluigi Buffon': [['Parma', 1995, 2001], ['Juventus', 2001, 2018], ['Paris Saint-Germain', 2018, 2019], ['Juventus', 2019, 2021], ['Parma', 2021, 2023], ['Italiako Selekzioa', 1997, 2018]],
  'Francesco Totti': [['AS Roma', 1993, 2017], ['Italiako Selekzioa', 1998, 2006]],
  'Alessandro Del Piero': [['Juventus', 1993, 2012], ['Italiako Selekzioa', 1995, 2008]],
  'Paolo Maldini': [['AC Milan', 1985, 2009], ['Italiako Selekzioa', 1988, 2002]],
  'Filippo Inzaghi': [['Parma', 1995, 1996], ['Juventus', 1997, 2001], ['AC Milan', 2001, 2012], ['Italiako Selekzioa', 1997, 2007]],
  'Andriy Shevchenko': [['AC Milan', 1999, 2006], ['Chelsea FC', 2006, 2009], ['AC Milan', 2008, 2009], ['Ukrainako Selekzioa', 1995, 2012]],
  'Arjen Robben': [['PSV Eindhoven', 2002, 2004], ['Chelsea FC', 2004, 2007], ['Real Madrid', 2007, 2009], ['Bayern Munich', 2009, 2019], ['Herbehereetako Selekzioa', 2003, 2017]],
  'Franck Ribéry': [['Olympique de Marseille', 2005, 2007], ['Bayern Munich', 2007, 2019], ['ACF Fiorentina', 2019, 2021], ['Frantziako Selekzioa', 2006, 2014]],
  'Bastian Schweinsteiger': [['Bayern Munich', 2002, 2015], ['Manchester United', 2015, 2017], ['Alemaniako Selekzioa', 2004, 2016]],
  'Philipp Lahm': [['VfB Stuttgart', 2003, 2005], ['Bayern Munich', 2002, 2017], ['Alemaniako Selekzioa', 2004, 2014]],
  'Miroslav Klose': [['1. FC Kaiserslautern', 1999, 2004], ['Werder Bremen', 2004, 2007], ['Bayern Munich', 2007, 2011], ['SS Lazio', 2011, 2016], ['Alemaniako Selekzioa', 2001, 2014]],
  'Patrick Vieira': [['AC Milan', 1995, 1996], ['Arsenal FC', 1996, 2005], ['Juventus', 2005, 2006], ['Inter Milan', 2006, 2010], ['Manchester City', 2010, 2011], ['Frantziako Selekzioa', 1997, 2009]],
  'Dennis Bergkamp': [['Ajax', 1986, 1993], ['Inter Milan', 1993, 1995], ['Arsenal FC', 1995, 2006], ['Herbehereetako Selekzioa', 1990, 2000]],
  'Ruud van Nistelrooy': [['PSV Eindhoven', 1998, 2001], ['Manchester United', 2001, 2006], ['Real Madrid', 2006, 2010], ['Málaga CF', 2011, 2012], ['Herbehereetako Selekzioa', 1998, 2011]],
  'Robin van Persie': [['Feyenoord', 2001, 2004], ['Arsenal FC', 2004, 2012], ['Manchester United', 2012, 2015], ['Fenerbahçe', 2015, 2018], ['Feyenoord', 2018, 2019], ['Herbehereetako Selekzioa', 2005, 2017]],
  'Wesley Sneijder': [['Ajax', 2002, 2007], ['Real Madrid', 2007, 2009], ['Inter Milan', 2009, 2013], ['Galatasaray', 2013, 2017], ['Herbehereetako Selekzioa', 2003, 2018]],
  'Luis Figo': [['Sporting CP', 1989, 1995], ['FC Barcelona', 1995, 2000], ['Real Madrid', 2000, 2005], ['Inter Milan', 2005, 2009], ['Portugalgo Selekzioa', 1991, 2006]],
  'Deco': [['FC Porto', 1999, 2004], ['FC Barcelona', 2004, 2008], ['Chelsea FC', 2008, 2010], ['Fluminense', 2010, 2013], ['Portugalgo Selekzioa', 2003, 2010]],
  'Ricardo Carvalho': [['FC Porto', 1997, 2004], ['Chelsea FC', 2004, 2010], ['Real Madrid', 2010, 2013], ['AS Monaco', 2013, 2016], ['Portugalgo Selekzioa', 2003, 2016]],
  'Roberto Carlos': [['Palmeiras', 1993, 1995], ['Inter Milan', 1995, 1996], ['Real Madrid', 1996, 2007], ['Fenerbahçe', 2007, 2009], ['Corinthians', 2010, 2011], ['Brasilgo Selekzioa', 1992, 2006]],
  'Cafú': [['São Paulo FC', 1989, 1995], ['Real Zaragoza', 1995, 1995], ['Palmeiras', 1995, 1997], ['AS Roma', 1997, 2003], ['AC Milan', 2003, 2008], ['Brasilgo Selekzioa', 1990, 2006]],
  'Rivaldo': [['Palmeiras', 1994, 1996], ['Deportivo de La Coruña', 1996, 1997], ['FC Barcelona', 1997, 2002], ['AC Milan', 2002, 2004], ['Brasilgo Selekzioa', 1993, 2003]],
  'Adriano Imperador': [['Flamengo', 2000, 2001], ['Inter Milan', 2001, 2002], ['ACF Fiorentina', 2002, 2002], ['Parma', 2002, 2004], ['Inter Milan', 2004, 2009], ['AS Roma', 2010, 2011], ['Brasilgo Selekzioa', 2000, 2010]],
  'Carlos Tevez': [['Boca Juniors', 2001, 2004], ['Corinthians', 2005, 2006], ['West Ham United', 2006, 2007], ['Manchester United', 2007, 2009], ['Manchester City', 2009, 2013], ['Juventus', 2013, 2015], ['Boca Juniors', 2015, 2021], ['Argentinako Selekzioa', 2004, 2015]],
  'Sergio Agüero': [['Atlético de Madrid', 2006, 2011], ['Manchester City', 2011, 2021], ['FC Barcelona', 2021, 2021], ['Argentinako Selekzioa', 2006, 2021]],
  'Javier Mascherano': [['River Plate', 2003, 2005], ['Corinthians', 2005, 2006], ['West Ham United', 2006, 2007], ['Liverpool FC', 2007, 2010], ['FC Barcelona', 2010, 2018], ['Argentinako Selekzioa', 2003, 2018]],
  'Juan Román Riquelme': [['Boca Juniors', 1996, 2002], ['FC Barcelona', 2002, 2003], ['Villarreal CF', 2003, 2007], ['Boca Juniors', 2007, 2014], ['Argentinako Selekzioa', 1997, 2008]],
  'Diego Forlán': [['Manchester United', 2002, 2004], ['Villarreal CF', 2004, 2007], ['Atlético de Madrid', 2007, 2011], ['Inter Milan', 2011, 2012], ['Uruguaiko Selekzioa', 2002, 2014]],
  'Cesc Fàbregas': [['Arsenal FC', 2003, 2011], ['FC Barcelona', 2011, 2014], ['Chelsea FC', 2014, 2019], ['AS Monaco', 2019, 2022], ['Espainiako Selekzioa', 2006, 2016]],
  'David Silva': [['Celta de Vigo', 2005, 2006], ['Valencia CF', 2006, 2010], ['Manchester City', 2010, 2020], ['Real Sociedad', 2020, 2023], ['Espainiako Selekzioa', 2006, 2018]],
  'Joseba Etxeberria': [['Real Sociedad', 1994, 1995], ['Athletic Club', 1995, 2010], ['Espainiako Selekzioa', 1997, 2004]],
  'Julen Guerrero': [['Athletic Club', 1992, 2006], ['Espainiako Selekzioa', 1993, 2000]],
  'Xabi Prieto': [['Real Sociedad', 2003, 2018]],
  'Nihat Kahveci': [['Beşiktaş', 1997, 2002], ['Real Sociedad', 2002, 2006], ['Villarreal CF', 2006, 2009], ['Beşiktaş', 2009, 2011], ['Turkiako Selekzioa', 2000, 2010]],
  'Darko Kovačević': [['Real Sociedad', 1996, 1999], ['Juventus', 1999, 2001], ['SS Lazio', 2001, 2001], ['Real Sociedad', 2002, 2007], ['Serbia/Jugoslaviako Selekzioa', 1994, 2004]],
  'Pepe Reina': [['FC Barcelona', 2000, 2002], ['Villarreal CF', 2002, 2005], ['Liverpool FC', 2005, 2013], ['SSC Napoli', 2013, 2014], ['Bayern Munich', 2014, 2015], ['SSC Napoli', 2015, 2018], ['AC Milan', 2018, 2020], ['Aston Villa', 2020, 2020], ['SS Lazio', 2020, 2022], ['Villarreal CF', 2022, 2024], ['Espainiako Selekzioa', 2005, 2018]],

  // === POOL LEGENDS 80/90 ===
  'Diego Maradona': [['Boca Juniors', 1981, 1982], ['FC Barcelona', 1982, 1984], ['SSC Napoli', 1984, 1991], ['Sevilla FC', 1992, 1993], ['Boca Juniors', 1995, 1997], ['Argentinako Selekzioa', 1977, 1994]],
  'Romário': [['Vasco da Gama', 1985, 1988], ['PSV Eindhoven', 1988, 1993], ['FC Barcelona', 1993, 1995], ['Flamengo', 1995, 1999], ['Valencia CF', 1996, 1997], ['Vasco da Gama', 2000, 2002], ['Brasilgo Selekzioa', 1987, 2005]],
  'Gabriel Batistuta': [['River Plate', 1989, 1990], ['Boca Juniors', 1990, 1991], ['ACF Fiorentina', 1991, 2000], ['AS Roma', 2000, 2003], ['Inter Milan', 2003, 2003], ['Argentinako Selekzioa', 1991, 2002]],
  'Roberto Baggio': [['ACF Fiorentina', 1985, 1990], ['Juventus', 1990, 1995], ['AC Milan', 1995, 1997], ['Inter Milan', 1998, 2000], ['Brescia', 2000, 2004], ['Italiako Selekzioa', 1988, 2004]],
  'Marco van Basten': [['Ajax', 1981, 1987], ['AC Milan', 1987, 1995], ['Herbehereetako Selekzioa', 1983, 1992]],
  'Ruud Gullit': [['Feyenoord', 1982, 1985], ['PSV Eindhoven', 1985, 1987], ['AC Milan', 1987, 1994], ['Sampdoria', 1993, 1995], ['Chelsea FC', 1995, 1998], ['Herbehereetako Selekzioa', 1981, 1994]],
  'Frank Rijkaard': [['Ajax', 1980, 1987], ['Real Zaragoza', 1987, 1988], ['AC Milan', 1988, 1993], ['Ajax', 1993, 1995], ['Herbehereetako Selekzioa', 1981, 1994]],
  'Ronald Koeman': [['Ajax', 1983, 1986], ['PSV Eindhoven', 1986, 1989], ['FC Barcelona', 1989, 1995], ['Feyenoord', 1995, 1997], ['Herbehereetako Selekzioa', 1983, 1994]],
  'Michael Laudrup': [['SS Lazio', 1983, 1985], ['Juventus', 1985, 1989], ['FC Barcelona', 1989, 1994], ['Real Madrid', 1994, 1996], ['Ajax', 1997, 1998], ['Danimarkako Selekzioa', 1982, 1998]],
  'Hristo Stoichkov': [['FC Barcelona', 1990, 1995], ['Parma', 1995, 1996], ['FC Barcelona', 1996, 1998], ['Bulgariako Selekzioa', 1987, 1999]],
  'Gheorghe Hagi': [['Real Madrid', 1990, 1992], ['Brescia', 1992, 1994], ['FC Barcelona', 1994, 1996], ['Galatasaray', 1996, 2001], ['Errumaniako Selekzioa', 1983, 2000]],
  'Lothar Matthäus': [['Borussia Mönchengladbach', 1979, 1984], ['Bayern Munich', 1984, 1988], ['Inter Milan', 1988, 1992], ['Bayern Munich', 1992, 2000], ['Alemaniako Selekzioa', 1980, 2000]],
  'Jürgen Klinsmann': [['VfB Stuttgart', 1984, 1989], ['Inter Milan', 1989, 1992], ['AS Monaco', 1992, 1994], ['Tottenham Hotspur', 1994, 1995], ['Bayern Munich', 1995, 1997], ['Sampdoria', 1997, 1998], ['Tottenham Hotspur', 1997, 1998], ['Alemaniako Selekzioa', 1987, 1998]],
  'Franco Baresi': [['AC Milan', 1977, 1997], ['Italiako Selekzioa', 1982, 1994]],
  'Javier Zanetti': [['Inter Milan', 1995, 2014], ['Argentinako Selekzioa', 1994, 2011]],
  'Clarence Seedorf': [['Ajax', 1992, 1995], ['Sampdoria', 1995, 1996], ['Real Madrid', 1996, 1999], ['Inter Milan', 2000, 2002], ['AC Milan', 2002, 2012], ['Herbehereetako Selekzioa', 1994, 2008]],
  'Edgar Davids': [['Ajax', 1991, 1996], ['AC Milan', 1996, 1997], ['Juventus', 1997, 2004], ['FC Barcelona', 2004, 2004], ['Inter Milan', 2004, 2005], ['Tottenham Hotspur', 2005, 2007], ['Ajax', 2007, 2008], ['Herbehereetako Selekzioa', 1994, 2005]],
  'Patrick Kluivert': [['Ajax', 1994, 1997], ['AC Milan', 1997, 1998], ['FC Barcelona', 1998, 2004], ['Newcastle United', 2004, 2005], ['Valencia CF', 2005, 2006], ['PSV Eindhoven', 2006, 2007], ['Lille OSC', 2007, 2008], ['Herbehereetako Selekzioa', 1994, 2004]],
  'Marcel Desailly': [['Olympique de Marseille', 1992, 1993], ['AC Milan', 1993, 1998], ['Chelsea FC', 1998, 2004], ['Frantziako Selekzioa', 1993, 2004]],
  'Laurent Blanc': [['SSC Napoli', 1991, 1992], ['FC Barcelona', 1996, 1997], ['Olympique de Marseille', 1997, 1999], ['Inter Milan', 1999, 2001], ['Manchester United', 2001, 2003], ['Frantziako Selekzioa', 1989, 2000]],
  'Fabien Barthez': [['Olympique de Marseille', 1992, 1995], ['AS Monaco', 1995, 2000], ['Manchester United', 2000, 2004], ['Olympique de Marseille', 2004, 2006], ['Frantziako Selekzioa', 1994, 2006]],
  'Eric Cantona': [['Olympique de Marseille', 1988, 1991], ['Manchester United', 1992, 1997], ['Frantziako Selekzioa', 1987, 1995]],
  'Ryan Giggs': [['Manchester United', 1990, 2014]],
  'Paul Scholes': [['Manchester United', 1993, 2013], ['Ingalaterrako Selekzioa', 1997, 2004]],
  'Alan Shearer': [['Southampton FC', 1988, 1992], ['Blackburn Rovers', 1992, 1996], ['Newcastle United', 1996, 2006], ['Ingalaterrako Selekzioa', 1992, 2000]],
  'Davor Šuker': [['Sevilla FC', 1991, 1996], ['Real Madrid', 1996, 1999], ['Arsenal FC', 1999, 2000], ['West Ham United', 2000, 2001], ['Kroaziako Selekzioa', 1990, 2002]],
  'Predrag Mijatović': [['Valencia CF', 1993, 1996], ['Real Madrid', 1996, 1999], ['ACF Fiorentina', 1999, 2002], ['Serbia/Jugoslaviako Selekzioa', 1989, 2003]],
  'Fernando Hierro': [['Real Madrid', 1989, 2003], ['Espainiako Selekzioa', 1989, 2002]],
  'Pep Guardiola': [['FC Barcelona', 1990, 2001], ['Brescia', 2001, 2003], ['AS Roma', 2002, 2003], ['Espainiako Selekzioa', 1992, 2001]],
  'Luis Enrique': [['Sporting de Gijón', 1989, 1991], ['Real Madrid', 1991, 1996], ['FC Barcelona', 1996, 2004], ['Espainiako Selekzioa', 1991, 2002]],
  'Cristian Romero': [['Belgrano', 2016, 2018], ['Genoa', 2018, 2020], ['Atalanta', 2020, 2021], ['Tottenham Hotspur', 2021, 2026], ['Atlético de Madrid', 2026, 2026], ['Argentinako Selekzioa', 2021, 2026]],
  'Wojciech Szczęsny': [['Arsenal FC', 2009, 2015], ['Brentford', 2009, 2010], ['AS Roma', 2015, 2017], ['Juventus', 2017, 2024], ['FC Barcelona', 2024, 2026], ['Poloniako Selekzioa', 2009, 2024]],
  'Dušan Vlahović': [['Partizan', 2016, 2018], ['ACF Fiorentina', 2018, 2022], ['Juventus', 2022, 2026], ['Beşiktaş', 2026, 2026], ['Serbia/Jugoslaviako Selekzioa', 2020, 2026]],
  'Raphinha': [['Vitória Guimarães', 2016, 2018], ['Sporting CP', 2018, 2019], ['Rennes', 2019, 2020], ['Leeds United', 2020, 2022], ['FC Barcelona', 2022, 2026], ['Brasilgo Selekzioa', 2021, 2026]],
  'Andoni Zubizarreta': [['Athletic Club', 1981, 1986], ['FC Barcelona', 1986, 1994], ['Valencia CF', 1994, 1998], ['Espainiako Selekzioa', 1985, 1998]],
  'Txiki Begiristain': [['Real Sociedad', 1982, 1988], ['FC Barcelona', 1988, 1995], ['Deportivo de La Coruña', 1995, 1997], ['Espainiako Selekzioa', 1988, 1994]],
  'José Mari Bakero': [['Real Sociedad', 1980, 1988], ['FC Barcelona', 1988, 1996], ['Espainiako Selekzioa', 1987, 1994]],
  'Julio Salinas': [['Athletic Club', 1982, 1986], ['Atlético de Madrid', 1986, 1988], ['FC Barcelona', 1988, 1994], ['Deportivo de La Coruña', 1994, 1995], ['Alavés', 1998, 2000], ['Espainiako Selekzioa', 1986, 1996]],
  'Bebeto': [['Flamengo', 1983, 1989], ['Vasco da Gama', 1989, 1992], ['Deportivo de La Coruña', 1992, 1996], ['Sevilla FC', 1996, 1996], ['Brasilgo Selekzioa', 1985, 1998]],
  'Dunga': [['Vasco da Gama', 1987, 1987], ['ACF Fiorentina', 1988, 1992], ['VfB Stuttgart', 1993, 1995], ['Brasilgo Selekzioa', 1987, 1998]],
  'Pelé': [['Santos FC', 1956, 1974], ['New York Cosmos', 1975, 1977], ['Brasilgo Selekzioa', 1957, 1971]],
  'Johan Cruyff': [['Ajax', 1964, 1973], ['FC Barcelona', 1973, 1978], ['Feyenoord', 1983, 1984], ['Herbehereetako Selekzioa', 1966, 1977]],
  'Franz Beckenbauer': [['Bayern Munich', 1964, 1977], ['New York Cosmos', 1977, 1980], ['Hamburger SV', 1980, 1982], ['Alemaniako Selekzioa', 1965, 1977]],
  'Michel Platini': [['AS Nancy', 1972, 1979], ['AS Saint-Étienne', 1979, 1982], ['Juventus', 1982, 1987], ['Frantziako Selekzioa', 1976, 1987]],
  'José Ángel Iribar': [['Athletic Club', 1962, 1980], ['Espainiako Selekzioa', 1964, 1976]],
  'Luis Arconada': [['Real Sociedad', 1974, 1989], ['Espainiako Selekzioa', 1977, 1985]],
  'Emilio Butragueño': [['Real Madrid', 1984, 1995], ['Espainiako Selekzioa', 1984, 1992]],
  'Hugo Sánchez': [['Atlético de Madrid', 1981, 1985], ['Real Madrid', 1985, 1992], ['Rayo Vallecano', 1993, 1994]],
  'Mario Kempes': [['River Plate', 1981, 1982], ['Valencia CF', 1976, 1981], ['Valencia CF', 1982, 1984], ['Argentinako Selekzioa', 1973, 1982]],
  'Zico': [['Flamengo', 1971, 1983], ['Udinese', 1983, 1985], ['Flamengo', 1985, 1989], ['Brasilgo Selekzioa', 1976, 1986]],
  'Sócrates': [['Corinthians', 1978, 1984], ['ACF Fiorentina', 1984, 1985], ['Flamengo', 1986, 1987], ['Brasilgo Selekzioa', 1979, 1986]],
  'Gareth Bale': [['Southampton FC', 2006, 2007], ['Tottenham Hotspur', 2007, 2013], ['Real Madrid', 2013, 2022], ['Tottenham Hotspur', 2020, 2021], ['LAFC', 2022, 2022]],
  'Eden Hazard': [['Lille OSC', 2007, 2012], ['Chelsea FC', 2012, 2019], ['Real Madrid', 2019, 2023], ['Belgikako Selekzioa', 2008, 2022]],
  'Marcelo': [['Fluminense', 2005, 2006], ['Real Madrid', 2007, 2022], ['Fluminense', 2023, 2024], ['Brasilgo Selekzioa', 2006, 2018]],
  'Dani Alves': [['Sevilla FC', 2002, 2008], ['FC Barcelona', 2008, 2016], ['Juventus', 2016, 2017], ['Paris Saint-Germain', 2017, 2019], ['São Paulo FC', 2019, 2021], ['FC Barcelona', 2021, 2022], ['Brasilgo Selekzioa', 2006, 2022]],
  'Keylor Navas': [['Levante UD', 2011, 2014], ['Real Madrid', 2014, 2019], ['Paris Saint-Germain', 2019, 2024], ['Nottingham Forest', 2023, 2023]],
  'Ivan Rakitić': [['Schalke 04', 2007, 2011], ['Sevilla FC', 2011, 2014], ['FC Barcelona', 2014, 2020], ['Sevilla FC', 2020, 2024], ['Kroaziako Selekzioa', 2007, 2019]],
  'Mario Mandžukić': [['Bayern Munich', 2012, 2014], ['Atlético de Madrid', 2014, 2015], ['Juventus', 2015, 2019], ['AC Milan', 2021, 2021], ['Kroaziako Selekzioa', 2007, 2018]],
  'Giorgio Chiellini': [['ACF Fiorentina', 2004, 2005], ['Juventus', 2005, 2022], ['LAFC', 2022, 2023], ['Italiako Selekzioa', 2004, 2022]],
  'Leonardo Bonucci': [['Inter Milan', 2005, 2007], ['Juventus', 2010, 2017], ['AC Milan', 2017, 2018], ['Juventus', 2018, 2023], ['Italiako Selekzioa', 2010, 2023]],
  'Marco Verratti': [['Paris Saint-Germain', 2012, 2023], ['Italiako Selekzioa', 2012, 2023]],
  'Pavel Nedvěd': [['SS Lazio', 1996, 2001], ['Juventus', 2001, 2009]],
  'Hernán Crespo': [['River Plate', 1993, 1996], ['Parma', 1996, 2000], ['SS Lazio', 2000, 2002], ['Inter Milan', 2002, 2003], ['Chelsea FC', 2003, 2008], ['AC Milan', 2004, 2005], ['Inter Milan', 2006, 2009], ['Parma', 2010, 2012], ['Argentinako Selekzioa', 1995, 2007]],
  'Juan Sebastián Verón': [['Boca Juniors', 1996, 1996], ['Sampdoria', 1996, 1998], ['Parma', 1998, 1999], ['SS Lazio', 1999, 2001], ['Manchester United', 2001, 2003], ['Chelsea FC', 2003, 2007], ['Inter Milan', 2004, 2006], ['Argentinako Selekzioa', 1996, 2010]],
  'Roy Keane': [['Nottingham Forest', 1990, 1993], ['Manchester United', 1993, 2005], ['Celtic FC', 2005, 2006]],
  'Michael Owen': [['Liverpool FC', 1996, 2004], ['Real Madrid', 2004, 2005], ['Newcastle United', 2005, 2009], ['Manchester United', 2009, 2012], ['Ingalaterrako Selekzioa', 1998, 2008]],
  'Sol Campbell': [['Tottenham Hotspur', 1992, 2001], ['Arsenal FC', 2001, 2006], ['Newcastle United', 2010, 2011], ['Ingalaterrako Selekzioa', 1996, 2007]],
  'Claude Makélélé': [['Celta de Vigo', 1998, 2000], ['Real Madrid', 2000, 2003], ['Chelsea FC', 2003, 2008], ['Paris Saint-Germain', 2008, 2011], ['Frantziako Selekzioa', 1995, 2008]],
  'Oliver Kahn': [['Karlsruher SC', 1987, 1994], ['Bayern Munich', 1994, 2008], ['Alemaniako Selekzioa', 1995, 2006]],
  'Karl-Heinz Rummenigge': [['Bayern Munich', 1974, 1984], ['Inter Milan', 1984, 1987], ['Servette FC', 1987, 1989], ['Alemaniako Selekzioa', 1976, 1986]],
  'Sepp Maier': [['Bayern Munich', 1962, 1979], ['Alemaniako Selekzioa', 1966, 1979]],
  'Gerd Müller': [['Bayern Munich', 1964, 1979], ['Alemaniako Selekzioa', 1966, 1974]]
};

const wikiCache = new Map();
const parsedStintsCache = new Map();
let cachedGroqModels = null;

// Kultura popularrean oso errotuta dauden futbolarien ezizenak / motak
const POP_CULTURE_NICKNAMES = {
  'cr7': 'Cristiano Ronaldo',
  'el bicho': 'Cristiano Ronaldo',
  'bicho': 'Cristiano Ronaldo',
  'r9': 'Ronaldo Nazário',
  'o fenomeno': 'Ronaldo Nazário',
  'el fenomeno': 'Ronaldo Nazário',
  'ronaldo nazario': 'Ronaldo Nazário',
  'la pulga': 'Lionel Messi',
  'pulga': 'Lionel Messi',
  'leo messi': 'Lionel Messi',
  'goat': 'Lionel Messi',
  'el goat': 'Lionel Messi',
  'the goat': 'Lionel Messi',
  'cabra': 'Lionel Messi',
  'la cabra': 'Lionel Messi',
  'ahuntza': 'Lionel Messi',
  'gigi donnarumma': 'Gianluigi Donnarumma',
  'gigio donnarumma': 'Gianluigi Donnarumma',
  'gigio': 'Gianluigi Donnarumma',
  'gigi buffon': 'Gianluigi Buffon',
  'gigi': 'Gianluigi Buffon',
  'd10s': 'Diego Maradona',
  'el pelusa': 'Diego Maradona',
  'pelusa': 'Diego Maradona',
  'o rei': 'Pelé',
  'zizou': 'Zinedine Zidane',
  'dinho': 'Ronaldinho',
  'gaucho': 'Ronaldinho',
  'ronaldinho gaucho': 'Ronaldinho',
  'kun': 'Sergio Agüero',
  'kun aguero': 'Sergio Agüero',
  'el kun': 'Sergio Agüero',
  'dibu': 'Emiliano Martínez',
  'dibu martinez': 'Emiliano Martínez',
  'el dibu': 'Emiliano Martínez',
  'fideo': 'Ángel Di María',
  'el fideo': 'Ángel Di María',
  'cholo': 'Diego Simeone',
  'el cholo': 'Diego Simeone',
  'cholo simeone': 'Diego Simeone',
  'el nino': 'Fernando Torres',
  'nino torres': 'Fernando Torres',
  'el guaje': 'David Villa',
  'guaje villa': 'David Villa',
  'chicharito': 'Javier Hernández',
  'el chicharito': 'Javier Hernández',
  'batigol': 'Gabriel Batistuta',
  'ibra': 'Zlatan Ibrahimović',
  'kaiser': 'Franz Beckenbauer',
  'el kaiser': 'Franz Beckenbauer',
  'il capitano': 'Francesco Totti',
  'pinturicchio': 'Alessandro Del Piero',
  'il divin codino': 'Roberto Baggio',
  'guti': 'Guti (footballer)',
  'piojo': 'Claudio López',
  'piojo lopez': 'Claudio López',
  'el piojo': 'Claudio López',
  'magico gonzalez': 'Mágico González',
  'el brujo': 'Quini',
  'quini': 'Quini',
  'txingurri': 'Ernesto Valverde',
  'el pistolero': 'Luis Suárez',
  'lucho': 'Luis Enrique',
  'tiburon': 'Ferran Torres',
  'el tiburon': 'Ferran Torres',
  'araña': 'Julián Álvarez',
  'la arana': 'Julián Álvarez',
  'cuti': 'Cristian Romero',
  'el cuti': 'Cristian Romero',
  'cuti romero': 'Cristian Romero',
  'cristian romero': 'Cristian Romero',
  'cristian gabriel romero': 'Cristian Romero',
  'carletto': 'Carlo Ancelotti',
  'bambino': 'Antonio Cassano'
};

export function stripAccents(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/ł/g, 'l')
    .replace(/ø/g, 'o')
    .replace(/æ/g, 'ae')
    .replace(/œ/g, 'oe')
    .replace(/đ/g, 'd')
    .replace(/ð/g, 'd')
    .replace(/þ/g, 'th')
    .replace(/ı/g, 'i')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripAccentsCompact(str) {
  return stripAccents(str).replace(/[^a-z0-9]/g, '');
}

// ============================================================================
// BASE DE DATOS LOCAL (public/players-db.json — 5.200+ futbolari ofizial)
// - Autokonpletatze ultrazkarra (<1ms), azentu eta ikur berezirik gabe
// - Egiaztapen matematikoa + BFS biderik motzena lokalean (Groq soilik kanpoko jokalarientzat)
// ============================================================================
let localDbState = null;
let localDbPromise = null;

export async function loadPlayersDatabase() {
  if (localDbState) return localDbState;
  if (localDbPromise) return localDbPromise;

  localDbPromise = (async () => {
    try {
      const resp = await fetch('./players-db.json?v=61');
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const raw = await resp.json();
      const teams = Array.isArray(raw.teams) ? raw.teams : [];
      const teamNameToId = new Map();
      teams.forEach((t, idx) => teamNameToId.set(t.toLowerCase(), idx));

      const players = [];
      const byId = new Map();
      const teamToPlayers = new Map();
      const tier1Set = new Set();

      for (const rp of raw.players || []) {
        const stints = (rp.s || []).map(([tid, s, e]) => [teams[tid] || '', s, e]).filter((x) => x[0]);
        const teamIds = [...new Set((rp.s || []).map((x) => x[0]))];
        const normName = stripAccents(rp.n);
        const compactName = stripAccentsCompact(rp.n);
        const tokens = normName.split(' ').filter(Boolean);
        const aliases = Array.isArray(rp.a) ? rp.a : [];
        const normAliases = aliases.map((a) => ({
          raw: a,
          norm: stripAccents(a),
          compact: stripAccentsCompact(a)
        }));

        const pObj = {
          id: rp.id,
          name: rp.n,
          tier: rp.t || 3,
          pop: rp.p || 10,
          disambig: rp.d || null,
          natCode: rp.c || null,
          aliases,
          normAliases,
          normName,
          compactName,
          tokens,
          stints,
          teamIds
        };

        players.push(pObj);
        byId.set(pObj.id, pObj);
        if (pObj.tier === 1) tier1Set.add(normName);

        for (const tid of teamIds) {
          let list = teamToPlayers.get(tid);
          if (!list) {
            list = [];
            teamToPlayers.set(tid, list);
          }
          list.push(pObj);
        }
      }

      localDbState = {
        version: raw.version || '',
        teams,
        teamNameToId,
        players,
        byId,
        teamToPlayers,
        tier1Set
      };
      return localDbState;
    } catch (err) {
      console.warn('Ezin izan da players-db.json kargatu, fallback modua erabiliko da:', err);
      localDbPromise = null;
      return null;
    }
  })();

  return localDbPromise;
}

export function isLocalDbReady() {
  return Boolean(localDbState);
}

export function isLocalDbTier1(playerName) {
  if (!localDbState) return false;
  return localDbState.tier1Set.has(stripAccents(playerName));
}

export function getLocalDbPlayerById(id) {
  if (!localDbState || !id) return null;
  return localDbState.byId.get(id) || null;
}

export function getPlayerCareerProfile(playerName, playerId = null) {
  // 1. QID zehatza badugu (homonimoak bereizteko %100 zehatza)
  if (playerId && localDbState && localDbState.byId.has(playerId)) {
    const p = localDbState.byId.get(playerId);
    return { id: p.id, name: p.name, stints: p.stints, natCode: p.natCode || null };
  }

  // 2. Egiaztapenean erabilitako cachea (kanpoko jokalariak + desanbiguatuak barne!)
  const key = String(playerName || '').trim().toLowerCase();
  if (key && parsedStintsCache.has(key)) {
    const cached = parsedStintsCache.get(key);
    if (cached?.stints?.length) {
      const dbRef = cached.id && localDbState ? localDbState.byId.get(cached.id) : null;
      return {
        id: cached.id || null,
        name: cached.canonicalName || playerName,
        stints: cached.stints,
        natCode: cached.natCode || dbRef?.natCode || null
      };
    }
  }
  for (const [, cached] of parsedStintsCache.entries()) {
    if (cached?.canonicalName && stripAccents(cached.canonicalName) === stripAccents(playerName) && cached.stints?.length) {
      const dbRef = cached.id && localDbState ? localDbState.byId.get(cached.id) : null;
      return {
        id: cached.id || null,
        name: cached.canonicalName,
        stints: cached.stints,
        natCode: cached.natCode || dbRef?.natCode || null
      };
    }
  }

  // 3. Bilatu gure 5.255 jokalariko DB lokalean
  const dbMatches = resolveLocalDbCandidates(playerName);
  if (dbMatches.length > 0) {
    const p = dbMatches[0];
    return { id: p.id, name: p.name, stints: p.stints, natCode: p.natCode || null };
  }

  // 4. Azken fallback-a: VERIFIED_PLAYERS_DB
  const vKey = findPlayerInVerifiedDb(playerName);
  if (vKey && VERIFIED_PLAYERS_DB[vKey]) {
    return { id: null, name: vKey, stints: VERIFIED_PLAYERS_DB[vKey], natCode: null };
  }

  return null;
}

export function searchLocalPlayers(query, limit = 6) {
  if (!localDbState) return [];
  const qNorm = stripAccents(query);
  const qCompact = stripAccentsCompact(query);
  if (qNorm.length < 2 && qCompact.length < 2) return [];

  const qTokens = qNorm.split(' ').filter(Boolean);
  const scored = [];

  for (const p of localDbState.players) {
    let baseScore = 0;
    let matchedAlias = null;

    if (p.normName === qNorm || p.compactName === qCompact) {
      baseScore = 1000;
    } else {
      // Mote zehatza (adib. "GOAT", "Cabra", "CR7", "Cuti", "Dibu")
      for (const al of p.normAliases) {
        if (al.norm === qNorm || al.compact === qCompact) {
          baseScore = 960;
          matchedAlias = al.raw;
          break;
        }
      }
    }

    if (baseScore === 0) {
      if (p.normName.startsWith(qNorm)) {
        baseScore = 760;
      } else if (p.tokens.some((t) => t.startsWith(qNorm))) {
        baseScore = 680;
      } else if (
        qTokens.length > 1 &&
        qTokens.every((qt) => p.tokens.some((t) => t.startsWith(qt)) || p.normAliases.some((al) => al.norm.includes(qt)))
      ) {
        baseScore = 640;
      } else {
        for (const al of p.normAliases) {
          if (al.norm.startsWith(qNorm) || al.compact.startsWith(qCompact)) {
            baseScore = 620;
            matchedAlias = al.raw;
            break;
          }
        }
      }
    }

    if (baseScore === 0) {
      if (p.normName.includes(qNorm) || (qCompact.length >= 3 && p.compactName.includes(qCompact))) {
        baseScore = 400;
      } else {
        for (const al of p.normAliases) {
          if (al.norm.includes(qNorm) || (qCompact.length >= 3 && al.compact.includes(qCompact))) {
            baseScore = 360;
            matchedAlias = al.raw;
            break;
          }
        }
      }
    }

    // Ortografia akats txikientzako tolerantzia (adib. "lewandoski", "casiyas", "szcesny")
    if (baseScore === 0 && qNorm.length >= 5 && qTokens.length === 1) {
      for (const tok of p.tokens) {
        if (Math.abs(tok.length - qNorm.length) <= 2 && tok[0] === qNorm[0]) {
          const dist = levenshteinDistance(qNorm, tok);
          if (dist <= 1) {
            baseScore = 220;
            break;
          }
        }
      }
    }

    if (baseScore > 0) {
      scored.push({
        player: p,
        score: baseScore + p.pop * 1.5,
        matchedAlias
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((item) => ({
    id: item.player.id,
    name: item.player.name,
    disambig: item.player.disambig,
    tier: item.player.tier,
    matchedAlias: item.matchedAlias
  }));
}

function resolveLocalDbCandidates(rawInput, selectedId = null) {
  if (!localDbState) return [];
  if (selectedId && localDbState.byId.has(selectedId)) {
    return [localDbState.byId.get(selectedId)];
  }
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) return [];

  const resolvedNick = resolvePopNickname(trimmed);
  const qNorms = [...new Set([stripAccents(trimmed), stripAccents(resolvedNick)])].filter(Boolean);
  const qCompacts = [...new Set([stripAccentsCompact(trimmed), stripAccentsCompact(resolvedNick)])].filter(Boolean);

  // 1. Bat etortze zehatza izenean edo motean
  const exact = [];
  for (const p of localDbState.players) {
    if (
      qNorms.includes(p.normName) ||
      qCompacts.includes(p.compactName) ||
      p.normAliases.some((al) => qNorms.includes(al.norm) || qCompacts.includes(al.compact))
    ) {
      exact.push(p);
    }
  }
  if (exact.length > 0) {
    exact.sort((a, b) => b.pop - a.pop);
    return exact;
  }

  // 2. Abizen bakarra edo token zehatz guztiak (adib. "Mbappe", "Casillas", "Williams", "Vlahovic")
  const primaryNorm = qNorms[qNorms.length - 1];
  const qTokens = primaryNorm.split(' ').filter((w) => w.length >= 3);
  if (qTokens.length > 0) {
    const tokenMatches = localDbState.players.filter((p) =>
      qTokens.every((qt) => p.tokens.some((pt) => pt === qt || (qt.length >= 5 && pt.length >= 5 && levenshteinDistance(qt, pt) <= 1)))
    );
    if (tokenMatches.length > 0 && tokenMatches.length <= 12) {
      tokenMatches.sort((a, b) => b.pop - a.pop);
      return tokenMatches;
    }
  }

  return [];
}

function computeFullDbShortestPathBFS(startName, startStints, endName, endStints, startId = null, endId = null) {
  if (!startStints?.length || !endStints?.length) return null;

  const direct = findStintsOverlap(startStints, endStints);
  if (direct) {
    return {
      chain: [startName, endName],
      stepsCount: 1,
      steps: [{ from: startName, to: endName, teams: direct.teams, period: direct.period }]
    };
  }

  if (!localDbState) {
    return computeVerifiedShortestPathBFS(startName, startStints, endName, endStints);
  }

  const startNode = { id: startId || '__START__', name: startName, stints: startStints };
  const endNode = { id: endId || '__END__', name: endName, stints: endStints };

  const getTeamIdsForStints = (stints) => {
    const ids = new Set();
    for (const [tName] of stints) {
      const tid = localDbState.teamNameToId.get(tName.toLowerCase());
      if (tid !== undefined) ids.add(tid);
    }
    return ids;
  };

  const endTeamIds = getTeamIdsForStints(endStints);
  const visited = new Set([startNode.id]);
  const parent = new Map();
  const queue = [{ node: startNode, depth: 0 }];
  let foundParentOfEnd = null;
  let head = 0;

  while (head < queue.length) {
    const { node: cur, depth } = queue[head++];
    if (depth >= 5) continue;

    const curTeamIds = cur.teamIds ? cur.teamIds : Array.from(getTeamIdsForStints(cur.stints));
    const seenCandidatesThisNode = new Set();

    for (const tid of curTeamIds) {
      const mates = localDbState.teamToPlayers.get(tid);
      if (!mates) continue;
      for (const nb of mates) {
        if (seenCandidatesThisNode.has(nb.id) || visited.has(nb.id)) continue;
        seenCandidatesThisNode.add(nb.id);
        if (!startId && nb.normName === stripAccents(startName)) continue;

        const ov = findStintsOverlap(cur.stints, nb.stints);
        if (!ov) continue;

        if (endId && nb.id === endId) {
          foundParentOfEnd = { node: cur, overlap: ov };
          head = queue.length;
          break;
        }

        visited.add(nb.id);
        parent.set(nb.id, { prev: cur, overlap: ov });

        // Azkartze-optimizazioa: nb-k helmugarekin talde komun bat badu, egiaztatu orain!
        let sharesTeamWithEnd = false;
        for (const nTid of nb.teamIds) {
          if (endTeamIds.has(nTid)) {
            sharesTeamWithEnd = true;
            break;
          }
        }
        if (sharesTeamWithEnd) {
          const directToEnd = findStintsOverlap(nb.stints, endStints);
          if (directToEnd) {
            foundParentOfEnd = { node: nb, overlap: directToEnd };
            head = queue.length;
            break;
          }
        }

        queue.push({ node: nb, depth: depth + 1 });
      }
      if (foundParentOfEnd) break;
    }
  }

  if (!foundParentOfEnd) {
    return computeVerifiedShortestPathBFS(startName, startStints, endName, endStints);
  }

  const chainNodes = [endNode.name];
  const chainIds = [endNode.id && !String(endNode.id).startsWith('__') ? endNode.id : null];
  const steps = [
    {
      from: foundParentOfEnd.node.name,
      fromId: foundParentOfEnd.node.id && !String(foundParentOfEnd.node.id).startsWith('__') ? foundParentOfEnd.node.id : null,
      to: endNode.name,
      toId: endNode.id && !String(endNode.id).startsWith('__') ? endNode.id : null,
      teams: foundParentOfEnd.overlap.teams,
      period: foundParentOfEnd.overlap.period
    }
  ];

  let curNode = foundParentOfEnd.node;
  while (curNode && curNode.id !== startNode.id) {
    chainNodes.push(curNode.name);
    chainIds.push(curNode.id && !String(curNode.id).startsWith('__') ? curNode.id : null);
    const pInfo = parent.get(curNode.id);
    if (!pInfo) break;
    steps.push({
      from: pInfo.prev.name,
      fromId: pInfo.prev.id && !String(pInfo.prev.id).startsWith('__') ? pInfo.prev.id : null,
      to: curNode.name,
      toId: curNode.id && !String(curNode.id).startsWith('__') ? curNode.id : null,
      teams: pInfo.overlap.teams,
      period: pInfo.overlap.period
    });
    curNode = pInfo.prev;
  }
  chainNodes.push(startNode.name);
  chainIds.push(startNode.id && !String(startNode.id).startsWith('__') ? startNode.id : null);
  chainNodes.reverse();
  chainIds.reverse();
  steps.reverse();

  return {
    chain: chainNodes,
    chainIds,
    stepsCount: steps.length,
    steps
  };
}

function resolvePopNickname(rawInput) {
  const norm = stripAccents(rawInput);
  return POP_CULTURE_NICKNAMES[norm] || rawInput.trim();
}

function findAllPlayersInVerifiedDb(queryName) {
  const qNorm = stripAccents(queryName);
  if (!qNorm) return [];
  const exact = [];
  const partial = [];
  for (const key of Object.keys(VERIFIED_PLAYERS_DB)) {
    const kNorm = stripAccents(key);
    if (kNorm === qNorm) {
      exact.push(key);
    } else if (kNorm.split(/\s+/).includes(qNorm) || kNorm.includes(qNorm) || qNorm.includes(kNorm)) {
      partial.push(key);
    }
  }
  return [...exact, ...partial];
}

function findPlayerInVerifiedDb(queryName) {
  const all = findAllPlayersInVerifiedDb(queryName);
  return all.length > 0 ? all[0] : null;
}

function parseYearsRange(rawYears, isNational = false) {
  if (!rawYears) return null;
  const cleaned = rawYears
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\{\{0\}\}/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&ndash;|&#8211;|—|–|−/g, '-')
    .trim();

  // 1. Urte-tartea bi urterekin: "2012-2019"
  const mBoth = cleaned.match(/(\d{4})\s*-\s*(\d{4})/);
  if (mBoth) {
    return [Number(mBoth[1]), Number(mBoth[2])];
  }

  // 2. Urte-tarte irekia gidoiarekin amaieran (aktibo jarraitzen du): "2017-" edo "2026-present"
  //    Klubetan 2026/27 denboraldia = 2027 (2026ko udan joandakoekin [..–2026] ez nahasteko!); selekzioetan 2026.
  const mOpen = cleaned.match(/(\d{4})\s*-\s*(?:present|orain|actualidad|$)/i);
  if (mOpen) {
    return [Number(mOpen[1]), isNational ? 2026 : 2027];
  }

  // 3. Urte bakarra gidoirik gabe (adib. Pedro Gonçalves selekzioan: "2021"): [2021, 2021]
  const mSingle = cleaned.match(/(\d{4})/);
  if (mSingle) {
    const y = Number(mSingle[1]);
    return [y, y];
  }

  return null;
}

function extractStintsFromWikitext(wikitext) {
  const stints = [];
  if (!wikitext) return stints;

  // 1. Kendu iruzkinak eta <ref> etiketak:
  //    KRITIKOA!: Lehenengo itxiera automatikoko <ref name="..."/> etiketak kendu BEHAR dira,
  //    bestela <ref[^>]*>[\s\S]*?</ref> adierazpenak birth_date-ko <ref name="PremProfile"/>-tik
  //    hurrengo </ref>-era arteko INFOBOX OSOA ezabatzen zuen!
  const preCleaned = wikitext
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<ref[^>]*\/\s*>/gi, '')
    .replace(/<ref\b[^>]*>[\s\S]*?<\/ref>/gi, '');

  // 2. Ordezkatu [[Esteka|Testua]] -> Testua, barruko "|" ikurrak ez apurtzeko!
  //    KONTUZ!: Txantiloi txikiak kentzean (/\{\{[^{}\n]*\}\}/g), INOIZ EZ gurutzatu lerro-jauzirik (\n),
  //    bestela hasierako "{{Infobox football biography" irekierak Infobox osoa jaten zuen!
  const withoutLinks = preCleaned
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1')
    .replace(/\{\{0\}\}/g, '')
    .replace(/\{\{[^{}\n]*\}\}/g, '')
    .replace(/\{\{[^{}\n]*\}\}/g, '');

  // 3. Orain banatu BAI lerro-jauzien (\n) ETA BAI barra bertikalen (|) arabera!
  //    Horrela "| years9 = 2017– | clubs9 = Girona | caps9 = 281" lerro berean badaude ere,
  //    eremu bakoitza banan-banan irakurtzen da!
  const fields = {};
  const tokens = withoutLinks.split(/\r?\n|\|/);

  for (const rawToken of tokens) {
    const match = rawToken.match(/^\s*([a-zA-Z0-9_áéíóúñ]+)\s*=\s*(.+)$/);
    if (!match) continue;
    // Normalizatu gakoa azpimarra ("_") kenduta:
    // "current_club" -> "currentclub", "national_team1" -> "nationalteam1", "national_years1" -> "nationalyears1"
    const key = match[1].toLowerCase().replace(/_/g, '').trim();
    const val = match[2].trim();
    if (val) {
      fields[key] = val;
    }
  }

  for (let i = 1; i <= 25; i++) {
    // SOILIK jokalari gisa ("clubs1" / "years1"); INOIZ EZ "managerclubs1" / "manageryears1"!
    const rawClub = fields[`clubs${i}`] || fields[`club${i}`];
    const rawYrs = fields[`years${i}`] || fields[`year${i}`];
    const team = normalizeTeamName(rawClub);
    const range = parseYearsRange(rawYrs, false);
    if (team && range) {
      stints.push([team, range[0], range[1]]);
    }
  }

  // SOILIK gehitu currentclub baldin eta ez bada entrenatzailea eta ez badago jada stints-en
  const isManager = Boolean(fields.manageryears1 || fields.managerclubs1 || fields['equiposentrenados']);
  if (!isManager && (fields.currentclub || fields.club)) {
    const curTeam = normalizeTeamName(fields.currentclub || fields.club);
    if (curTeam && !stints.some((s) => s[0].toLowerCase() === curTeam.toLowerCase())) {
      stints.push([curTeam, 2026, 2027]);
    }
  }

  // Selekzio nazionalak: "nationalteam1..15"
  // Baztertu lagunarteko partida bakarreko debutak (nationalcaps <= 2) eta selekzio-aldaketen aurreko lagunartekoak!
  const seniorNationalEntries = [];
  for (let i = 1; i <= 15; i++) {
    const rawNat = fields[`nationalteam${i}`];
    const rawNyrs = fields[`nationalyears${i}`];
    const rawCaps = fields[`nationalcaps${i}`];
    if (rawNat && !/U-?\d{2}|Sub-?\d{2}|Youth|Olympic|\bB\b|Euskal|Basque Country|Catalonia|Catalunya/i.test(rawNat)) {
      const natTeam = normalizeTeamName(rawNat);
      const range = parseYearsRange(rawNyrs, true);
      const capsNum = rawCaps ? parseInt(rawCaps.replace(/\D/g, ''), 10) : null;
      if (natTeam && range) {
        seniorNationalEntries.push({ natTeam, range, capsNum });
      }
    }
  }

  // Jokalari batek bi selekzio absolutu baditu (adib. Iñaki Williams: Espainia 1 lagunarteko -> Ghana 20+ partida,
  // edo Declan Rice: Irlanda 3 lagunarteko -> Ingalaterra), eta lehenengoak <= 3 partida baditu, lehenengoa lagunartekoa izan zen -> baztertu!
  for (let idx = 0; idx < seniorNationalEntries.length; idx++) {
    const entry = seniorNationalEntries[idx];
    const isPreliminaryFriendlyOnly =
      (seniorNationalEntries.length > 1 && idx < seniorNationalEntries.length - 1 && entry.capsNum !== null && entry.capsNum <= 3) ||
      (entry.capsNum !== null && entry.capsNum <= 2 && entry.range[0] === entry.range[1]);

    if (!isPreliminaryFriendlyOnly) {
      stints.push([entry.natTeam, entry.range[0], entry.range[1]]);
    }
  }

  return stints;
}

/**
 * DENBORALDIEN GAINJARTZE KALKULATZAILEA (Season Overlap vs Calendar Year):
 * - KLUBETAN: Denboraldiak udazkenetik udaberrira doaz (adib. 2003/04, 2004/05).
 *   Beraz, Jokalari A klub batean 1996–2004 egon bazen (2003/04 denboraldiaren amaieran joan zen, 2004ko ekainean, adib. Luis Enrique)
 *   eta Jokalari B klub horretan 2004–2021 egon bazen (2004/05 denboraldian hasi zen, 2004ko uztailean/urrian, adib. Lionel Messi),
 *   endA === startB (2004 === 2004) udako erreleboa da eta EZ ZUTEN DENBORALDI BEREAN JOKATU!
 *   Salbuespen bakarra klubetan: bietako batek urte bakarreko egonaldia badu (startA === endA edo startB === endB, adib. 2004–2004).
 * - SELEKZIOETAN: Urte naturalaren arabera jokatzen da (Udako Eurokopa / Munduko Kopa / kanporaketak), beraz overlapStart <= overlapEnd baliozkoa da.
 */
function findStintsOverlap(stintsA, stintsB) {
  if (!stintsA?.length || !stintsB?.length) return null;
  const matches = [];
  for (const [teamA, startA, endA] of stintsA) {
    for (const [teamB, startB, endB] of stintsB) {
      if (teamA.toLowerCase() === teamB.toLowerCase()) {
        const isNationalTeam = /selekzioa|selection|national/i.test(teamA);
        const overlapStart = Math.max(startA, startB);
        const overlapEnd = Math.min(endA, endB);

        if (overlapStart > overlapEnd) continue;

        // Klub bat bada eta urte bakarrean ukitzen badira (overlapStart === overlapEnd),
        // begiratu ea udako erreleboa den (bata joan denboraldi amaieran eta bestea iritsi hurrengo denboraldi hasieran):
        if (!isNationalTeam && overlapStart === overlapEnd) {
          const isMultiYearA = endA > startA;
          const isMultiYearB = endB > startB;
          const isSummerHandoff =
            (isMultiYearA && isMultiYearB) && (endA === startB || endB === startA);
          if (isSummerHandoff) {
            // Adib: Luis Enrique (1996-2004) eta Messi (2004-2021) -> Ez zuten denboraldi bera partekatu!
            continue;
          }
        }

        const periodStr = overlapStart === overlapEnd ? `${overlapStart}` : `${overlapStart}–${overlapEnd}`;
        matches.push({ team: teamA, period: periodStr, start: overlapStart, end: overlapEnd });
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

function computeVerifiedShortestPathBFS(startName, startStints, endName, endStints) {
  if (!startStints?.length || !endStints?.length) return null;

  const direct = findStintsOverlap(startStints, endStints);
  if (direct) {
    return {
      chain: [startName, endName],
      stepsCount: 1,
      steps: [{ from: startName, to: endName, teams: direct.teams, period: direct.period }]
    };
  }

  const nodes = new Map();
  for (const [pName, pStints] of Object.entries(VERIFIED_PLAYERS_DB)) {
    nodes.set(pName, pStints);
  }
  // Sartu baita ere cachean dauden beste jokalari guztiak (erabiltzaileak idatzitakoak barne, adib. Kai Havertz)
  for (const [, entry] of parsedStintsCache.entries()) {
    if (entry?.canonicalName && entry?.stints?.length) {
      const existing = nodes.get(entry.canonicalName) || [];
      nodes.set(entry.canonicalName, [...existing, ...entry.stints]);
    }
  }
  nodes.set(startName, startStints);
  nodes.set(endName, endStints);

  const playerNames = Array.from(nodes.keys());
  const queue = [[startName]];
  const visited = new Set([stripAccents(startName)]);

  while (queue.length > 0) {
    const path = queue.shift();
    if (path.length > 6) continue;
    const current = path[path.length - 1];
    const currentStints = nodes.get(current);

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

    for (const candidate of playerNames) {
      const candKey = stripAccents(candidate);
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

function levenshteinDistance(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function titleMatchesQuery(wikiTitle, queryName) {
  if (!wikiTitle || !queryName) return false;
  // Kendu parentesi barruko "(footballer, born 1990)" edo "(futbolista)" zatia titulutik konparatu aurretik!
  const cleanWikiTitle = wikiTitle.replace(/\s*\(.*?\)\s*$/, '').trim();
  const tNorm = stripAccents(cleanWikiTitle);
  const qNorm = stripAccents(queryName);

  // 1. Bat etortze zuzena edo bata bestearen barruan egotea (adib. "Nacho" barruan dago "Nacho Fernandez"-en!)
  if (tNorm === qNorm || tNorm.includes(qNorm) || qNorm.includes(tNorm)) return true;

  const qTokens = qNorm.split(/\s+/).filter((w) => w.length >= 3 && !['de', 'del', 'van', 'von', 'el'].includes(w));
  const tTokens = tNorm.split(/\s+/).filter((w) => w.length >= 3);
  if (qTokens.length === 0 || tTokens.length === 0) return false;

  // 2. Wikipediako tituluko hitz GUZTIAK erabiltzailearen bilaketan badaude (adib. Wiki: "Nacho", Query: "Nacho Fernández")
  const allWikiTokensInQuery = tTokens.every((tTok) =>
    qTokens.some(
      (qTok) =>
        tTok === qTok ||
        (qTok.length >= 5 && tTok.length >= 5 && levenshteinDistance(qTok, tTok) <= 2)
    )
  );
  if (allWikiTokensInQuery) return true;

  // 3. Erabiltzailearen hitz GUZTIAK Wikipediako tituluan badaude (adib. Query: "Tsygankov", Wiki: "Viktor Tsyhankov")
  return qTokens.every((qTok) =>
    tTokens.some(
      (tTok) =>
        tTok.includes(qTok) ||
        qTok.includes(tTok) ||
        (qTok.length >= 5 && tTok.length >= 5 && levenshteinDistance(qTok, tTok) <= 2)
    )
  );
}

const LIVE_CAPV_NAVARRA_REGEX =
  /\b(Basque Country|Biscay|Bizkaia|Vizcaya|Gipuzkoa|Guip[uú]zcoa|[ÁA]lava|Araba|Navarre|Navarra|Bilbao|San Sebasti[aá]n|Donostia|Pamplona|Iru[ñn]a|Vitoria-Gasteiz|Gasteiz|Barakaldo|Getxo|Ir[uú]n|Eibar|Durango|Azpeitia|Azkoitia|Portugalete|Santurtzi|Zarautz|Mondrag[oó]n|Arrasate|Tolosa|Cascante|Ondarroa|Errenteria|Bermeo|Beasain|Elizondo|Usurbil|Amorebieta|Basauri|Elgoibar|Estella|Lizarra|Huarte|Abadi[ñn]o|Bergara|Tafalla|Tudela|Zumarraga|Sestao|Hondarribia|Lekeitio|Sopelana|Sopela|Valtierra|Zizur Mayor|Goizueta|Lasarte-Oria|Gernika|Guernica|Galdakao|Leioa|Erandio|Mungia|Hernani|Pasaia|Zumaia|Mutriku|O[ñn]ati|Ordizia|Andoain|Burlada|Bara[ñn][aá]in|Peralta|Alsasua|Altsasu|Llodio|Laudio|Amurrio)\b/i;

const LIVE_NATIONALITY_PATTERNS = [
  [/\b(Spain|Spanish|Espa[ñn]a|espa[ñn]ol|espa[ñn]ola)\b/i, 'es'],
  [/\b(England|English|ingl[eé]s)\b/i, 'gb-eng'],
  [/\b(Scotland|Scottish|escoc[eé]s)\b/i, 'gb-sct'],
  [/\b(Wales|Welsh|gal[eé]s)\b/i, 'gb-wls'],
  [/\b(Northern Ireland|Northern Irish)\b/i, 'gb-nir'],
  [/\b(Republic of Ireland|Ireland|Irish|irland[eé]s)\b/i, 'ie'],
  [/\b(France|French|Francia|franc[eé]s)\b/i, 'fr'],
  [/\b(Brazil|Brazilian|Brasil|brasile[ñn]o)\b/i, 'br'],
  [/\b(Argentina|Argentine|Argentinian|argentino)\b/i, 'ar'],
  [/\b(Portugal|Portuguese|portugu[eé]s)\b/i, 'pt'],
  [/\b(Germany|German|Alemania|alem[aá]n)\b/i, 'de'],
  [/\b(Italy|Italian|Italia|italiano)\b/i, 'it'],
  [/\b(Netherlands|Dutch|Holland|neerland[eé]s|holand[eé]s)\b/i, 'nl'],
  [/\b(Belgium|Belgian|B[eé]lgica|belga)\b/i, 'be'],
  [/\b(Uruguay|Uruguayan|uruguayo)\b/i, 'uy'],
  [/\b(Croatia|Croatian|Croacia|croata)\b/i, 'hr'],
  [/\b(Serbia|Serbian|serbio)\b/i, 'rs'],
  [/\b(Colombia|Colombian|colombiano)\b/i, 'co'],
  [/\b(Chile|Chilean|chileno)\b/i, 'cl'],
  [/\b(Mexico|Mexican|M[eé]xico|mexicano)\b/i, 'mx'],
  [/\b(United States|American|USA|estadounidense)\b/i, 'us'],
  [/\b(Poland|Polish|Polonia|polaco)\b/i, 'pl'],
  [/\b(Norway|Norwegian|Noruega|noruego)\b/i, 'no'],
  [/\b(Sweden|Swedish|Suecia|sueco)\b/i, 'se'],
  [/\b(Denmark|Danish|Dinamarca|dan[eé]s)\b/i, 'dk'],
  [/\b(Switzerland|Swiss|Suiza|suizo)\b/i, 'ch'],
  [/\b(Austria|Austrian|austriaco)\b/i, 'at'],
  [/\b(Turkey|T[üu]rkiye|Turkish|Turqu[ií]a|turco)\b/i, 'tr'],
  [/\b(Morocco|Moroccan|Marruecos|marroqu[ií])\b/i, 'ma'],
  [/\b(Senegal|Senegalese|senegal[eé]s)\b/i, 'sn'],
  [/\b(Nigeria|Nigerian|nigeriano)\b/i, 'ng'],
  [/\b(Ghana|Ghanaian|ghan[eé]s)\b/i, 'gh'],
  [/\b(Ivory Coast|C[ôo]te d'Ivoire|Ivorian|marfile[ñn]o)\b/i, 'ci'],
  [/\b(Cameroon|Cameroonian|Camer[uú]n|camerun[eé]s)\b/i, 'cm'],
  [/\b(Algeria|Algerian|Argelia|argelino)\b/i, 'dz'],
  [/\b(Egypt|Egyptian|Egipto|egipcio)\b/i, 'eg'],
  [/\b(Japan|Japanese|Jap[oó]n|japon[eé]s)\b/i, 'jp'],
  [/\b(South Korea|Korean|surcoreano)\b/i, 'kr'],
  [/\b(Ukraine|Ukrainian|Ucrania|ucraniano)\b/i, 'ua'],
  [/\b(Russia|Russian|Rusia|ruso)\b/i, 'ru'],
  [/\b(Czech Republic|Czechia|Czech|checo)\b/i, 'cz'],
  [/\b(Slovakia|Slovak|eslovaco)\b/i, 'sk'],
  [/\b(Slovenia|Slovenian|esloveno)\b/i, 'si'],
  [/\b(Romania|Romanian|rumano)\b/i, 'ro'],
  [/\b(Bulgaria|Bulgarian|b[uú]lgaro)\b/i, 'bg'],
  [/\b(Hungary|Hungarian|h[uú]ngaro)\b/i, 'hu'],
  [/\b(Greece|Greek|Grecia|griego)\b/i, 'gr'],
  [/\b(Ecuador|Ecuadorian|ecuatoriano)\b/i, 'ec'],
  [/\b(Paraguay|Paraguayan|paraguayo)\b/i, 'py'],
  [/\b(Peru|Peruvian|Per[uú]|peruano)\b/i, 'pe'],
  [/\b(Venezuela|Venezuelan|venezolano)\b/i, 've'],
  [/\b(Costa Rica|Costa Rican|costarricense)\b/i, 'cr'],
  [/\b(Canada|Canadian|Canad[aá]|canadiense)\b/i, 'ca'],
  [/\b(Australia|Australian|australiano)\b/i, 'au'],
  [/\b(Bosnia|Bosnian|bosnio)\b/i, 'ba'],
  [/\b(Georgia|Georgian|georgiano)\b/i, 'ge']
];

function detectLiveNationalityCode(wikitext, extract) {
  const wt = String(wikitext || '');
  const bpMatch = wt.match(/(?:birth_place|lugarnacimiento)\s*=\s*([^\n|]+)/i);
  const bp = bpMatch ? bpMatch[1].replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1').trim() : '';
  const isOtherCountry = /\b(Brazil|Brasil|Argentina|Mexico|Chile|Colombia|Portugal|France)\b/i.test(bp);
  if (bp && !isOtherCountry) {
    if (
      LIVE_CAPV_NAVARRA_REGEX.test(bp) ||
      (/\bVitoria\b/i.test(bp) && /\b(Spain|Espa[ñn]a|[ÁA]lava|Araba|Basque)\b/i.test(bp))
    ) {
      return 'ikurrina';
    }
  }
  const intro = String(extract || '').slice(0, 350);
  if (intro) {
    let bestIdx = Infinity;
    let bestCode = null;
    for (const [rx, code] of LIVE_NATIONALITY_PATTERNS) {
      const m = rx.exec(intro);
      if (m && m.index < bestIdx) {
        bestIdx = m.index;
        bestCode = code;
      }
    }
    if (bestCode) return bestCode;
  }
  if (bp) {
    for (const [rx, code] of LIVE_NATIONALITY_PATTERNS) {
      if (rx.test(bp)) return code;
    }
  }
  return null;
}

async function fetchLivePlayerContext(playerName) {
  const cleanName = resolvePopNickname(playerName.trim());
  const cacheKey = playerName.trim().toLowerCase();
  if (wikiCache.has(cacheKey)) {
    return wikiCache.get(cacheKey);
  }

  const dbMatches = findAllPlayersInVerifiedDb(cleanName);
  const dbMatchKey = dbMatches[0] || null;

  const fetchWikiLang = async (lang, query) => {
    try {
      const suffix = lang === 'es' ? 'futbolista' : 'footballer';
      const searchUrl = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        query + ' ' + suffix
      )}&srlimit=5&format=json&origin=*`;
      const sRes = await fetch(searchUrl);
      if (!sRes.ok) return null;
      const sData = await sRes.json();
      const hits = (sData?.query?.search || []).filter((h) => titleMatchesQuery(h.title, query));
      if (hits.length === 0) return null;

      const candidateTitles = hits.slice(0, 3).map((h) => h.title);
      const pageUrl = `https://${lang}.wikipedia.org/w/api.php?action=query&redirects=1&prop=extracts|revisions&exintro=1&explaintext=1&rvprop=content&rvsection=0&titles=${encodeURIComponent(
        candidateTitles.join('|')
      )}&format=json&origin=*`;
      const pRes = await fetch(pageUrl);
      if (!pRes.ok) return null;
      const pData = await pRes.json();
      const pages = Object.values(pData?.query?.pages || {});
      if (pages.length === 0) return null;

      const validCandidates = [];

      for (const pageObj of pages) {
        const rawWikitext = pageObj?.revisions?.[0]?.['*'] || '';
        const extract = (pageObj.extract || '').slice(0, 750);
        const stints = extractStintsFromWikitext(rawWikitext);
        const hasInfobox = /infobox football biography|ficha de deportista/i.test(rawWikitext);

        const rawTitle = pageObj.title || '';
        const cleanTitle = rawTitle.replace(/\s*\(.*?\)\s*$/, '').trim();

        // Wikipediako bilaketa-ordena errespetatu (1. emaitza beti da ospetsuena, adib. "Álvaro Odriozola" vs "Rodrigo Odriozola")!
        // Eta EZ saritu 15 talde txikitan ibilitako jokalari ezezagun bat (Math.min(stints.length, 3)).
        const hitIdx = candidateTitles.findIndex((t) => t.toLowerCase() === rawTitle.toLowerCase());
        const searchRankBonus = hitIdx >= 0 ? (5 - hitIdx) * 18 : 0;

        const isPrimaryArticleWithoutParens = !/\(/.test(rawTitle);
        const isExactNameMatch = stripAccents(cleanTitle) === stripAccents(query);

        const qTokens = stripAccents(query).split(/\s+/).filter((w) => w.length >= 3);
        const fullTextNorm = stripAccents(rawTitle + ' ' + extract + ' ' + rawWikitext.slice(0, 800));
        const matchedQueryTokens = qTokens.filter((tok) => fullTextNorm.includes(tok)).length;

        const candidate = {
          rawTitle,
          title: cleanTitle,
          extract,
          stints,
          natCode: detectLiveNationalityCode(rawWikitext, extract),
          score:
            searchRankBonus +
            (isPrimaryArticleWithoutParens ? 45 : 0) +
            (isExactNameMatch ? 30 : 0) +
            matchedQueryTokens * 25 +
            Math.min(stints.length, 3) * 10 +
            (hasInfobox ? 20 : 0)
        };
        if (candidate.stints.length > 0 || hasInfobox) {
          validCandidates.push(candidate);
        }
      }

      validCandidates.sort((a, b) => b.score - a.score);
      if (validCandidates.length === 0) return null;

      return {
        ...validCandidates[0],
        allCandidates: validCandidates
      };
    } catch (_) {
      return null;
    }
  };

  const [enData, esData] = await Promise.all([
    fetchWikiLang('en', cleanName),
    fetchWikiLang('es', cleanName)
  ]);

  const wikiTitleMatchKey =
    dbMatchKey ||
    (enData?.title && titleMatchesQuery(enData.title, cleanName) ? findPlayerInVerifiedDb(enData.title) : null) ||
    (esData?.title && titleMatchesQuery(esData.title, cleanName) ? findPlayerInVerifiedDb(esData.title) : null);

  const canonicalName = wikiTitleMatchKey || enData?.title || esData?.title || cleanName;
  const combinedStints = wikiTitleMatchKey
    ? [...VERIFIED_PLAYERS_DB[wikiTitleMatchKey]]
    : [...(enData?.stints || []), ...(esData?.stints || [])];

  // Gorde izenkide desberdinak alternateProfiles-en (adib. bi "Vitinha"-k edo Nico/Iñaki Williams).
  // Baina jokalaria bera dagoeneko VERIFIED_PLAYERS_DB-n badago (izen berdinarekin), ez gehitu bertsio bikoizturik Wikipediatik!
  const alternateProfiles = [];
  for (const dbKey of dbMatches) {
    alternateProfiles.push({
      rawId: `db:${dbKey}`,
      canonicalName: dbKey,
      stints: [...VERIFIED_PLAYERS_DB[dbKey]]
    });
  }
  const hasExactDbName = (title) =>
    alternateProfiles.some((p) => p.rawId.startsWith('db:') && stripAccents(p.canonicalName) === stripAccents(title));

  for (const cand of enData?.allCandidates || []) {
    if (
      cand.stints?.length &&
      !hasExactDbName(cand.title) &&
      !alternateProfiles.some((p) => p.rawId === `en:${cand.rawTitle}`)
    ) {
      alternateProfiles.push({
        rawId: `en:${cand.rawTitle}`,
        canonicalName: cand.title,
        stints: cand.stints
      });
    }
  }
  for (const cand of esData?.allCandidates || []) {
    if (
      cand.stints?.length &&
      !hasExactDbName(cand.title) &&
      !alternateProfiles.some((p) => p.rawId === `es:${cand.rawTitle}`)
    ) {
      alternateProfiles.push({
        rawId: `es:${cand.rawTitle}`,
        canonicalName: cand.title,
        stints: cand.stints
      });
    }
  }

  parsedStintsCache.set(cacheKey, {
    canonicalName,
    stints: combinedStints,
    natCode: enData?.natCode || esData?.natCode || null,
    alternates: alternateProfiles
  });

  const formattedStints = combinedStints.map(([t, s, e]) => `${t} (${s}–${e})`).join(' ; ');

  const result = [
    `=== JOKALARIA: "${canonicalName}" ===`,
    formattedStints ? `KLUBAK ETA SELEKZIOAK: ${formattedStints}` : '',
    enData?.extract ? `Info: ${enData.extract}` : ''
  ]
    .filter(Boolean)
    .join('\n');

  wikiCache.set(cacheKey, result);
  return result;
}

/**
 * Pro-Jugador Desanbiguazio Automatikoko Funtzioa:
 * Erabiltzaileak abizena bakarrik idatzi badu (adib. "Williams", "Ronaldo", "Hernández", "Suárez"),
 * eta abizen hori duten hainbat futbolari badaude (adib. Nico Williams vs Iñaki Williams),
 * automatikoki aukeratzen du aurreko eta hurrengo katebegiarekin lotura BALIOZKOA egiten duen hautagaia!
 */
function autoResolveAmbiguousCandidatesInChain(chain) {
  for (let i = 0; i < chain.length; i++) {
    const key = chain[i].trim().toLowerCase();
    const entry = parsedStintsCache.get(key);
    if (!entry || !entry.alternates || entry.alternates.length <= 1) continue;

    const prevEntry = i > 0 ? parsedStintsCache.get(chain[i - 1].trim().toLowerCase()) : null;
    const nextEntry = i < chain.length - 1 ? parsedStintsCache.get(chain[i + 1].trim().toLowerCase()) : null;

    let bestAlt = entry;
    let bestConnections = -1;

    for (const alt of entry.alternates) {
      let connections = 0;
      if (prevEntry && findStintsOverlap(prevEntry.stints, alt.stints)) connections++;
      if (nextEntry && findStintsOverlap(alt.stints, nextEntry.stints)) connections++;
      if (connections > bestConnections) {
        bestConnections = connections;
        bestAlt = alt;
      }
    }

    if (bestConnections > 0) {
      entry.canonicalName = bestAlt.canonicalName;
      entry.stints = bestAlt.stints;
      if (bestAlt.id) entry.id = bestAlt.id;
    }
  }
}

export async function gatherChainLiveContext(chain, selectedIds = []) {
  try {
    await loadPlayersDatabase();
    const externalToFetch = [];

    for (let i = 0; i < chain.length; i++) {
      const raw = String(chain[i] || '').trim();
      if (!raw) continue;
      const cacheKey = raw.toLowerCase();
      const selId = Array.isArray(selectedIds) ? selectedIds[i] || null : null;
      const dbCands = resolveLocalDbCandidates(raw, selId);

      if (dbCands.length > 0) {
        const primary = dbCands[0];
        parsedStintsCache.set(cacheKey, {
          id: primary.id,
          canonicalName: primary.name,
          stints: primary.stints,
          natCode: primary.natCode || null,
          fromLocalDb: true,
          alternates: dbCands.map((c) => ({
            rawId: `localdb:${c.id}`,
            id: c.id,
            canonicalName: c.name,
            stints: c.stints,
            natCode: c.natCode || null
          }))
        });
      } else {
        externalToFetch.push(raw);
      }
    }

    const uniqueExternal = [...new Set(externalToFetch)];
    if (uniqueExternal.length > 0) {
      await Promise.all(uniqueExternal.map((p) => fetchLivePlayerContext(p)));
    }

    // Desanbiguazioa exekutatu ETA ONDOREN eraiki liveContext testua benetako jokalari hautatuarekin!
    autoResolveAmbiguousCandidatesInChain(chain);

    const uniqueAll = [...new Set(chain.map((p) => p.trim()).filter(Boolean))];
    const finalSummaries = uniqueAll.map((p) => {
      const entry = parsedStintsCache.get(p.toLowerCase());
      if (!entry) return '';
      const formattedStints = (entry.stints || []).map(([t, s, e]) => `${t} (${s}–${e})`).join(' ; ');
      return `=== JOKALARIA: "${entry.canonicalName}" ===\nKLUBAK ETA SELEKZIOAK: ${formattedStints}`;
    });
    return {
      liveContext: finalSummaries.filter(Boolean).join('\n\n'),
      allInLocalDb: uniqueExternal.length === 0 && isLocalDbReady()
    };
  } catch (_) {
    return { liveContext: '', allInLocalDb: false };
  }
}

export function buildVerifyPrompt(chain, liveContext = '') {
  const formattedChain = chain.map((name, idx) => `${idx + 1}. "${name}"`).join(' -> ');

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

  return `Futbolaren HISTORIA OSOAN (1950etik 2026/27 denboraldira arte) aditua den VAR epaile zorrotza zara.
GARRANTZITSUA: Testu, azalpen eta iruzkin guztiak EUSKARAZ idatzi behar dituzu.

JOKALARIAK PROPOSATUTAKO KATEA:
${formattedChain}

AZTERTU BEHARREKO LOTURAK (${pairsList.length} guztira):
${pairsList.join('\n')}

📚 JOKALARIEN KLUBAK ETA SELEKZIOAK:
--------------------------------------------------------------------------------
${liveContext}
--------------------------------------------------------------------------------

⚠️ ARAU ZORROTZAK:
1. "steps" array-ak DERRIGORREZ zehazki ${pairsList.length} elementu izan behar ditu (goiko "AZTERTU BEHARREKO LOTURAK" zerrendako bikote bakoitzeko bat!).
2. Lotura baten ondoan "[MATEMATIKOKI BAIEZTATUA: BALIOZKOA -> ...]" agertzen bada, DERRIGORREZ "valid": true jarri behar duzu klub/selekzio eta urte horiekin!
3. Kontuan hartu bai KLUBAK eta bai SELEKZIO NAZIONAL ABSOLUTUAK (adibidez: Kai Havertz eta Manuel Neuer Alemaniako Selekzioan taldekide izan ziren 2018tik 2024ra!).

Itzuli SOILIK baliozko JSON objektu bat egitura zehatz honekin (azalpen guztiak EUSKARAZ):
{
  "correctedChain": ${JSON.stringify(chain)},
  "allValid": true,
  "steps": [
    {
      "from": "Jokalaria 1",
      "to": "Jokalaria 2",
      "valid": true,
      "teams": "Bat egin zuten Kluba edo Selekzioa",
      "period": "Bat egindako urteak",
      "explanation": "Azalpen argia EUSKARAZ"
    }
  ]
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
  const canonicalChain = chain.map((c) => parsedStintsCache.get(c.trim().toLowerCase())?.canonicalName || c);
  parsed.correctedChain = canonicalChain;

  if (!Array.isArray(parsed.steps) || parsed.steps.length !== expectedStepsCount) {
    parsed.steps = [];
    for (let i = 0; i < expectedStepsCount; i++) {
      parsed.steps.push({
        from: canonicalChain[i],
        to: canonicalChain[i + 1],
        valid: false,
        teams: 'Ez ziren taldekide izan',
        period: '',
        explanation: ''
      });
    }
  }

  for (let i = 0; i < expectedStepsCount; i++) {
    const pA = parsedStintsCache.get(chain[i].trim().toLowerCase());
    const pB = parsedStintsCache.get(chain[i + 1].trim().toLowerCase());
    const nameA = canonicalChain[i];
    const nameB = canonicalChain[i + 1];
    parsed.steps[i].from = nameA;
    parsed.steps[i].to = nameB;
    parsed.steps[i].fromId = pA?.id || null;
    parsed.steps[i].toId = pB?.id || null;

    const mathOverlap = pA && pB ? findStintsOverlap(pA.stints, pB.stints) : null;
    if (mathOverlap) {
      const wasInvalidByAi = !parsed.steps[i].valid;
      parsed.steps[i].valid = true;
      parsed.steps[i].teams = mathOverlap.teams;
      parsed.steps[i].period = mathOverlap.period;
      if (wasInvalidByAi || !parsed.steps[i].explanation || /ez ziren|ez dute/i.test(parsed.steps[i].explanation)) {
        parsed.steps[i].explanation = `${nameA} eta ${nameB} taldekide izan ziren: ${mathOverlap.teams} (${mathOverlap.period}).`;
      }
    } else if (pA?.stints?.length > 0 && pB?.stints?.length > 0) {
      // Bi jokalarien ibilbideak baditugu eta algoritmo matematikoak EZ badu denboraldi gainjartzerik aurkitu
      // (adib. Luis Enrique 1996-2004 eta Messi 2004-2021 -> udako erreleboa, ez zuten denboraldi berean jokatu),
      // DERRIGORREZ valid = false ezarri (nahiz eta AA-k 2004 urteagatik baietz esan)!
      parsed.steps[i].valid = false;
      parsed.steps[i].teams = 'Ez ziren taldekide izan';
      parsed.steps[i].period = '';
      if (!parsed.steps[i].explanation || /partaide izan ziren|lotura baliozkoa da|taldekide izan ziren/i.test(parsed.steps[i].explanation)) {
        // Begiratu ea talde berean baina garai ezberdinetan jokatu zuten azalpen argiagoa emateko
        const teamsA = new Set((pA.stints || []).map((s) => s[0].toLowerCase()));
        const sharedTeamDiffEra = (pB.stints || []).find((s) => teamsA.has(s[0].toLowerCase()));
        if (sharedTeamDiffEra) {
          parsed.steps[i].explanation = `${nameA} eta ${nameB} biak pasa ziren ${sharedTeamDiffEra[0]} taldetik, baina garai ezberdinetan (ez zuten denboraldi berean bat egin).`;
        } else {
          parsed.steps[i].explanation = `${nameA} eta ${nameB} ez ziren inoiz klub edo selekzio berean denboraldi berean taldekide izan.`;
        }
      }
    } else if (!parsed.steps[i].explanation) {
      parsed.steps[i].explanation = `${nameA} eta ${nameB} ez ziren inoiz klub edo selekzio berean denboraldi berean aritu.`;
    }
  }

  parsed.allValid = parsed.steps.every((s) => Boolean(s.valid));

  // Bide optimoa (optimalPath): BETI erabili BFS algoritmo matematikoak kalkulatutako bidea!
  if (precalculatedBfsPath && Array.isArray(precalculatedBfsPath.chain) && precalculatedBfsPath.chain.length >= 2) {
    const intermCount = Math.max(0, precalculatedBfsPath.chain.length - 2);
    const userIntermCount = Math.max(0, chain.length - 2);

    let commentary = '';
    if (parsed.allValid && userIntermCount <= intermCount) {
      commentary = `Bikain! Aurkitu duzun katea biderik motzena da (${
        userIntermCount === 1 ? 'tarteko katebegi 1' : `tarteko ${userIntermCount} katebegi`
      })!`;
    } else {
      commentary =
        intermCount === 0
          ? `${precalculatedBfsPath.chain[0]} eta ${precalculatedBfsPath.chain[1]} zuzenean taldekide izan ziren!`
          : `Biderik motzena ${precalculatedBfsPath.chain.join(' → ')} da (${
              intermCount === 1 ? 'tarteko katebegi 1' : `tarteko ${intermCount} katebegi`
            }).`;
    }

    parsed.optimalPath = {
      chain: precalculatedBfsPath.chain,
      chainIds: precalculatedBfsPath.chainIds || [],
      stepsCount: precalculatedBfsPath.stepsCount,
      steps: precalculatedBfsPath.steps,
      commentary
    };
  } else {
    // Ez utzi inoiz "Ez ziren taldekide izan" duen optimalPath faltsurik
    const optSteps = parsed?.optimalPath?.steps || [];
    const hasBrokenOptStep = optSteps.some((s) => /ez ziren|no coincidieron/i.test(s.teams || ''));
    if (hasBrokenOptStep) {
      delete parsed.optimalPath;
    }
  }

  return parsed;
}

async function callGroqVerification(prompt, chain, precalculatedBfsPath, apiKey) {
  const models = await discoverGroqModels(apiKey);
  let lastError = null;

  // Kate luzeetan (7+ katebegi) Groq-en "json_object" balidatzaile zorrotzak huts egin dezake;
  // horregatik max_tokens: 3072 jartzen dugu eta huts egitean response_format gabe saiatzen gara berriro.
  const attempts = [];
  for (const model of models.slice(0, 3)) {
    attempts.push({ model, strictJson: true });
    attempts.push({ model, strictJson: false });
  }

  for (const attempt of attempts) {
    try {
      const reqBody = {
        model: attempt.model,
        temperature: 0.0,
        max_tokens: 3072,
        messages: [
          {
            role: 'system',
            content:
              'Futbolaren HISTORIA OSOAN (1950etik 2026/27ra) aditua den VAR epaile zorrotza zara. Erantzun BETI baliozko JSON objektu bakar batekin (markdownik gabe) eta azalpen laburrak EUSKARAZ.'
          },
          { role: 'user', content: prompt }
        ]
      };

      if (attempt.strictJson) {
        reqBody.response_format = { type: 'json_object' };
      }

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey.trim()}`
        },
        body: JSON.stringify(reqBody)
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
          model: `${attempt.model} (Groq)`,
          liveWikipediaInjected: true,
          sources: []
        }
      };
    } catch (err) {
      lastError = err;
    }
  }

  // Azken segurtasun-sarea: AA-k JSON formatuarekin huts egin arren (kate oso luzeetan adib.),
  // gure motor matematikoak Wikipediako eta DBko datuekin emaitza osoa itzultzen du akatsik gabe!
  const hasAnyMathData = chain.some((p) => parsedStintsCache.get(p.trim().toLowerCase())?.stints?.length > 0);
  if (hasAnyMathData) {
    const mathOnlyResult = enforceMathematicalTruth({}, chain, precalculatedBfsPath);
    return {
      ...mathOnlyResult,
      meta: {
        model: 'VAR Matematikoa (Wikipedia + BFS)',
        liveWikipediaInjected: true,
        sources: []
      }
    };
  }

  throw lastError || new Error('Ezin izan da Groq API-arekin konektatu.');
}

export async function callGeminiVerification(chain, apiKey, selectedIds = []) {
  // 1. Egiaztatu lehenengo gure datu-base ofizialean (5.241+ jokalari); kanpoko jokalaria bada bakarrik jo Wikipediara!
  const { liveContext, allInLocalDb } = await gatherChainLiveContext(chain, selectedIds);

  // 2. Kalkulatu MATEMATIKOKI (BFS algoritmoarekin 5.241 jokalariren gainean!) biderik motzena
  const startEntry = parsedStintsCache.get(chain[0].trim().toLowerCase());
  const endEntry = parsedStintsCache.get(chain[chain.length - 1].trim().toLowerCase());
  const precalculatedBfsPath =
    startEntry && endEntry
      ? computeFullDbShortestPathBFS(
          startEntry.canonicalName,
          startEntry.stints,
          endEntry.canonicalName,
          endEntry.stints,
          startEntry.id || null,
          endEntry.id || null
        )
      : null;

  // 3. KATEKO JOKALARI GUZTIAK DATU-BASEAN BADAUDE -> Egiaztapen %100 lokala (0 haluzinazio, 0 Groq kontsumo!)
  if (allInLocalDb) {
    const localResult = enforceMathematicalTruth({}, chain, precalculatedBfsPath);
    return {
      ...localResult,
      meta: {
        model: 'FutbolKatea DB (VAR Matematikoa + BFS)',
        source: 'local-db',
        liveWikipediaInjected: false,
        sources: []
      }
    };
  }

  // 4. KANPOKO JOKALARIAK DAUDE -> Groq / Gemini fallback-a erabili Wikipediako datuekin
  if (!apiKey) {
    // Gakorik ez badago baina Wikipediako stints-ak baditugu, VAR matematikoak erantzun dezake!
    const hasAnyStints = chain.some((p) => parsedStintsCache.get(p.trim().toLowerCase())?.stints?.length > 0);
    if (hasAnyStints) {
      const mathResult = enforceMathematicalTruth({}, chain, precalculatedBfsPath);
      return {
        ...mathResult,
        meta: {
          model: 'VAR Matematikoa (Wikipedia + BFS)',
          source: 'wiki-math',
          liveWikipediaInjected: true,
          sources: []
        }
      };
    }
    throw new Error('API Gakoa falta da kanpoko jokalaria egiaztatzeko.');
  }

  const trimmedKey = apiKey.trim();
  const prompt = buildVerifyPrompt(chain, liveContext);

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

// ============================================================================
// AHOTSAREN AA INTERPRETATZAILE FONETIKOA (Mikrofonoa -> Groq + 5.241 DB)
// ============================================================================
function phoneticKey(str) {
  return stripAccents(str)
    .replace(/ph/g, 'f')
    .replace(/qu/g, 'k')
    .replace(/ck/g, 'k')
    .replace(/c([eiy])/g, 's$1')
    .replace(/c/g, 'k')
    .replace(/z/g, 's')
    .replace(/v/g, 'b')
    .replace(/w/g, 'b')
    .replace(/ll/g, 'y')
    .replace(/h/g, '')
    .replace(/tch|sz|cz|sh|tx/g, 'ch')
    .replace(/j/g, 'g')
    .replace(/x/g, 's')
    .replace(/([a-z])\1+/g, '$1')
    .replace(/[^a-z0-9 ]/g, '')
    .trim();
}

function searchLocalPlayersPhonetic(query, limit = 6) {
  if (!localDbState) return [];
  const qPhonFull = phoneticKey(query).replace(/\s+/g, '');
  const qPhonTokens = phoneticKey(query).split(/\s+/).filter((t) => t.length >= 2);
  if (qPhonFull.length < 2) return [];

  const scored = [];
  for (const p of localDbState.players) {
    if (!p._phonFull) {
      p._phonFull = phoneticKey(p.name).replace(/\s+/g, '');
      p._phonTokens = phoneticKey(p.name).split(/\s+/).filter((t) => t.length >= 2);
      p._phonAliases = p.aliases.map((a) => phoneticKey(a).replace(/\s+/g, '')).filter(Boolean);
    }

    let bestScore = 0;

    // 1. Bat etortze fonetiko zehatza (adib. "casiyas" == "casillas", "balberde" == "valverde", "chesni" == "szczesny")
    if (p._phonFull === qPhonFull || p._phonAliases.includes(qPhonFull)) {
      bestScore = 950;
    } else if (p._phonTokens.includes(qPhonFull)) {
      bestScore = 880;
    } else if (qPhonTokens.length > 1 && qPhonTokens.every((qt) => p._phonTokens.some((pt) => pt === qt || levenshteinDistance(qt, pt) <= 1))) {
      bestScore = 820;
    } else {
      // 2. Distantzia fonetiko laburra abizen/izen nagusiarekin
      const targets = [p._phonFull, ...p._phonTokens, ...p._phonAliases];
      for (const tgt of targets) {
        if (!tgt || Math.abs(tgt.length - qPhonFull.length) > 3) continue;
        const maxLen = Math.max(tgt.length, qPhonFull.length);
        if (maxLen < 4) continue;
        const dist = levenshteinDistance(qPhonFull, tgt);
        const ratio = 1 - dist / maxLen;
        if (dist <= 2 && ratio >= 0.65) {
          const s = Math.round(520 + ratio * 240 - dist * 45);
          if (s > bestScore) bestScore = s;
        }
      }
    }

    if (bestScore > 0) {
      scored.push({
        player: p,
        score: bestScore + p.pop * 1.4
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => ({
    id: x.player.id,
    name: x.player.name,
    disambig: x.player.disambig,
    tier: x.player.tier,
    matchedAlias: null,
    _score: x.score
  }));
}

async function askGroqForSpokenFootballers(rawTranscript, alternatives, apiKey) {
  if (!apiKey || !apiKey.trim().startsWith('gsk_')) return [];
  const trimmedKey = apiKey.trim();

  // Eredu adimentsu eta azkarrak lehenetsi (llama-4-scout / maverick / gpt-oss-20b askoz hobeak dira fonetikan 8b baino)
  const discovered = await discoverGroqModels(trimmedKey);
  const preferredVoiceModels = [
    'meta-llama/llama-4-scout-17b-16e-instruct',
    'meta-llama/llama-4-maverick-17b-128e-instruct',
    'openai/gpt-oss-20b',
    'llama-3.1-8b-instant',
    ...discovered
  ];
  const fastOrder = preferredVoiceModels.filter(
    (v, i, arr) => arr.indexOf(v) === i && (discovered.includes(v) || v === 'llama-3.1-8b-instant')
  );

  const altsClean = [...new Set([rawTranscript, ...(alternatives || [])].map((s) => String(s || '').trim()).filter(Boolean))].slice(0, 5);

  const userPrompt = `El reconocimiento de voz ha escuchado esto cuando un usuario dijo el nombre o apodo de un futbolista profesional (actual 2026 o histórico), y a veces deforma apellidos extranjeros convirtiéndolos en palabras comunes en español o euskera:
Transcripción principal: "${rawTranscript}"
Alternativas escuchadas: ${JSON.stringify(altsClean)}

Ejemplos de deformaciones típicas de voz -> futbolista real:
- "txomin" / "chumeni" / "suameni" / "choameni" -> "Aurélien Tchouaméni"
- "chesni" / "eschesni" -> "Wojciech Szczęsny"
- "en papel" / "embape" -> "Kylian Mbappé"
- "jaland" / "haland" -> "Erling Haaland"
- "cuaraskelia" / "baraskelia" -> "Khvicha Kvaratskhelia"
- "blajovich" / "flajobich" -> "Dušan Vlahović"
- "odegar" -> "Martin Ødegaard"
- "la cabra" / "goat" -> "Lionel Messi"
- "casiyas" -> "Iker Casillas"

Piensa SIEMPRE primero en futbolistas famosos de élite (Real Madrid, Barça, LaLiga, Premier, Serie A, Bundesliga, Champions, selecciones) cuyo nombre o apellido SUENE parecido fonéticamente a "${rawTranscript}".
Devuelve SOLO JSON válido con hasta 3 nombres oficiales ordenados de más a menos probable:
{"candidates": ["Nombre Completo 1", "Nombre Completo 2", "Nombre Completo 3"]}`;

  for (const model of fastOrder.slice(0, 2)) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4500);
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${trimmedKey}`
        },
        body: JSON.stringify({
          model,
          temperature: 0.0,
          max_tokens: 180,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content:
                'Eres un experto en fútbol mundial y fonética vasca/española. Responde SOLO un objeto JSON con la clave "candidates" (array de strings).'
            },
            { role: 'user', content: userPrompt }
          ]
        })
      });
      clearTimeout(timeoutId);
      if (!res.ok) continue;
      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content || '';
      const parsed = extractJsonFromText(content);
      if (Array.isArray(parsed?.candidates) && parsed.candidates.length > 0) {
        return parsed.candidates.map((c) => String(c || '').trim()).filter(Boolean).slice(0, 4);
      }
    } catch (_) {
      continue;
    }
  }
  return [];
}

export async function resolveSpokenPlayerName(rawTranscript, alternatives = [], apiKey = '') {
  const cleanedRaw = String(rawTranscript || '').trim();
  if (!cleanedRaw) {
    return { raw: '', best: null, suggestions: [], fallbackText: '', viaAI: false, ambiguous: false };
  }

  await loadPlayersDatabase();

  const variants = [...new Set([cleanedRaw, ...(alternatives || [])].map((s) => String(s || '').trim()).filter((s) => s.length >= 2))];

  // 1. Bat etortze zehatza DBan (0ms, AA deirik gabe!)
  for (const v of variants) {
    const exactMatches = resolveLocalDbCandidates(v);
    if (exactMatches.length > 0) {
      const vNorm = stripAccents(v);
      const isStrongExact = exactMatches.some(
        (p) => p.normName === vNorm || p.normAliases.some((a) => a.norm === vNorm)
      );
      if (isStrongExact) {
        const mapped = exactMatches.slice(0, 6).map((p) => ({
          id: p.id,
          name: p.name,
          disambig: p.disambig,
          tier: p.tier,
          matchedAlias: null
        }));
        return {
          raw: cleanedRaw,
          best: mapped[0],
          suggestions: mapped,
          fallbackText: mapped[0].name,
          viaAI: false,
          ambiguous: mapped.length > 1
        };
      }
    }
  }

  // 1B. Bat etortze fonetiko zehatza mote pertsonalizatuetan (adib. "Leba"->"Leva", "Gorrocha"->"Gorrotxa", "Makinli"->"Maquinli")
  //     Groq-i galdetu AURRETIK, mote pribatuak %100ean ezagutzeko (0ms)!
  if (localDbState) {
    for (const v of variants) {
      const qPhon = phoneticKey(v).replace(/\s+/g, '');
      if (qPhon.length < 3) continue;
      const aliasPhonMatches = [];
      for (const p of localDbState.players) {
        if (!p.aliases || p.aliases.length === 0) continue;
        if (!p._phonAliases) {
          p._phonAliases = p.aliases.map((a) => phoneticKey(a).replace(/\s+/g, '')).filter(Boolean);
        }
        if (p._phonAliases.includes(qPhon)) {
          aliasPhonMatches.push(p);
        }
      }
      if (aliasPhonMatches.length > 0) {
        aliasPhonMatches.sort((a, b) => b.pop - a.pop);
        const mapped = aliasPhonMatches.slice(0, 6).map((p) => ({
          id: p.id,
          name: p.name,
          disambig: p.disambig,
          tier: p.tier,
          matchedAlias: null
        }));
        return {
          raw: cleanedRaw,
          best: mapped[0],
          suggestions: mapped,
          fallbackText: mapped[0].name,
          viaAI: false,
          ambiguous: mapped.length > 1
        };
      }
    }
  }

  // 2. AA (Groq) interpretazio fonetiko azkarra + mapatu gure 5.241 DBra
  const suggestions = [];
  const seenIds = new Set();
  const addSuggestion = (item) => {
    if (!item || seenIds.has(item.id)) return;
    seenIds.add(item.id);
    suggestions.push({
      id: item.id,
      name: item.name,
      disambig: item.disambig || null,
      tier: item.tier || 3,
      matchedAlias: item.matchedAlias || null
    });
  };

  let viaAI = false;
  let aiCandidates = [];
  if (apiKey && apiKey.trim().startsWith('gsk_')) {
    aiCandidates = await askGroqForSpokenFootballers(cleanedRaw, variants, apiKey);
    if (aiCandidates.length > 0) {
      viaAI = true;
      for (const cand of aiCandidates) {
        const exactDb = resolveLocalDbCandidates(cand);
        if (exactDb.length > 0) {
          exactDb.slice(0, 3).forEach((p) => addSuggestion(p));
        } else {
          const searched = searchLocalPlayers(cand, 2);
          searched.forEach((p) => addSuggestion(p));
        }
      }
    }
  }

  // 3. Bilaketa fonetiko lokala (5.241 DB osoaren gainean) osagarri edo fallback gisa
  for (const v of variants.slice(0, 3)) {
    const phonHits = searchLocalPlayersPhonetic(v, 4);
    phonHits.forEach((p) => addSuggestion(p));
    const textHits = searchLocalPlayers(v, 3);
    textHits.forEach((p) => addSuggestion(p));
  }

  const best = suggestions[0] || null;
  const isAmbiguous =
    suggestions.length > 1 &&
    (Boolean(best?.disambig) ||
      (aiCandidates.length > 1 && suggestions.length > 1 && stripAccents(best?.name || '') !== stripAccents(cleanedRaw)));

  return {
    raw: cleanedRaw,
    best,
    suggestions: suggestions.slice(0, 6),
    fallbackText: best ? best.name : aiCandidates[0] || cleanedRaw,
    viaAI,
    ambiguous: isAmbiguous
  };
}
