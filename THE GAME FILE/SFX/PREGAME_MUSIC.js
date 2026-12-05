// PREGAME_MUSIC.js - background music for the pre-game (Play / difficulty) screen.

const PregameMusic = (() => {
  const bgm = new Audio("../../SFX/SOUND%20EFFECTS%20AND%20MG%20MUSICS/bgmusic/" + "pregame.mp3");
  bgm.loop = true;
  bgm.volume = 0.5;
  bgm.preload = "auto";
  let wanted = false;

  function tryPlay() {
    if (!wanted) return;
    bgm.play().catch(() => {
      // Browsers block sound until the player interacts with the page -> retry on the first click/key
      const resume = () => {
        document.removeEventListener("pointerdown", resume, true);
        document.removeEventListener("keydown", resume, true);
        tryPlay();
      };
      document.addEventListener("pointerdown", resume, true);
      document.addEventListener("keydown", resume, true);
    });
  }

  function start() { wanted = true; tryPlay(); }
  function stop() { wanted = false; bgm.pause(); bgm.currentTime = 0; }

  // Resolves when the song is loaded enough to play 
  function ready(timeoutMs = 5000) {
    return new Promise((resolve) => {
      if (bgm.readyState >= 3) return resolve();
      const done = () => resolve();
      bgm.addEventListener("canplaythrough", done, { once: true });
      bgm.addEventListener("error", done, { once: true });
      setTimeout(done, timeoutMs);
      bgm.load();
    });
  }

  return { start, stop, ready };
})();
