// 6 values x 2 = 12 cards (4 x 3 grid). dito niyo i rereplace yung mga emojis into memes

const MEMES = [
    '<img src="../../Assets/67.jpg" alt="67">',
    '<img src="../../Assets/Alamano.png" alt="Alamano">',
    '<img src="../../Assets/Andito%20na%20si%20bong%20revilia.jpg" alt="Andito na si bong revilia">',
    '<img src="../../Assets/Anlala.jpg" alt="Anlala">',
    '<img src="../../Assets/Aray%20ko.jpg" alt="Aray ko">',
    '<img src="../../Assets/Baka%20renejay%20to.png" alt="Baka renejay to">',
    '<img src="../../Assets/Batang%20pasawayyyy.jpg" alt="Batang pasawayyyy">',
    '<img src="../../Assets/Bigyan%20ng%20jacket%20yan.jpg" alt="Bigyan ng jacket yan">',
    '<img src="../../Assets/Bulalord.png" alt="Bulalord">',
    '<img src="../../Assets/Burst%20fade%20parin%20to%20ya.png" alt="Burst fade parin to ya">',
    '<img src="../../Assets/Caloocan%20boy.jpg" alt="Caloocan boy">',
    '<img src="../../Assets/Coke%20tota%20tola.png" alt="Coke tota tola">',
    '<img src="../../Assets/Depende%20kung%203%20yan.jpg" alt="Depende kung 3 yan">',
    '<img src="../../Assets/HOY!%20Walang%20kaninboseng.png" alt="HOY! Walang kaninboseng">',
    '<img src="../../Assets/Happy%20New%20year%20Ibriwan.jpg" alt="Happy New year Ibriwan">',
    '<img src="../../Assets/Jelo%20cruz%20na%20tomboy%20na%20mataba.png" alt="Jelo cruz na tomboy na mataba">',
    '<img src="../../Assets/listen%20look%20and%20learn%20raffy%20tulfo.jpg" alt="Listen look and learn">',
    '<img src="../../Assets/Love,%20Joy,%20Hope.jpg" alt="Love, Joy, Hope">',
    '<img src="../../Assets/Maganda%20ang%20buhay.jpg" alt="Maganda ang buhay">',
    '<img src="../../Assets/Mama!!.png" alt="Mama!!">',
    '<img src="../../Assets/Nag%20kaon%20ka%20na%20lab.jpg" alt="Nag kaon ka na lab">',
    '<img src="../../Assets/Pano%20mo%20nasabi.jpg" alt="Pano mo nasabi">',
    '<img src="../../Assets/Ser,%20Tapos%20na%20po.png" alt="Ser, Tapos na po">',
    '<img src="../../Assets/stap%20stap%20stap.png" alt="stap stap stap">',
    '<img src="../../Assets/TITIKMAN!.jpg" alt="TITIKMAN!">',
    '<img src="../../Assets/Tomboy%20na%20may%20iscrambol.png" alt="Tomboy na may iscrambol">',
    '<img src="../../Assets/TUNG%20TUNG%20SAHUR.jpg" alt="Tung Tung Sahur">',
    '<img src="../../Assets/Umiral%20siguro%20ang%20kademonyohanng%20aking%20kamay,%20gumalaw.png" alt="Umiral ang kamay">'
];

// CHANGED: Added the number of pairs per difficulty
const DIFFICULTIES = {
    easy: { pairs: 9, time: 90 },
    normal: { pairs: 12, time: 60 },
    hard: { pairs: 15, time: 40 }
};

const params = new URLSearchParams(location.search);
const diff = DIFFICULTIES[params.get("d")] ? params.get("d") : "normal";


const settings = DIFFICULTIES[diff];
// Pick a random set of memes each round (so all 28 show up over time)
let gameMemes = [];   // indexes into MEMES / MEME_SOUNDS

const total = settings.time;

const board = document.getElementById("board");
const timeEl = document.getElementById("time");
const pairsEl = document.getElementById("pairs");
const triesEl = document.getElementById("tries");
const fill = document.getElementById("bar-fill");
document.getElementById("level").textContent = diff[0].toUpperCase() + diff.slice(1);

// Game state
let first = null;      // first selected card
let locked = false;    // blocks a third card while two are being compared
let found = 0;         // matched pairs
let attempts = 0;      // each pair of revealed cards = 1 attempt
let remaining = total;
let ended = false;
let tick = null;
let currentMemeSound = null;  //Store the currently playing meme sound.

// Fisher-Yates shuffle (unbiased, in place)
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}


// = INTRO: reveal cards -> flip back -> 3, 2, 1, GO! (synced with audio) 
const REVEAL_SECONDS = { easy: 5, normal: 4, hard: 3 };   // how long cards stay face up (edit freely)
// The 3-2-1-GO countdown (pictures + audio) lives in ../../SFX/321GO!.js
const bannerEls = [
  document.getElementById("banner"),
  document.getElementById("banner-right")
].filter(Boolean);


function loadCountdown(cb) {
  if (typeof Countdown !== "undefined") return cb(true);
  const paths = ["../../SFX/321GO!.js", "../SFX/321GO!.js", "321GO!.js", "../321GO!.js", "../../321GO!.js", "../../THE%20GAME%20FILE/SFX/321GO!.js"];
  (function next(i) {
    if (i >= paths.length) { console.warn("321GO!.js not found - skipping the countdown"); return cb(false); }
    const sc = document.createElement("script");
    sc.src = paths[i];
    sc.onload = () => cb(typeof Countdown !== "undefined");
    sc.onerror = () => { sc.remove(); next(i + 1); };
    document.head.appendChild(sc);
  })(0);
}

let runId = 0;        // changes on every (re)start so an old intro can't continue
let introTimer = null;

