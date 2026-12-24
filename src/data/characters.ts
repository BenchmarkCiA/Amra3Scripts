import type { DigitalItem, EggDef } from '../types';

// MVP content sizing follows the spec's own guidance: ~10-15 characters,
// ~5-6 eggs, 2-3 growth stages for a handful of them — not a full item
// economy. All characters keep happy/friendly expressions (here: emoji).

// Regular characters — unlock permanently once a child's lifetime XP crosses
// xpRequirement. Single stage (stageOrder 0), no growth.
export const characterItems: DigitalItem[] = [
  // Age-neutral / broad appeal
  { id: 'astronaut', key: 'astronaut', name: 'Astronaut', nameHe: 'אסטרונאוט', emoji: '🧑‍🚀', familyId: 'astronaut', stageOrder: 0, xpRequirement: 0, minAge: 4, maxAge: 99, unlockType: 'xp', active: true },
  { id: 'robot', key: 'robot', name: 'Robot', nameHe: 'רובוט', emoji: '🤖', familyId: 'robot', stageOrder: 0, xpRequirement: 800, minAge: 4, maxAge: 99, unlockType: 'xp', active: true },
  { id: 'pirate', key: 'pirate', name: 'Pirate', nameHe: 'שודד ים', emoji: '🏴‍☠️', familyId: 'pirate', stageOrder: 0, xpRequirement: 500, minAge: 4, maxAge: 99, unlockType: 'xp', active: true },
  { id: 'wizard', key: 'wizard', name: 'Wizard', nameHe: 'קוסם', emoji: '🧙', familyId: 'wizard', stageOrder: 0, xpRequirement: 1200, minAge: 4, maxAge: 99, unlockType: 'xp', active: true },
  { id: 'fox', key: 'fox', name: 'Fox', nameHe: 'שועל', emoji: '🦊', familyId: 'fox', stageOrder: 0, xpRequirement: 300, minAge: 3, maxAge: 99, unlockType: 'xp', active: true },
  { id: 'panda', key: 'panda', name: 'Panda', nameHe: 'פנדה', emoji: '🐼', familyId: 'panda', stageOrder: 0, xpRequirement: 600, minAge: 3, maxAge: 99, unlockType: 'xp', active: true },
  { id: 'alien', key: 'alien', name: 'Space Explorer', nameHe: 'חוקר חלל', emoji: '👽', familyId: 'alien', stageOrder: 0, xpRequirement: 1800, minAge: 6, maxAge: 99, unlockType: 'xp', active: true },
  // Age-5 leaning
  { id: 'fairy', key: 'fairy', name: 'Fairy', nameHe: 'פיה', emoji: '🧚', familyId: 'fairy', stageOrder: 0, xpRequirement: 400, minAge: 3, maxAge: 9, unlockType: 'xp', active: true },
  { id: 'kitten', key: 'kitten', name: 'Kitten', nameHe: 'גורת חתולים', emoji: '🐱', familyId: 'kitten', stageOrder: 0, xpRequirement: 200, minAge: 3, maxAge: 9, unlockType: 'xp', active: true },
  { id: 'bunny', key: 'bunny', name: 'Bunny', nameHe: 'ארנבון', emoji: '🐰', familyId: 'bunny', stageOrder: 0, xpRequirement: 150, minAge: 3, maxAge: 9, unlockType: 'xp', active: true },
  // Directly XP-unlockable unicorn (distinct from the egg-gated unicorn
  // family below) — wide age range so both the 5yo and 11yo can reach it;
  // the egg-gated family caps out at 9 and would otherwise exclude the 11yo.
  { id: 'unicorn-friend', key: 'unicorn-friend', name: 'Unicorn', nameHe: 'חד־קרן', emoji: '🦄', familyId: 'unicorn-friend', stageOrder: 0, xpRequirement: 350, minAge: 3, maxAge: 12, unlockType: 'xp', active: true },

  // Age-13 leaning (soccer, for the 13yo)
  { id: 'soccer-player', key: 'soccer-player', name: 'Soccer Player', nameHe: 'שחקן כדורגל', emoji: '⚽👟', familyId: 'soccer-player', stageOrder: 0, xpRequirement: 350, minAge: 10, maxAge: 99, unlockType: 'xp', active: true },
  { id: 'soccer-champion', key: 'soccer-champion', name: 'Soccer Champion', nameHe: 'אלוף כדורגל', emoji: '🏆⚽', familyId: 'soccer-champion', stageOrder: 0, xpRequirement: 1600, minAge: 10, maxAge: 99, unlockType: 'xp', active: true },

  // Long-term goals, so lifetime XP keeps opening something new
  { id: 'mermaid', key: 'mermaid', name: 'Mermaid', nameHe: 'בת ים', emoji: '🧜‍♀️', familyId: 'mermaid', stageOrder: 0, xpRequirement: 2200, minAge: 3, maxAge: 12, unlockType: 'xp', active: true },
  { id: 'skater', key: 'skater', name: 'Skater', nameHe: 'גולש סקייטבורד', emoji: '🛹', familyId: 'skater', stageOrder: 0, xpRequirement: 3500, minAge: 10, maxAge: 99, unlockType: 'xp', active: true },
  { id: 'goalkeeper', key: 'goalkeeper', name: 'Goalkeeper', nameHe: 'שוער', emoji: '🧤⚽', familyId: 'goalkeeper', stageOrder: 0, xpRequirement: 4000, minAge: 10, maxAge: 99, unlockType: 'xp', active: true },
  { id: 'ninja', key: 'ninja', name: 'Ninja', nameHe: 'נינג׳ה', emoji: '🥷', familyId: 'ninja', stageOrder: 0, xpRequirement: 4500, minAge: 4, maxAge: 99, unlockType: 'xp', active: true },
  { id: 'gamer', key: 'gamer', name: 'Pro Gamer', nameHe: 'גיימר מקצועי', emoji: '🎮', familyId: 'gamer', stageOrder: 0, xpRequirement: 5500, minAge: 8, maxAge: 99, unlockType: 'xp', active: true },
  { id: 'top-scorer', key: 'top-scorer', name: 'Top Scorer', nameHe: 'מלך השערים', emoji: '🥇⚽', familyId: 'top-scorer', stageOrder: 0, xpRequirement: 7000, minAge: 10, maxAge: 99, unlockType: 'xp', active: true },
  { id: 'superhero', key: 'superhero', name: 'Superhero', nameHe: 'גיבור־על', emoji: '🦸', familyId: 'superhero', stageOrder: 0, xpRequirement: 10000, minAge: 4, maxAge: 99, unlockType: 'xp', active: true },
  { id: 'phoenix', key: 'phoenix', name: 'Phoenix', nameHe: 'עוף החול', emoji: '🔥🐦', familyId: 'phoenix', stageOrder: 0, xpRequirement: 12000, minAge: 4, maxAge: 99, unlockType: 'xp', active: true },
  { id: 'genie', key: 'genie', name: 'Genie', nameHe: 'ג׳יני', emoji: '🧞', familyId: 'genie', stageOrder: 0, xpRequirement: 14500, minAge: 4, maxAge: 99, unlockType: 'xp', active: true },
  { id: 'snow-queen', key: 'snow-queen', name: 'Snow Queen', nameHe: 'מלכת השלג', emoji: '❄️👸', familyId: 'snow-queen', stageOrder: 0, xpRequirement: 17500, minAge: 3, maxAge: 99, unlockType: 'xp', active: true },
  { id: 'lion-king', key: 'lion-king', name: 'Royal Lion', nameHe: 'האריה המלכותי', emoji: '👑🦁', familyId: 'lion-king', stageOrder: 0, xpRequirement: 21000, minAge: 4, maxAge: 99, unlockType: 'xp', active: true },
  { id: 'galaxy', key: 'galaxy', name: 'Galaxy Guardian', nameHe: 'שומר הגלקסיה', emoji: '🌌🛡️', familyId: 'galaxy', stageOrder: 0, xpRequirement: 30000, minAge: 6, maxAge: 99, unlockType: 'xp', active: true },

  // Egg-exclusive families — stage 0 can ONLY be obtained by hatching the
  // matching egg (unlockType 'egg'), never shown as directly XP-purchasable.
  // Later stages are plain lifetime-XP thresholds, same mechanism as above.
  { id: 'dragon-baby', key: 'dragon-baby', name: 'Baby Dragon', nameHe: 'דרקון תינוק', emoji: '🥚🐲', familyId: 'dragon', stageOrder: 0, xpRequirement: 0, minAge: 4, maxAge: 99, unlockType: 'egg', active: true },
  { id: 'dragon-young', key: 'dragon-young', name: 'Young Dragon', nameHe: 'דרקון צעיר', emoji: '🐉', familyId: 'dragon', stageOrder: 1, xpRequirement: 4000, minAge: 4, maxAge: 99, unlockType: 'xp', active: true },
  { id: 'dragon-full', key: 'dragon-full', name: 'Dragon', nameHe: 'דרקון', emoji: '🐉✨', familyId: 'dragon', stageOrder: 2, xpRequirement: 9000, minAge: 4, maxAge: 99, unlockType: 'xp', active: true },

  { id: 'unicorn-baby', key: 'unicorn-baby', name: 'Baby Unicorn', nameHe: 'חד־קרן תינוק', emoji: '🥚🦄', familyId: 'unicorn', stageOrder: 0, xpRequirement: 0, minAge: 3, maxAge: 9, unlockType: 'egg', active: true },
  { id: 'unicorn-rainbow', key: 'unicorn-rainbow', name: 'Rainbow Unicorn', nameHe: 'חד־קרן קשת', emoji: '🦄🌈', familyId: 'unicorn', stageOrder: 1, xpRequirement: 3200, minAge: 3, maxAge: 9, unlockType: 'xp', active: true },

  { id: 'puppy-baby', key: 'puppy-baby', name: 'Puppy', nameHe: 'גור כלבים', emoji: '🥚🐶', familyId: 'puppy', stageOrder: 0, xpRequirement: 0, minAge: 3, maxAge: 99, unlockType: 'egg', active: true },
  { id: 'puppy-grown', key: 'puppy-grown', name: 'Good Boy', nameHe: 'כלב טוב', emoji: '🐕', familyId: 'puppy', stageOrder: 1, xpRequirement: 2800, minAge: 3, maxAge: 99, unlockType: 'xp', active: true },

  { id: 'dino-baby', key: 'dino-baby', name: 'Baby Dino', nameHe: 'דינוזאור תינוק', emoji: '🥚🦕', familyId: 'dino', stageOrder: 0, xpRequirement: 0, minAge: 4, maxAge: 99, unlockType: 'egg', active: true },
  { id: 'dino-grown', key: 'dino-grown', name: 'Dino', nameHe: 'דינוזאור', emoji: '🦖', familyId: 'dino', stageOrder: 1, xpRequirement: 4500, minAge: 4, maxAge: 99, unlockType: 'xp', active: true },

  { id: 'robot-buddy', key: 'robot-buddy', name: 'Robo-Buddy', nameHe: 'רובוט חבר', emoji: '🥚🤖', familyId: 'robot-buddy', stageOrder: 0, xpRequirement: 0, minAge: 6, maxAge: 99, unlockType: 'egg', active: true },
];

