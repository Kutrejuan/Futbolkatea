/**
 * FUTBOLKATEA AA — 560+ FUTBOLARIEN KATALOGOA POPULARITATEAREN ETA LIGAREN ARABERA SAILKATUTA
 *
 * Sailkapen irizpidea (Popularity & Connectivity Index):
 * - TIER 1 (🟢 ERRAZA - ~130 jokalari): Urrezko Baloiko hautagaiak, Txapeldunen Ligako eta Munduko Kopako irabazleak,
 *   eta klub erraldoietako (Real Madrid, Barça, Man City, Arsenal, Liverpool, Bayern, PSG, Inter, Milan, Juve) mega-izarrak.
 * - TIER 2 (🟡 ERDIPURDI - ~170 jokalari): LaLigako (Athletic, Real Sociedad, Atlético, Betis, Sevilla, Villarreal...),
 *   Premier, Serie A eta Bundesligako titular ezagunak + 2005-2020ko izar ospetsuak.
 * - TIER 3 (🟠 ZAILA - ~170 jokalari): LaLigako 20 taldeetako jokalari espezifikoagoak (Getafe, Alavés, Osasuna, Mallorca,
 *   Rayo, Celta, Las Palmas, Espanyol, Valladolid, Leganés...) + Eredivisie (Ajax, PSV, Feyenoord), Portugalgo Liga
 *   (Sporting, Benfica, Porto), Napoli, Lazio, Atalanta, Celtic, Rangers, Galatasaray eta 90/2000ko klasikoak.
 * - TIER 4 (🔴 KONDAIRA - ~95 jokalari): 1960-2005 arteko futbolaren kondaira historikoak, Urrezko Baloiak eta mitoak.
 */

// ============================================================================
// TIER 1: MEGA-IZARRAK ETA MUNDUKO ERREFERENTEAK (🟢 ERRAZA: Tier 1 <-> Tier 1)
// ============================================================================
export const TIER_1_SUPERSTARS = [
  // LaLiga Superstars & Euskal Izar Nagusiak
  'Lionel Messi', 'Cristiano Ronaldo', 'Kylian Mbappé', 'Lamine Yamal',
  'Jude Bellingham', 'Vinícius Júnior', 'Robert Lewandowski', 'Antoine Griezmann',
  'Nico Williams', 'Mikel Oyarzabal', 'Pedri', 'Gavi',
  'Rodri Hernández', 'Luka Modrić', 'Toni Kroos', 'Karim Benzema',
  'Thibaut Courtois', 'Dani Carvajal', 'Federico Valverde', 'Eduardo Camavinga',
  'Aurélien Tchouaméni', 'Rodrygo Goes', 'Raphinha', 'Dani Olmo',
  'Marc-André ter Stegen', 'Frenkie de Jong', 'Ronald Araújo', 'Jules Koundé',
  'Julián Álvarez', 'Jan Oblak', 'Koke Resurrección', 'Unai Simón',
  'Iñaki Williams', 'Takefusa Kubo', 'Martín Zubimendi', 'Mikel Merino',
  'Sergio Ramos', 'Gerard Piqué', 'Sergio Busquets', 'Jordi Alba',
  'Luis Suárez', 'Neymar Jr', 'Gareth Bale', 'Eden Hazard',
  'Marcelo', 'Dani Alves', 'Andrés Iniesta', 'Xavi Hernández',
  'Iker Casillas', 'Xabi Alonso', 'David Villa', 'Fernando Torres',
  'Carles Puyol', 'Cesc Fàbregas', 'David Silva', 'Anthony Gordon',

  // Premier League Superstars (Man City, Arsenal, Liverpool, Chelsea, Man Utd, Tottenham)
  'Erling Haaland', 'Kevin De Bruyne', 'Mohamed Salah', 'Bukayo Saka',
  'Martin Ødegaard', 'Cole Palmer', 'Phil Foden', 'Bernardo Silva',
  'Bruno Fernandes', 'Virgil van Dijk', 'Alisson Becker', 'Trent Alexander-Arnold',
  'Declan Rice', 'William Saliba', 'Gabriel Martinelli', 'Kai Havertz',
  'Son Heung-min', 'Harry Kane', 'Marcus Rashford', 'Casemiro',
  'Rúben Dias', 'Jack Grealish', 'Ilkay Gündogan', 'Mateo Kovačić',
  'Enzo Fernández', 'Moisés Caicedo', 'Reece James', 'Raheem Sterling',
  'Alexis Mac Allister', 'Luis Díaz', 'Darwin Núñez', 'Wayne Rooney',
  'Steven Gerrard', 'Frank Lampard', 'Didier Drogba', 'Sergio Agüero',
  'Robin van Persie', 'Mesut Özil', 'Ángel Di María', 'Carlos Tevez',

  // Bundesliga, Serie A & Ligue 1 Superstars (Bayern, Dortmund, PSG, Inter, Milan, Juve)
  'Jamal Musiala', 'Florian Wirtz', 'Manuel Neuer', 'Thomas Müller',
  'Joshua Kimmich', 'Leroy Sané', 'Serge Gnabry', 'Alphonso Davies',
  'Marco Reus', 'Mats Hummels', 'Erling Haaland', 'Arjen Robben',
  'Franck Ribéry', 'Bastian Schweinsteiger', 'Philipp Lahm', 'Zlatan Ibrahimović',
  'Lautaro Martínez', 'Rafael Leão', 'Paulo Dybala', 'Victor Osimhen',
  'Khvicha Kvaratskhelia', 'Nicolò Barella', 'Hakan Çalhanoğlu', 'Theo Hernández',
  'Mike Maignan', 'Christian Pulisic', 'Álvaro Morata', 'Dušan Vlahović',
  'Gianluigi Donnarumma', 'Achraf Hakimi', 'Marquinhos', 'Ousmane Dembélé',
  'Vitinha', 'Bradley Barcola', 'Warren Zaïre-Emery', 'Gianluigi Buffon',
  'Andrea Pirlo', 'Giorgio Chiellini', 'Leonardo Bonucci', 'Kaká',
  'Ronaldinho', 'Samuel Eto\'o', 'Gonzalo Higuaín', 'Edinson Cavani'
];