function stopIntro() {
  clearTimeout(introTimer);
  if (typeof Countdown !== "undefined") Countdown.stop();
  bannerEls.forEach((banner) => { banner.hidden = true; });
}

function runIntro(myRun, isRestart) {
  const cards = [...board.children];
  locked = true;
  loadCountdown(() => {});   // get the countdown ready while the cards are shown
  bannerEls.forEach((banner) => {
    banner.textContent = "Memorize!";
    banner.hidden = false;
  });
  // 1) reveal every card
  requestAnimationFrame(() => cards.forEach((c) => c.classList.add("flipped")));
  introTimer = setTimeout(() => {
    if (myRun !== runId) return;
    // 2) flip them back to the card back
    cards.forEach((c) => c.classList.remove("flipped"));
    bannerEls.forEach((banner) => { banner.hidden = true; });
    // 3) wait for the flip to finish, then 3-2-1-GO with sound
    introTimer = setTimeout(() => {
      if (myRun !== runId) return;
      loadCountdown((ok) => {
        if (myRun !== runId) return;
        if (ok) Countdown.start(() => { if (myRun === runId) beginPlay(); }, { noPrompt: !!isRestart });
        else beginPlay();   // 321GO!.js missing -> just start the game
      });
    }, 600);
  }, REVEAL_SECONDS[diff] * 1000);
}

// The real game starts here: cards become clickable and the timer runs
function beginPlay() {
  locked = false;
  if (typeof GameModeMusic !== "undefined") GameModeMusic.start(diff);   // easy / normal / hard music
  tick = setInterval(() => {
    if (ended) return;
    remaining--;
    updateHud();
    if (remaining <= 0) finish("lose");   // timer runs out
  }, 1000);
}

// Build a fresh, reshuffled, face-down board and reset everything
function startGame(isRestart) {
  clearInterval(tick);
  if (typeof GameModeMusic !== "undefined") GameModeMusic.stop();   // restart -> music starts again after the countdown
  stopIntro();
  const myRun = ++runId;
  first = null; locked = false; found = 0; attempts = 0; remaining = total; ended = false;
  board.innerHTML = "";

  // CHANGED: Generate cards based on selected difficulty
gameMemes = shuffle([...MEMES.keys()]).slice(0, settings.pairs);
const deck = shuffle([...gameMemes, ...gameMemes]);

// NEW: Set the correct board layout
board.className = diff;
  deck.forEach((idx) => {
    const card = document.createElement("button");
    card.className = "card";
    card.dataset.meme = idx;
    card.setAttribute("aria-label", "Hidden card");
    card.innerHTML = `<div class="inner"><div class="face back"></div><div class="face front">${MEMES[idx]}</div></div>`;
    card.addEventListener("click", () => pick(card));
    board.appendChild(card);
  });

  updateHud();
  runIntro(myRun, isRestart === true);   // reveal -> flip back -> 3,2,1,GO -> beginPlay()
}

// Player selects a card / second card
function pick(card) {
  // Block: third card, same card twice, already matched card
  if (locked || ended || card === first || card.classList.contains("matched")) return;
  card.classList.add("flipped");

  if (!first) { first = card; return; }

  locked = true;
  const second = card;
  attempts++;

  if (first.dataset.meme === second.dataset.meme) {
    // Pair found: cards stay revealed
    [first, second].forEach((c) => { c.classList.remove("flipped"); c.classList.add("matched"); });
    found++;

    // Unlock the board first so a sound problem can never freeze the game
    first = null; locked = false;
    updateHud();

    // Play the sound of the matched meme (MEME_SOUNDS is in the same order as MEMES)
    try {
      const memeIndex = Number(second.dataset.meme);
      if (typeof MEME_SOUNDS !== "undefined" && MEME_SOUNDS[memeIndex]) {
        if (currentMemeSound) {   // stop the previous meme sound
          currentMemeSound.pause();
          currentMemeSound.currentTime = 0;
        }
        currentMemeSound = new Audio(MEME_SOUNDS[memeIndex]);
        currentMemeSound.play().catch((error) => console.log("Sound could not play:", error));
      } else {
        console.warn("MEME_SOUNDS missing - check the meme_sounds.js script path in ingame.html");
      }
    } catch (e) { console.warn("Meme sound error:", e); }

   // CHANGED: Check pairs based on selected difficulty
if (found === gameMemes.length) finish("win");
  } else {
    // No match: hide both after a short delay
    updateHud();
    const a = first, b = second, r = runId;
    setTimeout(() => {
      a.classList.remove("flipped");
      b.classList.remove("flipped");
      if (r === runId) { first = null; locked = false; }
    }, 800);
  }
}

function updateHud() {
  timeEl.textContent = remaining + "s";
  // CHANGED: Display the correct number of matching pairs
pairsEl.textContent = `${found} / ${gameMemes.length} pairs`;
  triesEl.textContent = `${attempts} tries`;
  fill.style.width = (remaining / total) * 100 + "%";
  fill.classList.toggle("low", remaining <= 10);
}

// Go to Post-Game
function finish(result) {
  ended = true;
  clearInterval(tick);
  if (typeof GameModeMusic !== "undefined") GameModeMusic.stop();
  setTimeout(() => {
    location.href = `../postgame/postgame.html?result=${result}&d=${diff}&left=${Math.max(remaining, 0)}&tries=${attempts}`;
  }, 700);
}

document.getElementById("restart").addEventListener("click", () => {
  startGame(true);
  if (typeof Countdown !== "undefined") Countdown.unlock();   // click = permission to play the countdown sound
});
startGame();

window.addEventListener("pagehide", () => { if (typeof GameModeMusic !== "undefined") GameModeMusic.stop(); });
