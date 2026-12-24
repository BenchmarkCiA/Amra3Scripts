// Weekly challenge pool: football trivia + logic riddles. One per line:
//   Hebrew question | English question | Hebrew answers | English answers
// The first answer is the right one (the engine shuffles). Football facts are
// historical and dated, so they can't go stale.
const FOOTBALL = `
איזו מדינה זכתה במונדיאל הראשון, ב-1930?|Which country won the first World Cup, in 1930?|אורוגוואי;ברזיל;איטליה|Uruguay;Brazil;Italy
מי זכתה במונדיאל 2022 בקטאר?|Who won the 2022 World Cup in Qatar?|ארגנטינה;צרפת;קרואטיה|Argentina;France;Croatia
מי זכתה במונדיאל 2018 ברוסיה?|Who won the 2018 World Cup in Russia?|צרפת;קרואטיה;בלגיה|France;Croatia;Belgium
מי זכתה במונדיאל 2014 בברזיל?|Who won the 2014 World Cup in Brazil?|גרמניה;ארגנטינה;הולנד|Germany;Argentina;Netherlands
מי זכתה במונדיאל 2010 בדרום אפריקה?|Who won the 2010 World Cup in South Africa?|ספרד;הולנד;גרמניה|Spain;Netherlands;Germany
באיזו תוצאה ניצחה גרמניה את ברזיל בחצי גמר מונדיאל 2014?|By what score did Germany beat Brazil in the 2014 World Cup semi-final?|7-1;4-0;5-2|7-1;4-0;5-2
כמה שחקנים יש לכל קבוצה על המגרש בתחילת משחק?|How many players does each team have on the pitch at kick-off?|11;10;12|11;10;12
כמה דקות נמשך משחק רגיל, בלי תוספות?|How many minutes is a normal match, without added time?|90;80;100|90;80;100
כמה זמן נמשכת הארכה מלאה?|How long is full extra time?|30 דקות;20 דקות;45 דקות|30 minutes;20 minutes;45 minutes
מאיזה מרחק בועטים פנדל?|How far from goal is the penalty spot?|11 מטר;9 מטר;16 מטר|11 meters;9 meters;16 meters
מה מראה השופט לשחקן שקיבל כרטיס צהוב שני?|What does the referee show after a second yellow card?|כרטיס אדום;כרטיס כחול;כלום|A red card;A blue card;Nothing
איך קוראים לשלושה שערים של אותו שחקן במשחק אחד?|What is it called when a player scores three goals in one match?|שלושער;צמד;רביעייה|A hat-trick;A brace;A four-goal haul
מאיזו מדינה הגיע פלה?|Which country was Pelé from?|ברזיל;פורטוגל;ארגנטינה|Brazil;Portugal;Argentina
בכמה מונדיאלים זכה פלה כשחקן?|How many World Cups did Pelé win as a player?|3;2;4|3;2;4
מאיזו מדינה הגיע דייגו מראדונה?|Which country was Diego Maradona from?|ארגנטינה;ברזיל;אורוגוואי|Argentina;Brazil;Uruguay
באיזה מונדיאל כבש מראדונה את שער ״יד האלוהים״?|At which World Cup did Maradona score the "Hand of God" goal?|1986;1982;1990|1986;1982;1990
באיזה מועדון שיחק ליונל מסי ברוב הקריירה שלו?|At which club did Lionel Messi spend most of his career?|ברצלונה;ריאל מדריד;פריז סן ז׳רמן|Barcelona;Real Madrid;Paris Saint-Germain
מאיזו מדינה מגיע כריסטיאנו רונאלדו?|Which country is Cristiano Ronaldo from?|פורטוגל;ספרד;ברזיל|Portugal;Spain;Brazil
עבור איזו נבחרת משחק קיליאן אמבפה?|Which national team does Kylian Mbappé play for?|צרפת;בלגיה;קמרון|France;Belgium;Cameroon
עבור איזו נבחרת משחק ארלינג הולאנד?|Which national team does Erling Haaland play for?|נורווגיה;שוודיה;דנמרק|Norway;Sweden;Denmark
מאיזו מדינה מגיע מוחמד סלאח?|Which country is Mohamed Salah from?|מצרים;מרוקו;אלג׳יריה|Egypt;Morocco;Algeria
באיזו עיר נמצא האצטדיון ״קאמפ נואו״?|In which city is the Camp Nou stadium?|ברצלונה;מדריד;סביליה|Barcelona;Madrid;Seville
איזו קבוצה משחקת ב״סנטיאגו ברנבאו״?|Which team plays at the Santiago Bernabéu?|ריאל מדריד;אתלטיקו מדריד;ולנסיה|Real Madrid;Atlético Madrid;Valencia
איזו קבוצה משחקת באצטדיון ״אנפילד״?|Which team plays at Anfield?|ליברפול;אברטון;ארסנל|Liverpool;Everton;Arsenal
איזו קבוצה משחקת ב״אולד טראפורד״?|Which team plays at Old Trafford?|מנצ׳סטר יונייטד;מנצ׳סטר סיטי;צ׳לסי|Manchester United;Manchester City;Chelsea
באיזו עיר נמצא אצטדיון ״סן סירו״?|In which city is the San Siro stadium?|מילאנו;רומא;טורינו|Milan;Rome;Turin
איזו קבוצה זכתה בפרמייר ליג ב-2016 כשאף אחד לא האמין בה?|Which team shocked everyone by winning the Premier League in 2016?|לסטר סיטי;אסטון וילה;ווסטהאם|Leicester City;Aston Villa;West Ham
איזו קבוצה אנגלית סיימה את עונת 2003/04 בלי אף הפסד בליגה?|Which English team went the whole 2003–04 league season unbeaten?|ארסנל;צ׳לסי;מנצ׳סטר יונייטד|Arsenal;Chelsea;Manchester United
מול איזו קבוצה ליברפול חזרה מפיגור 0-3 בגמר ליגת האלופות 2005?|Against whom did Liverpool come back from 3–0 down in the 2005 Champions League final?|מילאן;יובנטוס;באיירן מינכן|AC Milan;Juventus;Bayern Munich
מי זכתה ביורו 2004 בהפתעה גדולה?|Who were the surprise winners of Euro 2004?|יוון;פורטוגל;צ׳כיה|Greece;Portugal;Czech Republic
מי זכתה ביורו 2016?|Who won Euro 2016?|פורטוגל;צרפת;גרמניה|Portugal;France;Germany
מי זכתה ביורו 2020, שנערך ב-2021?|Who won Euro 2020, played in 2021?|איטליה;אנגליה;ספרד|Italy;England;Spain
מי זכתה ביורו 2024?|Who won Euro 2024?|ספרד;אנגליה;צרפת|Spain;England;France
באיזו מדינה התקיים מונדיאל 1966?|Which country hosted the 1966 World Cup?|אנגליה;צרפת;מקסיקו|England;France;Mexico
באיזה מונדיאל השתתפה נבחרת ישראל?|At which World Cup did Israel play?|1970;1982;1994|1970;1982;1994
מי כבש את השער של ישראל במונדיאל 1970?|Who scored Israel's goal at the 1970 World Cup?|מרדכי שפיגלר;אלי אוחנה;חיים רביבו|Mordechai Spiegler;Eli Ohana;Haim Revivo
איזו קבוצה ישראלית הגיעה לרבע גמר גביע אופ״א ב-2002?|Which Israeli club reached the UEFA Cup quarter-final in 2002?|הפועל תל אביב;מכבי חיפה;בית״ר ירושלים|Hapoel Tel Aviv;Maccabi Haifa;Beitar Jerusalem
באיזו מהקבוצות האנגליות האלה שיחק יוסי בניון?|Which of these English clubs did Yossi Benayoun play for?|ליברפול;לידס יונייטד;אברטון|Liverpool;Leeds United;Everton
מה זה ״תשע מזויף״?|What is a "false nine"?|חלוץ שיורד לקישור;שוער שני;מגן שלא מגן|A striker who drops into midfield;A second goalkeeper;A defender who never defends
מה זה ״פנדל פננקה״?|What is a "Panenka" penalty?|הקפצה עדינה למרכז השער;בעיטה חזקה לפינה;בעיטה מהעקב|A soft chip down the middle;A hard shot into the corner;A back-heel
באיזה חלק גוף אסור לשחקן שדה לגעת בכדור?|Which body part may an outfield player not use on the ball?|היד;הראש;החזה|The hand;The head;The chest
מה קורה כשהכדור עובר את קו האורך ויוצא?|What happens when the ball goes out over the sideline?|זריקת חוץ;קרן;בעיטת שוער|A throw-in;A corner;A goal kick
האם אפשר להיות בנבדל ישירות מזריקת חוץ?|Can you be offside directly from a throw-in?|לא;כן;רק בהארכה|No;Yes;Only in extra time
כמה נקודות מקבלים על ניצחון בליגה?|How many league points is a win worth?|3;2;1|3;2;1
מאיזו מדינה הקבוצה איאקס?|Which country is the club Ajax from?|הולנד;בלגיה;גרמניה|Netherlands;Belgium;Germany
מאיזו מדינה הקבוצה בנפיקה?|Which country is the club Benfica from?|פורטוגל;ספרד;ברזיל|Portugal;Spain;Brazil
מאיזו מדינה הקבוצה יובנטוס?|Which country is the club Juventus from?|איטליה;ספרד;צרפת|Italy;Spain;France
מאיזו מדינה הקבוצה בורוסיה דורטמונד?|Which country is the club Borussia Dortmund from?|גרמניה;אוסטריה;הולנד|Germany;Austria;Netherlands
מה הכינוי של נבחרת ברזיל?|What is the Brazil national team's nickname?|הסלסאו;התכולים;האורנג׳|Seleção;The Blues;Oranje
באיזה צבע משחקת נבחרת הולנד באופן מסורתי?|What color does the Dutch national team traditionally wear?|כתום;כחול;ירוק|Orange;Blue;Green
מי היה הקפטן של צרפת במונדיאל 1998?|Who was France's captain at the 1998 World Cup?|דידייה דשאן;זינדין זידאן;תיירי הנרי|Didier Deschamps;Zinedine Zidane;Thierry Henry
מי כבש פעמיים בנגיחה בגמר מונדיאל 1998?|Who scored two headers in the 1998 World Cup final?|זינדין זידאן;רונאלדו;תיירי הנרי|Zinedine Zidane;Ronaldo;Thierry Henry
מי הבקיע את שער הניצחון של ספרד בגמר מונדיאל 2010?|Who scored Spain's winning goal in the 2010 World Cup final?|אנדרס אינייסטה;דויד וייה;צ׳אבי|Andrés Iniesta;David Villa;Xavi
באיזו שנה הפרמייר ליג יצאה לדרך?|In which year did the Premier League begin?|1992;1982;2002|1992;1982;2002
מאיזו מדינה היה השוער לב יאשין, ״העכביש השחור״?|Which country was goalkeeper Lev Yashin, "the Black Spider", from?|ברית המועצות;איטליה;פולין|Soviet Union;Italy;Poland
איזה שחקן הולנדי מפורסם בסיבוב על שמו?|Which Dutch player has a famous turn named after him?|יוהאן קרויף;רוד חוליט;ארין רובן|Johan Cruyff;Ruud Gullit;Arjen Robben
איזה כדורגלן ברזילאי זכה בכדור הזהב ב-2005?|Which Brazilian won the Ballon d'Or in 2005?|רונאלדיניו;קאקה;ריבאלדו|Ronaldinho;Kaká;Rivaldo
מי זכה בכדור הזהב ב-2018?|Who won the Ballon d'Or in 2018?|לוקה מודריץ׳;ליונל מסי;אנטואן גריזמן|Luka Modrić;Lionel Messi;Antoine Griezmann
אילו שלוש מדינות נבחרו לארח יחד את מונדיאל 2026?|Which three countries were chosen to co-host the 2026 World Cup?|ארה״ב, קנדה ומקסיקו;ספרד, פורטוגל ומרוקו;ברזיל, ארגנטינה ואורוגוואי|USA, Canada and Mexico;Spain, Portugal and Morocco;Brazil, Argentina and Uruguay
מה השופט מוציא כדי לסמן איפה תעמוד החומה?|What does the referee use to mark where the wall must stand?|ספריי נעלם;גיר;חבל|Vanishing spray;Chalk;Rope
`;

