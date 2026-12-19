import { clamp, random, type Cricket } from "../types";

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
