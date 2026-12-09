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


const DIFFICULTIES = {
    easy: { pairs: 9, time: 90 },
    normal: { pairs: 12, time: 60 },
    hard: { pairs: 15, time: 40 }
};

const params = new URLSearchParams(location.search);
const diff = DIFFICULTIES[params.get("d")] ? params.get("d") : "normal";


const settings = DIFFICULTIES[diff];
let gameMemes = [];  

const total = settings.time;

const board = document.getElementById("board");
const timeEl = document.getElementById("time");
const pairsEl = document.getElementById("pairs");
const triesEl = document.getElementById("tries");
const fill = document.getElementById("bar-fill");
document.getElementById("level").textContent = diff[0].toUpperCase() + diff.slice(1);

// Game state
let first = null;      
let locked = false;    
let found = 0;        
let attempts = 0;      
let remaining = total;
let ended = false;
let tick = null;
let currentMemeSound = null; 

// Fisher-Yates shuffle
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const REVEAL_SECONDS = { easy: 5, normal: 4, hard: 3 };  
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

let runId = 0;       
let introTimer = null;

function stopIntro() {
  clearTimeout(introTimer);
  if (typeof Countdown !== "undefined") Countdown.stop();
  bannerEls.forEach((banner) => { banner.hidden = true; });
}

function runIntro(myRun, isRestart) {
  const cards = [...board.children];
  locked = true;
  loadCountdown(() => {});   
  bannerEls.forEach((banner) => {
    banner.textContent = "Memorize!";
    banner.hidden = false;
  });

  requestAnimationFrame(() => cards.forEach((c) => c.classList.add("flipped")));
  introTimer = setTimeout(() => {
    if (myRun !== runId) return;
    cards.forEach((c) => c.classList.remove("flipped"));
    bannerEls.forEach((banner) => { banner.hidden = true; });
    introTimer = setTimeout(() => {
      if (myRun !== runId) return;
      loadCountdown((ok) => {
        if (myRun !== runId) return;
        if (ok) Countdown.start(() => { if (myRun === runId) beginPlay(); }, { noPrompt: !!isRestart });
        else beginPlay();   
      });
    }, 600);
  }, REVEAL_SECONDS[diff] * 1000);
}

function beginPlay() {
  locked = false;
  if (typeof GameModeMusic !== "undefined") GameModeMusic.start(diff);   // easy / normal / hard music
  tick = setInterval(() => {
    if (ended) return;
    remaining--;
    updateHud();
    if (remaining <= 0) finish("lose");  
  }, 1000);
}

function startGame(isRestart) {
  clearInterval(tick);
  if (typeof GameModeMusic !== "undefined") GameModeMusic.stop();  
  stopIntro();
  const myRun = ++runId;
  first = null; locked = false; found = 0; attempts = 0; remaining = total; ended = false;
  board.innerHTML = "";

gameMemes = shuffle([...MEMES.keys()]).slice(0, settings.pairs);
const deck = shuffle([...gameMemes, ...gameMemes]);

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
  runIntro(myRun, isRestart === true);   
}


function pick(card) {
  if (locked || ended || card === first || card.classList.contains("matched")) return;
  card.classList.add("flipped");

  if (!first) { first = card; return; }

  locked = true;
  const second = card;
  attempts++;

  if (first.dataset.meme === second.dataset.meme) {
    [first, second].forEach((c) => { c.classList.remove("flipped"); c.classList.add("matched"); });
    found++;

    first = null; locked = false;
    updateHud();

    try {
      const memeIndex = Number(second.dataset.meme);
      if (typeof MEME_SOUNDS !== "undefined" && MEME_SOUNDS[memeIndex]) {
        if (currentMemeSound) {   // stop the previous meme sound para hindi nag ooverlap
          currentMemeSound.pause();
          currentMemeSound.currentTime = 0;
        }
        currentMemeSound = new Audio(MEME_SOUNDS[memeIndex]);
        currentMemeSound.play().catch((error) => console.log("Sound could not play:", error));
      } else {
        console.warn("MEME_SOUNDS missing - check the meme_sounds.js script path in ingame.html");
      }
    } catch (e) { console.warn("Meme sound error:", e); }

if (found === gameMemes.length) finish("win");
  } else {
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
pairsEl.textContent = `${found} / ${gameMemes.length} pairs`;
  triesEl.textContent = `${attempts} tries`;
  fill.style.width = (remaining / total) * 100 + "%";
  fill.classList.toggle("low", remaining <= 10);
}

// Go to Post-Game pag natapos na ingame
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
  if (typeof Countdown !== "undefined") Countdown.unlock(); 
});
startGame();

window.addEventListener("pagehide", () => { if (typeof GameModeMusic !== "undefined") GameModeMusic.stop(); });
