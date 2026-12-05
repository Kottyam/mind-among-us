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

### 🧩 Infinite Reasoning
- Pure logic puzzles that never end: sequences, pattern matrices, number locks, coding-decoding, symbol maths, ordering/ranking, truth-teller/liar, syllogisms, and grid logic (mini-zebra).
- **Per-puzzle timer.** Points = 10·difficulty·(1 + speed bonus)·(1 + streak bonus).
- **Progress tracking:** best time per level, streaks, and crowns.
  - Crowns: bronze at L10, silver at L25, gold at L50, diamond at L100, then mythic every 100 levels.
  - Streak badges and daily-login-streak badges.
- **Daily challenge:** 5 puzzles, the same for everyone that day.
- **Saved progress:** stored on the device (`localStorage`, name only, no login), so you continue from your level next time.
- **🌐 Live board:** shows who is playing right now, using Supabase Realtime presence.

## Multiplayer (real-time)
- **Starting a room:** Escape Mode → *Play with friends* → *Create room*. Share the `https://mind-among-us.vercel.app/?room=CODE` link or the 5-letter code. Joining needs only a name.
- **During play:** everyone plays the same seed live, with race toasts ("Anu cracked pin 3 first!"), a leaderboard, presence, emoji reactions, and steal/assist on another player's pin.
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
`node test.js` runs about 145k assertions; `--quick` runs a smaller set. They cover:
- i18n completeness
- generator validity and uniqueness over thousands of seeds, with independent solvers
- difficulty progression
- story and endless playthroughs
- every modifier
- the multiplayer engine
- the reasoning progression, scoring, crowns, persistence and daily challenge

## Files
- `index.html`, `styles.css`
- `i18n.js`: UI text in 5 languages
- `gen.js`: procedural generators and solvers
- `puzzles.js`: handwritten bank and views
- `logic.js`: Escape engine (rooms, cards, Mind, multiplayer seats)
- `fx.js`: atmosphere effects
- `net.js`: Supabase Realtime session
- `reason.js`: Infinite Reasoning
- `game.js`: UI

## Known limits
- **Cheating:** multiplayer is host-authoritative, so a determined player can read the state, including who the Mind is, in devtools.
- **No persistent global leaderboard:** cloud profile sync and a lasting leaderboard would need a database table. The only free Supabase project available is shared with another app, so the board only shows live presence. Profiles stay on the device.
- **Grid logic:** grid puzzles reach their full size at 4 people × 2 categories. After that, difficulty comes from clue pruning and indirect clues.
