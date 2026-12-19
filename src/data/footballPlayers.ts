import type { Football } from "../types";

// Subjective peak-era game ratings. Each card carries its own skill profile.
// ID | player | OVR | natural roles | club | nation | pace shot pass dribble defend physical | effort | style
const cards = `
f001|Manuel Neuer|95|GK|Bayern|Germany|65 26 87 58 96 85|Medium|Sweeper
f002|Alisson|92|GK|Liverpool|Brazil|62 24 82 53 92 85|Medium|Sweeper
f003|Ederson|89|GK|Man City|Brazil|66 36 90 55 87 83|Medium|Sweeper
f004|Marc-André ter Stegen|90|GK|Barcelona|Germany|59 23 86 56 91 79|Medium|Sweeper
f005|Mike Maignan|88|GK|Milan|France|62 23 84 49 89 84|Medium|Sweeper
f006|David Raya|86|GK|Arsenal|Spain|60 22 85 50 87 79|Medium|Sweeper
f007|André Onana|83|GK|Inter|Cameroon|64 26 84 53 83 80|Medium|Sweeper
f008|Diogo Costa|85|GK|Porto|Portugal|60 20 84 50 86 81|Medium|Sweeper
f009|Thibaut Courtois|94|GK|Real Madrid|Belgium|54 20 72 42 95 87|Medium|Shot-Stopper
f010|Gianluigi Donnarumma|91|GK|PSG|Italy|55 19 69 47 93 88|Medium|Shot-Stopper
f011|Gianluigi Buffon|95|GK|Juventus|Italy|59 23 70 45 97 87|Medium|Shot-Stopper
f012|Iker Casillas|94|GK|Real Madrid|Spain|65 22 68 47 96 78|Medium|Shot-Stopper
f013|Peter Schmeichel|93|GK|Man United|Denmark|62 30 76 45 94 92|Medium|Shot-Stopper
f014|Petr Čech|93|GK|Chelsea|Czechia|52 22 68 42 94 87|Medium|Shot-Stopper
f015|Oliver Kahn|94|GK|Bayern|Germany|61 21 65 43 96 91|Medium|Shot-Stopper
f016|Edwin van der Sar|92|GK|Man United|Netherlands|53 21 82 47 93 80|Medium|Shot-Stopper
f017|Jan Oblak|92|GK|Atlético|Slovenia|54 19 66 44 94 82|Medium|Shot-Stopper
f018|Emiliano Martínez|88|GK|Aston Villa|Argentina|57 24 73 48 90 86|Medium|Shot-Stopper
f019|David de Gea|91|GK|Man United|Spain|58 20 67 43 94 77|Medium|Shot-Stopper
f020|Yassine Bounou|86|GK|Sevilla|Morocco|57 21 73 47 88 81|Medium|Shot-Stopper
f021|Gordon Banks|93|GK|Stoke|England|60 20 62 44 94 79|Medium|Shot-Stopper
f022|Lev Yashin|96|GK|Dynamo Moscow|Soviet Union|60 22 70 49 98 84|Medium|Shot-Stopper
f023|William Saliba|88|CB|Arsenal|France|83 43 76 76 90 87|Medium|Stopper
f024|Virgil van Dijk|94|CB|Liverpool|Netherlands|84 62 78 75 96 94|Medium|Stopper
f025|Rúben Dias|90|CB|Man City|Portugal|71 42 77 70 92 90|Medium|Stopper
f026|Antonio Rüdiger|88|CB|Real Madrid|Germany|88 57 73 70 89 91|Medium|Stopper
f027|Gabriel Magalhães|87|CB|Arsenal|Brazil|77 45 71 67 89 91|Medium|Stopper
f028|Ronald Araújo|86|CB|Barcelona|Uruguay|85 48 69 69 86 89|Medium|Stopper
f029|Ibrahima Konaté|85|CB|Liverpool|France|83 38 69 68 86 90|Medium|Stopper
f030|Dayot Upamecano|85|CB|Bayern|France|84 43 76 73 85 88|Medium|Stopper
f031|Cristian Romero|86|CB|Tottenham|Argentina|78 48 76 71 87 88|Medium|Stopper
f032|Giorgio Chiellini|92|CB|Juventus|Italy|78 49 66 67 95 92|Medium|Stopper
f033|Nemanja Vidić|92|CB|Man United|Serbia|78 47 65 61 96 95|Medium|Stopper
f034|John Terry|92|CB|Chelsea|England|68 55 76 64 95 93|Medium|Stopper
f035|Fabio Cannavaro|93|CB|Juventus|Italy|83 46 72 71 97 88|Medium|Stopper
f036|Alessandro Nesta|94|CB|Milan|Italy|82 43 76 75 97 89|Medium|Stopper
f037|Vincent Kompany|91|CB|Man City|Belgium|76 59 78 73 93 92|Medium|Stopper
f038|Sergio Ramos|93|CB RB|Real Madrid|Spain|83 76 82 78 95 92|Medium|Stopper
f039|Carles Puyol|92|CB RB|Barcelona|Spain|78 51 70 67 96 94|Medium|Stopper
f040|Jules Koundé|86|RB CB|Barcelona|France|85 54 78 80 87 82|Medium|Stopper
f041|Lilian Thuram|93|RB CB|Juventus|France|86 51 76 76 94 92|Medium|Stopper
f042|Paolo Maldini|96|LB CB|Milan|Italy|88 57 84 78 99 90|Medium|Stopper
f043|Joško Gvardiol|86|CB LB|Man City|Croatia|85 65 79 81 86 85|Medium|Stopper
f044|Lisandro Martínez|85|CB LB|Man United|Argentina|76 54 82 76 86 83|Medium|Stopper
f045|Franz Beckenbauer|96|CB CDM|Bayern|Germany|83 81 94 87 96 86|Medium|Sweeper
f046|Franco Baresi|94|CB CDM|Milan|Italy|80 52 87 81 98 86|Medium|Sweeper
f047|Ronald Koeman|91|CB CDM|Barcelona|Netherlands|68 88 91 78 90 85|Medium|Sweeper
f048|Marquinhos|88|CB CDM|PSG|Brazil|81 51 79 78 90 82|Medium|Sweeper
f049|Thiago Silva|92|CB|PSG|Brazil|79 55 83 78 95 86|Medium|Sweeper
f050|Rio Ferdinand|92|CB|Man United|England|87 48 80 77 94 90|Medium|Sweeper
f051|Gerard Piqué|90|CB|Barcelona|Spain|70 61 84 78 92 87|Medium|Sweeper
f052|John Stones|87|CB CDM|Man City|England|76 57 84 83 87 81|Medium|Sweeper
f053|David Alaba|89|LB CB CDM|Bayern|Austria|86 77 87 84 88 80|Medium|Sweeper
f054|Theo Hernández|87|LB LM LWB|Milan|France|96 77 82 86 82 85|High|Wingback
f055|Alphonso Davies|87|LB LM LWB|Bayern|Canada|97 67 81 87 82 78|High|Wingback
f056|Roberto Carlos|94|LB LM LWB|Real Madrid|Brazil|96 88 88 86 87 89|High|Wingback
f057|Marcelo|91|LB LM LWB|Real Madrid|Brazil|87 79 91 93 84 81|High|Wingback
f058|Jordi Alba|89|LB LM LWB|Barcelona|Spain|94 70 86 86 83 75|High|Wingback
f059|Ashley Cole|92|LB LM LWB|Chelsea|England|91 65 81 84 91 80|High|Wingback
f060|Andrew Robertson|89|LB LM LWB|Liverpool|Scotland|87 65 88 82 86 83|High|Wingback
f061|Nuno Mendes|88|LB LM LWB|PSG|Portugal|96 66 83 87 86 82|High|Wingback
f062|Patrice Evra|89|LB LM LWB|Man United|France|89 62 80 82 86 83|High|Wingback
f063|Federico Dimarco|86|LB LM LWB|Inter|Italy|84 78 89 83 82 76|High|Wingback
f064|Achraf Hakimi|90|RB RM RWB|PSG|Morocco|97 79 86 88 84 82|High|Wingback
f065|Cafu|94|RB RM RWB|Milan|Brazil|94 74 89 90 90 87|High|Wingback
f066|Dani Alves|92|RB RM RWB|Barcelona|Brazil|91 81 92 91 86 80|High|Wingback
f067|Dani Carvajal|89|RB RM RWB|Real Madrid|Spain|85 65 83 83 88 84|High|Wingback
f068|Kyle Walker|89|RB CB RWB|Man City|England|96 60 79 80 87 90|High|Wingback
f069|Trent Alexander-Arnold|89|RB RWB CM|Liverpool|England|79 78 96 83 78 76|High|Wingback
f070|Reece James|86|RB RM RWB|Chelsea|England|83 74 85 82 82 88|High|Wingback
f071|Jeremie Frimpong|85|RB RM RWB|Leverkusen|Netherlands|96 74 80 88 77 76|High|Wingback
f072|Denzel Dumfries|84|RB RM RWB|Inter|Netherlands|87 73 78 78 81 89|High|Wingback
f073|Philipp Lahm|94|RB LB CDM LWB RWB|Bayern|Germany|85 66 91 90 94 76|High|Wingback
f074|João Cancelo|89|RB LB RWB LWB|Man City|Portugal|87 77 91 90 82 77|High|Wingback
f075|Gianluca Zambrotta|90|RB LB RWB LWB|Juventus|Italy|89 72 85 86 89 84|High|Wingback
f076|Rodri|92|CDM CM|Man City|Spain|70 81 91 87 92 91|High|Ball-Winning
f077|Aurélien Tchouaméni|86|CDM CM|Real Madrid|France|73 67 81 85 86 80|High|Ball-Winning
f078|Declan Rice|88|CDM CM|Arsenal|England|74 70 83 80 86 82|High|Ball-Winning
f079|N'Golo Kanté|93|CDM CM|Chelsea|France|84 68 83 85 94 85|High|Ball-Winning
f080|Casemiro|90|CDM CM|Real Madrid|Brazil|69 76 81 77 92 92|High|Ball-Winning
f081|Patrick Vieira|93|CDM CM|Arsenal|France|85 78 84 85 92 94|High|Ball-Winning
f082|Claude Makélélé|92|CDM CM|Chelsea|France|79 49 81 78 94 85|High|Ball-Winning
f083|Roy Keane|91|CDM CM|Man United|Ireland|74 73 84 80 91 91|High|Ball-Winning
f084|Sergio Busquets|92|CDM CM|Barcelona|Spain|59 65 92 86 91 82|High|Ball-Winning
f085|Joshua Kimmich|90|CDM CM RB|Bayern|Germany|77 76 93 86 86 81|High|Ball-Winning
f086|Gennaro Gattuso|88|CDM CM|Milan|Italy|76 59 74 74 90 91|High|Ball-Winning
f087|Edgar Davids|90|CDM CM|Juventus|Netherlands|86 76 84 88 89 89|High|Ball-Winning
f088|Moisés Caicedo|87|CDM CM|Chelsea|Ecuador|73 69 83 79 84 80|High|Ball-Winning
f089|Martín Zubimendi|83|CDM CM|Real Sociedad|Spain|77 72 80 85 86 83|High|Ball-Winning
f090|Toni Kroos|93|CM CDM|Real Madrid|Germany|61 84 98 88 75 76|Medium|Playmaker
f091|Andrea Pirlo|93|CM CDM|Milan|Italy|68 81 98 91 71 67|Medium|Playmaker
f092|Xabi Alonso|91|CM CDM|Liverpool|Spain|65 82 95 83 82 81|Medium|Playmaker
f093|Xavi|95|CM CDM|Barcelona|Spain|77 77 99 95 73 70|Medium|Playmaker
f094|Paul Scholes|92|CM CAM|Man United|England|71 90 94 86 70 76|Medium|Playmaker
f095|Vitinha|89|CM CDM|PSG|Portugal|78 78 91 90 77 72|Medium|Playmaker
f096|Frenkie de Jong|88|CM CDM|Barcelona|Netherlands|81 72 89 90 78 78|Medium|Playmaker
f097|Luka Modrić|95|CM CAM|Real Madrid|Croatia|80 83 97 95 77 74|Medium|Playmaker
f098|Andrés Iniesta|95|CM CAM|Barcelona|Spain|80 78 96 98 68 68|Medium|Playmaker
f099|Pedri|89|CM CAM|Barcelona|Spain|79 76 91 93 75 72|Medium|Playmaker
f100|Kevin De Bruyne|95|CAM CM|Man City|Belgium|80 90 98 91 66 81|High|Playmaker
f101|David Silva|91|CAM CM LM|Man City|Spain|76 78 94 94 57 61|Medium|Playmaker
f102|Cesc Fàbregas|90|CM CAM CDM|Arsenal|Spain|70 81 94 88 67 72|Medium|Playmaker
f103|Bernardo Silva|90|CM CAM RW|Man City|Portugal|82 80 90 94 66 69|Medium|Playmaker
f104|Martin Ødegaard|88|CAM CM|Arsenal|Norway|77 81 92 90 65 71|Medium|Playmaker
f105|Bruno Fernandes|88|CAM CM|Man United|Portugal|76 86 92 86 68 76|Medium|Playmaker
f106|Alexis Mac Allister|86|CM CDM CAM|Liverpool|Argentina|74 78 88 87 71 78|Medium|Playmaker
f107|Federico Valverde|89|CM CDM|Real Madrid|Uruguay|91 86 87 85 84 89|High|Box-to-Box
f108|Steven Gerrard|93|CM CDM CAM|Liverpool|England|82 92 94 86 81 89|High|Box-to-Box
f109|Frank Lampard|92|CM CAM|Chelsea|England|75 93 90 86 73 82|High|Box-to-Box
f110|Yaya Touré|92|CM CDM CAM|Man City|Ivory Coast|84 88 89 88 83 94|High|Box-to-Box
f111|Paul Pogba|89|CM CAM|Juventus|France|81 86 90 89 73 89|High|Box-to-Box
f112|Michael Ballack|92|CM CAM CDM|Bayern|Germany|79 89 89 84 82 90|High|Box-to-Box
f113|Eduardo Camavinga|85|CM CDM LB|Real Madrid|France|82 69 82 87 82 82|High|Box-to-Box
f114|Gavi|84|CM LM|Barcelona|Spain|79 72 84 87 75 78|High|Box-to-Box
f115|Nicolò Barella|88|CM CDM|Inter|Italy|82 78 88 88 81 81|High|Box-to-Box
f116|Bastian Schweinsteiger|91|CM CDM|Bayern|Germany|76 85 91 86 84 87|High|Box-to-Box
f117|Jude Bellingham|90|CAM CM|Real Madrid|England|84 86 86 88 82 84|High|Box-to-Box
f118|Ruud Gullit|94|CAM CM CF|Milan|Netherlands|88 90 92 92 84 92|High|Box-to-Box
f119|Kaká|94|CAM CM|Milan|Brazil|94 90 92 95 47 79|Medium|Playmaker
f120|Zinedine Zidane|96|CAM CM LM|Real Madrid|France|82 90 97 97 68 85|Medium|Playmaker
f121|Ronaldinho|96|CAM LW|Barcelona|Brazil|92 90 95 99 39 79|Low|Playmaker
f122|Diego Maradona|97|CAM CF ST|Napoli|Argentina|94 95 97 99 40 77|Low|Playmaker
f123|Florian Wirtz|89|CAM LW CM|Leverkusen|Germany|82 84 91 92 52 71|Medium|Playmaker
f124|Jamal Musiala|89|CAM LW CM|Bayern|Germany|86 83 87 95 55 69|Medium|Playmaker
f125|Mesut Özil|90|CAM RW|Arsenal|Germany|78 77 96 92 38 62|Low|Playmaker
f126|Michael Laudrup|93|CAM CF CM|Barcelona|Denmark|85 81 96 96 44 67|Medium|Playmaker
f127|Rivaldo|93|CAM LW CF|Barcelona|Brazil|87 93 92 95 43 75|Medium|Playmaker
f128|Cole Palmer|87|CAM RW|Chelsea|England|79 87 88 90 49 70|Medium|Playmaker
f129|Phil Foden|88|CAM RW LW|Man City|England|85 85 87 92 55 65|Medium|Playmaker
f130|David Beckham|92|RM CM RW|Man United|England|79 87 98 86 68 82|High|Playmaker
f131|Luís Figo|93|RW RM LW|Real Madrid|Portugal|89 86 94 95 41 79|Medium|Playmaker
f132|James Rodríguez|89|CAM RW|Real Madrid|Colombia|77 90 92 87 49 72|Medium|Playmaker
f133|Johan Cruyff|96|CF CAM ST|Ajax|Netherlands|93 93 95 98 55 76|Medium|Playmaker
f134|Roberto Baggio|93|CF CAM ST|Juventus|Italy|88 92 92 97 39 66|Medium|Playmaker
f135|Dennis Bergkamp|93|CF CAM ST|Arsenal|Netherlands|83 92 95 94 40 79|Medium|Playmaker
f136|Thomas Müller|90|CF CAM RW|Bayern|Germany|81 89 87 83 56 79|High|Playmaker
f137|Francesco Totti|93|CAM CF ST|Roma|Italy|77 93 95 91 42 83|Medium|Playmaker
f138|Kylian Mbappé|94|LW ST|Real Madrid|France|99 93 84 95 38 80|Medium|Speedster
f139|Vinícius Júnior|91|LW ST|Real Madrid|Brazil|99 88 87 95 40 69|High|Speedster
f140|Thierry Henry|95|LW ST|Arsenal|France|97 96 89 95 39 82|Medium|Speedster
f141|Son Heung-min|89|LW ST LM|Tottenham|South Korea|92 93 83 89 40 77|High|Speedster
f142|Sadio Mané|90|LW ST|Liverpool|Senegal|95 88 82 92 46 82|High|Speedster
f143|Marcus Rashford|86|LW ST|Man United|England|92 82 74 86 43 73|Medium|Speedster
f144|Rafael Leão|87|LW ST|Milan|Portugal|94 85 76 88 39 76|Medium|Speedster
f145|Luis Díaz|85|LW ST|Liverpool|Colombia|88 81 82 91 36 68|Medium|Speedster
f146|Khvicha Kvaratskhelia|88|LW LM|Napoli|Georgia|91 81 81 94 35 76|Medium|Speedster
f147|Neymar Jr.|95|LW CAM CF|Barcelona|Brazil|93 89 92 98 34 63|Low|Dribbler
f148|Eden Hazard|93|LW CAM|Chelsea|Belgium|93 86 90 98 36 73|Low|Dribbler
f149|Franck Ribéry|93|LW LM|Bayern|France|93 85 91 96 44 68|Medium|Dribbler
f150|George Best|94|RW LW CAM|Man United|Northern Ireland|96 91 88 98 37 70|Medium|Dribbler
f151|Ryan Giggs|91|LM LW CM|Man United|Wales|94 82 93 93 55 69|Medium|Dribbler
f152|Lamine Yamal|89|RW RM|Barcelona|Spain|90 82 88 95 36 62|Medium|Speedster
f153|Bukayo Saka|88|RW RM LW|Arsenal|England|90 85 87 91 60 75|High|Speedster
f154|Gareth Bale|93|RW LW LM LB|Real Madrid|Wales|97 93 88 91 68 87|High|Speedster
f155|Arjen Robben|93|RW RM|Bayern|Netherlands|95 91 87 96 40 68|Medium|Speedster
f156|Ousmane Dembélé|90|RW LW|PSG|France|96 86 87 95 38 65|Medium|Speedster
f157|Rodrygo|86|RW LW|Real Madrid|Brazil|93 80 85 92 35 69|Medium|Speedster
f158|Raphinha|88|RW LW|Barcelona|Brazil|92 88 86 90 57 77|High|Speedster
f159|Ángel Di María|91|RW LW CM|Real Madrid|Argentina|92 84 92 92 52 69|Medium|Speedster
f160|Mohamed Salah|94|RW ST|Liverpool|Egypt|95 95 87 94 48 80|High|Poacher
f161|Antoine Griezmann|91|CF ST CAM|Atlético|France|85 90 89 91 63 75|High|Playmaker
f162|Julián Álvarez|86|ST CF|Atlético|Argentina|86 87 83 86 58 78|High|Poacher
f163|Lionel Messi|98|RW CAM CF ST|Barcelona|Argentina|91 96 97 99 38 68|Low|Dribbler
f164|Cristiano Ronaldo|98|ST LW RW|Real Madrid|Portugal|95 99 88 94 41 89|Medium|Poacher
f165|Ronaldo Nazário|96|ST CF|Inter|Brazil|98 98 82 98 38 89|Medium|Poacher
f166|Wayne Rooney|93|ST CF CAM|Man United|England|85 94 90 89 61 91|High|Playmaker
f167|David Villa|92|ST LW|Barcelona|Spain|89 91 74 89 37 85|Medium|Poacher
f168|Samuel Eto'o|92|ST LW|Barcelona|Cameroon|95 93 81 90 36 81|Medium|Poacher
f169|Pelé|97|CF ST CAM|Santos|Brazil|96 98 94 98 54 85|Medium|Playmaker
f170|Harry Kane|92|ST CF|Tottenham|England|73 96 90 85 49 85|Medium|Playmaker
f171|Karim Benzema|93|ST CF|Real Madrid|France|83 93 89 92 38 83|Medium|Playmaker
f172|Luis Suárez|94|ST CF|Barcelona|Uruguay|87 96 87 93 42 88|High|Playmaker
f173|Ferenc Puskás|95|ST CF|Real Madrid|Hungary|84 97 94 86 36 89|Medium|Playmaker
f174|Alfredo Di Stéfano|95|CF ST CAM|Real Madrid|Argentina|91 95 96 88 40 90|Medium|Playmaker
f175|Erling Haaland|93|ST|Man City|Norway|93 97 74 83 43 95|High|Poacher
f176|Robert Lewandowski|94|ST|Bayern|Poland|82 97 82 91 43 88|High|Poacher
f177|Zlatan Ibrahimović|92|ST CF|PSG|Sweden|83 96 87 91 37 94|Low|Poacher
f178|Didier Drogba|92|ST|Chelsea|Ivory Coast|87 93 80 82 48 96|Medium|Poacher
f179|Sergio Agüero|92|ST|Man City|Argentina|91 94 82 94 34 76|Medium|Poacher
f180|Lautaro Martínez|89|ST|Inter|Argentina|84 90 80 88 47 86|Medium|Poacher
f181|Victor Osimhen|88|ST|Napoli|Nigeria|93 89 70 81 38 89|Medium|Poacher
f182|Alexander Isak|88|ST|Newcastle|Sweden|89 89 78 87 34 79|Medium|Poacher
f183|Andriy Shevchenko|93|ST|Milan|Ukraine|92 94 81 89 40 81|Medium|Poacher
f184|Marco van Basten|95|ST|Milan|Netherlands|88 98 85 93 38 83|Medium|Poacher
f185|Gerd Müller|95|ST|Bayern|Germany|85 98 78 90 39 82|Medium|Poacher
f186|Romário|94|ST|Barcelona|Brazil|94 96 80 97 33 71|Low|Poacher
f187|Alan Shearer|91|ST|Newcastle|England|80 96 78 81 44 91|Medium|Poacher
f188|Fernando Torres|92|ST|Liverpool|Spain|94 92 76 88 37 81|Medium|Poacher
f189|Robin van Persie|92|ST CF RW|Arsenal|Netherlands|84 95 87 90 41 74|Medium|Poacher
f190|Miroslav Klose|89|ST|Bayern|Germany|81 90 76 80 42 83|Medium|Poacher
f191|Raúl González|92|ST CF|Real Madrid|Spain|86 93 85 90 44 77|Medium|Poacher
f192|Edinson Cavani|90|ST|PSG|Uruguay|83 91 76 83 52 87|Medium|Poacher
fx0|Dida|91|GK|Milan|Brazil|44 20 68 43 91 79|Medium|Shot-Stopper
fx1|Júlio César|90|GK|Inter|Brazil|43 18 67 45 91 82|Medium|Shot-Stopper
fx2|Cláudio Taffarel|88|GK|Parma|Brazil|42 22 64 46 90 76|Medium|Shot-Stopper
fx3|Víctor Valdés|88|GK|Barcelona|Spain|57 25 79 50 90 78|Medium|Sweeper
fx4|Pepe Reina|86|GK|Liverpool|Spain|55 22 77 51 88 73|Medium|Sweeper
fx5|Hugo Lloris|89|GK|Tottenham|France|58 25 79 50 85 79|Medium|Sweeper
fx6|Fabien Barthez|87|GK|Marseille|France|56 22 77 50 84 80|Medium|Sweeper
fx7|René Higuita|83|GK|Atlético Nacional|Colombia|65 49 82 70 82 73|Medium|Sweeper
fx8|Chilavert|89|GK|Vélez|Paraguay|50 68 80 52 91 89|Medium|Shot-Stopper
fx9|Keylor Navas|90|GK|Real Madrid|Costa Rica|45 20 64 47 90 81|Medium|Shot-Stopper
fx10|Jens Lehmann|87|GK|Arsenal|Germany|57 19 75 48 87 80|Medium|Sweeper
fx11|Wojciech Szczęsny|87|GK|Juventus|Poland|42 16 60 43 89 77|Medium|Shot-Stopper
fx12|Unai Simón|85|GK|Athletic Club|Spain|55 16 73 45 87 78|Medium|Sweeper
fx13|Yann Sommer|88|GK|Inter|Switzerland|43 22 60 43 85 78|Medium|Shot-Stopper
fx14|Giorgi Mamardashvili|84|GK|Valencia|Georgia|39 18 56 42 82 78|Medium|Shot-Stopper
fx15|Tim Howard|83|GK|Everton|USA|39 16 55 37 81 73|Medium|Shot-Stopper
fx16|Jordan Pickford|84|GK|Everton|England|55 19 77 48 82 76|Medium|Sweeper
fx17|Guglielmo Vicario|83|GK|Tottenham|Italy|39 15 61 35 83 73|Medium|Shot-Stopper
fx18|Aaron Ramsdale|83|GK|Arsenal|England|35 15 57 34 80 72|Medium|Shot-Stopper
fx19|Matt Turner|76|GK|New England|USA|32 15 53 34 78 65|Medium|Shot-Stopper
fx20|Gurpreet Singh Sandhu|75|GK|Bengaluru|India|31 15 52 29 78 68|Medium|Shot-Stopper
fx21|Dean Henderson|82|GK|Crystal Palace|England|37 15 57 37 83 69|Medium|Shot-Stopper
fx22|Santiago Cañizares|87|GK|Valencia|Spain|44 15 63 40 84 80|Medium|Shot-Stopper
fx23|Walter Zenga|91|GK|Inter|Italy|48 19 67 47 89 80|Medium|Shot-Stopper
fx24|Gaetano Scirea|94|CB CDM|Juventus|Italy|81 58 90 84 96 85|High|Ball-Winning
fx25|Alessandro Costacurta|90|CB LB|Milan|Italy|80 46 74 69 92 88|High|Stopper
fx26|Jaap Stam|93|CB|Man United|Netherlands|83 49 77 75 96 94|High|Stopper
fx27|Sol Campbell|91|CB|Arsenal|England|81 46 75 69 94 88|High|Stopper
fx28|Tony Adams|90|CB|Arsenal|England|71 50 73 64 94 91|High|Stopper
fx29|Ricardo Carvalho|90|CB|Chelsea|Portugal|81 44 73 67 95 87|High|Stopper
fx30|Pepe|91|CB|Real Madrid|Portugal|82 44 74 71 90 92|High|Stopper
fx31|Mats Hummels|90|CB|Dortmund|Germany|68 58 88 78 92 86|High|Ball-Winning
fx32|Raphaël Varane|90|CB|Real Madrid|France|88 49 77 72 91 88|High|Stopper
fx33|Lúcio|91|CB|Inter|Brazil|82 42 73 73 92 88|High|Stopper
fx34|Diego Godín|91|CB|Atlético|Uruguay|76 42 72 69 93 91|High|Stopper
fx35|Walter Samuel|89|CB|Inter|Argentina|74 46 70 69 92 92|High|Stopper
fx36|Leonardo Bonucci|88|CB|Juventus|Italy|68 63 87 74 91 85|High|Ball-Winning
fx37|Andrea Barzagli|88|CB|Juventus|Italy|73 44 75 67 93 91|High|Stopper
fx38|Gary Neville|87|RB RWB|Man United|England|80 58 82 77 86 80|High|Wingback
fx39|Javier Zanetti|94|RB LB CDM RWB LWB|Inter|Argentina|91 70 90 90 92 87|High|Wingback
fx40|Maicon|91|RB RM RWB|Inter|Brazil|92 66 88 88 86 81|High|Wingback
fx41|Carlos Alberto|94|RB CB RWB|Santos|Brazil|96 68 91 87 90 88|High|Wingback
fx42|Djalma Santos|92|RB RWB|Palmeiras|Brazil|94 65 89 88 89 82|High|Wingback
fx43|Bixente Lizarazu|89|LB LWB|Bayern|France|91 62 85 88 87 82|High|Wingback
fx44|Giacinto Facchetti|93|LB LM LWB|Inter|Italy|95 65 89 87 92 83|High|Wingback
fx45|Andreas Brehme|91|LB RB LWB RWB|Inter|Germany|93 69 87 88 90 84|High|Wingback
fx46|Denis Irwin|88|LB RB LWB RWB|Man United|Ireland|90 66 83 81 88 78|High|Wingback
fx47|John Arne Riise|85|LB LM LWB|Liverpool|Norway|89 84 83 78 81 87|High|Wingback
fx48|Leighton Baines|85|LB LWB|Everton|England|82 77 89 81 83 74|High|Wingback
fx49|Luke Shaw|86|LB CB LWB|Man United|England|87 60 78 79 80 77|High|Wingback
fx50|Ben White|85|RB CB RWB|Arsenal|England|88 60 79 83 82 74|High|Wingback
fx51|Jurriën Timber|85|RB LB CB LWB RWB|Arsenal|Netherlands|88 59 78 79 82 77|High|Wingback
fx52|Riccardo Calafiori|83|LB CB LWB|Arsenal|Italy|86 57 76 80 81 72|High|Wingback
fx53|Micky van de Ven|85|CB LB|Tottenham|Netherlands|96 41 71 73 85 88|High|Stopper
fx54|Pedro Porro|84|RB RM RWB|Tottenham|Spain|86 75 85 83 79 76|High|Wingback
fx55|Malo Gusto|82|RB RWB|Chelsea|France|86 54 74 80 76 74|High|Wingback
fx56|Levi Colwill|82|CB LB|Chelsea|England|70 39 63 60 81 79|High|Stopper
fx57|Alejandro Balde|83|LB LM LWB|Barcelona|Spain|94 56 78 84 79 75|High|Wingback
fx58|Pau Cubarsí|83|CB|Barcelona|Spain|75 39 85 77 86 78|High|Ball-Winning
fx59|Piero Hincapié|84|CB LB|Leverkusen|Ecuador|72 39 71 64 86 85|High|Stopper
fx60|Jonathan Tah|85|CB|Leverkusen|Germany|73 40 71 68 88 82|High|Stopper
fx61|Willian Pacho|85|CB|PSG|Ecuador|74 39 71 64 89 85|High|Stopper
fx62|Nico Schlotterbeck|85|CB|Dortmund|Germany|74 38 71 67 89 82|High|Stopper
fx63|Kim Min-jae|86|CB|Napoli|South Korea|75 39 71 63 91 86|High|Stopper
fx64|Alessandro Bastoni|89|CB|Inter|Italy|79 51 87 79 92 87|High|Ball-Winning
fx65|Gleison Bremer|86|CB|Juventus|Brazil|75 37 71 69 86 86|High|Stopper
fx66|Kieran Trippier|86|RB RM RWB|Newcastle|England|77 72 90 80 81 75|High|Wingback
fx67|Lewis Hall|80|LB LWB|Newcastle|England|86 58 75 78 77 71|High|Wingback
fx68|Tino Livramento|81|RB LB LWB RWB|Newcastle|England|87 58 76 75 78 75|High|Wingback
fx69|Conor Bradley|79|RB RWB|Liverpool|Northern Ireland|85 56 73 76 77 69|High|Wingback
fx70|Rico Lewis|79|RB CDM RWB|Man City|England|85 55 73 72 78 73|High|Wingback
fx71|Jarrad Branthwaite|80|CB|Everton|England|70 34 63 60 85 79|High|Stopper
fx72|Wout Faes|76|CB|Leicester|Belgium|66 30 58 59 75 78|High|Stopper
fx73|Anwar Ali|74|CB|East Bengal|India|64 27 56 52 74 73|High|Stopper
fx74|Valentin Barco|77|LB LM LWB|Boca Juniors|Argentina|84 50 70 74 72 70|High|Wingback
fx75|Milos Kerkez|81|LB LWB|Bournemouth|Hungary|88 54 73 74 77 71|High|Wingback
fx76|Lothar Matthäus|95|CM CDM CB|Inter|Germany|89 92 93 89 93 91|High|Box-to-Box
fx77|Frank Rijkaard|94|CDM CB|Milan|Netherlands|86 77 86 87 95 92|High|Ball-Winning
fx78|Clarence Seedorf|92|CM CAM|Milan|Netherlands|84 88 93 91 79 90|High|Box-to-Box
fx79|Johan Neeskens|91|CM CDM|Barcelona|Netherlands|90 86 93 90 88 85|High|Box-to-Box
fx80|Zico|95|CAM CM|Flamengo|Brazil|86 94 96 96 47 69|Medium|Playmaker
fx81|Sócrates|93|CAM CM|Corinthians|Brazil|76 90 95 92 61 80|Medium|Playmaker
fx82|Dunga|89|CDM CM|Fiorentina|Brazil|75 69 86 82 87 90|High|Ball-Winning
fx83|Michel Platini|95|CAM CM|Juventus|France|82 94 98 95 54 70|Medium|Playmaker
fx84|Raymond Kopa|92|CAM RW|Real Madrid|France|79 86 97 95 61 76|Medium|Playmaker
fx85|Gheorghe Hagi|92|CAM LM|Galatasaray|Romania|79 85 97 91 62 72|Medium|Playmaker
fx86|Juan Román Riquelme|92|CAM|Boca Juniors|Argentina|63 85 97 94 42 70|Medium|Playmaker
fx87|Pavel Nedvěd|93|LM CM CAM|Juventus|Czechia|90 90 93 91 69 83|High|Box-to-Box
fx88|Juan Mata|88|CAM RM|Chelsea|Spain|76 86 92 89 60 71|Medium|Playmaker
fx89|Santi Cazorla|87|CM CAM|Arsenal|Spain|75 85 91 91 53 67|Medium|Playmaker
fx90|Isco|89|CAM CM|Real Madrid|Spain|77 86 92 89 56 72|Medium|Playmaker
fx91|Guti|87|CM CAM|Real Madrid|Spain|75 83 90 90 55 67|Medium|Playmaker
fx92|Xabi Prieto|83|RM CM|Real Sociedad|Spain|71 79 85 81 51 66|Medium|Playmaker
fx93|Michael Essien|90|CDM CM|Chelsea|Ghana|84 82 82 84 91 93|High|Ball-Winning
fx94|Javier Mascherano|89|CDM CB|Barcelona|Argentina|77 68 82 82 90 89|High|Ball-Winning
fx95|Fernandinho|88|CDM CM|Man City|Brazil|76 67 80 77 90 91|High|Ball-Winning
fx96|Fabinho|87|CDM|Liverpool|Brazil|70 72 84 78 90 86|High|Ball-Winning
fx97|Marco Verratti|88|CM CDM|PSG|Italy|72 65 92 94 78 68|Medium|Playmaker
fx98|Thiago Alcântara|89|CM CDM|Bayern|Spain|75 77 92 94 74 70|Medium|Playmaker
fx99|Ivan Rakitić|88|CM CAM|Barcelona|Croatia|83 84 90 82 80 87|High|Box-to-Box
fx100|Wesley Sneijder|91|CAM CM|Inter|Netherlands|81 90 95 92 56 68|Medium|Playmaker
fx101|Park Ji-sung|86|LM RM CM|Man United|South Korea|82 81 87 86 80 84|High|Box-to-Box
fx102|Michael Carrick|86|CDM CM|Man United|England|67 74 90 81 84 79|Medium|Playmaker
fx103|Bruno Guimarães|87|CM CDM|Newcastle|Brazil|83 80 88 85 83 85|High|Box-to-Box
fx104|Sandro Tonali|86|CDM CM|Newcastle|Italy|82 79 86 80 82 81|High|Box-to-Box
fx105|Ryan Gravenberch|86|CDM CM|Liverpool|Netherlands|75 65 82 76 89 88|High|Ball-Winning
fx106|Dominik Szoboszlai|85|CM CAM RM|Liverpool|Hungary|88 87 87 86 70 80|High|Box-to-Box
fx107|Enzo Fernández|85|CM CDM|Chelsea|Argentina|73 78 89 84 73 77|Medium|Playmaker
fx108|Moi Gómez|77|LM CM|Villarreal|Spain|68 69 81 80 45 58|Medium|Playmaker
fx109|Kobbie Mainoo|81|CM CDM|Man United|England|78 77 80 76 74 78|High|Box-to-Box
fx110|Arda Güler|84|CAM RW|Real Madrid|Türkiye|75 82 87 86 53 65|Medium|Playmaker
fx111|Désiré Doué|85|CAM RW LW|PSG|France|88 82 80 93 35 68|Medium|Dribbler
fx112|Warren Zaïre-Emery|83|CM CDM|PSG|France|80 78 81 79 79 77|High|Box-to-Box
fx113|João Neves|86|CM CDM|PSG|Portugal|84 80 83 85 83 83|High|Box-to-Box
fx114|Dani Olmo|86|CAM LW|Barcelona|Spain|78 81 88 85 52 66|Medium|Playmaker
fx115|Fermín López|82|CM CAM|Barcelona|Spain|80 75 79 80 73 79|High|Box-to-Box
fx116|Archie Gray|77|CM RB|Tottenham|England|75 69 73 71 69 70|High|Box-to-Box
fx117|Adam Wharton|80|CDM CM|Crystal Palace|England|70 65 85 80 76 73|Medium|Playmaker
fx118|Lewis Miley|76|CM|Newcastle|England|74 67 72 76 70 69|High|Box-to-Box
fx119|Anirudh Thapa|74|CM|Mohun Bagan|India|72 64 76 70 69 70|High|Box-to-Box
fx120|Tomáš Souček|80|CDM CM|West Ham|Czechia|72 63 78 72 82 77|High|Ball-Winning
fx121|Alfie Devine|74|CAM CM|Tottenham|England|67 72 81 72 45 57|Medium|Playmaker
fx122|Eric Cantona|92|CF ST CAM|Man United|France|85 92 91 92 48 87|Medium|Playmaker
fx123|Ruud van Nistelrooy|92|ST|Man United|Netherlands|90 97 81 89 36 88|High|Poacher
fx124|Ian Rush|90|ST|Liverpool|England|88 95 79 83 35 89|High|Poacher
fx125|Kenny Dalglish|93|CF ST CAM|Liverpool|Scotland|90 94 89 94 42 77|High|Poacher
fx126|Michael Owen|91|ST|Liverpool|England|96 91 73 89 31 65|High|Speedster
fx127|Robbie Fowler|88|ST|Liverpool|England|80 91 76 83 35 83|High|Poacher
fx128|Ian Wright|89|ST|Arsenal|England|81 91 76 80 37 88|High|Poacher
fx129|Denis Law|91|ST|Man United|Scotland|83 92 78 85 40 86|High|Poacher
fx130|George Weah|92|ST|Milan|Liberia|95 92 83 92 41 89|High|Speedster
fx131|Gabriel Batistuta|93|ST|Fiorentina|Argentina|85 97 80 85 38 92|High|Poacher
fx132|Hernán Crespo|90|ST|Lazio|Argentina|82 96 76 85 35 88|High|Poacher
fx133|Carlos Tevez|90|ST CF CAM|Man City|Argentina|87 90 82 90 53 89|High|Poacher
fx134|Adriano|91|ST|Inter|Brazil|90 97 79 87 37 96|High|Poacher
fx135|Bebeto|90|ST RW|Deportivo|Brazil|83 94 75 87 37 84|High|Poacher
fx136|Jairzinho|94|RW ST|Botafogo|Brazil|99 91 82 93 46 85|High|Speedster
fx137|Garrincha|95|RW|Botafogo|Brazil|96 90 89 99 47 76|Medium|Dribbler
fx138|Davor Šuker|90|ST|Real Madrid|Croatia|83 93 74 82 40 87|High|Poacher
fx139|Hristo Stoichkov|93|LW ST|Barcelona|Bulgaria|93 93 86 92 48 83|High|Speedster
fx140|Marc Overmars|89|LW RW|Arsenal|Netherlands|97 83 83 92 37 68|Medium|Dribbler
fx141|Alessandro Del Piero|94|CF ST CAM LW|Juventus|Italy|89 94 92 95 40 71|Medium|Dribbler
fx142|Filippo Inzaghi|89|ST|Milan|Italy|83 96 78 85 35 86|High|Poacher
fx143|Roberto Mancini|89|ST CAM|Sampdoria|Italy|78 86 95 88 58 69|Medium|Playmaker
fx144|Luca Toni|88|ST|Fiorentina|Italy|70 92 71 75 38 91|High|Poacher
fx145|Radamel Falcao|90|ST|Atlético|Colombia|84 95 78 81 38 83|High|Poacher
fx146|Alexis Sánchez|89|LW RW ST|Arsenal|Chile|91 84 86 94 40 71|Medium|Dribbler
fx147|Pierre-Emerick Aubameyang|89|ST LW|Dortmund|Gabon|96 86 81 92 43 75|High|Speedster
fx148|Roberto Firmino|88|CF ST CAM|Liverpool|Brazil|78 82 92 88 54 71|Medium|Playmaker
fx149|Riyad Mahrez|89|RW RM|Man City|Algeria|87 85 88 95 36 68|Medium|Dribbler
fx150|Pedro Rodríguez|86|RW LW RM|Barcelona|Spain|93 81 77 83 36 75|High|Speedster
fx151|Leroy Sané|87|LW RW LM|Bayern|Germany|94 81 77 87 37 79|High|Speedster
fx152|Serge Gnabry|86|RW LW|Bayern|Germany|94 86 76 89 37 75|High|Speedster
fx153|Kingsley Coman|86|LW RW|Bayern|France|95 79 81 90 38 63|High|Speedster
fx154|Nico Williams|85|LW RW LM|Athletic Club|Spain|93 84 74 87 38 73|High|Speedster
fx155|Jérémy Doku|84|LW RW|Man City|Belgium|96 75 78 93 36 71|Medium|Dribbler
fx156|Bradley Barcola|83|LW ST|PSG|France|92 82 73 85 38 72|High|Speedster
fx157|Michael Olise|87|RW CAM|Bayern|France|85 83 89 91 44 71|Medium|Dribbler
fx158|Viktor Gyökeres|87|ST|Sporting|Sweden|91 91 74 82 36 91|High|Poacher
fx159|Benjamin Šeško|83|ST|Leipzig|Slovenia|89 85 71 81 36 83|High|Poacher
fx160|Hugo Ekitiké|83|ST|Frankfurt|France|80 85 73 75 30 78|High|Poacher
fx161|Omar Marmoush|85|ST LW|Frankfurt|Egypt|94 79 79 86 37 76|High|Speedster
fx162|João Pedro|83|ST CAM|Chelsea|Brazil|80 84 73 74 31 77|High|Poacher
fx163|Kenan Yıldız|82|LW CAM|Juventus|Türkiye|86 80 80 87 33 66|Medium|Dribbler
fx164|Endrick|79|ST RW|Real Madrid|Brazil|89 81 69 83 32 75|High|Poacher
fx165|Estêvão|81|RW|Chelsea|Brazil|85 77 78 84 26 64|Medium|Dribbler
fx166|Liam Delap|78|ST|Ipswich|England|76 83 66 74 23 72|High|Poacher
fx167|Sunil Chhetri|80|ST LW|Bengaluru|India|78 85 68 72 26 77|High|Poacher
fx168|Tyler Dibling|76|RW|Southampton|England|81 71 73 81 24 56|Medium|Dribbler
fx169|Marc Guiu|75|ST|Chelsea|Spain|73 78 62 72 22 72|High|Poacher
fx170|Ansu Fati|83|LW|Barcelona|Spain|90 76 71 79 32 66|High|Speedster
`;
const openingPrice = (v: number) =>
  v >= 96
    ? 110
    : v >= 93
      ? 90
      : v >= 90
        ? 70
        : v >= 86
          ? 50
          : v >= 82
            ? 35
            : 20;
export const footballPlayers: Football[] = cards
  .trim()
  .split("\n")
  .map((line) => {
    const [
      id,
      name,
      rating,
      roles,
      clubOrEra,
      nation,
      stats,
      effort,
      playstyle,
    ] = line.split("|");
    const [pace, shooting, passing, dribbling, defending, physical] = stats
      .split(" ")
      .map(Number);
    const preferredRoles = roles.split(" "),
      first = preferredRoles[0],
      overall = Number(rating);
    if (effort !== "Low" && effort !== "Medium" && effort !== "High")
      throw Error("Invalid work rate for " + id);
    return {
      id,
      name,
      overall,
      preferredRoles,
      clubOrEra,
      nation,
      pace,
      shooting,
      passing,
      dribbling,
      defending,
      physical,
      workRate: effort,
      playstyle,
      basePrice: openingPrice(overall),
      position:
        first === "GK"
          ? "GK"
          : first.endsWith("B")
            ? "DEF"
            : first.endsWith("M")
              ? "MID"
              : "FWD",
    };
  });
