# Pick Meme

A browser-based memory card game made of Filipino memes. Memorize the cards, flip two at a time, and find every matching pair before the timer runs out. Each match plays that meme's own sound.

**Course:** CC104 · **Section Group 10**

## Group Members

- CERENIO, EMMANUEL A. (Group Leader)
- LANUZA, STEVENE D.
- DE VERA, DENMARK KAISSER M.
- MAMARIL, JUAN SIDNEY A.

## Launch Instructions

1. Download or clone the project and keep all folders together.
2. Open **`MAIN.html`** in a modern browser (Chrome, Edge or Firefox). It redirects to the game's first screen.
3. Wait for the loading wheel, then press **Start**. Browsers only allow sound after a click, so this button is what turns the music on.

No installation, server or internet connection is needed (the page fonts come from Google Fonts and fall back to default fonts when offline).

> If sound does not play when the file is opened directly, run the folder through a local server instead, for example the *Live Server* extension in VS Code.

## Gameplay Instructions

1. Press **Start**, then **Play**, and choose a difficulty.
2. **Memorize!** All cards are shown face up for a few seconds, then flip back.
3. Wait for the **3, 2, 1, GO!** countdown. The timer only starts after GO.
4. Click two cards per turn. A matching pair stays open (turns blue with a check mark) and plays its meme sound. A wrong pair flips back after a moment.
5. Find every pair before time runs out to win. The results screen shows your tries and time left, with its own music.
6. Press **Restart** at any time for a fresh, reshuffled board, or **Play again** on the results screen.

| Level  | Cards | Pairs | Time | Memorize time |
|--------|-------|-------|------|---------------|
| Easy   | 18    | 9     | 90 s | 5 s |
| Normal | 24    | 12    | 60 s | 4 s |
| Hard   | 30    | 15    | 40 s | 3 s |

Each round picks a random set of memes from a pool of 28.

## Screenshots

