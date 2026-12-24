// Vocabulary by level. One line per word:
//   word | Hebrew | part of speech | topic | sentence with the [answer] | two wrong words for the sentence
// The wrong words must make the sentence clearly wrong, so only one choice fits.
// Part of speech "g" = grammar item: sentence question only, no translation.
const L1 = `
apple|תפוח|n|food|He ate a red [apple].|chair,river
bread|לחם|n|food|She baked fresh [bread].|doors,water
milk|חלב|n|food|Cats like to drink [milk].|shoes,trees
water|מים|n|food|I am thirsty. Can I have some [water]?|sand,paper
dog|כלב|n|animals|My [dog] barks at the mailman.|fish,table
bird|ציפור|n|animals|The [bird] flew out of the tree.|horse,cow
fish|דג|n|animals|A [fish] lives in water.|cat,lion
sun|שמש|n|nature|The [sun] shines during the day.|moon,book
moon|ירח|n|nature|We saw the full [moon] last night.|breakfast,sun
tree|עץ|n|nature|Green leaves grow on the [tree].|car,spoon
flower|פרח|n|nature|She smelled the pretty [flower].|window,number
house|בית|n|home|Our [house] has three bedrooms.|pencil,apple
door|דלת|n|home|Please close the [door].|floor,milk
window|חלון|n|home|I looked out of the [window].|soup,bed
chair|כיסא|n|home|Sit down on this [chair].|knife,rain
table|שולחן|n|home|Put the plates on the [table].|cloud,song
book|ספר|n|school|I am reading a good [book].|fork,sandwich
teacher|מורה|n|people|Our [teacher] gave us homework.|baby,pencil
friend|חבר|n|people|I play with my best [friend].|floor,homework
family|משפחה|n|people|There are five people in my [family].|bag,egg
car|מכונית|n|travel|My dad drives a blue [car].|sofa,pizza
school|בית ספר|n|school|We learn math with our teacher at [school].|bed,sea
rain|גשם|n|nature|Take an umbrella, there is a lot of [rain].|sugar,music
snow|שלג|n|nature|We made a man out of white [snow].|rain,wind
night|לילה|n|time|The stars come out at [night].|noon,lunch
morning|בוקר|n|time|The sun comes up in the [morning].|evening,kitchen
happy|שמח|adj|feelings|She smiled because she was [happy].|angry,sad
sad|עצוב|adj|feelings|He is [sad] because his dog is sick.|happy,funny
hungry|רעב|adj|feelings|I am very [hungry]. I want to eat!|full,tall
tired|עייף|adj|feelings|He went to sleep because he was [tired].|awake,tall
big|גדול|adj|size|An elephant is a very [big] animal.|small,short
small|קטן|adj|size|A mouse is a [small] animal.|huge,tall
hot|חם|adj|weather|Careful, the soup is very [hot]!|sleepy,slow
cold|קר|adj|weather|Wear a coat, it is [cold] outside.|hot,sunny
fast|מהיר|adj|qualities|The race car is very [fast].|slow,sweet
slow|איטי|adj|qualities|The old turtle is very [slow].|fast,cloudy
run|לרוץ|v|actions|I can [run] very fast.|sleep,sit
eat|לאכול|v|actions|We [eat] dinner at seven.|drink,wear
drink|לשתות|v|actions|I [drink] orange juice every day.|eat,read
sleep|לישון|v|actions|Babies [sleep] in a crib.|cook,drive
read|לקרוא|v|mind|I [read] a story before bed.|eat,wash
write|לכתוב|v|mind|Please [write] your name on the page.|drink,open
is|-|g|g|My brother [is] ten years old.|are,am
are|-|g|g|They [are] my friends.|is,am
am|-|g|g|I [am] in the fifth grade.|is,are
has|-|g|g|She [has] a new bike.|have,having
she|-|g|g|This is Dana. [She] is my sister.|He,They
under|-|g|g|The cat is sleeping [under] the table.|between,into
can|-|g|g|Fish [can] swim.|is,has
an|-|g|g|I want [an] orange, please.|a,two
`;

