const $ = (id) => document.getElementById(id);
const screens = ["screen-loading", "screen-start", "screen-difficulty", "screen-exit"];

function show(id) {
  screens.forEach((s) => ($(s).hidden = s !== id));
}

const afterStart = new URLSearchParams(location.search).get("step") === "difficulty"
  ? "screen-difficulty" : "screen-start";

const WHEEL_FRAMES = ["", "2", "3", "4", "5", "6", "7", "8"].map((n) => `../../Assets/LoadingWheel${n}.png`);
let wheelFrame = 0;
const wheelImg = $("loading-wheel");
const wheelTimer = setInterval(() => {
  wheelFrame = (wheelFrame + 1) % WHEEL_FRAMES.length;
  wheelImg.src = WHEEL_FRAMES[wheelFrame];
}, 100);

const preloadFrames = Promise.all(WHEEL_FRAMES.map((src) => new Promise((res) => {
  const im = new Image(); im.onload = im.onerror = res; im.src = src;
})));
const minimumWait = new Promise((res) => setTimeout(res, 1500));   // show the wheel for at least 1.5s

Promise.all([preloadFrames, PregameMusic.ready(), minimumWait]).then(() => {
  clearInterval(wheelTimer);
  wheelImg.hidden = true;
  $("loading-text").textContent = "Ready!";
  $("btn-start").hidden = false;
  $("btn-start").focus();
});

// need to click the start button para mag play music since u need to interact sa website for music to play, just a loading feature trick para mag interact ang user sa game
$("btn-start").addEventListener("click", () => {
  PregameMusic.start();
  show(afterStart);
});

$("btn-play").addEventListener("click", () => show("screen-difficulty"));
$("btn-exit").addEventListener("click", () => {
  PregameMusic.stop();
  show("screen-exit");
  window.close(); // only works if the tab was opened by a script
});

document.querySelectorAll(".diff").forEach((btn) => {
  btn.addEventListener("click", () => {
    PregameMusic.stop();
    location.href = `../ingame/ingame.html?d=${btn.dataset.diff}`;
  });
});

window.addEventListener("pagehide", () => PregameMusic.stop());
