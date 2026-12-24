# Progress

Read this before starting any work. The rules for updating it are in `CLAUDE.md`.
Feature details are in `README.md`.

## Current state
_Last updated: 2026-12-24_

- Work happens on `claude/parent-challenges-scoring-gx46m1`; `main` holds only the
  initial commit. Pushing that branch is expected to deploy the live site on Netlify.
- Adaptive quizzes, the weekly challenge, rotating tasks, new characters and new
  badges are pushed (`c4571b9`), and their database changes are applied.
- **Not verified:** that the live site serves `c4571b9`. The connected Netlify
  account doesn't contain this site. Quick check: the oldest child's home screen
  shows "אלוף השבוע".

## Open items
1. Database access control must be tightened before other families use the app.
2. No offline mode and no proper install icons.
3. The weekly challenge has 120 questions, so it starts repeating after 12 weeks.
4. Football facts were reviewed from general knowledge, not against online sources.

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

## Log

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
