# ഉള്ളിലെ ശത്രു — The Mind Among Us

A noir detective game that runs in the browser. Plain HTML/CSS/JS with no build step, no LLM, and no paid APIs. It works on phones and old PCs.

**Play:** https://mind-among-us.vercel.app/

## Two modes
### 🕵️ Detective Mode (main game)
A **procedural case generator** (`case.js`) builds every case from a seed. No two cases are built the same way.

**Crime types:** murder, theft, kidnapping and a missing person. The accusation screen, the reveal and the case text all change with the crime (HOW = weapon / tool / method).

**Case archetypes (15).** Each archetype changes the story, the clue set and the tasks:
| Archetype | Crime | From level | What is different |
|---|---|---|---|
| Family gathering | murder | 1 | classic house-party case |
| The dog that didn't bark | murder / theft / kidnap | 1 | the guard dog only stays silent for people it knows |
| Rainy night | murder / theft / kidnap | 1 | muddy shoe soles at the scene |
| Theft | theft | 1 | alarm log, stolen-object hunt |
| Missing person | missing | 1 | last messages, last seen |
| Locked room | murder / theft | 2 | who held a key that fits the lock |
| Poisoned dinner | murder | 2 | seating plan + stomach contents |
| Ransom | kidnap | 2 | handwriting on the ransom note |
| Staged suicide | murder | 3 | the forensic findings prove it was not suicide |
| Forged letter | murder | 3 | handwriting of a planted note |
| Debt heist | murder | 3 | financial ledger, the killer owed money |
| Silent witness | murder / theft | 3 | nobody saw anything: forensic evidence only |
| Moved body | murder | 4 | lividity and soil prove the body was moved, so the real crime place is unknown |
| Missing minutes | murder / theft | 4 | gap in the door-card log |
| Perfect alibi | murder | 6 | an accomplice lies for the culprit |

**Tasks (18, each case uses a different subset of 6–9):** crime-scene search, forensic lab / postmortem, CCTV or door-card log, interrogation, alibi cross-check, alarm log, victim's last messages, footprint length, shoe-sole pattern, fingerprints, fibres, hair, handwriting, the guard dog, keys, seating plan, phone unlock pattern, financial records.

**Forensic / postmortem findings (no formulas, all illustrated in SVG):**
- time of death: broken wristwatch, rigor mortis stage (body diagram), stomach contents vs. the last meal
- cause / method: wound shape, poison symptoms, ligature marks, tool marks on the lock, tyre tracks
- extra findings: wound angle (left- or right-handed attacker), skin under the fingernails (scratches), hair and fibre under the microscope, staged-suicide giveaways (double ligature mark, poison bottle in the wrong hand…), lividity (body moved), soil on the shoes
- each lab report has 2–3 steps, chosen per archetype and crime type, so the postmortem reads differently from case to case

**Always solvable, exactly one way:** an independent solver checks that the facts leave exactly one suspect, no single task (and from level 4 no pair of tasks) solves it on its own, and every task step has exactly one right option. Otherwise the generator repairs or regenerates the case.

**Consecutive cases always differ:** the next case is built from an archetype that was not used in the last 3 cases, in a different setting, with at most 75% of the previous case's tasks, and never the same crime type three times in a row. Played-case fingerprints are stored so a case is never repeated. Team rooms stay deterministic (everyone gets the same seed).

**How a case plays:** case file (one of 4 styles: emergency call, police report, morning paper, letter to the detective) → task board → each solved task adds facts to the **Case Board**, where you cross out suspects → **Accuse** WHO / HOW / WHY → reveal with a reconstruction of what happened.

Wrong answers cost time. Hint tokens solve a task for you (1 + 1 per 10 training levels, up to 3).

**Difficulty (level = cases solved + 1):** 4 → 6 suspects, more red herrings (trait collisions 30% → 60%), more tasks and lab steps, handedness from L2, a framed innocent from L3, a second plausible method from L2, an accomplice from L6, and a timer that shrinks from 17 to 7 minutes.

**Scoring and ranks:** base `100 + 25·(L−1)` × HOW/WHY correctness × time left × unused tasks × wrong accusations × hints. Ranks run Trainee → Constable → Sub-Inspector → Inspector → Chief Detective → Legend, with stars inside each rank.

### 🎯 Detective Training
**Glance-and-think puzzles, no pen and paper.** Every puzzle can be solved in under a minute by looking and thinking. Maths only appears lightly in the first 3 levels (simple sums, number patterns, clock reading).

**12 procedural glance puzzle types (unlimited, each checked by an independent re-solver):**
- **What happened?** (cause): three observations, pick the most sensible explanation
- **Where is this?** (context): pick the object that belongs in a place
- **Odd one out by meaning** (oddm)
- **Who did it?**: exactly one person is lying
- **What comes next?** (visual sequences)
- **Whose shadow?**: silhouettes
- **Pull the rope**: follow the tangled ropes
- **Story order**: put 3 pictures in order
- **Whose is it?**: clue cards to find the owner
- **Balance scales**: which ball is lightest/heaviest
- **Spot the odd one in a grid**
- **What changed?**: memory, picture 1 vs. picture 2

