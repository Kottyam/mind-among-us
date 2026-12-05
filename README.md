# ഉള്ളിലെ ശത്രു — The Mind Among Us

A psychological-thriller puzzle game that runs in the browser. Plain HTML/CSS/JS with no build step, no LLM, and no paid APIs. It works on phones and old PCs.

**Play:** https://mind-among-us.vercel.app/

## Two modes
### 🚪 Escape Mode
- **Story:** six chambers. You crack the pins on each lock while bot (or human) teammates work theirs. One teammate is the Mind and secretly sabotages the run. Collect evidence, then accuse.
- **Endless run:** after chamber 6 (or straight from the menu), rooms keep coming and each is harder than the last. Score = depth + points + time left. Your best score is saved on the device.
- **Cards after each room:** choose 1 of 3, roguelike style.
  - Boons: +time, +fuse, +heart, skip, oracle, swaps, slow timer, reveal a culprit hint, easy room.
  - Curses: double difficulty, glass (1 life), blind, darkness, rush. Curses raise the score multiplier (up to ×8).
  - Active cards appear in the HUD.
- **Hearts and timer:** a timeout or a blown fuse costs a heart. You start with 3 hearts (max 5).
- **Visual effects:** lightweight canvas effects (dust, fog, flicker, vignette) with a colour palette per room, plus a burst and shake when you crack a pin. The pixel ratio is capped, effects pause in a hidden tab, and they turn off under `prefers-reduced-motion`.

### 🧩 Infinite Puzzles (was "Infinite Reasoning")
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

## Multiplayer (real-time)
- **Starting a room:** Escape Mode → *Play with friends* → *Create room*. Share the `https://mind-among-us.vercel.app/?room=CODE` link or the 5-letter code. Joining needs only a name.
- **During play:** everyone plays the same seed live, with race toasts ("Anu cracked pin 3 first!"), a leaderboard, presence, emoji reactions, and steal/assist on another player's pin. Reactions sit in a compact 😀 button on the HUD (or a reserved top-right corner on the end screen). The picker opens only on tap and closes after you pick; floating emoji animations do not capture taps.
- **Host controls:** start, kick, mode, human-Mind toggle (3+ players), team-vs-team race.
- **The Mind:** bots fill empty seats. With 3+ humans the Mind may be a human, who gets a private role screen plus *mislead* and *corrupt a pin*.
- **Reconnecting:** refreshing the page rejoins your seat. If the host leaves, another player takes over.
- **Backend:** Supabase Realtime broadcast and presence on the free tier. No database tables and no user sign-in. The game is host-authoritative: the host runs the engine and broadcasts state about every 400 ms.

## How difficulty scales
- **Escape:** the difficulty `d` is about `1 + 0.75·depth`, with no upper limit. Generators grow along with `d`:
  - longer and multi-rule sequences
  - more digits and clues in locks
  - more people, categories and pruned clues in grid and order puzzles
  - more liars and statements
  - 4-set syllogisms
  - bigger memory and count puzzles
  - Pins per room rise with depth, and so does the time per pin.
- **Reasoning:** level *n* is difficulty *n*. The time limit grows slightly, but slower than the difficulty does.

## Content
- **Handwritten puzzles:** en/ta/te/kn have 162 puzzles each (61 handwritten); ml has 174 (73 handwritten).
- **Procedural puzzles:** unlimited across 14 seeded generators.
- **Same puzzles for everyone:** puzzle ids such as `g.<type>.<d>.<seed>` regenerate deterministically, so all clients see identical puzzles.
- **Correctness and repeats:** every generated puzzle is checked by an independent solver to have exactly one answer, and a session avoids repeats.
- **Languages:** English, മലയാളം (most polished), தமிழ், తెలుగు, ಕನ್ನಡ. The ta/te/kn translations need a native-speaker review.

## Tests
`node test.js` runs about 168k assertions; `--quick` runs a smaller set. They cover:
- i18n completeness
- generator validity and uniqueness over thousands of seeds, with independent solvers
- difficulty progression
- story and endless playthroughs
- every modifier
- the multiplayer engine
- the reasoning progression, scoring, crowns, persistence, daily challenge, and tiered clues (texts in all languages, point deductions, and level gating)
- every fun item in every language (4 distinct options, one correct answer, three graded clues, reveal line, no answer leak in the Hard clue), the content mixer (alternation, fun share, rising tiers, no repeats, seen-ID tracking and recycling, determinism) and level-based clue cost

## Files
- `index.html`, `styles.css`
- `i18n.js`: UI text in 5 languages
- `gen.js`: procedural generators and solvers
- `puzzles.js`: handwritten bank and views, plus the fun-item registry
- `fun_shared.js` (odd-one-out, emoji films and universal riddles in 5 languages), `fun_en.js`, `fun_ml.js`: fun content
- `logic.js`: Escape engine (rooms, cards, Mind, multiplayer seats)
- `fx.js`: atmosphere effects
- `net.js`: Supabase Realtime session
- `reason.js`: Infinite Reasoning
- `game.js`: UI

## Known limits
- **Fun content is multiple choice only.** Free-text answers (with accepted spelling variants) are risky for Malayalam/Tamil/Telugu/Kannada, so every fun item offers four options. Option order is shuffled.
- **Fun content size:** English and Malayalam have 170+ fun items each; Tamil, Telugu and Kannada have about 78 (odd-one-out sets, emoji films, and translated riddles/tricks/curiosities). Their wording **needs review by a native speaker**. Kerala facts and Malayalam film or proverb items should be spot-checked by a Malayali before wide release.
- **Cheating:** multiplayer is host-authoritative, so a determined player can read the state, including who the Mind is, in devtools.
- **No persistent global leaderboard:** cloud profile sync and a lasting leaderboard would need a database table. The only free Supabase project available is shared with another app, so the board only shows live presence. Profiles stay on the device.
- **Grid logic:** grid puzzles reach their full size at 4 people × 2 categories. After that, difficulty comes from clue pruning and indirect clues.
- **Clues are Reasoning-only:** Escape Mode keeps its existing hint, teammate-help and perk systems. Easy clues can come close to the answer without stating it outright. The ta/te/kn clue wording still needs a native-speaker review.
