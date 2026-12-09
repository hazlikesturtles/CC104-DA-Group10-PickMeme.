
const GameModeMusic = (() => {
  const BGM_BASE = "../../SFX/SOUND%20EFFECTS%20AND%20MG%20MUSICS/bgmusic/";
  const MODE_FILES = { easy: "easymode.mp3", normal: "normamode.mp3", hard: "hardmode.mp3" };
  let bgm = null;
  let wanted = false;

  function tryPlay() {
    if (!wanted || !bgm) return;
    bgm.play().catch(() => {
      const resume = () => {
        document.removeEventListener("pointerdown", resume, true);
        document.removeEventListener("keydown", resume, true);
        tryPlay();
      };
      document.addEventListener("pointerdown", resume, true);
      document.addEventListener("keydown", resume, true);
    });
  }

  function start(diff) {
    stop();
    bgm = new Audio(BGM_BASE + (MODE_FILES[diff] || MODE_FILES.normal));
    bgm.loop = true;
    bgm.volume = 0.4;
    wanted = true;
    tryPlay();
  }

  function stop() {
    wanted = false;
    if (bgm) { bgm.pause(); bgm.currentTime = 0; }
  }

  return { start, stop };
})();