| Loading screen | Start button |
|---|---|
| ![Loading screen](https://github.com/hazlikesturtles/CC104-DA-Group10-PickMeme./blob/main/Documentation%20pictures/loading%20screen.png) | ![Start button](https://github.com/hazlikesturtles/CC104-DA-Group10-PickMeme./blob/main/Documentation%20pictures/Start%20button.png) |

| Title screen | Difficulty selection |
|---|---|
| ![Title screen](https://github.com/hazlikesturtles/CC104-DA-Group10-PickMeme./blob/main/Documentation%20pictures/title%20screen.png) | ![Difficulty selection](https://github.com/hazlikesturtles/CC104-DA-Group10-PickMeme./blob/main/Documentation%20pictures/Difficulty%20Selection.png) |

| Memorize phase | 3-2-1-GO countdown |
|---|---|
| ![Memorize phase](https://github.com/hazlikesturtles/CC104-DA-Group10-PickMeme./blob/main/Documentation%20pictures/Memorize%20phase.png) | ![Countdown](https://github.com/hazlikesturtles/CC104-DA-Group10-PickMeme./blob/main/Documentation%20pictures/Countdown%20phase.png) |

| Playing (one pair found) | Win screen |
|---|---|
| ![Playing](https://github.com/hazlikesturtles/CC104-DA-Group10-PickMeme./blob/main/Documentation%20pictures/Playing.png) | ![Win screen](https://github.com/hazlikesturtles/CC104-DA-Group10-PickMeme./blob/main/Documentation%20pictures/Win%20screen.png) |

| Lose screen |
|---|
| ![Lose screen](https://github.com/hazlikesturtles/CC104-DA-Group10-PickMeme./blob/main/Documentation%20pictures/Lose%20screen.png) |

## Data Structures

| Data structure | Where | Purpose |
|---|---|---|
| **Array** `MEMES` | `INGAME/ingame.js` | 28 image tags; the index is each meme's id |
| **Array** `MEME_SOUNDS` | `SFX/meme_sounds.js` | 28 sound paths in the same order as `MEMES`, so one index finds both the image and the sound |
| **Object (map)** `DIFFICULTIES` | `INGAME/ingame.js` | Pairs and seconds for `easy`, `normal` and `hard` |
| **Array** `gameMemes` | `INGAME/ingame.js` | Ids of the memes chosen for the current round |
| **Array** `deck` | `INGAME/ingame.js` | The chosen ids duplicated and shuffled, one entry per card on the board |
| **DOM nodes with `data-meme`** | `INGAME/ingame.js` | Each card button stores its meme id in a data attribute so two cards can be compared |
| **State variables** | `INGAME/ingame.js` | `first`, `locked`, `found`, `attempts`, `remaining`, `ended`, `runId` hold the whole game state |
| **Array of cue objects** `CUES` | `SFX/321GO!.js` | Time in seconds and picture for each of 3, 2, 1, GO! |
| **Query string** (`URLSearchParams`) | all pages | Passes the difficulty and the result between screens (`?d=easy`, `?result=win&left=38&tries=14`) |
| **Promise** | `PREGAME_MUSIC.js`, `321GO!.js` | Waits for audio and images to finish loading |

## Algorithms

- **Fisher-Yates shuffle** (`shuffle`, `ingame.js`). Walks the array from the end, swaps each item with a random earlier one. Every ordering is equally likely and it runs in O(n). Used to choose which memes appear and to shuffle the cards on the board.
- **Pair matching** (`pick`, `ingame.js`). Two flipped cards match when their `data-meme` ids are equal, an O(1) comparison. A `locked` flag blocks a third click while the pair is being checked.
- **Win and lose detection**. The game is won when `found` equals the number of pairs, and lost when the one-second timer (`setInterval`) reaches zero.
- **Round cancellation with a token** (`runId`). Every Restart increases `runId`. Timers from the previous round compare their saved number to the current one and stop themselves if it changed.
- **Audio-clock synchronization** (`run`, `321GO!.js`). The 3, 2, 1, GO! pictures are shown when the audio's own `currentTime` reaches each cue time, checked every animation frame with `requestAnimationFrame`, so pictures never drift from the voice.
- **Fallback path search** (`findAudio`, `findImage`, `321GO!.js`). Tries a list of possible folders one by one until a file loads (a linear search).
- **Autoplay-safe audio**. Music and sounds try to play, and if the browser blocks them they retry on the next click or key press.

## Key Functions

| Function | File | What it does |
|---|---|---|
| `show(id)` | `PREGAME/pregame.js` | Shows one screen and hides the others |
| `PregameMusic.start / stop / ready` | `SFX/PREGAME_MUSIC.js` | Plays, stops and preloads the title music |
| `GameModeMusic.start(diff) / stop` | `SFX/GAME_MODE_MUSIC.js` | Plays the music for the chosen difficulty |
| `shuffle(arr)` | `INGAME/ingame.js` | Fisher-Yates shuffle |
| `startGame(isRestart)` | `INGAME/ingame.js` | Builds a fresh shuffled board and resets the state |
| `runIntro(myRun, isRestart)` | `INGAME/ingame.js` | Memorize phase, then the countdown |
| `beginPlay()` | `INGAME/ingame.js` | Unlocks the board, starts the music and the timer |
| `pick(card)` | `INGAME/ingame.js` | Handles a card click, the match check and the meme sound |
| `updateHud()` | `INGAME/ingame.js` | Updates pairs, tries, time and the progress bar |
| `finish(result)` | `INGAME/ingame.js` | Stops the game and opens the results page |
| `Countdown.start / stop / unlock` | `SFX/321GO!.js` | Runs the synchronized 3-2-1-GO countdown |
| `playResultSound()` | `POSTGAME/postgame.js` | Plays the win or lose music |

## Project Structure

```
MAIN.html                  <- open this to play
README.md
Screenshots/               images used in this README
Assets/                    meme images, card backs, loading wheel frames, background
SFX/
  Meme sounds/             one sound per meme
  SOUND EFFECTS AND MG MUSICS/
    bgmusic/               pre-game and easy/normal/hard music
    321_GO!.mp3, congratulations.mp3, failed.mp3, card-flip.mp3
THE GAME FILE/
  PREGAME/                 loading screen, title, difficulty select
  INGAME/                  game board and game logic
  POSTGAME/                win / lose results
  SFX/                     PREGAME_MUSIC.js, GAME_MODE_MUSIC.js, meme_sounds.js, 321GO!.js
```

## Built With

HTML, CSS and vanilla JavaScript. No frameworks or installs needed.
