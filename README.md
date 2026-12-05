# ഉള്ളിലെ ശത്രു — The Mind Among Us

A noir detective game that runs in the browser. Plain HTML/CSS/JS with no build step, no LLM, and no paid APIs. It works on phones and old PCs.

**Play:** https://mind-among-us.vercel.app/

## Two modes
### 🕵️ Detective Mode (main game)
Every case is a murder, and you are the detective. A **procedural case generator** (`case.js`) builds each case from a seed:
- **Setting:** 10 settings, Kerala-flavoured and global: tharavad, houseboat, tea estate, Technopark office, night train, hospital, film set, wedding hall, hill resort, London mansion. 38 rooms/places in total.
- **People:** a victim and 4–6 suspects, each with a name, role, relationship, motive, alibi, shoe size, handedness and fingerprint type.
- **Ground truth:** the killer, the weapon (14 weapons in 4 categories), the time slot and the room, plus a full timeline of who was where. The killer was alone with the victim; innocents tell the truth, and only the guilty party (and, at higher levels, an accomplice) lies.
- **Always solvable, exactly one way:** evidence and red herrings are derived from the truth, and an independent solver checks that the facts leave exactly one suspect. No single task (and from level 4, no pair of tasks) solves the case on its own. Otherwise the case is regenerated.
- **Never repeats:** every case has its own seed (`<profile>:<caseNo>`), and a fingerprint of each case played (setting, victim, killer, weapon, room, suspects) is stored so a duplicate is never served.

**How a case plays:** case file (victim, scene, suspects, police records) → task board → each solved task adds facts to the **Case Board**, where you cross out suspects → **Accuse** WHO / HOW (weapon) / WHY (motive) → dramatic reveal: stamp, verdict, points, rank-up and a reconstruction of what really happened.

**Tasks (each one is a small puzzle):**
| Task | Puzzle | Fact it adds |
|---|---|---|
| 🔍 Crime-scene search | tap the hidden clues in a grid of objects (decoys cost time) | the weapon (from L4 two possible weapons), an item near the body (from L3 it can frame an innocent) |
| 🩺 Autopsy report | time of death from body temperature (cooling rate) | time of death, cause of death (decides between two weapons), wound angle (left/right-handed attacker) |
| 👣 Footprints | read the shoe size off a measured print | killer's shoe size |
| 🖐️ Fingerprints (L2+) | match the rotated print pattern (loop / whorl / arch) | print type on the weapon |
| 📹 CCTV / door log | put the clock snapshots in time order | who was seen where and when (hard alibis), key logs of locked rooms |
| 🗣️ Interrogation | hear each suspect's statement | where each person says they were and with whom (the guilty party lies) |
| ⚖️ Alibi cross-check | spot the contradiction (unlocked after interrogation, when a locked-room fact exists) | exposes a statement that contradicts a key log |
| 📱 Phone lock (L2+) | sequence / lock / code / matrix cipher on a keypad | victim's last note: the motive category (shared by 2+ suspects) |
| 💰 Financial records | find the top debtor in a ledger | who owed the victim the most |

Wrong answers cost time (15 s), wrong scene taps 10 s, wrong CCTV order 5 s. Hint tokens solve a task for you (1 + 1 per 10 training levels, up to 3).

**Difficulty (level = cases solved + 1):**
- suspects: 4 (L1–2), 5 (L3–6), 6 (L7+)
- red herrings: trait collisions between innocents and the killer grow from 30% to 65%; noise CCTV entries grow
- L3+: a **framed suspect** (their item is planted at the scene)
- L4+: a second plausible weapon (only the autopsy decides it); no two tasks can solve the case on their own
- L5+: faster body cooling (harder time-of-death maths)
- L6+: an **accomplice** who lies to cover the killer (with them)
- harder phone ciphers and bigger crime scenes every level; the case timer shrinks from 17 min to 6 min
- 2 accusations per case; a wrong WHO on the last try closes the case as unsolved

