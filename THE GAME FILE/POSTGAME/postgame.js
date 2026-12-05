const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const won = params.get("result") === "win";
const left = params.get("left") || 0;
const tries = params.get("tries") || 0;

document.body.classList.add(won ? "win" : "lose");
$("title").textContent = won ? "Congratulations!" : "Better luck next time!";
$("detail").textContent = won
  ? `You found every pair in ${tries} attempts with ${left}s to spare.`
  : `Time ran out after ${tries} attempts.`;

// congratulations.mp3 on a win, failed.mp3 on a loss 
const SFX_BASE = "../../SFX/SOUND%20EFFECTS%20AND%20MG%20MUSICS/";
const resultSound = new Audio(SFX_BASE + (won ? "congratulations.mp3" : "failed.mp3"));
resultSound.volume = 0.7;
function playResultSound() {
  resultSound.play().catch(() => {
    // Browser blocked it -> play on the first click/key instead
    const resume = () => {
      document.removeEventListener("pointerdown", resume, true);
      document.removeEventListener("keydown", resume, true);
      resultSound.play().catch(() => {});
    };
    document.addEventListener("pointerdown", resume, true);
    document.addEventListener("keydown", resume, true);
  });
}
playResultSound();
window.addEventListener("pagehide", () => { resultSound.pause(); });

// back to Difficulty Selection if yes
$("btn-yes").addEventListener("click", () => {
  location.href = "../pregame/pregame.html?step=difficulty";
});

// Exit if no
$("btn-no").addEventListener("click", () => {
  $("screen-result").hidden = true;
  $("screen-exit").hidden = false;
  window.close();
});