export const eggDefs: EggDef[] = [
  { id: 'egg-dragon', key: 'dragon-egg', name: 'Dragon Egg', nameHe: 'ביצת דרקון', emoji: '🥚', familyId: 'dragon', requiredXp: 1500, minAge: 4, maxAge: 99, active: true },
  { id: 'egg-unicorn', key: 'rainbow-egg', name: 'Rainbow Egg', nameHe: 'ביצת קשת', emoji: '🥚', familyId: 'unicorn', requiredXp: 1200, minAge: 3, maxAge: 9, active: true },
  { id: 'egg-puppy', key: 'puppy-egg', name: 'Puppy Egg', nameHe: 'ביצת כלבלב', emoji: '🥚', familyId: 'puppy', requiredXp: 1000, minAge: 3, maxAge: 99, active: true },
  { id: 'egg-dino', key: 'dino-egg', name: 'Dino Egg', nameHe: 'ביצת דינוזאור', emoji: '🥚', familyId: 'dino', requiredXp: 1800, minAge: 4, maxAge: 99, active: true },
  { id: 'egg-robot', key: 'space-egg', name: 'Space Egg', nameHe: 'ביצת חלל', emoji: '🥚', familyId: 'robot-buddy', requiredXp: 900, minAge: 6, maxAge: 99, active: true },
];

// Each kid starts with one free, already-unlocked character so "My Character"
// is never empty on day one — keyed by the local default child id.
export const starterFamilyByChildId: Record<string, string> = {
  mia: 'bunny',
  sam: 'fox',
  alex: 'astronaut',
};