const RIDDLES = `
לאבא של דנה יש 3 בנות: ליאת, מיכל ו...?|Dana's father has 3 daughters: Liat, Michal and...?|דנה;נועה;אי אפשר לדעת|Dana;Noa;Can't know
מחוץ לחדר סגור יש 3 מתגים, ובתוכו נורה ישנה אחת. מותר להיכנס רק פעם אחת כדי לגלות איזה מתג מדליק אותה. מה חוץ מהאור יכול לעזור?|There are 3 switches outside a closed room with one old bulb inside. You may enter only once to find out which switch works it. What besides light can help you?|החום של הנורה;הצבע של הנורה;הגודל של הנורה|The heat of the bulb;The color of the bulb;The size of the bulb
עקפתם במרוץ את מי שבמקום השני. באיזה מקום אתם עכשיו?|In a race you overtake the runner in second place. What place are you in now?|שני;ראשון;שלישי|Second;First;Third
כותבים את כל המספרים מ-1 עד 100. כמה פעמים כותבים את הספרה 9?|You write all the numbers from 1 to 100. How many times do you write the digit 9?|20;10;19|20;10;19
חלזון מטפס 3 מטר ביום ומחליק 2 מטר בלילה. ביום כמה הוא יגיע לראש קיר של 5 מטר?|A snail climbs 3 m each day and slips 2 m each night. On which day does it reach the top of a 5 m wall?|ביום השלישי;ביום החמישי;ביום הרביעי|Day 3;Day 5;Day 4
מחבט וכדור עולים יחד 110 ₪. המחבט יקר מהכדור ב-100 ₪. כמה עולה הכדור?|A bat and a ball cost 110 ₪ together. The bat costs 100 ₪ more than the ball. How much is the ball?|5 ₪;10 ₪;15 ₪|5 ₪;10 ₪;15 ₪
5 מכונות מייצרות 5 כדורים ב-5 דקות. תוך כמה דקות 100 מכונות ייצרו 100 כדורים?|5 machines make 5 balls in 5 minutes. How many minutes do 100 machines need for 100 balls?|5;100;20|5;100;20
צמחי מים מכפילים את השטח שלהם כל יום ומכסים אגם תוך 30 יום. ביום כמה הם כיסו חצי אגם?|Water plants double in area every day and cover a lake in 30 days. On which day was it half covered?|29;15;25|29;15;25
מה כבד יותר: קילו נוצות או קילו ברזל?|Which is heavier: a kilo of feathers or a kilo of iron?|שניהם שווים;ברזל;נוצות|They're equal;Iron;Feathers
בכמה חודשים בשנה יש לפחות 28 ימים?|How many months of the year have at least 28 days?|בכל ה-12;באחד;בשישה|All 12;One;Six
רופא נתן לכם 3 כדורים, אחד כל חצי שעה. לקחתם את הראשון עכשיו. בעוד כמה זמן תיקחו את האחרון?|A doctor gives you 3 pills to take, one every half hour. You take the first one now. How long until you take the last one?|שעה;שעה וחצי;שעתיים|One hour;An hour and a half;Two hours
רון גבוה מגל. גל גבוה מתום. מי הכי נמוך?|Ron is taller than Gal. Gal is taller than Tom. Who is shortest?|תום;גל;רון|Tom;Gal;Ron
יום אחרי מחר הוא יום שלישי. איזה יום היום?|The day after tomorrow is Tuesday. What day is today?|ראשון;שני;שבת|Sunday;Monday;Saturday
אתמול היה יום חמישי. מה יהיה היום בעוד שבוע?|Yesterday was Thursday. What day will it be a week from today?|שישי;חמישי;שבת|Friday;Thursday;Saturday
המספר הבא: 2, 6, 12, 20, 30, ?|Next number: 2, 6, 12, 20, 30, ?|42;40;36|42;40;36
המספר הבא: 1, 4, 9, 16, 25, ?|Next number: 1, 4, 9, 16, 25, ?|36;35;49|36;35;49
המספר הבא: 2, 3, 5, 7, 11, 13, ?|Next number: 2, 3, 5, 7, 11, 13, ?|17;15;19|17;15;19
המספר הבא: 100, 50, 52, 26, 28, 14, ?|Next number: 100, 50, 52, 26, 28, 14, ?|16;7;12|16;7;12
4 חברים נפגשו וכל אחד לחץ יד לכל אחד מהאחרים פעם אחת. כמה לחיצות יד היו?|4 friends met and each shook hands once with every other. How many handshakes were there?|6;12;8|6;12;8
כמה משחקים צריך כדי לקבוע אלופה בטורניר נוק-אאוט של 16 קבוצות?|How many matches does a 16-team knockout tournament need to find a champion?|15;16;8|15;16;8
במגירה גרביים שחורות ולבנות מעורבבות בחושך. כמה גרביים צריך להוציא כדי שבטוח יהיה זוג באותו צבע?|A dark drawer has black and white socks. How many must you take to be sure of a matching pair?|3;2;4|3;2;4
לחוואי היו 17 כבשים. כולן חוץ מ-9 ברחו. כמה נשארו?|A farmer had 17 sheep. All but 9 ran away. How many are left?|9;8;17|9;8;17
ציפור אחת על עץ ראתה 3 ציפורים מצטרפות ו-2 עפות. כמה יש על העץ?|One bird sits in a tree. 3 join and 2 fly off. How many are in the tree?|2;1;4|2;1;4
אמא בת 40 והבת בת 10. בעוד כמה שנים אמא תהיה בדיוק פי 2 מגיל הבת?|A mother is 40 and her daughter 10. In how many years will the mother be exactly twice her age?|20;10;30|20;10;30
אם כל בלופ הוא בליפ, וכל בליפ הוא בלאפ, האם כל בלופ הוא בלאפ?|If every Bloop is a Blip and every Blip is a Blap, is every Bloop a Blap?|כן;לא;אי אפשר לדעת|Yes;No;Can't know
כל הכלבים אוהבים עצמות. רקס אוהב עצמות. האם רקס בטוח כלב?|All dogs like bones. Rex likes bones. Is Rex definitely a dog?|לא, אי אפשר לדעת;כן;הוא בטוח חתול|No, we can't know;Yes;He's definitely a cat
מה הולך ונהיה גדול יותר ככל שלוקחים ממנו?|What gets bigger the more you take away from it?|בור;הר;כדור שלג|A hole;A mountain;A snowball
מה נרטב יותר ככל שהוא מייבש?|What gets wetter the more it dries?|מגבת;שמש;מטרייה|A towel;The sun;An umbrella
מה יש לו שיניים אבל הוא לא נושך?|What has teeth but doesn't bite?|מסרק;כריש;מברשת צבע|A comb;A shark;A paintbrush
מה יש לו צוואר אבל אין לו ראש?|What has a neck but no head?|בקבוק;ג׳ירפה;כובע|A bottle;A giraffe;A hat
מה אפשר לשבור, אבל אי אפשר להחזיק ביד?|What can you break but never hold in your hand?|הבטחה;כוס;צלחת|A promise;A glass;A plate
מה שייך לכם, אבל אחרים משתמשים בו יותר מכם?|What belongs to you but others use it more?|השם שלכם;הטלפון שלכם;הנעליים שלכם|Your name;Your phone;Your shoes
מה עולה ואף פעם לא יורד?|What goes up and never comes down?|הגיל;מעלית;כדור|Your age;An elevator;A ball
יש לי ערים בלי בתים ונהרות בלי מים. מה אני?|I have cities without houses and rivers without water. What am I?|מפה;מדבר;חלום|A map;A desert;A dream
בונים קובייה מלאה של 3 על 3 על 3 מקוביות קטנות. כמה קוביות קטנות יש בה, כולל זו שמוסתרת במרכז?|You build a solid 3×3×3 cube from small cubes. How many small cubes are in it, counting the hidden one in the center?|27;26;24|27;26;24
כמה ריבועים יש בלוח של 2 על 2, כולל הגדול?|How many squares are in a 2×2 grid, counting the big one?|5;4;6|5;4;6
השעה 3:00 בדיוק. מה הזווית בין המחוגים?|It is exactly 3:00. What is the angle between the clock's hands?|90 מעלות;60 מעלות;45 מעלות|90 degrees;60 degrees;45 degrees
השעה 6:00 בדיוק. מה הזווית בין המחוגים?|It is exactly 6:00. What is the angle between the clock's hands?|180 מעלות;90 מעלות;120 מעלות|180 degrees;90 degrees;120 degrees
בקוביית משחק רגילה 6 נמצא למעלה. איזה מספר למטה?|A normal die shows 6 on top. What number is on the bottom?|1;5;3|1;5;3
מה הסכום של כל המספרים מ-1 עד 10?|What is the sum of the numbers from 1 to 10?|55;45;50|55;45;50
מטילים שני מטבעות. מה הסיכוי לקבל פעמיים ״עץ״?|You flip two coins. What is the chance of two heads?|1/4;1/2;1/3|1/4;1/2;1/3
זרקתם מטבע הוגן 5 פעמים וכולן ״עץ״. מה הסיכוי ל״עץ״ בפעם הבאה?|A fair coin lands heads 5 times in a row. What is the chance of heads next?|חצי;פחות מחצי;יותר מחצי|One half;Less than half;More than half
ל-3 חתולים לוקח 3 דקות לתפוס 3 עכברים. כמה חתולים צריך כדי לתפוס 100 עכברים ב-100 דקות?|3 cats catch 3 mice in 3 minutes. How many cats are needed to catch 100 mice in 100 minutes?|3;100;33|3;100;33
קוד סודי: כל אות באנגלית הופכת לאות שאחריה. CAT נכתב DBU. איך כותבים DOG?|Secret code: each letter becomes the next one. CAT is DBU. How is DOG written?|EPH;CNF;FQI|EPH;CNF;FQI
אם 1=3, 2=3, 3=5, 4=4 לפי מספר האותיות באנגלית (one, two, three, four), כמה שווה 5?|If 1=3, 2=3, 3=5, 4=4 by the number of letters in the English word (one, two, three, four), what is 5?|4;5;6|4;5;6
איזה מהמספרים האלה הוא לא מספר כפול עצמו: 16, 36, 50, 64?|Which of these is not a number times itself: 16, 36, 50, 64?|50;16;36|50;16;36
מה יוצא דופן: ריבוע, משולש, עיגול, מלבן?|Which is the odd one out: square, triangle, circle, rectangle?|עיגול, אין לו צלעות;ריבוע, יש לו 5 צלעות;מלבן, אין לו פינות|Circle, it has no sides;Square, it has 5 sides;Rectangle, it has no corners
בלי לחשב הכול: הספרה האחרונה של 5×7×9×11 היא?|Without working it all out: what is the last digit of 5×7×9×11?|5;0;3|5;0;3
בבניין 10 קומות גרים 2 אנשים בקומה 1, ובכל קומה כפול מהקודמת. על איזה כפתור במעלית לוחצים הכי הרבה?|In a 10-floor building 2 people live on floor 1 and each floor has double the one below. Which elevator button is pressed most?|קומת הכניסה;קומה 10;קומה 5|The entrance floor;Floor 10;Floor 5
2 אבות ו-2 בנים דגו כל אחד דג אחד, ובסך הכול היו 3 דגים. איך זה ייתכן?|2 fathers and 2 sons each caught one fish, but there were only 3 fish. How?|סבא, אבא ונכד;דג אחד ברח;הם שיקרו|Grandfather, father and grandson;One fish escaped;They lied
יש לכם כד של 5 ליטר וכד של 3 ליטר. ממלאים את הגדול ושופכים ממנו לקטן עד שהוא מלא. כמה נשאר בגדול?|You have a 5-liter and a 3-liter jug. Fill the big one and pour into the small one until it is full. How much is left in the big one?|2 ליטר;3 ליטר;ליטר אחד|2 liters;3 liters;1 liter
חותכים מוט ל-4 חלקים. כמה חיתוכים צריך?|You cut a pole into 4 pieces. How many cuts?|3;4;5|3;4;5
בין עמוד לעמוד יש 10 מטר ויש 5 עמודים בשורה. מה המרחק מהראשון לאחרון?|Posts stand 10 m apart and there are 5 in a row. How far from the first to the last?|40 מטר;50 מטר;45 מטר|40 meters;50 meters;45 meters
מספר דו-ספרתי שסכום הספרות שלו 9 והוא קטן ב-9 מהמספר ההפוך לו. מה המספר?|A two-digit number has digits that add to 9 and is 9 less than its reverse. What is it?|45;36;54|45;36;54
איזה מספר גדול פי 3 מהחצי של 8?|Which number is 3 times half of 8?|12;24;16|12;24;16
אחד מ-8 מטבעות הוא מזויף וקל יותר. מה מספר השקילות הקטן ביותר במאזני כפות שתמיד יספיק כדי למצוא אותו?|One of 8 coins is fake and lighter. What is the smallest number of weighings on a balance that is always enough to find it?|2;4;7|2;4;7
אדם מביט בתמונה ואומר: ״אין לי אחים, אבל אבא של האיש הזה הוא הבן של אבא שלי״. מי בתמונה?|A man looks at a photo and says: "I have no brothers, but this man's father is my father's son." Who is in the photo?|הבן שלו;הוא עצמו;אבא שלו|His son;Himself;His father
מבין שלושה שליחים אחד תמיד משקר ושניים תמיד דוברי אמת. א׳ אומר: ״ב׳ הוא השקרן״. ב׳ אומר: ״ג׳ הוא השקרן״. ג׳ אומר: ״אני דובר אמת״. מי השקרן?|Of three messengers exactly one always lies and two always tell the truth. A says "B is the liar". B says "C is the liar". C says "I tell the truth". Who is the liar?|ב׳;א׳;ג׳|B;A;C
בכיתה 30 תלמידים. 18 אוהבים כדורגל, 15 כדורסל ו-5 את שניהם. כמה לא אוהבים אף אחד?|In a class of 30, 18 like football, 15 like basketball and 5 like both. How many like neither?|2;7;3|2;7;3
איזה מספר, כשמכפילים אותו בכל מספר שהוא, נותן תמיד את עצמו?|Which number, multiplied by anything, always gives itself back?|0;1;10|0;1;10
`;

export interface TriviaItem {
  key: string;
  he: string;
  en: string;
  choicesHe: string[]; // first is correct
  choicesEn: string[];
}

const parse = (block: string, prefix: string): TriviaItem[] =>
  block.trim().split('\n').map((line, i) => {
    const [he, en, a, b] = line.split('|');
    return { key: `k:${prefix}${i + 1}`, he, en, choicesHe: a.split(';'), choicesEn: b.split(';') };
  });

export const footballTrivia = parse(FOOTBALL, 'f');
export const riddles = parse(RIDDLES, 'r');
