import { clamp, random, type Football, type Cricket } from "../types";

// Compact peak-era cards. Archetypes supply the supporting game attributes.
// Each row is name | overall | roles | club | nation | profile.
const football = `
Dida|91|GK|Milan|Brazil|keeper
Júlio César|90|GK|Inter|Brazil|keeper
Cláudio Taffarel|88|GK|Parma|Brazil|keeper
Víctor Valdés|88|GK|Barcelona|Spain|sweep
Pepe Reina|86|GK|Liverpool|Spain|sweep
Hugo Lloris|89|GK|Tottenham|France|sweep
Fabien Barthez|87|GK|Marseille|France|sweep
René Higuita|83|GK|Atlético Nacional|Colombia|sweep
Chilavert|89|GK|Vélez|Paraguay|keeper
Keylor Navas|90|GK|Real Madrid|Costa Rica|keeper
Jens Lehmann|87|GK|Arsenal|Germany|sweep
Wojciech Szczęsny|87|GK|Juventus|Poland|keeper
Unai Simón|85|GK|Athletic Club|Spain|sweep
Yann Sommer|88|GK|Inter|Switzerland|keeper
Giorgi Mamardashvili|84|GK|Valencia|Georgia|keeper
Tim Howard|83|GK|Everton|USA|keeper
Jordan Pickford|84|GK|Everton|England|sweep
Guglielmo Vicario|83|GK|Tottenham|Italy|keeper
Aaron Ramsdale|79|GK|Arsenal|England|keeper
Matt Turner|76|GK|New England|USA|keeper
Gurpreet Singh Sandhu|75|GK|Bengaluru|India|keeper
Dean Henderson|80|GK|Crystal Palace|England|keeper
Santiago Cañizares|87|GK|Valencia|Spain|keeper
Walter Zenga|91|GK|Inter|Italy|keeper
Gaetano Scirea|94|CB CDM|Juventus|Italy|anchor
Alessandro Costacurta|90|CB LB|Milan|Italy|stop
Jaap Stam|93|CB|Man United|Netherlands|stop
Sol Campbell|91|CB|Arsenal|England|stop
Tony Adams|90|CB|Arsenal|England|stop
Ricardo Carvalho|90|CB|Chelsea|Portugal|stop
Pepe|91|CB|Real Madrid|Portugal|stop
Mats Hummels|90|CB|Dortmund|Germany|anchor
Raphaël Varane|90|CB|Real Madrid|France|stop
Lúcio|91|CB|Inter|Brazil|stop
Diego Godín|91|CB|Atlético|Uruguay|stop
Walter Samuel|89|CB|Inter|Argentina|stop
Leonardo Bonucci|88|CB|Juventus|Italy|anchor
Andrea Barzagli|88|CB|Juventus|Italy|stop
Gary Neville|85|RB|Man United|England|back
Javier Zanetti|94|RB LB CDM|Inter|Argentina|back
Maicon|91|RB RM|Inter|Brazil|back
Carlos Alberto|94|RB CB|Santos|Brazil|back
Djalma Santos|92|RB|Palmeiras|Brazil|back
Bixente Lizarazu|89|LB|Bayern|France|back
Giacinto Facchetti|93|LB LM|Inter|Italy|back
Andreas Brehme|91|LB RB|Inter|Germany|back
Denis Irwin|88|LB RB|Man United|Ireland|back
John Arne Riise|85|LB LM|Liverpool|Norway|back
Leighton Baines|85|LB|Everton|England|back
Luke Shaw|84|LB CB|Man United|England|back
Ben White|85|RB CB|Arsenal|England|back
Jurriën Timber|85|RB LB CB|Arsenal|Netherlands|back
Riccardo Calafiori|83|LB CB|Arsenal|Italy|back
Micky van de Ven|85|CB LB|Tottenham|Netherlands|stop
Pedro Porro|84|RB RM|Tottenham|Spain|back
Malo Gusto|82|RB|Chelsea|France|back
Levi Colwill|82|CB LB|Chelsea|England|stop
Alejandro Balde|85|LB LM|Barcelona|Spain|back
Pau Cubarsí|85|CB|Barcelona|Spain|anchor
Piero Hincapié|84|CB LB|Leverkusen|Ecuador|stop
Jonathan Tah|85|CB|Leverkusen|Germany|stop
Willian Pacho|85|CB|PSG|Ecuador|stop
Nico Schlotterbeck|85|CB|Dortmund|Germany|stop
Kim Min-jae|86|CB|Napoli|South Korea|stop
Alessandro Bastoni|89|CB|Inter|Italy|anchor
Gleison Bremer|86|CB|Juventus|Brazil|stop
Kieran Trippier|86|RB RM|Newcastle|England|back
Lewis Hall|80|LB|Newcastle|England|back
Tino Livramento|81|RB LB|Newcastle|England|back
Conor Bradley|79|RB|Liverpool|Northern Ireland|back
Rico Lewis|79|RB CDM|Man City|England|back
Jarrad Branthwaite|80|CB|Everton|England|stop
Wout Faes|76|CB|Leicester|Belgium|stop
Anwar Ali|74|CB|East Bengal|India|stop
Valentin Barco|77|LB LM|Boca Juniors|Argentina|back
Milos Kerkez|81|LB|Bournemouth|Hungary|back
Lothar Matthäus|96|CM CDM CB|Inter|Germany|runner
Frank Rijkaard|94|CDM CB|Milan|Netherlands|anchor
Clarence Seedorf|92|CM CAM|Milan|Netherlands|runner
Johan Neeskens|91|CM CDM|Barcelona|Netherlands|runner
Zico|95|CAM CM|Flamengo|Brazil|creator
Sócrates|93|CAM CM|Corinthians|Brazil|creator
Dunga|89|CDM CM|Fiorentina|Brazil|anchor
Michel Platini|96|CAM CM|Juventus|France|creator
Raymond Kopa|92|CAM RW|Real Madrid|France|creator
Gheorghe Hagi|92|CAM LM|Galatasaray|Romania|creator
Juan Román Riquelme|91|CAM|Boca Juniors|Argentina|creator
Pavel Nedvěd|93|LM CM CAM|Juventus|Czechia|runner
Juan Mata|88|CAM RM|Chelsea|Spain|creator
Santi Cazorla|87|CM CAM|Arsenal|Spain|creator
Isco|89|CAM CM|Real Madrid|Spain|creator
Guti|87|CM CAM|Real Madrid|Spain|creator
Xabi Prieto|83|RM CM|Real Sociedad|Spain|creator
Michael Essien|90|CDM CM|Chelsea|Ghana|anchor
Javier Mascherano|89|CDM CB|Barcelona|Argentina|anchor
Fernandinho|88|CDM CM|Man City|Brazil|anchor
Fabinho|87|CDM|Liverpool|Brazil|anchor
Marco Verratti|88|CM CDM|PSG|Italy|creator
Thiago Alcântara|89|CM CDM|Bayern|Spain|creator
Ivan Rakitić|88|CM CAM|Barcelona|Croatia|runner
Wesley Sneijder|92|CAM CM|Inter|Netherlands|creator
Park Ji-sung|86|LM RM CM|Man United|South Korea|runner
Michael Carrick|86|CDM CM|Man United|England|creator
Bruno Guimarães|87|CM CDM|Newcastle|Brazil|runner
Sandro Tonali|86|CDM CM|Newcastle|Italy|runner
Ryan Gravenberch|86|CDM CM|Liverpool|Netherlands|anchor
Dominik Szoboszlai|85|CM CAM RM|Liverpool|Hungary|runner
Enzo Fernández|85|CM CDM|Chelsea|Argentina|creator
Moi Gómez|77|LM CM|Villarreal|Spain|creator
Kobbie Mainoo|81|CM CDM|Man United|England|runner
Arda Güler|84|CAM RW|Real Madrid|Türkiye|creator
Désiré Doué|85|CAM RW LW|PSG|France|dribble
Warren Zaïre-Emery|83|CM CDM|PSG|France|runner
João Neves|86|CM CDM|PSG|Portugal|runner
Dani Olmo|86|CAM LW|Barcelona|Spain|creator
Fermín López|82|CM CAM|Barcelona|Spain|runner
Archie Gray|77|CM RB|Tottenham|England|runner
Adam Wharton|80|CDM CM|Crystal Palace|England|creator
Lewis Miley|76|CM|Newcastle|England|runner
Anirudh Thapa|74|CM|Mohun Bagan|India|runner
Tomáš Souček|80|CDM CM|West Ham|Czechia|anchor
Alfie Devine|74|CAM CM|Tottenham|England|creator
Eric Cantona|92|ST CAM|Man United|France|creator
Ruud van Nistelrooy|92|ST|Man United|Netherlands|finish
Ian Rush|90|ST|Liverpool|England|finish
Kenny Dalglish|93|ST CAM|Liverpool|Scotland|finish
Michael Owen|90|ST|Liverpool|England|speed
Robbie Fowler|88|ST|Liverpool|England|finish
Ian Wright|89|ST|Arsenal|England|finish
Denis Law|91|ST|Man United|Scotland|finish
George Weah|92|ST|Milan|Liberia|speed
Gabriel Batistuta|93|ST|Fiorentina|Argentina|finish
Hernán Crespo|90|ST|Lazio|Argentina|finish
Carlos Tevez|90|ST CAM|Man City|Argentina|finish
Adriano|92|ST|Inter|Brazil|finish
Bebeto|90|ST RW|Deportivo|Brazil|finish
Jairzinho|94|RW ST|Botafogo|Brazil|speed
Garrincha|96|RW|Botafogo|Brazil|dribble
Davor Šuker|90|ST|Real Madrid|Croatia|finish
Hristo Stoichkov|93|LW ST|Barcelona|Bulgaria|speed
Marc Overmars|89|LW RW|Arsenal|Netherlands|dribble
Alessandro Del Piero|93|ST LW CAM|Juventus|Italy|dribble
Filippo Inzaghi|89|ST|Milan|Italy|finish
Roberto Mancini|89|ST CAM|Sampdoria|Italy|creator
Luca Toni|88|ST|Fiorentina|Italy|finish
Radamel Falcao|90|ST|Atlético|Colombia|finish
Alexis Sánchez|89|LW RW ST|Arsenal|Chile|dribble
Pierre-Emerick Aubameyang|89|ST LW|Dortmund|Gabon|speed
Roberto Firmino|88|ST CAM|Liverpool|Brazil|creator
Riyad Mahrez|89|RW|Man City|Algeria|dribble
Pedro Rodríguez|86|RW LW|Barcelona|Spain|speed
Leroy Sané|87|LW RW|Bayern|Germany|speed
Serge Gnabry|86|RW LW|Bayern|Germany|speed
Kingsley Coman|86|LW RW|Bayern|France|speed
Nico Williams|85|LW RW|Athletic Club|Spain|speed
Jérémy Doku|84|LW RW|Man City|Belgium|dribble
Bradley Barcola|84|LW ST|PSG|France|speed
Michael Olise|87|RW CAM|Bayern|France|dribble
Viktor Gyökeres|87|ST|Sporting|Sweden|finish
Benjamin Šeško|83|ST|Leipzig|Slovenia|finish
Hugo Ekitiké|83|ST|Frankfurt|France|finish
Omar Marmoush|85|ST LW|Frankfurt|Egypt|speed
João Pedro|83|ST CAM|Chelsea|Brazil|finish
Kenan Yıldız|82|LW CAM|Juventus|Türkiye|dribble
Endrick|79|ST RW|Real Madrid|Brazil|finish
Estêvão|80|RW|Chelsea|Brazil|dribble
Liam Delap|78|ST|Ipswich|England|finish
Sunil Chhetri|80|ST LW|Bengaluru|India|finish
Tyler Dibling|76|RW|Southampton|England|dribble
Marc Guiu|75|ST|Chelsea|Spain|finish
Ansu Fati|80|LW|Barcelona|Spain|speed
`;
const profiles: Record<string, [Football["workRate"], string, ...number[]]> = {
  keeper: ["Medium", "Shot-Stopper", -45, -69, -25, -45, 0, -9],
  sweep: ["Medium", "Sweeper", -30, -66, -10, -37, -1, -10],
  stop: ["High", "Stopper", -12, -46, -16, -20, 2, 0],
  back: ["High", "Wingback", 4, -25, -5, -4, -3, -9],
  anchor: ["High", "Ball-Winning", -11, -20, -5, -10, 0, 0],
  runner: ["High", "Box-to-Box", -4, -7, -1, -3, -6, -4],
  creator: ["Medium", "Playmaker", -10, -5, 4, 1, -31, -17],
  speed: ["High", "Speedster", 7, -3, -9, 0, -49, -11],
  dribble: ["Medium", "Dribbler", 2, -5, -4, 5, -51, -18],
  finish: ["High", "Poacher", -5, 4, -13, -6, -53, -4],
};
const price = (v: number) =>
  v >= 96
    ? 110
    : v >= 93
      ? 90
      : v >= 89
        ? 70
        : v >= 85
          ? 50
          : v >= 81
            ? 35
            : 20;
