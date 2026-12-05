# ഉള്ളിലെ ശത്രു — The Mind Among Us

A psychological-thriller **puzzle campaign** that runs in any browser (phones and old PCs). It's pure HTML/CSS/JS with no build step, no paid APIs and no LLM. Graphics are CSS/SVG only.

**Play:** https://mind-among-us.vercel.app/

## Languages
English · മലയാളം · தமிழ் · తెలుగు · ಕನ್ನಡ. You pick one on first launch, and you can change it any time from ☰ Menu. The choice is saved in `localStorage`.

## How it plays
1. Your team is locked in a research facility with **6 chambers**: Archive Room → Server Room → Lab → CCTV Room → Office → Vault. Each chamber unlocks the next, and difficulty rises as you go.
2. Each chamber has a lock with several **pins**. Every pin is a puzzle. You solve your own pins, and your 4 AI teammates work on theirs.
3. **Teamwork:**
   - Ask a teammate for a hint. One of them is the Mind, and the Mind's hints usually lie.
   - When a teammate gets stuck (🆘), solve their pin for them.
   - 3 fuses per chamber. If all of them blow, you get a *blackout*: your puzzles reshuffle, but it isn't game over.
4. Every cracked chamber gives you a **locked evidence puzzle**: cipher note, wall knocks, torn photo, CCTV clock order, or fingerprint match. Solving it reveals a true fact about the Mind (glasses, handedness, where they were at night, favourite colour, shoes).
5. Open **Suspects** to see each teammate's profile card and cross out anyone who doesn't match. Rows that contradict the evidence are highlighted for you.
6. **Sabotage:** sometimes the Mind tampers with a pin. Read the access log to earn a bonus clue that clears an innocent teammate.
7. At the Vault, **accuse** someone. A right accusation triggers a glitch reveal; a wrong one lets the Mind escape.

The Mind, everyone's attributes, the evidence order and the evidence puzzles are randomised every game. A generator guarantees that the 5 evidence facts always point to exactly one suspect, and never fewer than 2 suspects remain after 3 facts. Progress auto-saves.

## Puzzle bank
| Language | Puzzles |
|---|---|
| English | 133 |
| മലയാളം | 140 |
| தமிழ் | 133 |
| తెలుగు | 133 |
| ಕನ್ನಡ | 133 |

**Shared across all languages (101):** sequences, arithmetic, symbol algebra, codes, analog clocks, visual odd-one-out and counting, and memory flashes.

**Per language:** 16 riddles, 10 word puzzles, and 6 real-word scrambles split into akshara tiles. Malayalam has 7 extra traditional-style riddles.

## Files
- `i18n.js`: all UI and story strings for the 5 languages
- `puzzles.js`: the puzzle bank and SVG helpers
- `logic.js`: the game engine. State is pure JSON, ready for multiplayer later.
- `game.js`: the UI
- `styles.css`: styles and animations (door, vault dial, flicker, card flip, stamp, cross-out, glitch). Respects `prefers-reduced-motion`.
- `test.js`: run with `node test.js`. Covers i18n completeness, validity of every puzzle in every language, evidence uniqueness over 500 seeds, full playthroughs, blackout, help honesty, and language switching.