const L2 = `
kitchen|מטבח|n|home|Dad is cooking in the [kitchen].|bathroom,library
bathroom|חדר אמבטיה|n|home|There is a toilet and a shower in the [bathroom].|street,kitchen
garden|גינה|n|home|We grow tomatoes in the [garden].|bedroom,office
umbrella|מטרייה|n|objects|It's raining, take an [umbrella].|onion,orange
glasses|משקפיים|n|objects|Grandpa needs his [glasses] to read.|gloves,socks
scissors|מספריים|n|objects|Cut the paper with [scissors].|socks,spoons
wallet|ארנק|n|objects|He took out his [wallet] and paid for the pizza.|pillow,shoe
key|מפתח|n|objects|I can't open the door without a [key].|cake,hat
clock|שעון|n|objects|The [clock] on the wall says five.|picture,lamp
bridge|גשר|n|travel|We crossed the river on a [bridge].|desk,plate
airport|שדה תעופה|n|travel|The plane landed at the [airport].|library,bakery
station|תחנה|n|travel|The train stopped at the [station].|kitchen,bathroom
ticket|כרטיס|n|travel|You need a [ticket] to get on the train.|pillow,window
map|מפה|n|travel|We used a [map] to find the way.|spoon,blanket
island|אי|n|nature|An [island] has water all around it.|elevator,office
desert|מדבר|n|nature|It almost never rains in the [desert].|forest,lake
forest|יער|n|nature|Many tall trees grow in the [forest].|ocean,desert
cloud|ענן|n|nature|A big gray [cloud] covered the sun.|road,shark
butterfly|פרפר|n|animals|A caterpillar turns into a [butterfly].|puppy,chicken
monkey|קוף|n|animals|The [monkey] climbed the tree and ate a banana.|shark,whale
farmer|חקלאי|n|people|The [farmer] milks the cows every morning.|pilot,dentist
doctor|רופא|n|people|When I was sick, I went to the [doctor].|driver,baker
nurse|אחות (בבית חולים)|n|people|The [nurse] at the hospital took my temperature.|waiter,farmer
neighbor|שכן|n|people|A person who lives next door to you is your [neighbor].|teacher,cousin
grandmother|סבתא|n|people|My mother's mother is my [grandmother].|aunt,sister
cousin|בן דוד|n|people|My uncle's son is my [cousin].|brother,father
breakfast|ארוחת בוקר|n|food|I eat cereal for [breakfast].|homework,midnight
vegetable|ירק|n|food|A carrot is a [vegetable].|fruit,drink
cheese|גבינה|n|food|[Cheese] is made from milk.|Bread,Juice
sugar|סוכר|n|food|This tea is not sweet, add some [sugar].|salt,ice
winter|חורף|n|time|Snow falls in the [winter].|summer,kitchen
summer|קיץ|n|time|It is very hot in the [summer].|winter,fridge
yesterday|אתמול|adv|time|[Yesterday] we went to the zoo.|Tomorrow,Soon
tomorrow|מחר|adv|time|I will see you [tomorrow].|yesterday,last week
always|תמיד|adv|time|The sun [always] rises in the east.|never,sometimes
never|אף פעם לא|adv|time|He hates fish, so he [never] eats it.|always,often
together|ביחד|adv|manner|We did the project [together], all four of us.|alone,never
question|שאלה|n|school|The teacher answered my [question].|pencil,door
answer|תשובה|n|school|Do you know the [answer] to this question?|weather,color
homework|שיעורי בית|n|school|I do my [homework] after school.|teacher,classroom
expensive|יקר|adj|qualities|This phone costs a lot. It is very [expensive].|cheap,free
cheap|זול|adj|qualities|The pencil cost only two shekels. It was [cheap].|expensive,hungry
heavy|כבד|adj|size|I can't lift this box. It is too [heavy].|light,empty
empty|ריק|adj|size|There is nothing in the box. It is [empty].|full,busy
loud|רועש|adj|qualities|Turn down the music, it's too [loud].|quiet,soft
quiet|שקט|adj|qualities|Please be [quiet], the baby is sleeping.|noisy,loud
clean|נקי|adj|qualities|I washed my hands and now they are [clean].|dirty,broken
dirty|מלוכלך|adj|qualities|His shoes are [dirty] from the mud.|clean,new
brave|אמיץ|adj|character|She is very [brave]. She isn't afraid of anything.|scared,shy
funny|מצחיק|adj|character|Everyone laughed because the joke was very [funny].|boring,sad
angry|כועס|adj|feelings|Mom was [angry] because I broke her vase.|glad,thirsty
scared|מפוחד|adj|feelings|The little boy was [scared] of the dark.|proud,hungry
thirsty|צמא|adj|feelings|I was very [thirsty], so I drank three cups of water.|hungry,full
beautiful|יפה|adj|looks|Take a photo of this [beautiful] sunset!|ugly,hungry
young|צעיר|adj|age|She is only two. She is very [young].|old,tall
open|לפתוח|v|actions|Please [open] the window, it's hot in here.|close,wear
buy|לקנות|v|money|I want to [buy] a new game at the store.|eat,sleep
sell|למכור|v|money|They [sell] fruit at the market.|sing,wear
swim|לשחות|v|sport|I [swim] in the pool every summer.|fly,drive
climb|לטפס|v|sport|Monkeys can [climb] trees.|drive,cook
jump|לקפוץ|v|sport|Kangaroos can [jump] very far.|fly,read
listen|להקשיב|v|mind|[Listen] to this song!|Look,Eat
speak|לדבר|v|mind|Do you [speak] English?|wear,look
learn|ללמוד|v|mind|We [learn] new words in class.|drive,wash
help|לעזור|v|social|Can you [help] me carry this heavy bag?|forget,sleep
wait|לחכות|v|actions|Please [wait] for me, I'm almost ready.|leave,forget
wash|לשטוף|v|actions|[Wash] your hands before you eat.|Eat,Lose
smile|לחייך|v|feelings|Say "cheese" and [smile] for the photo!|cry,sneeze
laugh|לצחוק|v|feelings|That joke is so funny, it makes me [laugh].|sleep,sneeze
forget|לשכוח|v|mind|Don't [forget] your lunch box at home again!|remember,drink
went|-|g|g|Yesterday we [went] to the park.|go,goes
saw|-|g|g|I [saw] a great movie last night.|see,sees
does|-|g|g|She [does] her homework every day.|do,doing
playing|-|g|g|The kids are [playing] outside now.|play,plays
don't|-|g|g|I [don't] like onions.|doesn't,isn't
doesn't|-|g|g|He [doesn't] eat meat.|don't,aren't
their|-|g|g|The kids put on [their] coats.|they,them
bigger|-|g|g|A horse is [bigger] than a dog.|big,biggest
between|-|g|g|The bank is [between] the school and the park.|into,during
because|-|g|g|I stayed home [because] I was sick.|but,or
`;

