const Countdown = (() => {
  // ---- audio: file name(s) and folders to look in ----
  const AUDIO_NAMES = ["321_GO!.mp3", "321GO!.mp3", "321_GO.mp3", "321GO.mp3"];
  const AUDIO_DIRS = [
    "../../SFX/SOUND%20EFFECTS%20AND%20MG%20MUSICS/", "../SFX/SOUND%20EFFECTS%20AND%20MG%20MUSICS/",
    "../../SFX/", "../SFX/", "../../", "../", "", "../../Assets/", "../Assets/"
  ];
  // ---- pictures ----
  const IMAGE_DIRS = ["../../Assets/", "../Assets/", "Assets/", "../../../Assets/", ""];

  // When each call is heard in the audio file (seconds): "3", "2", "1", "GO!"
  const CUES = [
    { t: 0.50, file: "number_3_transparent.png", text: "3" },
    { t: 1.55, file: "number_2_transparent.png", text: "2" },
    { t: 2.45, file: "number_1_transparent.png", text: "1" },
    { t: 3.45, file: "GO__transparent.png",      text: "GO!" }
  ];
  const END = 4.55;   // seconds into the audio when the voice is done -> onDone()

  //  overlay (uses the HTML's #countdown / #cd-img if present, otherwise builds its own) ----
  let overlay = document.getElementById("countdown");
  let img = document.getElementById("cd-img");
  if (!overlay || !img) {
    overlay = document.createElement("div");
    overlay.id = "countdown"; overlay.hidden = true;
    overlay.style.cssText = "position:fixed;inset:0;z-index:30;display:grid;place-items:center;background:rgba(244,245,247,.6);pointer-events:none";
    img = document.createElement("img");
    img.id = "cd-img"; img.alt = "";
    img.style.cssText = "width:min(48vh,70vw,380px);height:auto";
    overlay.appendChild(img);
    document.body.appendChild(overlay);
  }
  const txt = document.createElement("div");   // used for "Click to start" and as a fallback if a picture is missing
  txt.style.cssText = "display:none;font-family:'Permanent Marker','Impact',cursive;font-size:min(30vh,200px);color:#111;text-align:center;line-height:1";
  overlay.appendChild(txt);

  //  find the files 
  function findAudio() {
    const urls = [];
    AUDIO_DIRS.forEach((d) => AUDIO_NAMES.forEach((n) => urls.push(d + encodeURIComponent(n).replace(/%21/g, "!"))));
    return new Promise((resolve) => {
      (function next(i) {
        if (i >= urls.length) { console.warn("Countdown: audio file not found (looked for 321_GO!.mp3)"); return resolve(null); }
        const a = new Audio();
        let done = false;
        const fail = () => { if (!done) { done = true; next(i + 1); } };
        a.addEventListener("loadedmetadata", () => { if (!done) { done = true; console.log("Countdown audio:", urls[i]); resolve(a); } });
        a.addEventListener("error", fail);
        setTimeout(fail, 4000);
        a.preload = "auto";
        a.src = urls[i];
      })(0);
    });
  }

  function findImage(file) {
    return new Promise((resolve) => {
      (function next(i) {
        if (i >= IMAGE_DIRS.length) { console.warn("Countdown: picture not found:", file); return resolve(null); }
        const im = new Image();
        im.onload = () => resolve(IMAGE_DIRS[i] + file);
        im.onerror = () => next(i + 1);
        im.src = IMAGE_DIRS[i] + file;
      })(0);
    });
  }

  const assets = Promise.all([findAudio(), Promise.all(CUES.map((c) => findImage(c.file)))]);

  let raf = null;
  let token = 0;   // changes on start/stop so an old countdown can't continue
  let waitingClick = null;

  function popIn(el) {
    el.classList.remove("pop");
    void el.offsetWidth;          // restart the pop animation
    el.classList.add("pop");
  }

  function showCue(i, urls) {
    overlay.hidden = false;
    if (urls[i]) {
      txt.style.display = "none";
      img.style.display = "";
      img.src = urls[i]; img.alt = CUES[i].text;
      popIn(img);
    } else {                      // picture missing -> big text instead
      img.style.display = "none";
      txt.style.display = "block"; txt.textContent = CUES[i].text;
      popIn(txt);
    }
  }

  function stop() {
    token++;
    cancelAnimationFrame(raf);
    if (waitingClick) { document.removeEventListener("pointerdown", waitingClick, true); document.removeEventListener("keydown", waitingClick, true); waitingClick = null; }
    assets.then(([a]) => { if (a) a.pause(); });
    overlay.hidden = true;
    overlay.style.pointerEvents = "none";
    txt.style.display = "none";
  }

  // Shows each picture exactly when the voice says it (uses the audio's own clock)
  function run(myToken, aud, urls, onDone, useAudio) {
    let shown = -1;
    const t0 = performance.now();
    const clock = useAudio ? () => aud.currentTime : () => (performance.now() - t0) / 1000;
    (function loop() {
      if (myToken !== token) return;
      const t = clock();
      while (shown + 1 < CUES.length && t >= CUES[shown + 1].t) { shown++; showCue(shown, urls); }
      if (t >= END) { if (aud) aud.pause(); overlay.hidden = true; onDone(); return; }
      raf = requestAnimationFrame(loop);
    })();
  }

  // opts.noPrompt = true (used after the Restart button): never show "Click to start!"
  function start(onDone, opts) {
    const noPrompt = !!(opts && opts.noPrompt);
    stop();
    const myToken = token;
    assets.then(([aud, urls]) => {
      if (myToken !== token) return;
      if (!aud) return run(myToken, null, urls, onDone, false);
      aud.currentTime = 0;
      aud.play().then(() => {
        if (myToken === token) run(myToken, aud, urls, onDone, true);
      }).catch(() => {
        if (myToken !== token) return;
        if (noPrompt) {
          // Restart: no prompt. Try the sound once more, otherwise run silently.
          aud.currentTime = 0;
          aud.play().then(() => { if (myToken === token) run(myToken, aud, urls, onDone, true); })
                    .catch(() => { if (myToken === token) run(myToken, null, urls, onDone, false); });
          return;
        }
        // First load: the browser blocks sound until you click the page once -> ask for a click, then play
        overlay.hidden = false; overlay.style.pointerEvents = "auto";
        img.style.display = "none"; txt.style.display = "block";
        txt.style.fontSize = "min(9vh,64px)"; txt.textContent = "Click to start!";
        waitingClick = () => {
          document.removeEventListener("pointerdown", waitingClick, true);
          document.removeEventListener("keydown", waitingClick, true);
          waitingClick = null;
          if (myToken !== token) return;
          overlay.style.pointerEvents = "none"; txt.style.fontSize = "";
          aud.currentTime = 0;
          aud.play().then(() => run(myToken, aud, urls, onDone, true))
                    .catch(() => run(myToken, null, urls, onDone, false));
        };
        document.addEventListener("pointerdown", waitingClick, true);
        document.addEventListener("keydown", waitingClick, true);
      });
    });
  }

  // Call inside a click handler (e.g. Restart) so the browser allows the countdown sound later
  function unlock() {
    assets.then(([a]) => {
      if (!a) return;
      a.play().then(() => { a.pause(); a.currentTime = 0; }).catch(() => {});
    });
  }

  return { start, stop, unlock };
})();
