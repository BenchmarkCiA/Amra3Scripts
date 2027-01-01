# Progress

Read this before starting any work. The rules for updating it are in `CLAUDE.md`.
Feature details are in `README.md`.

## Current state
_Last updated: 2027-01-01_

- Work happens on `claude/parent-challenges-scoring-gx46m1`; `main` holds only the
  initial commit. Pushing that branch is expected to deploy the live site on Netlify.
- Adaptive quizzes, the weekly challenge, rotating tasks, new characters and new
  badges are pushed (`c4571b9`), and their database changes are applied.
- That release is live: the user's phone screenshots of 2026-12-28 show the new
  quizzes, so pushing the branch does deploy.
- Kid screens have a new design (2027-01-01): a world per child, the home screen as
  a trail of tasks, a picture tab bar, and a celebration after every task.
- **Not verified:** that design on a real phone. It was checked in a browser at 360,
  390 and 412 px wide.

## Open items
1. Database access control must be tightened before other families use the app.
2. No offline mode and no proper install icons.
3. The weekly challenge has 120 questions, so it starts repeating after 12 weeks.
4. Football facts were reviewed from general knowledge, not against online sources.
5. Parent mode is still mostly in English.

## Decisions
- **Quiz levels are replayed from history, not stored**, so two devices always
  agree. Only a parent's manual choice is stored (`children.quiz_levels`).
- **A quiz ignores results from the same day**, so it can't change while open.
- **The old question pools stay in the database** as a fallback for cached copies
  of the app.
- **A weekly challenge with no weekday** means once per Sunday-Saturday week.
- **Weekly question keys are positional**: add new lines only at the end of each
  list in `src/data/weeklyTrivia.ts`.
- **English adds sentence completion only**: no listening, spelling or
  Hebrew-to-English questions (the user's choice).
- **Quizzes keep the full reward regardless of score** (the user's choice).
- **Text size has one control**: `--fs` and `--fs-min` in `src/index.css`. Every
  font in `src/app.css` goes through them, so write new ones the same way. Quiz
  text and pictures have their own `--quiz-*` sizes, larger for ages 7 and under.
- **Worlds follow `avatarTheme`**: mia is a forest, sam the sea, alex a stadium.
  Colors are in `src/index.css`, scenery in `src/components/World.tsx`. Text always
  sits on `--surface`, never straight on the scenery, so it stays readable.
- **The trail never locks a task** (the user's choice). The character stands at the
  first unfinished task only as a suggestion.
- **The gift at the end of the trail is decoration** and gives no stars.
- **Task pictures come from one place**, `src/lib/categoryIcons.ts`.
- **Fonts must include Hebrew**: Fredoka for titles, Rubik for text.

## Log

### 2027-01-01
- Redesigned the kid screens, as listed under "Current state". The user chose the
  trail over a picture list from mockups.
- Fixed Hebrew showing in the phone's default font. Cause: Baloo 2 and Nunito have no
  Hebrew letters.
- Fixed faint text: tab bar and reward lines had a contrast of 2.2 to 3.1.
- Animations now stop when the phone is set to reduce motion.

### 2026-12-28
- Enlarged text and pictures everywhere, after the user reported the kids strain
  to read. Cause: quiz text and the pictures to count were 14 px, and home-screen
  labels went down to 9 px. Kid screens now have nothing under 14 px.
- Fixed star and XP progress showing reversed in Hebrew ("200 / 133").

### 2026-12-24
- Added this file and `CLAUDE.md`.
- Fixed repeating math and English. Cause: fixed pools, picked by calendar date
  and not by what the child had seen. Now generated per child in
  `src/lib/quizEngine/`, with levels 1 to 6.
- Fixed the "Quiz Master" badge, which counted every task and not only quizzes.
- Fixed history loading, which would have dropped rows past Supabase's limit of
  1,000 and made finished tasks look undone.
- Checked: 728,000 generated math questions, a 60-day simulation per child, and
  full quizzes in Hebrew in a browser.

### Earlier (from git history)
- 2026-10-28: Discovery grew to 30 facts per subject, a different one per child.
- 2026-10-24: full bug scan: double rewards, sync drift, parent safety.
- 2026-09-10: reward redemption history; daily rotation fix.
- 2026-08-10 to 08-23: first version, Supabase, Hebrew, XP shop, mini-games,
  music, rewards per child.
