# Pick Meme

A browser-based memory card game made of Filipino memes. Flip the cards, find every matching pair before the timer runs out, and enjoy the meme sound that plays with each match.

CC104 - BSIT DA Group 10

## How to Run

1. Download or clone the project and keep all folders together.
2. Open **`MAIN.html`** in your browser (Chrome, Edge or Firefox recommended).
3. Wait for the loading wheel, then press **Start** (this is what turns the music on).

> Tip: if any sound doesn't play when opening the file directly, run the project through a local server such as VS Code's *Live Server* extension.

## How to Play

1. Press **Start**, then **Play**, and choose a difficulty.
2. **Memorize!** All cards are shown face up for a few seconds, then flipped back.
3. Wait for the **3, 2, 1, GO!** countdown.
4. Flip two cards at a time. If they match, the pair stays open and its meme sound plays.
5. Find every pair before the timer runs out to win.
6. Use **Restart** during a game for a fresh, reshuffled board.

## Difficulty Levels

| Level  | Cards | Pairs | Time       | Memorize time |
|--------|-------|-------|------------|---------------|
| Easy   | 18    | 9     | 90 seconds | 5 seconds     |
| Normal | 24    | 12    | 60 seconds | 4 seconds     |
| Hard   | 30    | 15    | 40 seconds | 3 seconds     |

Each round picks a random set of memes from a pool of 28, so every game is different.

## Features

- Loading screen with an animated wheel and a Start button
- Three difficulty levels, each with its own background music
- Memorize phase and a 3-2-1-GO countdown before every round
- A unique meme sound for each of the 28 memes when a pair is matched
- Live HUD showing pairs found, number of tries and a countdown bar
- Win and lose result screens with their own music
- Restart button and quick Play Again flow

## Project Structure

```
MAIN.html                  <- open this to play
Assets/                    meme images, card backs, loading wheel frames, background
SFX/
  Meme sounds/             one sound per meme
  SOUND EFFECTS AND MG MUSICS/
    bgmusic/               pre-game and easy/normal/hard music
    321_GO!.mp3, congratulations.mp3, failed.mp3, card-flip.mp3
THE GAME FILE/
  PREGAME/                 loading screen, title, difficulty select
  INGAME/                  the game board and game logic
  POSTGAME/                win / lose results
  SFX/                     music and sound scripts
                           (PREGAME_MUSIC.js, GAME_MODE_MUSIC.js, meme_sounds.js, 321GO!.js)
```

## Built With

HTML, CSS and vanilla JavaScript. No frameworks or installs needed.

## The Team

- CERENIO, EMMANUEL A.
- LANUZA, STEVENE D.
- DE VERA, DENMARK KAISSER M.
- MAMARIL, JUAN SIDNEY A.