const L3 = `
journey|מסע|n|travel|The [journey] from London to Sydney takes almost a day.|kitchen,sentence
luggage|מזוודות וכבודה|n|travel|We packed our [luggage] before the flight.|traffic,weather
passenger|נוסע|n|travel|Every [passenger] on the bus must wear a seat belt.|suitcase,station
traffic|תנועה (בכביש)|n|travel|There were so many cars that we got stuck in [traffic].|luggage,furniture
entrance|כניסה|n|travel|We met at the [entrance] and went inside together.|ceiling,blanket
neighborhood|שכונה|n|places|There is a new playground in our [neighborhood].|toothbrush,suitcase
village|כפר|n|places|Only two hundred people live in this small [village].|bottle,elevator
castle|טירה|n|places|The king and queen lived in a huge stone [castle].|tent,suitcase
library|ספרייה|n|places|I borrowed two books from the [library].|pharmacy,bakery
hospital|בית חולים|n|places|The ambulance rushed the sick man to the [hospital].|stadium,museum
weather|מזג אוויר|n|nature|What's the [weather] like today? Sunny?|luggage,recipe
storm|סערה|n|nature|The [storm] knocked down trees and cut the power.|breeze,sunset
earth|כדור הארץ|n|nature|We live on planet [Earth].|Mars,Jupiter
shadow|צל|n|nature|On a sunny day my [shadow] follows me on the ground.|echo,voice
wing|כנף|n|animals|The bird hurt its [wing] and couldn't fly.|tooth,trunk
tail|זנב|n|animals|The dog wagged its [tail].|nose,wing
insect|חרק|n|animals|An ant is an [insect].|elephant,eagle
shoulder|כתף|n|body|He carried the bag on his [shoulder].|tongue,eyelash
stomach|בטן|n|body|I ate too much and now my [stomach] hurts.|elbow,ankle
knee|ברך|n|body|She fell off her bike and hurt her [knee].|hair,shadow
health|בריאות|n|body|Exercise is good for your [health].|shoes,luggage
medicine|תרופה|n|body|Take this [medicine] twice a day until you feel better.|fever,illness
advice|עצה|n|mind|She gave me good [advice] about the test.|weather,furniture
idea|רעיון|n|mind|I have a great [idea] for a birthday present!|fever,pocket
mistake|טעות|n|mind|I made a [mistake] in question three.|homework,noise
secret|סוד|n|mind|Don't tell anyone, it's a [secret].|newspaper,parade
dream|חלום|n|mind|While I was sleeping, I had a strange [dream].|exam,race
truth|אמת|n|mind|He didn't lie. He told the [truth].|lie,shadow
memory|זיכרון|n|mind|Thanks to her good [memory], she never forgets a name.|appetite,balance
language|שפה|n|school|Spanish is a beautiful [language].|country,passport
subject|מקצוע לימוד|n|school|My favorite [subject] at school is art.|teacher,locker
exam|מבחן|n|school|I studied all week for the math [exam].|holiday,picnic
winner|מנצח|n|sport|The [winner] got a gold medal.|loser,crowd
team|קבוצה|n|sport|There are eleven players on a football [team].|ball,goal
goal|שער, גול|n|sport|He scored a [goal] in the last minute.|whistle,team
prize|פרס|n|sport|She won first [prize] in the contest.|mistake,problem
recipe|מתכון|n|food|Follow the [recipe] to bake the cake.|receipt,menu
meal|ארוחה|n|food|Dinner is my favorite [meal] of the day.|kitchen,season
dessert|קינוח|n|food|We had ice cream for [dessert].|furniture,desert
gift|מתנה|n|objects|He wrapped the [gift] in colorful paper.|cloud,noise
blanket|שמיכה|n|objects|I was cold, so I took another [blanket].|ladder,mirror
mirror|מראה|n|objects|She looked at herself in the [mirror].|carpet,blanket
pocket|כיס|n|objects|He put the coins in his [pocket].|shoulder,elbow
tool|כלי עבודה|n|objects|A hammer is a useful [tool].|vegetable,meal
fence|גדר|n|home|The dog jumped over the garden [fence].|ceiling,basement
ceiling|תקרה|n|home|The lamp hangs from the [ceiling].|floor,carpet
furniture|רהיטים|n|home|Tables and beds are [furniture].|clothes,food
century|מאה שנים|n|time|One hundred years is a [century].|decade,season
future|עתיד|n|time|In the [future], maybe cars will fly.|past,yesterday
holiday|חג, חופשה|n|time|The schools are closed for the summer [holiday].|exam,lesson
careful|זהיר|adj|character|Be [careful], the floor is wet!|careless,angry
lazy|עצלן|adj|character|He is too [lazy] to get up and clean his room.|active,hardworking
polite|מנומס|adj|character|It is [polite] to say "please" and "thank you".|rude,loud
honest|ישר, כן|adj|character|An [honest] person never lies or steals.|unkind,evil
shy|ביישן|adj|character|The [shy] girl was afraid to talk to new people.|friendly,brave
clever|חכם|adj|character|What a [clever] idea! You solved the riddle in one minute.|stupid,tasty
patient|סבלני|adj|character|Be [patient], the food will be ready in ten minutes.|hurried,impatient
proud|גאה|adj|feelings|Her parents were very [proud] of her when she won.|ashamed,bored
nervous|לחוץ|adj|feelings|My hands are shaking. I'm so [nervous] about the test!|bored,calm
bored|משועמם|adj|feelings|There was nothing to do and I was [bored].|excited,busy
excited|נרגש|adj|feelings|The kids were so [excited] about the trip that they couldn't sleep.|bored,lonely
lonely|בודד|adj|feelings|He had no friends there and felt [lonely].|popular,crowded
surprised|מופתע|adj|feelings|I was [surprised] because I didn't expect the party.|bored,certain
dangerous|מסוכן|adj|qualities|It is [dangerous] to play on the road.|safe,healthy
safe|בטוח|adj|qualities|Wear a helmet to stay [safe] on your bike.|dangerous,late
famous|מפורסם|adj|qualities|Everyone in the world knows this [famous] singer.|unknown,secret
strange|מוזר|adj|qualities|I heard a [strange] noise and didn't know what it was.|familiar,normal
useful|שימושי|adj|qualities|A flashlight is [useful] when it's dark.|useless,delicious
broken|שבור|adj|qualities|The clock is [broken]. It doesn't work.|perfect,tasty
fresh|טרי|adj|qualities|These vegetables are [fresh]. We picked them this morning.|rotten,old
deep|עמוק|adj|size|I can't touch the bottom of the pool, the water is too [deep].|shallow,dry
wide|רחב|adj|size|The river is too [wide] to jump over.|narrow,short
delicious|טעים|adj|qualities|This cake is [delicious]! Can I have more?|disgusting,awful
comfortable|נוח|adj|qualities|This soft sofa is so [comfortable].|painful,hungry
healthy|בריא|adj|qualities|Fruit and vegetables are [healthy] food.|harmful,lazy
choose|לבחור|v|mind|You can [choose] one of these three colors.|arrive,smile
believe|להאמין|v|mind|I don't [believe] you. You're joking!|arrive,borrow
remember|לזכור|v|mind|I can't [remember] his name.|arrive,listen
understand|להבין|v|mind|I don't [understand]. Can you explain again?|arrive,borrow
decide|להחליט|v|mind|I can't [decide] which shirt to wear.|wear,arrive
borrow|לשאול (לקחת בהשאלה)|v|money|Can I [borrow] your pen? I'll give it back.|lend,sell
spend|להוציא (כסף)|v|money|Don't [spend] all your money on candy.|save,earn
save|לחסוך, להציל|v|money|I [save] money every month to buy a bike.|waste,lose
build|לבנות|v|actions|They want to [build] a new school here.|melt,swallow
carry|לשאת|v|actions|Can you [carry] this bag for me?|swim,melt
throw|לזרוק|v|actions|[Throw] the ball to me and I'll catch it.|Drink,Melt
catch|לתפוס|v|actions|Throw the ball and I'll [catch] it.|wear,spell
hide|להתחבא, להסתיר|v|actions|Let's [hide] behind the tree so no one sees us.|melt,shine
fix|לתקן|v|actions|My bike is broken. Can you [fix] it?|break,ride
follow|לעקוב, ללכת אחרי|v|actions|The ducklings [follow] their mother everywhere.|draw,cook
arrive|להגיע|v|travel|The train will [arrive] at six o'clock.|borrow,wear
travel|לטייל, לנסוע|v|travel|I'd like to [travel] around the world.|build,wear
invite|להזמין (אורח)|v|social|I want to [invite] ten friends to my party.|deliver,borrow
promise|להבטיח|v|social|I [promise] to call you tomorrow.|deny,borrow
share|לחלוק, לשתף|v|social|[Share] your snack with your sister, there's enough for two.|Throw,Lose
win|לנצח|v|sport|If we [win] this game, we get the cup.|lose,watch
practice|להתאמן|v|sport|You have to [practice] every day to play the piano well.|forget,avoid
whisper|ללחוש|v|social|In the library we [whisper] so we don't disturb anyone.|scream,shout
usually|בדרך כלל|adv|time|I [usually] wake up at seven, but today I woke up at nine.|yesterday,tomorrow
suddenly|פתאום|adv|time|We were sleeping when [suddenly] the phone rang.|slowly,usually
quickly|במהירות|adv|manner|He ran [quickly] to catch the bus.|slowly,lazily
bought|-|g|g|Last week I [bought] a new shirt.|buy,buys
taught|-|g|g|Ms. Levi [taught] us English last year.|teach,teaching
was|-|g|g|I [was] at home last night.|were,am
were|-|g|g|We [were] very tired yesterday.|was,is
best|-|g|g|She is the [best] player in the whole world.|better,good
more|-|g|g|This book is [more] interesting than that one.|most,much
will|-|g|g|Tomorrow it [will] rain.|was,did
many|-|g|g|How [many] apples do you need?|much,long
much|-|g|g|How [much] water do you drink every day?|many,few
didn't|-|g|g|I [didn't] see him yesterday.|don't,wasn't
herself|-|g|g|She made the cake by [herself].|himself,her
who|-|g|g|The boy [who] lives next door is my friend.|which,where
`;