**Fun items (~45% of levels):** riddles (kadamkatha), trick questions, lateral thinking, emoji and rebus puzzles, odd-one-out, trivia and mini-cases.

**Mixer rules:** the same category never appears more than twice in a row; the fun share stays between 40% and 50%; difficulty rises every level; items you've already seen are avoided. Every puzzle has Hard / Medium / Easy clues. The daily challenge is 5 glance puzzles of rising difficulty, the same for everyone that day.

**Progress:** points, streaks, crowns and badges, and a 🌐 live board (Supabase presence). Progress is saved on the device.

## 👥 Team Detective (multiplayer co-op)
- Detective Mode → *Team case* → *Create room*. Share `https://mind-among-us.vercel.app/?room=CODE` or the 5-letter code. Joining needs only a name (a link opened before picking a language opens the lobby right after the language is chosen).
- Everyone gets the **same case seed**. Players split the tasks: when one player solves a task, its facts go onto everyone's shared Case Board, with a race toast ("Asha solved: Footprints"). Crossed-out suspects are shared too. The shared timer starts when the host starts. Any player can accuse for the team; the reveal opens for everyone. The host can start the next team case.
- **Secret accomplice (optional, 3+ humans only):** the host can turn it on; one random human secretly learns who the killer is and tries to steer the team wrong. They may tamper once (hide a solved task's facts for 60 s). If the team accuses wrong, the accomplice wins 150 points. In solo play a human is **never** the accomplice.
- Emoji reactions sit in a floating 😀 button.
- Points: team members get half the solo score (no time penalties in team play).
- **Backend:** Supabase Realtime broadcast + presence (free tier, publishable key, no tables, no sign-in). The earliest joiner is host and sends a heartbeat lobby every 3 s; events (solve / mark / tamper / accuse) are an append-only log replayed by every client, and late joiners get the log from the host. If the host leaves, the next player takes over.

## Content
- **Built-in puzzles:** en 335 (173 fun), ml 347 (173 fun), ta/te/kn 240 each (78 fun).
- **Procedural puzzles:** unlimited: 12 glance generators plus light early-level maths generators.
- **Same puzzles for everyone:** puzzle ids such as `g.<type>.<d>.<seed>` regenerate deterministically, so all clients see identical puzzles.
- **Correctness and repeats:** every generated puzzle is checked by an independent solver to have exactly one answer, and a session avoids repeats.
- **Languages:** English, മലയാളം (most polished), தமிழ், తెలుగు, ಕನ್ನಡ. The ta/te/kn translations need a native-speaker review.

## Tests
`node test.js` runs about 500k assertions (`--quick` runs a smaller set):
- **Detective cases:** thousands of cases across all levels and every archetype: exactly one solution, no single task decisive, no decisive pair from level 4, soundness, every task step checked against the truth, every archetype / crime type / forensic step kind actually appears, forensic-only and moved-body cases, the lab reveals HOW, case text rendered in all 5 languages
- consecutive cases differ (archetype, setting, task overlap, crime type)
- glance puzzles: independent re-solve, no maths-heavy types after the first levels, templates filled in all 5 languages
- no repeats across 800 consecutive cases, fingerprint tracking
- scoring, ranks and stars, hint tokens, the team event reducer
- i18n completeness for all 5 languages
- Detective Training: generators, solvers, fun content, the mixer, clues, progression
- Browser QA (Playwright, not in the repo): a full solo case in en/ml/ta/te/kn at 360×640 and 390×844 with no JS errors or horizontal overflow, Training at both sizes, and 2-client and 3-client (accomplice) team smoke tests over real Supabase Realtime.

## Files
- `index.html`, `styles.css`, `manifest.json`
- `i18n.js` (UI text), `det_i18n.js` (Detective Mode text, 5 languages)
- `case_vocab.js`: settings, places, names, roles, motives, weapons, forensic vocab (5 languages)
- `case.js`: case generator (archetypes, crime types), solver, validator, task steps, case text, scoring and ranks
- `det_views.js`: SVG illustrations for forensic findings and task steps
- `strings2.js`: Training v2 and Detective v2 text (5 languages)
- `detective.js`: Detective Mode screens (solo + team)
- `net.js`: Supabase Realtime team session
- `gen.js`, `gen2.js` (glance puzzles), `puzzles.js`, `fun_shared.js`, `fun_en.js`, `fun_ml.js`, `reason.js`: Detective Training
- `fx.js`: atmosphere effects
- `game.js`: app shell (language, title, menus, toasts)

## Known limits
- **Cases:** not built yet: two-victim cases, mistaken identity and lying innocent witnesses. Crime types are murder, theft, kidnapping and missing person.
- **Languages:** English and Malayalam are the most polished. The Tamil, Telugu and Kannada UI and case text (and Training content) **need a native-speaker review**.
- **Team play:** co-op only, with no separate team scores. If two players accuse at the same moment, the first event to arrive wins. A determined player can read the case seed in devtools and solve it offline (no server authority on the free tier).
- **No global leaderboard / cloud profile:** that needs a database table; profiles stay on the device.
- **Training:** fun content is multiple choice only; ta/te/kn have about 78 fun items versus 170+ for en/ml.
