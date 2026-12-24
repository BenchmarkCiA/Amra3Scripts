// A different little mission every day for the youngest child's three "do something" slots,
// instead of the same fixed one. Hebrew | English.
const lines = (s: string) => s.trim().split('\n').map((l) => {
  const [he, en] = l.split('|');
  return { he, en };
});

const explorer = lines(`
🔎 מצאו משהו אדום בבית!|🔎 Find something red in the house!
🔎 מצאו משהו עגול בבית!|🔎 Find something round in the house!
🔎 מצאו משהו רך ונעים!|🔎 Find something soft and cozy!
🔎 מצאו 3 דברים קטנים יותר מכף היד!|🔎 Find 3 things smaller than your hand!
🔎 מצאו משהו שמשמיע צליל!|🔎 Find something that makes a sound!
🔎 מצאו משהו עם פסים!|🔎 Find something with stripes!
🔎 מצאו משהו עם נקודות!|🔎 Find something with dots!
🔎 מצאו משהו שקוף שאפשר לראות דרכו!|🔎 Find something you can see through!
🔎 מצאו משהו עשוי מעץ!|🔎 Find something made of wood!
🔎 מצאו משהו קר!|🔎 Find something cold!
🔎 מצאו משהו שנפתח ונסגר!|🔎 Find something that opens and closes!
🔎 מצאו משהו עם גלגלים!|🔎 Find something with wheels!
🔎 מצאו משהו שיש עליו מספר!|🔎 Find something with a number on it!
🔎 מצאו משהו שיש עליו אות!|🔎 Find something with a letter on it!
🔎 מצאו 2 דברים שהם זוג!|🔎 Find 2 things that make a pair!
🔎 מצאו משהו כבד ומשהו קל!|🔎 Find something heavy and something light!
🔎 מצאו משהו ירוק כמו צפרדע!|🔎 Find something green like a frog!
🔎 מצאו משהו צהוב כמו השמש!|🔎 Find something yellow like the sun!
🔎 מצאו משהו כחול כמו הים!|🔎 Find something blue like the sea!
🔎 מצאו משהו ורוד או סגול!|🔎 Find something pink or purple!
🔎 מצאו משהו שמתחיל באותה אות כמו השם שלכם!|🔎 Find something that starts with the same letter as your name!
🔎 מצאו תמונה של מישהו מהמשפחה!|🔎 Find a picture of someone in the family!
🔎 מצאו משהו מנייר!|🔎 Find something made of paper!
🔎 מצאו משהו שמאיר!|🔎 Find something that gives light!
🔎 מצאו משהו ארוך יותר מהיד שלכם!|🔎 Find something longer than your arm!
🔎 מצאו חיה: בובה, ציור או בספר!|🔎 Find an animal: a toy, a drawing or in a book!
🔎 מצאו משהו שלובשים רק בחורף!|🔎 Find something you wear only in winter!
🔎 מצאו משהו מרובע!|🔎 Find something square!
🔎 מצאו משהו מבריק!|🔎 Find something shiny!
🔎 מצאו צעצוע שמזמן לא שיחקתם בו!|🔎 Find a toy you haven't played with for a long time!
`);

const physical = lines(`
🦘 קפצו כמו קנגורו 10 פעמים!|🦘 Jump like a kangaroo 10 times!
🐸 עשו 5 קפיצות צפרדע גדולות!|🐸 Do 5 big frog jumps!
🦀 לכו כמו סרטן 20 שניות!|🦀 Walk like a crab for 20 seconds!
🦁 צעדו 5 צעדי ענק של אריה!|🦁 Take 5 giant lion steps!
🐰 דלגו כמו ארנב 10 פעמים!|🐰 Hop like a bunny 10 times!
🌳 עמדו בלי לזוז כמו עץ 20 שניות!|🌳 Stand still like a tree for 20 seconds!
🦩 עמדו על רגל אחת כמו פלמינגו וספרו עד 10!|🦩 Stand on one leg like a flamingo and count to 10!
🐧 לכו כמו פינגווין מקצה החדר לקצה השני!|🐧 Waddle like a penguin across the room!
🐻 לכו על ארבע כמו דוב 20 שניות!|🐻 Walk on all fours like a bear for 20 seconds!
🐍 זחלו על הבטן כמו נחש!|🐍 Slither on your tummy like a snake!
🦋 נופפו בידיים כמו פרפר וספרו עד 15!|🦋 Flap like a butterfly and count to 15!
⭐ קפצו 10 קפיצות כוכב עם ידיים ורגליים פתוחות!|⭐ Do 10 star jumps!
💃 רקדו שיר שלם שאתם אוהבים!|💃 Dance to a whole song you love!
🐘 לכו לאט וכבד כמו פיל, עם יד שהיא חדק!|🐘 Walk slow and heavy like an elephant, with an arm for a trunk!
🤸 געו בקצות האצבעות של הרגליים 10 פעמים!|🤸 Touch your toes 10 times!
🚀 ספרו מ-10 לאחור והמריאו בקפיצה גבוהה!|🚀 Count down from 10 and blast off with a big jump!
🐌 לכו הכי לאט שאפשר, כמו חילזון!|🐌 Walk as slowly as you can, like a snail!
🏃 רוצו במקום וספרו עד 20!|🏃 Run in place and count to 20!
🎈 זרקו בלון או כרית באוויר ותפסו 5 פעמים!|🎈 Throw a balloon or pillow up and catch it 5 times!
🐴 דהרו כמו סוס סביב החדר!|🐴 Gallop like a horse around the room!
🧊 רקדו, ובכל פעם שאומרים ״קפאו״ עצרו כמו פסל!|🧊 Dance, and freeze like a statue when someone says "freeze"!
🌀 הסתובבו לאט 3 פעמים לכל צד!|🌀 Turn around slowly 3 times each way!
🦆 לכו בכריעה כמו ברווז 10 צעדים!|🦆 Waddle low like a duck for 10 steps!
🎯 גלגלו כדור או גרביים לתוך נעל, 5 ניסיונות!|🎯 Roll a ball or socks into a shoe, 5 tries!
🦒 התמתחו הכי גבוה כמו ג׳ירפה וספרו עד 10!|🦒 Stretch tall like a giraffe and count to 10!
🐱 התמתחו כמו חתול שהתעורר, 5 פעמים!|🐱 Stretch like a cat waking up, 5 times!
👣 לכו על קו ישר עקב בצד אגודל, 10 צעדים!|👣 Walk a straight line heel to toe, 10 steps!
🙌 מחאו כפיים מעל הראש 15 פעמים!|🙌 Clap above your head 15 times!
🐒 קפצו כמו קוף ועשו קולות של קוף!|🐒 Jump around and make monkey sounds!
🌬️ קחו 5 נשימות עמוקות, כאילו אתם מנפחים בלון!|🌬️ Take 5 deep breaths, as if blowing up a balloon!
`);