// ============================================================================
// TIER 2: TITULAR EZAGUNAK ETA KLASIKO HURBILAK (🟡 ERDIPURDI: Tier 1/2 <-> Tier 2)
// ============================================================================
export const TIER_2_KNOWN_STARTERS = [
  // LaLiga Titular Ezagunak (Athletic, Real Sociedad, Atlético, Betis, Villarreal, Sevilla, Valencia, Celta, Girona...)
  'Oihan Sancet', 'Gorka Guruzeta', 'Dani Vivian', 'Aitor Paredes',
  'Yuri Berchiche', 'Óscar de Marcos', 'Iñigo Ruiz de Galarreta', 'Álex Berenguer',
  'Ander Herrera', 'Iker Muniain', 'Aritz Aduriz', 'Raúl García',
  'Álex Remiro', 'Brais Méndez', 'Igor Zubeldia', 'Ander Barrenetxea',
  'Robin Le Normand', 'Alexander Sørloth', 'Gonçalo Guedes', 'Xabi Prieto',
  'Asier Illarramendi', 'Nacho Monreal', 'Adnan Januzaj', 'carlos Vela',
  'Marcos Llorente', 'Rodrigo De Paul', 'José María Giménez', 'Nahuel Molina',
  'Conor Gallagher', 'Ángel Correa', 'Saúl Ñíguez', 'Yannick Carrasco',
  'Isco Alarcón', 'Giovani Lo Celso', 'Ayoze Pérez', 'Marc Bartra',
  'Héctor Bellerín', 'Pablo Fornals', 'Nabil Fekir', 'Joaquín Sánchez',
  'Sergio Canales', 'Claudio Bravo', 'Gerard Moreno', 'Dani Parejo',
  'Álex Baena', 'Yeremy Pino', 'Raúl Albiol', 'Pepe Reina',
  'Jesús Navas', 'Lucas Ocampos', 'Youssef En-Nesyri', 'Ivan Rakitić',
  'Éver Banega', 'José Luis Gayà', 'Hugo Duro', 'Giorgi Mamardashvili',
  'Iago Aspas', 'Borja Iglesias', 'Cristhian Stuani', 'Daley Blind',
  'Viktor Tsygankov', 'Miguel Gutiérrez', 'ferrán Torres', 'Iñigo Martínez',
  'Pau Cubarsí', 'Fermín López', 'Alejandro Balde', 'Eric García',
  'Brahim Díaz', 'Arda Güler', 'Endrick', 'Ferland Mendy',
  'Antonio Rüdiger', 'David Alaba', 'Éder Militão', 'Lucas Vázquez',
  'Nacho Fernández', 'Joselu Mato', 'Marco Asensio', 'Ilaix Moriba',

  // Premier League Titular Ezagunak
  'Alexander Isak', 'Bruno Guimarães', 'Sandro Tonali', 'Kieran Trippier',
  'Fabian Schär', 'Joelinton', 'Ollie Watkins', 'Emiliano Martínez',
  'Youri Tielemans', 'John McGinn', 'Pau Torres', 'Lucas Digne',
  'James Maddison', 'Cristian Romero', 'Pedro Porro', 'Dejan Kulusevski',
  'Richarlison', 'Dominic Solanke', 'Cody Gakpo', 'Diogo Jota',
  'Ibrahima Konaté', 'Andy Robertson', 'Dominik Szoboszlai', 'Ryan Gravenberch',
  'Ben White', 'Gabriel Magalhães', 'Jurriën Timber', 'Thomas Partey',
  'Leandro Trossard', 'Jorginho', 'John Stones', 'Kyle Walker',
  'Manuel Akanji', 'Nathan Aké', 'Joško Gvardiol', 'Jérémy Doku',
  'Savinho', 'Matheus Nunes', 'Ederson Moraes', 'Lisandro Martínez',
  'Matthijs de Ligt', 'Diogo Dalot', 'Luke Shaw', 'Kobbie Mainoo',
  'Alejandro Garnacho', 'Rasmus Højlund', 'Joshua Zirkzee', 'André Onana',
  'Harry Maguire', 'Christian Eriksen', 'Mason Mount', 'Christopher Nkunku',
  'Pedro Neto', 'Nicolas Jackson', 'Marc Cucurella', 'Levi Colwill',
  'Jarrod Bowen', 'Lucas Paquetá', 'Mohammed Kudus', 'Edson Álvarez',
  'Kaoru Mitoma', 'Danny Welbeck', 'James Milner', 'Eberechi Eze',
  'Marc Guéhi', 'Jordan Pickford', 'Jamie Vardy', 'irfan Kahveci',

  // Serie A, Bundesliga & Ligue 1 Titular Ezagunak
  'Marcus Thuram', 'Alessandro Bastoni', 'Federico Dimarco', 'Denzel Dumfries',
  'Benjamin Pavard', 'Henrikh Mkhitaryan', 'Yann Sommer', 'Matteo Darmian',
  'Fikayo Tomori', 'Tijjani Reijnders', 'Ruben Loftus-Cheek', 'Tammy Abraham',
  'Gleison Bremer', 'Teun Koopmeiners', 'Kenan Yıldız', 'Federico Chiesa',
  'Weston McKennie', 'Danilo Luiz', 'Wojciech Szczęsny', 'Romelu Lukaku',
  'Scott McTominay', 'Giovanni Di Lorenzo', 'Stanislav Lobotka', 'Matteo Politano',
  'Artem Dovbyk', 'Lorenzo Pellegrini', 'Gianluca Mancini', 'Mats Hummels',
  'Ademola Lookman', 'Charles De Ketelaere', 'Mateo Retegui', 'Ciro Immobile',
  'Sergej Milinković-Savić', 'Luis Alberto', 'Pedro Rodríguez', 'Moise Kean',
  'David de Gea', 'Robin Gosens', 'Granit Xhaka', 'Alejandro Grimaldo',
  'Jeremie Frimpong', 'Jonathan Tah', 'Patrik Schick', 'Exequiel Palacios',
  'Xavi Simons', 'Loïs Openda', 'Benjamin Šeško', 'Dani Olmo',
  'Julian Brandt', 'Marcel Sabitzer', 'Emre Can', 'Niklas Süle',
  'Gregor Kobel', 'Serhou Guirassy', 'Karim Adeyemi', 'Donyell Malen',
  'Dayot Upamecano', 'Kim Min-jae', 'Raphaël Guerreiro', 'Aleksandar Pavlović',
  'Kingsley Coman', 'Leon Goretzka', 'konrad Laimer', 'Fabián Ruiz',
  'Lucas Hernández', 'Nuno Mendes', 'Kang-in Lee', 'Gonçalo Ramos',
  'Marco Asensio', 'Milan Škriniar', 'Randal Kolo Muani', 'Alexandre Lacazette',
  'Corentin Tolisso', 'Nemanja Matić', 'Pierre-Emerick Aubameyang', 'Adrien Rabiot',
  'Mason Greenwood', 'Pierre-Emile Højbjerg', 'Aleksandr Golovin', 'Takumi Minamino'
];