const L4 = `
adventure|הרפתקה|n|travel|Crossing the jungle was the biggest [adventure] of her life.|receipt,sidewalk
destination|יעד|n|travel|After six hours of driving we reached our [destination].|departure,passport
crowd|קהל, המון|n|people|A huge [crowd] filled the stadium.|ceiling,opinion
stranger|אדם זר|n|people|Don't get into a car with a [stranger].|relative,parent
customer|לקוח|n|people|The shop owner helped every [customer] find the right size.|shelf,receipt
citizen|אזרח|n|people|Every [citizen] over eighteen can vote.|baby,building
ancestor|אב קדמון|n|people|My [ancestor] came to this country two hundred years ago.|grandson,neighborhood
audience|קהל צופים|n|people|The [audience] clapped at the end of the play.|stage,script
environment|סביבה|n|nature|Recycling helps protect the [environment].|equipment,entertainment
drought|בצורת|n|nature|There was no rain for a year, and the [drought] killed the crops.|flood,harvest
flood|שיטפון|n|nature|After days of rain, a [flood] filled the streets with water.|drought,fire
volcano|הר געש|n|nature|Hot lava came out of the [volcano].|waterfall,valley
earthquake|רעידת אדמה|n|nature|The [earthquake] shook all the buildings.|rainbow,sunrise
surface|משטח, פני השטח|n|nature|Leaves were floating on the [surface] of the lake.|depth,flavor
creature|יצור|n|animals|A giant squid is a strange sea [creature].|feature,harbor
prey|טרף|n|animals|The lion hunts its [prey] at night.|cage,predator
knowledge|ידע|n|mind|Reading gives you a lot of [knowledge].|appetite,luggage
opinion|דעה|n|mind|In my [opinion], pizza is better than pasta.|fact,recipe
decision|החלטה|n|mind|It was a hard [decision], but in the end I chose the blue one.|weather,invention
solution|פתרון|n|mind|We finally found a [solution] to the problem.|question,mistake
experience|ניסיון, חוויה|n|mind|He has ten years of [experience] as a pilot.|distance,altitude
imagination|דמיון|n|mind|Writers need a good [imagination] to invent stories.|temperature,signature
curiosity|סקרנות|n|mind|Her [curiosity] made her ask questions about everything.|laziness,silence
courage|אומץ|n|character|It takes [courage] to speak in front of a big crowd.|fear,luggage
effort|מאמץ|n|character|With a little more [effort], you can pass the test.|laziness,noise
freedom|חופש|n|society|The prisoners dreamed of [freedom] and a life outside the walls.|punishment,handcuffs
government|ממשלה|n|society|The [government] decided to build new roads.|orchestra,audience
law|חוק|n|society|Stealing is against the [law].|wall,weather
peace|שלום|n|society|After years of war, the two countries finally made [peace].|noise,soldiers
education|חינוך|n|society|Schools give children an [education].|allergy,invitation
invention|המצאה|n|science|The telephone was an important [invention].|holiday,tradition
experiment|ניסוי|n|science|In science class we did an [experiment] with magnets.|excuse,election
discovery|תגלית|n|science|The [discovery] of penicillin saved millions of lives.|cost,shortage
temperature|טמפרטורה|n|science|Water freezes at a [temperature] of zero degrees.|weight,distance
machine|מכונה|n|science|A washing [machine] cleans your clothes.|recipe,river
disease|מחלה|n|body|This vaccine protects you from a dangerous [disease].|cure,victory
wound|פצע|n|body|The nurse put a bandage on his [wound].|haircut,breath
breath|נשימה|n|body|Take a deep [breath] before you dive.|step,nap
muscle|שריר|n|body|Lifting weights makes your [muscles] stronger.|eyelashes,shoes
salary|משכורת|n|money|She gets her [salary] at the end of every month.|breakfast,birthday
debt|חוב|n|money|He borrowed too much money and now he is in [debt].|profit,space
bargain|מציאה|n|money|Only ten shekels for these shoes? What a [bargain]!|disaster,storm
victory|ניצחון|n|sport|The fans celebrated the team's [victory].|defeat,injury
opponent|יריב|n|sport|He shook hands with his [opponent] before the match.|whistle,trophy
coach|מאמן|n|sport|Our [coach] taught us a new way to pass the ball.|whistle,scoreboard
skill|מיומנות|n|sport|Dribbling is an important [skill] in basketball.|court,referee
obstacle|מכשול|n|sport|The horse jumped over every [obstacle].|medal,ribbon
strength|כוח|n|body|He doesn't have the [strength] to lift that rock.|weakness,weather
reason|סיבה|n|mind|What is the [reason] you were late?|result,season
result|תוצאה|n|mind|She trained hard, and as a [result] she won.|cause,accident
purpose|מטרה, כוונה|n|mind|It wasn't an accident, he did it on [purpose].|mistake,chance
chance|סיכוי, הזדמנות|n|mind|Give me one more [chance], I'll do better.|change,risk
ancient|עתיק|adj|time|The pyramids are [ancient]. They are over 4,000 years old.|modern,recent
modern|מודרני|adj|time|This [modern] kitchen has all the newest machines.|ancient,prehistoric
recent|מהזמן האחרון|adj|time|This is a [recent] photo, I took it last week.|ancient,distant
generous|נדיב|adj|character|My [generous] uncle always gives us presents.|stingy,selfish
selfish|אנוכי|adj|character|He never shares. He is so [selfish].|generous,caring
stubborn|עקשן|adj|character|She is [stubborn] and never changes her mind.|flexible,easygoing
confident|בטוח בעצמו|adj|character|She practiced a lot, so she felt [confident] on stage.|insecure,terrified
responsible|אחראי|adj|character|A [responsible] babysitter never leaves the baby alone.|careless,forgetful
creative|יצירתי|adj|character|He is very [creative]. He writes songs and paints.|ordinary,dull
grateful|אסיר תודה|adj|feelings|I am so [grateful] for your help. Thank you!|ungrateful,jealous
jealous|קנאי|adj|feelings|He was [jealous] of his brother's new bike and wanted one too.|ashamed,afraid
embarrassed|נבוך|adj|feelings|I felt [embarrassed] when I called my teacher "Mom".|heroic,relaxed
disappointed|מאוכזב|adj|feelings|We were [disappointed] when the trip was canceled.|delighted,thrilled
exhausted|מותש|adj|feelings|After running a marathon she was [exhausted].|energetic,rested
curious|סקרן|adj|character|She is very [curious] and asks questions about everything.|uninterested,bored
necessary|הכרחי|adj|qualities|Water is [necessary] for life.|useless,optional
ordinary|רגיל|adj|qualities|Nothing special happened. It was an [ordinary] day.|extraordinary,amazing
huge|עצום|adj|size|A blue whale is a [huge] animal.|tiny,narrow
tiny|זעיר|adj|size|An ant is a [tiny] insect.|giant,heavy
narrow|צר|adj|size|The street is so [narrow] that two cars can't pass.|wide,broad
sharp|חד|adj|qualities|Be careful, that knife is very [sharp].|blunt,fluffy
smooth|חלק|adj|qualities|The ice was as [smooth] as glass.|rough,bumpy
fragile|שביר|adj|qualities|Careful with the glass vase, it's [fragile].|unbreakable,edible
valuable|יקר ערך|adj|qualities|This old painting is [valuable]. It's worth a million dollars.|worthless,cheap
frozen|קפוא|adj|weather|We skated on the [frozen] lake.|boiling,melted
silent|דומם, שקט|adj|qualities|The room was completely [silent]. Nobody said a word.|noisy,loud
improve|להשתפר, לשפר|v|mind|If you read more, your English will [improve].|disappear,shrink
explain|להסביר|v|mind|Can you [explain] how this game works?|apologize,arrive
imagine|לדמיין|v|mind|Close your eyes and [imagine] you are on a beach.|erase,deliver
notice|להבחין|v|mind|Did you [notice] that she got a haircut?|persuade,arrange
compare|להשוות|v|mind|[Compare] the two pictures and find the differences.|Destroy,Swallow
realize|להבין פתאום|v|mind|I didn't [realize] it was so late until I saw the clock.|invite,repair
discover|לגלות|v|science|Scientists hope to [discover] life on other planets.|forget,cancel
invent|להמציא|v|science|Did Edison [invent] the first telephone, or was it Bell?|arrive,swallow
protect|להגן|v|social|Sunscreen helps [protect] your skin from the sun.|burn,harm
encourage|לעודד|v|social|Good friends [encourage] you when things are hard.|ignore,insult
apologize|להתנצל|v|social|You were wrong, so you should [apologize] to her.|congratulate,brag
argue|להתווכח|v|social|My brothers always [argue] because they both want the remote control.|agree,relax
complain|להתלונן|v|social|The food was cold, so we went to [complain] to the waiter.|praise,thank
convince|לשכנע|v|social|I tried to [convince] my parents to get a dog.|prevent,punish
refuse|לסרב|v|social|I [refuse] to eat that! It smells terrible.|agree,offer
succeed|להצליח|v|actions|If you work hard, you will [succeed].|fail,quit
avoid|להימנע|v|actions|Take another road to [avoid] the traffic jam.|enjoy,join
destroy|להרוס|v|actions|The fire could [destroy] the whole building.|repair,protect
repair|לתקן, לשפץ|v|actions|The mechanic will [repair] the car by tomorrow.|damage,crash
gather|לאסוף, להתאסף|v|actions|We [gather] around the fire to tell stories.|freeze,vanish
escape|לברוח|v|actions|The prisoner tried to [escape] through a tunnel.|arrest,stay
deliver|למסור, לשלוח|v|actions|They will [deliver] the pizza to your door.|digest,burn
celebrate|לחגוג|v|social|We [celebrate] my birthday with a big party.|ignore,cancel
increase|להגדיל, לגדול|v|science|If you press here, the volume will [increase] and get louder.|decrease,disappear
measure|למדוד|v|science|Use a ruler to [measure] the line.|erase,sharpen
although|למרות ש|conj|g|[Although] it was raining, we went for a walk.|Because,So
instead|במקום|adv|manner|There was no juice, so I drank water [instead].|already,although
probably|כנראה|adv|manner|The sky is gray. It will [probably] rain.|never,hardly
rarely|לעיתים רחוקות|adv|time|He lives far away, so we [rarely] see him.|constantly,always
been|-|g|g|Have you ever [been] to Paris?|be,was
written|-|g|g|This letter was [written] in 1950.|wrote,writing
have|-|g|g|I [have] lived here since 2015.|has,am
since|-|g|g|She has worked here [since] January.|for,ago
for|-|g|g|We have known each other [for] ten years.|since,ago
while|-|g|g|He fell asleep [while] he was watching TV.|during,until
if|-|g|g|What will you do [if] it rains tomorrow?|although,but
fewer|-|g|g|There are [fewer] cars on the road at night.|less,least
whose|-|g|g|[Whose] bag is this? It's Dana's.|Who's,Whom
interesting|-|g|g|I couldn't stop reading. The book was very [interesting].|interested,interest
to|-|g|g|I'm looking forward [to] the holiday.|for,at
too|-|g|g|It's [too] cold to swim today.|enough,to
`;

