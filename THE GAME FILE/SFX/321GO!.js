// 321GO!.js  --  "3, 2, 1, GO!" countdown (pictures + audio, synced)
// Used by INGAME/ingame.js:  Countdown.start(onDone)  /  Countdown.stop()
// Needs these elements in ingame.html: #countdown and #cd-img

const Countdown = (() => {
  const AUDIO_SRC = "../../SFX/SOUND%20EFFECTS%20AND%20MG%20MUSICS/321_GO!.mp3";

  // When each call is heard in the audio file (seconds): "3", "2", "1", "GO!"
  const CUES = [
    { t: 0.50, img: "../../Assets/number_3_transparent.png", alt: "3" },
    { t: 1.55, img: "../../Assets/number_2_transparent.png", alt: "2" },
    { t: 2.45, img: "../../Assets/number_1_transparent.png", alt: "1" },
    { t: 3.45, img: "../../Assets/GO__transparent.png",      alt: "GO!" }
  ];
  const END = 4.55;   // seconds into the audio when the voice is done -> onDone()

  let overlay = document.getElementById("countdown");
  let img = document.getElementById("cd-img");
  if (!overlay || !img) {   // HTML has no countdown elements -> build them here
    overlay = document.createElement("div");
    overlay.id = "countdown"; overlay.hidden = true;
    overlay.style.cssText = "position:fixed;inset:0;z-index:30;display:grid;place-items:center;background:rgba(244,245,247,.6);pointer-events:none";
    img = document.createElement("img");
    img.id = "cd-img"; img.alt = "";
    img.style.cssText = "width:min(48vh,70vw,380px);height:auto";
    overlay.appendChild(img);
    document.body.appendChild(overlay);
  }
  const audio = new Audio(AUDIO_SRC);
  audio.preload = "auto";
  CUES.forEach((c) => { new Image().src = c.img; });   // preload the pictures

  let raf = null;
  let token = 0;   // changes on start/stop so an old countdown can't continue

  function showCue(cue) {
    img.src = cue.img;
    img.alt = cue.alt;
    img.classList.remove("pop");
    void img.offsetWidth;          // restart the pop animation
    img.classList.add("pop");
    overlay.hidden = false;
  }

  function stop() {
    token++;
    cancelAnimationFrame(raf);
    audio.pause();
    overlay.hidden = true;
  }

  // Shows each picture exactly when the voice says it (uses the audio's own clock)
  function start(onDone) {
    stop();
    const myToken = token;
    let shown = -1;
    let clock = () => audio.currentTime;

    function loop() {
      if (myToken !== token) return;
      const t = clock();
      while (shown + 1 < CUES.length && t >= CUES[shown + 1].t) { shown++; showCue(CUES[shown]); }
      if (t >= END) { audio.pause(); overlay.hidden = true; onDone(); return; }
      raf = requestAnimationFrame(loop);
    }

    audio.currentTime = 0;
    audio.play().then(() => {
      if (myToken === token) loop();
    }).catch((err) => {
      // Browser blocked the sound: still run the visual countdown on a normal timer
      console.log("Countdown sound could not play:", err);
      const t0 = performance.now();
      clock = () => (performance.now() - t0) / 1000;
      if (myToken === token) loop();
    });
  }

  return { start, stop };
})();