// ============================================================================
// TIER 3: LALIGAKO 20 TALDEAK + EREDIVISIE + PORTUGAL + CHAMPIONS (🟠 ZAILA)
// ============================================================================
export const TIER_3_LALIGA_AND_EURO_CLUBS = [
  // LaLiga: Osasuna, Alavés, Getafe, Mallorca, Rayo, Las Palmas, Celta, Espanyol, Valladolid, Leganés, Sevilla, Valencia...
  'David Soria', 'Djené Dakonam', 'Mauro Arambarri', 'Luis Milla',
  'Borja Mayoral', 'Carles Aleñá', 'Omar Alderete', 'Juan Iglesias',
  'Toni Martínez', 'Antonio Sivera', 'Jon Guridi', 'Ander Guevara',
  'Carlos Vicente', 'Nahuel Tenaglia', 'Abdel Abqar', 'Kike García',
  'Luis Rioja', 'Stoichkov (Juan Diego Molina)', 'Joan Jordán', 'Manu Sánchez',
  'Ante Budimir', 'Sergio Herrera', 'Aimar Oroz', 'Jon Moncayola',
  'Rubén García', 'Moi Gómez', 'Alejandro Catena', 'David García',
  'Bryan Zaragoza', 'Lucas Torró', 'Jesús Areso', 'Juan Cruz',
  'Vedat Muriqi', 'Sergi Darder', 'Dani Rodríguez', 'Antonio Raíllo',
  'Cyle Larin', 'Samú Costa', 'Pablo Maffeo', 'Johan Mojica',
  'Takuma Asano', 'Dominik Greif', 'Martin Valjent', 'Abdón Prats',
  'Isi Palazón', 'Álvaro García', 'Óscar Trejo', 'Florian Lejeune',
  'Sergio Camello', 'Unai López', 'Andrei Rațiu', 'Augusto Batalla',
  'James Rodríguez', 'Raúl de Tomás', 'Pathé Ciss', 'Jorge de Frutos',
  'Kirian Rodríguez', 'Alberto Moleiro', 'Sandro Ramírez', 'Jasper Cillessen',
  'Javi Muñoz', 'Fábio Silva', 'Adnan Januzaj', 'Jaime Mata',
  'Óscar Mingueza', 'Fran Beltrán', 'Anastasios Douvikas', 'Williot Swedberg',
  'Vicente Guaita', 'Carl Starfelt', 'Marcos Alonso', 'Hugo Álvarez',
  'Javi Puado', 'Leandro Cabrera', 'Brian Oliván', 'Marash Kumbulla',
  'Alex Král', 'Joan García', 'Alejo Véliz', 'Sergi Gómez',
  'Sébastien Haller', 'Renato Tapia', 'Juan Cruz Díaz', 'Marko Dmitrović',
  'Yvan Neyou', 'Sergio González', 'Munir El Haddadi', 'Óscar Rodríguez',
  'Raúl Moro', 'Selim Amallah', 'Javi Sánchez', 'Kike Pérez',
  'Darwin Machís', 'Karl Hein', 'Juanmi Latasa', 'Mamadou Sylla',
  'Dodi Lukébakio', 'Loïc Badé', 'Saúl Ñíguez', 'Nemanja Gudelj',
  'Suso Fernández', 'Kelechi Iheanacho', 'Chidera Ejuke', 'Adrià Pedrosa',
  'Pepelu', 'Javi Guerra', 'Luis Rioja', 'Dimitri Foulquier',
  'Thierry Correia', 'Stole Dimitrievski', 'André Almeida', 'Rafa Mir',
  'Arnaut Danjuma', 'Yáser Asprilla', 'Bryan Gil', 'Donny van de Beek',
  'Paulo Gazzaniga', 'David López', 'Oriol Romeu', 'Abel Ruiz',

  // Eredivisie (Ajax, PSV Eindhoven, Feyenoord)
  'Luuk de Jong', 'Johan Bakayoko', 'Joey Veerman', 'Jerdy Schouten',
  'Malik Tillman', 'Noa Lang', 'Hirving Lozano', 'Ricardo Pepi',
  'Ivan Perišić', 'Olivier Boscagli', 'Walter Benítez', 'Rick Karsdorp',
  'Jordan Henderson', 'Steven Berghuis', 'Brian Brobbey', 'Kenneth Taylor',
  'Jorrel Hato', 'Davy Klaassen', 'Wout Weghorst', 'Remko Pasveer',
  'Bertrand Traoré', 'Josip Šutalo', 'Santiago Giménez', 'Quinten Timber',
  'Dávid Hancko', 'Igor Paixão', 'Lutsharel Geertruida', 'Gernot Trauner',
  'Justin Bijlow', 'Calvin Stengs', 'Hwang In-beom', 'Ayase Ueda',

  // Liga Portuguesa (Sporting CP, SL Benfica, FC Porto, Braga)
  'Viktor Gyökeres', 'Pedro Gonçalves', 'Francisco Trincão', 'Morten Hjulmand',
  'Gonçalo Inácio', 'Ousmane Diomande', 'Nuno Santos', 'Hidemasa Morita',
  'Ángel Di María', 'Nicolás Otamendi', 'Orkun Kökçü', 'Kerem Aktürkoğlu',
  'Vangelis Pavlidis', 'Florentino Luís', 'António Silva', 'Anatoliy Trubin',
  'Renato Sanches', 'Fredrik Aursnes', 'Diogo Costa', 'Wenderson Galeno',
  'Samu Omorodion', 'Pepê (Eduardo Gabriel Aquino)', 'Alan Varela', 'Stephen Eustáquio',
  'Nico González', 'Fábio Vieira', 'Iván Marcano', 'João Moutinho',
  'Ricardo Horta', 'Bruma', 'Pizzi', 'Mehdi Taremi',

  // Champions Ohikoak: Celtic, Rangers, Galatasaray, Fenerbahçe, Shakhtar, Salzburg, Brugge...
  'Kasper Schmeichel', 'Callum McGregor', 'Kyogo Furuhashi', 'Daizen Maeda',
  'James Tavernier', 'Jack Butland', 'Cyriel Dessers', 'Vaclav Černý',
  'Mauro Icardi', 'Dries Mertens', 'Fernando Muslera', 'Davinson Sánchez',
  'Lucas Torreira', 'Hakim Ziyech', 'Michy Batshuayi', 'Edin Džeko',
  'Dušan Tadić', 'Fred (Frederico Rodrigues)', 'Sofyan Amrabat', 'Youssef En-Nesyri',
  'Allan Saint-Maximin', 'Çağlar Söyüncü', 'Dominik Livaković', 'Cengiz Ünder',
  'Simon Mignolet', 'Hans Vanaken', 'Taras Stepanenko', 'Mykola Matviyenko',

  // 90/2000ko Klasiko Zailagoak
  'Joseba Etxeberria', 'Julen Guerrero', 'Nihat Kahveci', 'Darko Kovačević',
  'Valerón (Juan Carlos Valerón)', 'Djalminha', 'Roy Makaay', 'Diego Tristán',
  'Mauro Silva', 'Fran González', 'Gaizka Mendieta', 'Claudio López',
  'Santiago Cañizares', 'Amedeo Carboni', 'Rubén Baraja', 'Vicente Rodríguez',
  'David Albelda', 'Pablo Aimar', 'Roberto Ayala', 'kily González',
  ' Savo Milošević', 'Aleksandr Mostovói', 'Valeri Karpin', 'Gustavo López',
  'Finidi George', 'Alfonso Pérez', 'Denilson', 'Marcos Senna',
  'Juan Román Riquelme', 'Diego Forlán', 'Ruud van Nistelrooy', 'Patrick Kluivert',
  'Edgar Davids', 'Clarence Seedorf', 'Pavel Nedvěd', 'Hernán Crespo',
  'Juan Sebastián Verón', 'Filippo Inzaghi', 'Andriy Shevchenko', 'Deco'
];

