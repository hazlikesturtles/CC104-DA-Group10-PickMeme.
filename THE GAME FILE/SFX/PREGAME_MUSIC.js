const $ = (id) => document.getElementById(id);
const screens = ["screen-start", "screen-difficulty", "screen-exit"];

// Update this path if your pregame script is in a different folder relative to SFX/SOUND EFFECTS AND MG MUSICS/bgmusic/
const pregameBgm = new Audio(
  "../SFX/SOUND EFFECTS AND MG MUSICS/bgmusic/pregame.mp3"
);
pregameBgm.loop = true;
pregameBgm.volume = 0.5;

function startPregameMusic() {
  pregameBgm.play().catch(() => {
    // Browsers may block autoplay until the user interacts with the page
    const resumeOnInteraction = () => {
      pregameBgm.play().catch(() => {});
      document.removeEventListener("click", resumeOnInteraction);
      document.removeEventListener("keydown", resumeOnInteraction);
    };
    document.addEventListener("click", resumeOnInteraction);
    document.addEventListener("keydown", resumeOnInteraction);
  });
}

function stopPregameMusic() {
  pregameBgm.pause();
  pregameBgm.currentTime = 0;
}

function show(id) {
  screens.forEach((s) => ($(s).hidden = s !== id));
}

startPregameMusic();

// Play Again from the post-game screen lands straight on difficulty selection
if (new URLSearchParams(location.search).get("step") === "difficulty") {
  show("screen-difficulty");
}

$("btn-play").addEventListener("click", () => show("screen-difficulty"));
$("btn-exit").addEventListener("click", () => {
  stopPregameMusic();
  show("screen-exit");
  window.close(); // only works if the tab was opened by a script
});

document.querySelectorAll(".diff").forEach((btn) => {
  btn.addEventListener("click", () => {
    stopPregameMusic();
    location.href = `../ingame/ingame.html?d=${btn.dataset.diff}`;
  });
});

// Also stop music if the page is unloaded or hidden (e.g., navigation or tab close)
window.addEventListener("pagehide", stopPregameMusic);