const L5 = `
achievement|הישג|n|mind|Winning the Nobel Prize is a great [achievement].|failure,disaster
ambition|שאיפה|n|mind|Her [ambition] is to become an astronaut.|nationality,reflection
awareness|מודעות|n|mind|The campaign raises [awareness] of road safety.|darkness,thickness
consequence|תוצאה, השלכה|n|mind|Losing his license was a [consequence] of driving too fast.|cause,celebration
evidence|ראיות|n|society|The police found [evidence] that he was guilty.|silence,patience
justice|צדק|n|society|The family wanted [justice], so they went to court.|appetite,gravity
equality|שוויון|n|society|They fought for [equality] so everyone would have the same rights.|jealousy,cruelty
poverty|עוני|n|society|Many families live in [poverty] and can't buy enough food.|luxury,wealth
wealth|עושר|n|society|The king's [wealth] included gold and ten palaces.|poverty,debt
responsibility|אחריות|n|society|Feeding the dog is your [responsibility].|coincidence,nationality
violence|אלימות|n|society|The film isn't for kids because it contains [violence].|kindness,scenery
warning|אזהרה|n|society|The sign was a [warning] about dangerous waves.|reward,compliment
threat|איום|n|society|Pollution is a serious [threat] to sea animals.|treat,benefit
influence|השפעה|n|society|Her teacher had a strong [influence] on her choice of career.|luggage,distance
habit|הרגל|n|character|Biting your nails is a bad [habit].|recipe,season
behavior|התנהגות|n|character|The student was punished for bad [behavior].|weather,scenery
patience|סבלנות|n|character|Teaching a puppy takes a lot of [patience].|patients,anger
dignity|כבוד עצמי|n|character|Even after losing, she kept her [dignity] and congratulated the winner.|envy,rudeness
wisdom|חוכמה|n|character|People came from far away to hear the old man's [wisdom].|foolishness,luggage
revenge|נקמה|n|feelings|He wanted [revenge] on the man who had cheated him.|forgiveness,advice
relief|הקלה|n|feelings|What a [relief]! I thought I had lost my phone.|tragedy,burden
grief|אבל, צער|n|feelings|The country was full of [grief] after the great leader died.|joy,laughter
anxiety|חרדה|n|feelings|Breathing slowly can calm your [anxiety] before an exam.|confidence,courage
climate|אקלים|n|nature|Israel has a warm, dry [climate] in the summer.|climb,calendar
harvest|קציר, יבול|n|nature|Farmers cut the wheat during the [harvest].|blizzard,rehearsal
wilderness|טבע פראי|n|nature|They got lost in the [wilderness], far from any town.|suburb,mall
species|מין (ביולוגי)|n|nature|This [species] of frog lives only in Brazil.|spices,recipe
extinction|הכחדה|n|nature|Dinosaurs disappeared in a mass [extinction].|birth,exhibition
resource|משאב|n|nature|Fresh water is a precious [resource].|waste,rumor
gravity|כוח הכבידה|n|science|[Gravity] pulls everything down to the ground.|Sunlight,Silence
research|מחקר|n|science|Scientists do [research] to find new medicines.|gossip,laundry
device|מכשיר|n|science|A smartphone is a [device] that fits in your pocket.|theory,advice
theory|תאוריה|n|science|Einstein's [theory] changed the way we understand time and space.|haircut,fabric
approach|גישה|n|mind|This plan isn't working. Let's try a different [approach].|reproach,disease
perspective|נקודת מבט|n|mind|Try to see the argument from her [perspective].|wardrobe,altitude
priority|עדיפות|n|mind|Safety is our first [priority]. It comes before everything.|leftover,rumor
assumption|הנחה|n|mind|Don't make an [assumption] before you check the facts.|instrument,envelope
rumor|שמועה|n|social|It's only a [rumor]. Nobody knows if it's true.|proof,certificate
conversation|שיחה|n|social|We had a long [conversation] on the phone.|competition,climate
agreement|הסכם|n|social|After hours of talks they signed an [agreement].|argument,umbrella
relationship|מערכת יחסים|n|social|She has a close [relationship] with her sister.|ownership,scholarship
request|בקשה|n|social|She made a polite [request] for a glass of water.|refusal,recipe
reputation|מוניטין|n|social|The restaurant has a [reputation] for great service.|reservation,population
budget|תקציב|n|money|We have a small [budget], so we can't buy expensive tickets.|appetite,crowd
profit|רווח|n|money|The store sold more this year and made a big [profit].|loss,theft
charity|צדקה|n|money|He gave half of his money to [charity].|bankruptcy,cruelty
competitor|מתחרה|n|sport|Each [competitor] in the race got a number.|stadium,ribbon
determination|נחישות|n|sport|With [determination] she trained every day and never gave up.|hesitation,laziness
injury|פציעה|n|sport|He missed the final because of a knee [injury].|medal,victory
essential|חיוני|adj|qualities|Good shoes are [essential] for a long hike.|pointless,unwanted
sufficient|מספיק|adj|qualities|Two hours were [sufficient]. We didn't need any more time.|lacking,inadequate
accurate|מדויק|adj|qualities|This watch is very [accurate]. It's never even a second off.|wrong,careless
obvious|ברור מאליו|adj|qualities|The answer is [obvious]. Anyone can see it.|hidden,unclear
complicated|מסובך|adj|qualities|The instructions were so [complicated] that nobody understood them.|simple,clear
permanent|קבוע, תמידי|adj|qualities|A tattoo is [permanent]. It doesn't wash off.|temporary,brief
temporary|זמני|adj|qualities|It's only a [temporary] job, just for the summer.|permanent,eternal
severe|חמור|adj|qualities|The storm caused [severe] damage. Many houses were ruined.|mild,slight
harmless|לא מזיק|adj|qualities|Don't worry, this snake is [harmless]. It can't hurt you.|deadly,poisonous
suspicious|חשוד|adj|qualities|A man in a mask outside the bank looked [suspicious].|innocent,delicious
reliable|אמין|adj|character|He is [reliable]. If he promises something, he does it.|unreliable,dishonest
ambitious|שאפתן|adj|character|She is [ambitious] and wants to run her own company one day.|lazy,aimless
arrogant|יהיר|adj|character|He is so [arrogant]. He thinks he is better than everyone.|modest,humble
humble|צנוע|adj|character|The champion was [humble] and thanked everyone who helped.|arrogant,boastful
cautious|זהיר, מחושב|adj|character|Be [cautious] when you click on links from people you don't know.|reckless,thoughtless
reckless|פזיז|adj|character|It was [reckless] to drive so fast in the fog.|sensible,responsible
eager|להוט|adj|feelings|He was [eager] to open his presents and couldn't wait.|reluctant,unwilling
reluctant|לא נלהב, מהסס|adj|feelings|She was [reluctant] to jump because the water was freezing.|eager,delighted
furious|זועם|adj|feelings|Dad was [furious] when he saw the broken car window.|cheerful,calm
anxious|מודאג|adj|feelings|She was [anxious] because her son hadn't called.|relaxed,carefree
miserable|אומלל|adj|feelings|He was cold, wet and lost. He felt [miserable].|cheerful,thrilled
astonished|נדהם|adj|feelings|We were [astonished]! Nobody could believe that the magician made a car disappear.|unimpressed,bored
abandoned|נטוש|adj|places|Nobody has lived in that [abandoned] house for thirty years.|crowded,busy
distant|רחוק|adj|places|Without a telescope you can't see very [distant] stars.|nearby,close
urban|עירוני|adj|places|Life in this [urban] area is noisy, with tall buildings and traffic everywhere.|rural,deserted
rural|כפרי|adj|places|In this [rural] area there are more cows than people.|urban,underwater
achieve|להשיג|v|mind|You can [achieve] your goals if you don't give up.|abandon,neglect
assume|להניח|v|mind|I [assume] you're hungry, because you haven't eaten all day.|doubt,deny
hesitate|להסס|v|mind|Don't [hesitate] to ask if you need help.|manage,avoid
recognize|לזהות|v|mind|At first I didn't [recognize] him because of his new beard.|introduce,invent
predict|לחזות|v|mind|Nobody can [predict] exactly what will happen in ten years.|regret,remember
persuade|לשכנע|v|social|She managed to [persuade] me to join the choir.|prevent,complain
threaten|לאיים|v|social|The kidnappers called to [threaten] the family.|comfort,entertain
admit|להודות|v|social|I [admit] it, I ate the last cookie. Sorry!|deny,refuse
deny|להכחיש|v|social|He's innocent, so of course he will [deny] stealing the money.|admit,confess
blame|להאשים|v|social|Don't [blame] me for the broken window! I wasn't even there.|praise,reward
support|לתמוך|v|social|Good friends always [support] you when you have a problem.|abandon,ignore
interrupt|להפריע, לקטוע|v|social|It's rude to [interrupt] people while they are speaking.|respect,thank
negotiate|לנהל משא ומתן|v|social|The two sides met to [negotiate] a better price.|memorize,swallow
investigate|לחקור|v|society|Detectives were sent to [investigate] the robbery.|commit,enjoy
forbid|לאסור|v|society|The rules [forbid] running near the pool. It's not allowed.|allow,encourage
prevent|למנוע|v|society|Washing your hands can help [prevent] illness.|cause,spread
survive|לשרוד|v|nature|Camels can [survive] for days without water.|perish,evaporate
adapt|להסתגל|v|nature|Animals must [adapt] to changes in their habitat.|adopt,ignore
expand|להתרחב|v|science|Metal and air [expand] when they get hot.|shrink,freeze
reveal|לחשוף|v|actions|At the end of the book, the author will finally [reveal] who the thief was.|conceal,forget
pretend|להעמיד פנים|v|actions|When we play, we [pretend] to be pirates.|avoid,suggest
struggle|להיאבק|v|actions|Many students [struggle] with this hard topic and need extra help.|excel,succeed
nevertheless|למרות זאת|adv|manner|He was injured. [Nevertheless], he finished the race.|Therefore,Because
therefore|לכן|adv|manner|It was raining. [Therefore], the match was canceled.|However,Although
gradually|בהדרגה|adv|manner|The ice melted [gradually], a little every day.|instantly,suddenly
barely|בקושי|adv|manner|It was so dark that I could [barely] see my hands.|clearly,easily
unless|-|g|g|You can't go out [unless] you finish your homework.|if,because
would|-|g|g|If I were rich, I [would] travel the world.|will,am
had|-|g|g|When we arrived, the movie [had] already started.|has,have
might|-|g|g|Take a coat. It [might] get cold later.|is,has
should|-|g|g|You look sick. You [should] see a doctor.|ought,are
which|-|g|g|The book [which] I read was great.|who,where
despite|-|g|g|[Despite] the rain, we enjoyed the trip.|Although,Because
used|-|g|g|I [used] to play the violin when I was little.|use,using
listening|-|g|g|I enjoy [listening] to music.|listen,to listen
affect|-|g|g|Lack of sleep can [affect] your mood.|effect,effective
than|-|g|g|He runs faster [than] his brother.|then,that
broken|-|g|g|The window was [broken] by the ball.|broke,breaking
were|-|g|g|I wish I [were] taller.|am,be
themselves|-|g|g|The kids cooked dinner by [themselves].|himself,them
`;

export interface EnglishWord {
  word: string;
  he: string | null; // null = grammar item
  pos: string;
  topic: string;
  level: number;
  sentence: string; // full, correct sentence
  gapped: string; // the same sentence with ____
  answer: string;
  wrong: string[];
  key: string;
}

export const englishWords: EnglishWord[] = [L1, L2, L3, L4, L5].flatMap((block, i) =>
  block
    .trim()
    .split('\n')
    .map((line) => {
      const [word, he, pos, topic, raw, wrong] = line.split('|');
      const answer = raw.match(/\[(.+)\]/)![1];
      return {
        word,
        he: pos === 'g' ? null : he,
        pos,
        topic,
        level: i + 1,
        sentence: raw.replace(/[[\]]/g, ''),
        gapped: raw.replace(/\[.+\]/, '____'),
        answer,
        wrong: wrong.split(','),
        // the same word can be both vocabulary and grammar ("broken")
        key: pos === 'g' ? `${word}-g${i + 1}` : word,
      };
    }),
);