const adventure = lines(`
🌈 מצאו 3 צורות שונות בבית!|🌈 Find 3 different shapes in the house!
🔎 מצאו משהו גם קטן וגם כחול!|🔎 Find something both small and blue!
🌱 מצאו צמח והסתכלו עליו מקרוב!|🌱 Find a plant and look at it closely!
👂 עצמו עיניים והקשיבו: אילו 3 צלילים שומעים?|👂 Close your eyes and listen: which 3 sounds can you hear?
👃 מצאו משהו שמריח נעים!|👃 Find something that smells nice!
🔢 מצאו 5 כפיות וסדרו אותן בשורה!|🔢 Find 5 spoons and line them up!
🏰 בנו מגדל מ-8 דברים!|🏰 Build a tower from 8 things!
☁️ הסתכלו מהחלון: איזו צורה יש לענן?|☁️ Look out of the window: what shape is a cloud?
🧸 ערכו מסיבת תה לבובות!|🧸 Have a tea party for your toys!
🎭 עשו 4 פרצופים: שמח, עצוב, מופתע וכועס!|🎭 Make 4 faces: happy, sad, surprised and angry!
📖 בחרו ספר וספרו את הסיפור רק לפי התמונות!|📖 Pick a book and tell the story from the pictures!
🎵 המציאו שיר קצר על חיה!|🎵 Make up a short song about an animal!
🥁 הפכו סיר או קופסה לתוף ונגנו קצב!|🥁 Turn a pot or box into a drum and play a beat!
🧦 סדרו גרביים מהקטן לגדול!|🧦 Line up socks from smallest to biggest!
🎨 סדרו צעצועים לפי צבעים!|🎨 Sort toys by color!
👑 היו מלכה או מלך וחלקו 2 פקודות מצחיקות!|👑 Be a queen or king and give 2 funny orders!
🏕️ בנו אוהל קטן משמיכה או מכריות!|🏕️ Build a small tent from a blanket or pillows!
👣 ספרו כמה צעדים יש מהמיטה למטבח!|👣 Count the steps from your bed to the kitchen!
💌 ציירו לב ותנו אותו למישהו!|💌 Draw a heart and give it to someone!
🌙 הסתכלו בערב בשמיים: רואים ירח או כוכבים?|🌙 Look at the evening sky: can you see the moon or stars?
🚪 ספרו כמה דלתות יש בבית!|🚪 Count the doors in your home!
🐾 בחרו חיה ותנו לאחרים לנחש מי אתם!|🐾 Act like an animal and let others guess which!
🧩 הרכיבו משהו חדש מקוביות או מלגו!|🧩 Build something new from blocks or Lego!
🙋 שאלו מישהו במשפחה מה המאכל האהוב עליו!|🙋 Ask someone in the family what their favorite food is!
🪞 עמדו מול המראה ואמרו 3 דברים טובים על עצמכם!|🪞 Look in the mirror and say 3 good things about yourself!
🔦 עשו צורות של צל על הקיר בעזרת הידיים!|🔦 Make shadow shapes on the wall with your hands!
🍎 ספרו כמה סוגי פירות וירקות יש היום במטבח!|🍎 Count the kinds of fruit and vegetables in the kitchen today!
🎁 החביאו צעצוע ותנו רמזים ״חם״ ו״קר״!|🎁 Hide a toy and give "hot" and "cold" hints!
✋ שימו יד על דף, ציירו סביבה וקשטו!|✋ Trace your hand on paper and decorate it!
🤗 תנו כיף לכל מי שנמצא בבית!|🤗 High-five everyone at home!
`);

export const taskVariants: Partial<Record<string, { he: string; en: string }[]>> = { explorer, physical, adventure };