**Scoring:** base `100 + 25·(L−1)` (0 if WHO is wrong) × HOW/WHY correctness (0.6 + 0.2 + 0.2) × time left (0.75–1.25) × unused tasks (+8% each) × wrong accusations (−35% each) × hints (−10% each).

**Ranks:** Trainee (0) → Constable (300) → Sub-Inspector (900) → Inspector (2000) → Chief Detective (4000) → Legend (8000), with 3 stars inside each rank; Legend keeps earning a star every 4000 points. There is also a case archive (last cases, with verdicts) and stats (solved, unsolved, accuracy, best score, average tasks). The profile is device-local (`mau_det_v1`, name only).

**Look:** noir fog, grain and flicker (`fx.js`), door transitions, and a case-file look built in SVG/CSS (folders, polaroids, stamps, the red-string board).

### 🎯 Detective Training (was "Infinite Puzzles")
- Training XP pays off in Detective Mode: every 10 training levels gives one extra hint token per case (1 to start, up to 3).
- **Not just maths.** About 45% of the levels are *fun* items, mixed in with the logic puzzles by a deterministic content mixer: **kadamkathakal / "what am I?" riddles, funny riddles, trick questions (kusruthi chodyam), lateral-thinking puzzles, emoji puzzles (Malayalam films and proverbs for ml, global films and idioms for en), picture-word rebus puzzles, funny odd-one-out sets, "did you know?" curiosities, and short detective mini-cases.** Every fun item has a correct answer, three distractors, three graded clues (Hard / Medium / Easy) and a short reveal line shown after you answer.
- **Mixer rules:** the same category never appears more than twice in a row; the fun share stays between 40% and 50%; fun items get harder (tier 1→5) as levels rise; items you have already seen on this device are avoided (`mau_seen_fun_v1`) until a whole category is used up. The daily challenge stays a fixed, language-independent set of logic puzzles.
- Logic puzzles that never end: sequences, pattern matrices, number locks, coding-decoding, symbol maths, ordering/ranking, truth-teller/liar, syllogisms, and grid logic (mini-zebra).
- **Per-puzzle timer.** Points = 10·difficulty·(1 + speed bonus)·(1 + streak bonus).
- **💡 Clues (Reasoning only):** every puzzle has Easy, Medium and Hard clues. Easy is the most revealing and costs the most points; Hard is a subtle nudge and costs the least. Costs are 50% / 30% / 15% of the base `10·d` (at least 1 point each), taken off the earned score, never below 0. You can take them in any order; each one stacks. Availability fades with your Reasoning level: 1–10 all three, 11–25 Medium+Hard, 26–50 Hard only, 51+ none. Locked options stay visible with a short explanation. Daily challenge uses the same profile level for gating.
- **Progress tracking:** best time per level, streaks, crowns, clues used, and clean (no-clue) solves. A faster clued time can beat your overall best without replacing a clean best. Crowns also include clean-run badges at 10 / 25 / 50 no-clue solves.
  - Crowns: bronze at L10, silver at L25, gold at L50, diamond at L100, then mythic every 100 levels.
  - Streak badges and daily-login-streak badges.
- **Daily challenge:** 5 puzzles, the same for everyone that day.
- **Saved progress:** stored on the device (`localStorage`, name only, no login), so you continue from your level next time.
- **🌐 Live board:** shows who is playing right now, using Supabase Realtime presence.

