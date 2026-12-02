# letterfall

[![make.fun · Build a Word Game People Want to Play](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sbx20100804/letterfall/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sbx20100804/letterfall/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

LETTERFALL is a word game about catching rain: letters fall from the sky in columns, and you catch them — by typing the letter or clicking the tile — to build words in your tray. Press ENTER to bank a word (3+ letters) for points before its letters hit the floor. Longer words and rare gold letters (J, Q, X, Z) score more, banking words in a row raises your combo up to ×5, and every letter that lands costs one of your 5 lives. Levels speed the rain up every 4 words. Runs entirely offline in a desktop browser from static files.

## The twist

Most word games hand you the letters. Letterfall makes you catch them first: the letters you need are falling, the letters you don't need are falling too, and every catch is a choice — grab what your word needs, or sweep up a letter that's about to land and lose a life? Your tray holds 7 letters, so a junk catch costs you room; a clean catch keeps your word alive. It plays like an arcade game and reads like a word game.

## Rules

- Letters rain down 8 columns. Catch one by typing its letter (catches the lowest tile with it) or by clicking the tile.
- Caught letters go into your tray (7 slots). BACKSPACE takes the last one back out.
- Press ENTER to bank the tray: if it spells a word in the built-in dictionary (2,300+ common English words), you score (letter values) × (word length) × (combo). If not, the tray clears and your combo resets to ×1.
- A letter that hits the floor costs 1 life. You have 5.
- Every 4 banked words the level rises: the rain falls faster and spawns quicker.
- Gold tiles (J, Q, X, Z) are worth 8–10 points each — worth the reach.

## Controls

| Key / mouse | Does |
| --- | --- |
| A–Z | Catch the lowest falling tile with that letter |
| Click a tile | Catch that tile |
| ENTER | Bank the tray as a word |
| BACKSPACE | Remove the last tray letter |
| SPACE / click | Start, or play again after game over |
| P or ESC | Pause / resume |
| M | Mute / unmute the blips |

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — or serve `game/` from any static file server and open `index.html`. No build step, no network requests, no install.

---

<sub>Entered on [make.fun](https://make.fun/?ref=4gnyc7k2&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
