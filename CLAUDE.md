# Family Quest: working instructions

## Before any work
Read `PROGRESS.md` in full before you plan, edit or answer a question about the
project's state. If it disagrees with the code, trust the code and correct the file.

## PROGRESS.md: keep it current without being asked
Update it, in the same commit as the change when there is one:
- after every finished task
- after every bug fix (what broke, the cause, the fix)
- after every technical decision (what was chosen and why)
- before ending a session (state, what is unverified, next step)

Keep "Current state" and "Open items" true today by rewriting them. Add log
entries at the top of "Log", dated, a few lines each. Don't log questions or
chat that changed nothing.

## This repository is public
Never write the children's real names, the parent PIN, keys, personal data or
exploitable security details in any file or commit message. Use the seed names
(Mia, Sam, Alex) for the children.

## Project rules
- Talk to the user in Hebrew, short and in plain language, results first.
- Live database changes are additive only. Never delete rows from `challenges`:
  completions cascade and the family's history would go with them.
- Quizzes give the full reward whatever the score. The exit confirmation stays.
- The youngest child's math uses icons and has no subtraction.
- Check with `npx tsc --noEmit -p tsconfig.app.json`, `npm run lint` and
  `npm run build`. A plain `tsc -p .` checks nothing.