## 👥 Team Detective (multiplayer co-op)
- Detective Mode → *Team case* → *Create room*. Share `https://mind-among-us.vercel.app/?room=CODE` or the 5-letter code. Joining needs only a name (a link opened before picking a language opens the lobby right after the language is chosen).
- Everyone gets the **same case seed**. Players split the tasks: when one player solves a task, its facts go onto everyone's shared Case Board, with a race toast ("Asha solved: Footprints"). Crossed-out suspects are shared too. The shared timer starts when the host starts. Any player can accuse for the team; the reveal opens for everyone. The host can start the next team case.
- **Secret accomplice (optional, 3+ humans only):** the host can turn it on; one random human secretly learns who the killer is and tries to steer the team wrong. They may tamper once (hide a solved task's facts for 60 s). If the team accuses wrong, the accomplice wins 150 points. In solo play a human is **never** the accomplice.
- Emoji reactions sit in a floating 😀 button.
- Points: team members get half the solo score (no time penalties in team play).
- **Backend:** Supabase Realtime broadcast + presence (free tier, publishable key, no tables, no sign-in). The earliest joiner is host and sends a heartbeat lobby every 3 s; events (solve / mark / tamper / accuse) are an append-only log replayed by every client, and late joiners get the log from the host. If the host leaves, the next player takes over.

## Content
- **Handwritten puzzles:** en/ta/te/kn have 162 puzzles each (61 handwritten); ml has 174 (73 handwritten).
- **Procedural puzzles:** unlimited across 14 seeded generators.
- **Same puzzles for everyone:** puzzle ids such as `g.<type>.<d>.<seed>` regenerate deterministically, so all clients see identical puzzles.
- **Correctness and repeats:** every generated puzzle is checked by an independent solver to have exactly one answer, and a session avoids repeats.
- **Languages:** English, മലയാളം (most polished), தமிழ், తెలుగు, ಕನ್ನಡ. The ta/te/kn translations need a native-speaker review.

## Tests
`node test.js` runs about 401k assertions (`--quick` runs a smaller set):
- **Detective cases:** 13 levels × 600 seeds (7,800 cases): exactly one solution with all facts, no single task decisive, no decisive pair from level 4, soundness (no fact ever rules out the real killer), timeline invariants, every task puzzle valid and uniquely answerable, twists (frame, accomplice, alt weapon) appear at their levels, case text rendered in all 5 languages, Malayalam name inflection
- no repeats across 800 consecutive cases, fingerprint tracking
- scoring, ranks and stars, hint tokens, the team event reducer
- i18n completeness for all 5 languages
- Detective Training: generators, solvers, fun content, the mixer, clues, progression
- Browser QA (Playwright, not in the repo): a full solo case in en/ml/ta/te/kn at 360×640 and 390×844 with no JS errors or horizontal overflow, Training at both sizes, and 2-client and 3-client (accomplice) team smoke tests over real Supabase Realtime.

## Files
- `index.html`, `styles.css`, `manifest.json`
- `i18n.js` (UI text), `det_i18n.js` (Detective Mode text, 5 languages)
- `case_vocab.js`: settings, places, names, roles, motives, weapons (5 languages)
- `case.js`: case generator, solver, validator, task puzzles, case text, scoring and ranks
- `detective.js`: Detective Mode screens (solo + team)
- `net.js`: Supabase Realtime team session
- `gen.js`, `puzzles.js`, `fun_shared.js`, `fun_en.js`, `fun_ml.js`, `reason.js`: Detective Training
- `fx.js`: atmosphere effects
- `game.js`: app shell (language, title, menus, toasts)

## Known limits
- **Crimes:** every case is a murder for now. Theft, kidnapping and poisoning-only cases are planned but not built.
- **Languages:** English and Malayalam are the most polished. The Tamil, Telugu and Kannada UI and case text (and Training content) **need a native-speaker review**.
- **Team play:** co-op only, with no separate team scores. If two players accuse at the same moment, the first event to arrive wins. A determined player can read the case seed in devtools and solve it offline (no server authority on the free tier).
- **No global leaderboard / cloud profile:** that needs a database table; profiles stay on the device.
- **Training:** fun content is multiple choice only; ta/te/kn have about 78 fun items versus 170+ for en/ml.
- Leftover Escape Mode CSS and some unused i18n keys are still in the files (harmless, to be cleaned up).