export const extraFootball: Football[] = football
  .trim()
  .split("\n")
  .map((row, i) => {
    const [name, value, roles, clubOrEra, nation, profile] = row.split("|"),
      overall = +value,
      preferredRoles = roles.split(" "),
      r = preferredRoles[0];
    const [workRate, playstyle, ...offsets] = profiles[profile];
    const rng = random(Math.imul(i + 1, 2654435761));
    const [pace, shooting, passing, dribbling, defending, physical] =
      offsets.map((n) =>
        clamp(overall + n + Math.floor(rng() * 7) - 3, 15, 99),
      );
    return {
      id: "fx" + i,
      name,
      overall,
      preferredRoles,
      clubOrEra,
      nation,
      workRate,
      playstyle,
      pace,
      shooting,
      passing,
      dribbling,
      defending,
      physical,
      basePrice: price(overall),
      position:
        r === "GK"
          ? "GK"
          : r.endsWith("B")
            ? "DEF"
            : r.endsWith("M")
              ? "MID"
              : "FWD",
    };
  });
// Country headers, followed by name | rating | hand, role, bowling style | specialty.
const cricket = `
India
Shikhar Dhawan|89|LB|Opener
Ajinkya Rahane|82|RB|Anchor
Murali Vijay|81|RB|Opener
Robin Uthappa|85|RW|Opener
Ambati Rayudu|84|RB|Anchor
Yusuf Pathan|87|RAS|Finisher
Dinesh Mongia|76|LAS|Anchor
Manish Pandey|80|RB|Anchor
Nitish Rana|81|LB|Power Hitter
Devdutt Padikkal|78|LB|Opener
Prithvi Shaw|80|RB|Opener
Ruturaj Gaikwad|87|RB|Opener
Sai Sudharsan|86|LB|Anchor
Rajat Patidar|85|RB|Power Hitter
Vaibhav Suryavanshi|84|LB|Opener
Ayush Mhatre|78|RB|Opener
Priyansh Arya|81|LB|Opener
Shashank Singh|82|RB|Finisher
Ashutosh Sharma|80|RB|Finisher
Nehal Wadhera|79|LB|Power Hitter
Shivam Dube|85|LAP|Power Hitter
Venkatesh Iyer|82|LAP|Opener
Krunal Pandya|84|LAS|Strike Spinner
Nitish Kumar Reddy|80|RAP|Power Hitter
Riyan Parag|82|RAS|Power Hitter
Rahul Tewatia|82|LAS|Finisher
Ravi Shastri|83|RAS|Opener
Sunil Gavaskar|83|RB|Opener
Mohammad Azharuddin|85|RB|Anchor
VVS Laxman|77|RB|Anchor
Mohinder Amarnath|82|RAP|Anchor
Naman Dhir|78|RB|Finisher
Jitesh Sharma|80|RW|Finisher
Dhruv Jurel|80|RW|Finisher
Wriddhiman Saha|81|RW|Opener
Parthiv Patel|79|LW|Opener
Piyush Chawla|83|LXS|Strike Spinner
Amit Mishra|85|RXS|Strike Spinner
Pragyan Ojha|81|LXS|Strike Spinner
Rahul Chahar|80|RXS|Strike Spinner
Shreyas Gopal|77|RXS|Strike Spinner
Sandeep Sharma|84|RXP|Powerplay Swing
Mohit Sharma|81|RXP|Death Bowler
Harshal Patel|84|RXP|Death Bowler
Deepak Chahar|83|RXP|Powerplay Swing
T Natarajan|84|LXP|Death Bowler
Prasidh Krishna|82|RXP|Powerplay Swing
Mayank Yadav|80|RXP|Powerplay Swing
Umran Malik|77|RXP|Powerplay Swing
Khaleel Ahmed|78|RXP|Powerplay Swing
Avesh Khan|79|RXP|Death Bowler
Akash Deep|78|RXP|Powerplay Swing
Ishant Sharma|81|RXP|Powerplay Swing
Ashish Nehra|84|RXP|Death Bowler
RP Singh|83|RXP|Powerplay Swing
Sreesanth|79|RXP|Powerplay Swing
Ajit Agarkar|80|RXP|Death Bowler
Australia
Michael Clarke|84|RB|Anchor
Damien Martyn|85|RB|Anchor
Mark Waugh|88|RB|Opener
Steve Waugh|85|RAP|Finisher
Michael Bevan|90|LB|Finisher
Brad Hodge|88|RB|Finisher
Cameron White|84|RB|Power Hitter
Chris Lynn|88|RB|Opener
Jake Fraser-McGurk|80|RB|Opener
Matt Short|82|RAS|Opener
Marcus Harris|76|LB|Opener
Travis Birt|77|LB|Power Hitter
Josh Philippe|79|RW|Opener
Matthew Wade|85|LW|Finisher
Brad Haddin|84|RW|Opener
Ben McDermott|81|RW|Opener
Daniel Christian|84|RAP|Finisher
James Faulkner|87|RAP|Death Bowler
Ashton Agar|80|LAS|Strike Spinner
Brad Hogg|85|LXS|Mystery Spin
Xavier Doherty|76|RXS|Strike Spinner
Nathan Ellis|85|RXP|Death Bowler
Mitchell Johnson|89|LXP|Powerplay Swing
Shaun Tait|85|RXP|Death Bowler
Dirk Nannes|84|RXP|Powerplay Swing
Jason Gillespie|86|RXP|Powerplay Swing
Dennis Lillee|92|RXP|Powerplay Swing
Jeff Thomson|88|RXP|Death Bowler
England
Ben Duckett|84|LB|Opener
Jacob Bethell|81|LAS|Power Hitter
Will Jacks|84|RAS|Opener
Liam Dawson|81|RAS|Strike Spinner
Tom Banton|80|RW|Opener
Jamie Smith|82|RW|Power Hitter
Craig Kieswetter|82|RW|Opener
Paul Collingwood|85|RAP|Finisher
Marcus Trescothick|87|LB|Opener
Ian Botham|91|RAP|Power Hitter
Graeme Swann|85|RXS|Strike Spinner
Rehan Ahmed|78|RXS|Mystery Spin
Saqib Mahmood|78|RXP|Death Bowler
Chris Jordan|83|RXP|Death Bowler
Tymal Mills|82|RXP|Death Bowler
Steven Finn|80|RXP|Powerplay Swing
South Africa
Gary Kirsten|86|LB|Opener
Rassie van der Dussen|84|RB|Anchor
Reeza Hendricks|82|RB|Opener
Tristan Stubbs|87|RB|Finisher
Donovan Ferreira|79|RW|Finisher
Mark Boucher|85|RW|Finisher
JP Duminy|85|LAS|Finisher
Albie Morkel|87|LAP|Finisher
Lance Klusener|92|LAP|Finisher
Chris Morris|86|RAP|Death Bowler
Vernon Philander|82|RXP|Powerplay Swing
Morné Morkel|87|LXP|Powerplay Swing
Allan Donald|93|RXP|Death Bowler
Lungi Ngidi|82|RXP|Death Bowler
Keshav Maharaj|84|RXS|Strike Spinner
New Zealand
Nathan Astle|87|RB|Opener
Stephen Fleming|84|LB|Anchor
Colin Munro|87|LB|Opener
Jesse Ryder|84|LB|Opener
Mark Chapman|81|LB|Finisher
Tim Seifert|84|RW|Opener
Tom Latham|80|LW|Anchor
Corey Anderson|85|LAP|Power Hitter
Colin de Grandhomme|84|RAP|Finisher
Richard Hadlee|93|LAP|Powerplay Swing
Jacob Oram|85|LAP|Finisher
Matt Henry|85|RXP|Powerplay Swing
Adam Milne|81|RXP|Death Bowler
Mitchell McClenaghan|82|LXP|Death Bowler
Pakistan
Mohammad Yousuf|84|RB|Anchor
Salman Ali Agha|81|RAS|Anchor
Saim Ayub|84|LAS|Opener
Iftikhar Ahmed|81|RAS|Finisher
Asif Ali|79|RB|Finisher
Kamran Akmal|84|RW|Opener
Sarfaraz Ahmed|81|RW|Anchor
Moin Khan|83|RW|Finisher
Imad Wasim|86|LAS|Strike Spinner
Azhar Mahmood|84|RAP|Finisher
Saqlain Mushtaq|92|RXS|Mystery Spin
Abdul Qadir|89|RXS|Strike Spinner
Mohammad Asif|88|LXP|Powerplay Swing
Hasan Ali|82|RXP|Death Bowler
Sohail Tanvir|85|LXP|Powerplay Swing
West Indies
Clive Lloyd|89|LB|Finisher
Gordon Greenidge|90|RB|Opener
Desmond Haynes|87|RB|Opener
Brandon King|81|RB|Opener
Lendl Simmons|85|RB|Opener
Johnson Charles|82|RW|Opener
Andre Fletcher|81|RW|Opener
Ramnaresh Sarwan|82|RB|Anchor
Garfield Sobers|96|LAP|Power Hitter
Darren Sammy|84|RAP|Finisher
Romario Shepherd|84|RAP|Finisher
Kemar Roach|82|RXP|Powerplay Swing
Ravi Rampaul|82|LXP|Powerplay Swing
Michael Holding|92|RXP|Powerplay Swing
Joel Garner|93|RXP|Death Bowler
Andy Roberts|90|RXP|Death Bowler
Sri Lanka
Pathum Nissanka|85|RB|Opener
Marvan Atapattu|80|RB|Anchor
Arjuna Ranatunga|82|LB|Finisher
Dinesh Chandimal|80|RW|Anchor
Dasun Shanaka|82|RAP|Finisher
Ajantha Mendis|89|RXS|Mystery Spin
Rangana Herath|85|LXS|Strike Spinner
Nuwan Kulasekara|84|RXP|Powerplay Swing
Dushmantha Chameera|80|RXP|Death Bowler
Afghanistan
Hazratullah Zazai|81|LB|Opener
Najibullah Zadran|82|LB|Finisher
Karim Janat|77|RAP|Finisher
Gulbadin Naib|80|RAP|Finisher
Bangladesh
Mahmudullah|82|RAS|Finisher
Soumya Sarkar|79|LAP|Opener
Taskin Ahmed|83|LXP|Powerplay Swing
Mashrafe Mortaza|82|RXP|Powerplay Swing
Ireland
Paul Stirling|85|RAS|Opener
Kevin O'Brien|84|RAP|Power Hitter
Josh Little|80|RXP|Death Bowler
Netherlands
Ryan ten Doeschate|87|RAP|Finisher
Bas de Leede|79|RAP|Power Hitter
Zimbabwe
Heath Streak|86|RAP|Powerplay Swing
Brendan Taylor|83|RW|Anchor
USA
Aaron Jones|77|RB|Power Hitter
Saurabh Netravalkar|80|RXP|Powerplay Swing
Nepal
Sandeep Lamichhane|81|RXS|Strike Spinner
`;
function buildCricket() {
  let country = "";
  const cards: Cricket[] = [];
  for (const row of cricket.trim().split("\n")) {
    if (!row.includes("|")) {
      country = row;
      continue;
    }
    const [name, value, code, specialty] = row.split("|"),
      overall = +value,
      i = cards.length;
    const role = ({ B: "BAT", A: "AR", W: "WK", X: "BOWL" } as const)[
      code[1] as "B" | "A" | "W" | "X"
    ];
    const bowlingType =
      code[2] === "S" ? "Spin" : code[2] === "P" ? "Pace" : "None";
    const rng = random(Math.imul(i + 1, 2654435761));
    const jitter = () => Math.floor(rng() * 9) - 4;
    const bat = role === "BOWL" ? -21 : role === "AR" ? -4 : 0;
    const power = specialty === "Finisher" || specialty === "Power Hitter";
    cards.push({
      id: "cx" + i,
      name,
      country,
      overall,
      role,
      bowlingType,
      specialty,
      battingStyle: code[0] === "L" ? "LHB" : "RHB",
      basePrice: price(overall),
      battingAvg: Math.max(
        5,
        overall -
          51 +
          bat +
          jitter() +
          (specialty === "Anchor" ? 6 : power ? -4 : 0),
      ),
      strikeRate:
        2 * overall -
        30 +
        bat * 2 +
        jitter() +
        (power ? 14 : specialty === "Anchor" ? -10 : 0),
      wicketThreat:
        bowlingType === "None"
          ? 0
          : clamp(overall + jitter() - (role === "AR" ? 9 : 0), 50, 99),
      bowlingEconomy:
        bowlingType === "None"
          ? 0
          : +(
              7.6 +
              (86 - overall) * 0.08 +
              jitter() * 0.09 +
              (role === "AR" ? 0.55 : 0)
            ).toFixed(1),
      clutchRating: clamp(overall + jitter(), 60, 99),
    });
  }
  return cards;
}
export const extraCricket = buildCricket();