// ============================================================================
// TIER 4: KONDAIRA HISTORIKOAK (1960 - 2005) (🔴 KONDAIRA)
// ============================================================================
export const TIER_4_LEGENDS = [
  'Diego Maradona', 'Pelé', 'Johan Cruyff', 'Franz Beckenbauer',
  'Michel Platini', 'Romário', 'Roberto Baggio', 'Marco van Basten',
  'Ruud Gullit', 'Frank Rijkaard', 'Ronald Koeman', 'Michael Laudrup',
  'Hristo Stoichkov', 'Gheorghe Hagi', 'Lothar Matthäus', 'Jürgen Klinsmann',
  'Franco Baresi', 'Paolo Maldini', 'Marcel Desailly', 'Laurent Blanc',
  'Fabien Barthez', 'Eric Cantona', 'Alan Shearer', 'Davor Šuker',
  'Predrag Mijatović', 'Fernando Hierro', 'Pep Guardiola', 'Luis Enrique',
  'Andoni Zubizarreta', 'Txiki Begiristain', 'José Mari Bakero', 'Julio Salinas',
  'Bebeto', 'Dunga', 'José Ángel Iribar', 'Luis Arconada',
  'Jesús María Zamora', 'Roberto López Ufarte', 'Jesús María Satrústegui', 'Dani Ruiz-Bazán',
  'txetxu Rojo', 'Andoni Goikoetxea', 'Manu Sarabia', 'Rafael Alkorta',
  'Emilio Butragueño', 'Hugo Sánchez', 'Míchel González', 'Manolo Sanchís',
  'Martín Vázquez', 'Jorge Valdano', 'Iván Zamorano', 'Fernando Redondo',
  'Mario Kempes', 'Zico', 'Sócrates', 'Falcão',
  'Careca', 'Cafú', 'Roberto Carlos', 'Rivaldo',
  'Ronaldo Nazário', 'Zinedine Zidane', 'Raúl González', 'Luis Figo',
  'Thierry Henry', 'Dennis Bergkamp', 'Patrick Vieira', 'Tony Adams',
  'Ian Wright', 'David Seaman', 'Roy Keane', 'Paul Scholes',
  'Ryan Giggs', 'David Beckham', 'Peter Schmeichel', 'Gary Neville',
  'Gabriel Batistuta', 'Javier Zanetti', 'Francesco Totti', 'Alessandro Del Piero',
  'Dino Zoff', 'Paolo Rossi', 'Gaetano Scirea', 'Karl-Heinz Rummenigge',
  'Gerd Müller', 'Sepp Maier', 'Paul Breitner', 'Andreas Brehme',
  'Rudi Völler', 'Matthias Sammer', 'Oliver Kahn', 'Stefan Effenberg',
  'Eusébio', 'Luís Figo', 'Rui Costa', 'Fernando Couto',
  'Vítor Baía', 'Henrik Larsson', 'Jari Litmanen', 'George Weah'
];
