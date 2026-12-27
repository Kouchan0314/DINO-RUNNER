"use strict";
// ======================================================
// DINO RUNNER
// TypeScript + 5 STAGE BACKGROUND COMPLETE VERSION
// ======================================================
const canvasElement = document.getElementById("gameCanvas");
if (!(canvasElement instanceof HTMLCanvasElement)) {
    throw new Error("gameCanvas が見つかりません");
}
const canvas = canvasElement;
const context = canvas.getContext("2d");
if (!context) {
    throw new Error("2D Context を取得できません");
}
const ctx = context;
canvas.tabIndex = 0;
canvas.focus();
// ======================================================
// SAVE DATA
// ======================================================
let language = localStorage.getItem("dinoLanguage") === "en" ? "en" : "ja";
function tr(ja, en) {
    return language === "ja" ? ja : en;
}
function applyLanguage() {
    document.documentElement.lang = language;
    canvas.setAttribute("aria-label", tr("DINO RUNNER ゲーム画面", "DINO RUNNER game"));
}
function toggleLanguage() {
    language = language === "ja" ? "en" : "ja";
    localStorage.setItem("dinoLanguage", language);
    applyLanguage();
}
applyLanguage();
let highScore = Number(localStorage.getItem("dinoHighScore")) || 0;
let ranking = [];
try {
    ranking = JSON.parse(localStorage.getItem("dinoRanking") || "[]")
        .map(Number).filter(Number.isFinite).sort((a, b) => b - a).slice(0, 3);
}
catch {
    ranking = [];
}
let soundEnabled = localStorage.getItem("dinoSoundEnabled") !== "false";
let totalCoins = Number(localStorage.getItem("dinoCoins")) || 0;
let lifetimeCoins = Number(localStorage.getItem("dinoLifetimeCoins")) || 0;
function saveCoins() {
    localStorage.setItem("dinoCoins", String(totalCoins));
    localStorage.setItem("dinoLifetimeCoins", String(lifetimeCoins));
}
const skins = [
    { id: "classic", name: { ja: "クラシック", en: "CLASSIC" }, price: 0, color: "#333333" },
    { id: "green", name: { ja: "グリーン", en: "GREEN" }, price: 10, color: "#2ecc71" },
    { id: "blue", name: { ja: "ブルー", en: "BLUE" }, price: 25, color: "#3498db" },
    { id: "purple", name: { ja: "パープル", en: "PURPLE" }, price: 50, color: "#9b59b6" },
    { id: "gold", name: { ja: "ゴールド", en: "GOLD" }, price: 100, color: "#f1c40f" },
    { id: "shadow", name: { ja: "シャドウ", en: "SHADOW" }, price: 250, color: "#111111" },
    { id: "rainbow", name: { ja: "レインボー", en: "RAINBOW" }, price: 60, color: "#da52df" },
    { id: "aurora", name: { ja: "オーロラ", en: "AURORA" }, price: 0, color: "#00adb7" }
];
let ownedSkins = ["classic"];
try {
    const s = JSON.parse(localStorage.getItem("dinoOwnedSkins") || '["classic"]');
    if (Array.isArray(s))
        ownedSkins = s;
}
catch { }
if (!ownedSkins.includes("classic"))
    ownedSkins.unshift("classic");
let equippedSkin = localStorage.getItem("dinoEquippedSkin") || "classic";
if (!skins.some(s => s.id === equippedSkin))
    equippedSkin = "classic";
function saveOwnedSkins() { localStorage.setItem("dinoOwnedSkins", JSON.stringify(ownedSkins)); }
function saveEquippedSkin() { localStorage.setItem("dinoEquippedSkin", equippedSkin); }
// ======================================================
// ACHIEVEMENTS
// ======================================================
const achievements = [
    { id: "first_play", name: { ja: "初めてのラン", en: "FIRST RUN" }, description: { ja: "初めてプレイする", en: "Play for the first time" }, icon: "🎮" },
    { id: "score_100", name: { ja: "100点達成", en: "100 SCORE" }, description: { ja: "スコア100を達成する", en: "Score 100 points" }, icon: "💯" },
    { id: "score_300", name: { ja: "300点達成", en: "300 SCORE" }, description: { ja: "スコア300を達成する", en: "Score 300 points" }, icon: "🔥" },
    { id: "score_500", name: { ja: "500点達成", en: "500 SCORE" }, description: { ja: "スコア500を達成する", en: "Score 500 points" }, icon: "⭐" },
    { id: "score_1000", name: { ja: "1000点達成", en: "1000 SCORE" }, description: { ja: "スコア1000を達成する", en: "Score 1000 points" }, icon: "👑" },
    { id: "first_coin", name: { ja: "初コイン", en: "FIRST COIN" }, description: { ja: "初めてコインを拾う", en: "Collect your first coin" }, icon: "🪙" },
    { id: "coins_10", name: { ja: "コイン10枚", en: "10 COINS" }, description: { ja: "累計でコインを10枚集める", en: "Collect 10 coins in total" }, icon: "💰" },
    { id: "coins_50", name: { ja: "コイン50枚", en: "50 COINS" }, description: { ja: "累計でコインを50枚集める", en: "Collect 50 coins in total" }, icon: "💎" },
    { id: "first_skin", name: { ja: "初めてのスキン", en: "FIRST SKIN" }, description: { ja: "新しいスキンを手に入れる", en: "Get a new skin" }, icon: "🎨" },
    { id: "skins_3", name: { ja: "スキンコレクター", en: "3 SKINS" }, description: { ja: "スキンを3種類集める", en: "Own 3 skins" }, icon: "🧥" },
    { id: "all_skins", name: { ja: "コンプリート", en: "ALL SKINS" }, description: { ja: "全スキンを集める", en: "Own every skin" }, icon: "🏆" },
    { id: "hard_300", name: { ja: "むずかしいに挑戦", en: "HARD 300" }, description: { ja: "むずかしいで300点を取る", en: "Score 300 on Hard" }, icon: "😈" },
    { id: "score_200", name: { ja: "200点達成", en: "200 SCORE" }, description: { ja: "スコア200を達成する", en: "Score 200 points" }, icon: "🚀" },
    { id: "score_750", name: { ja: "750点達成", en: "750 SCORE" }, description: { ja: "スコア750を達成する", en: "Score 750 points" }, icon: "⚡" },
    { id: "score_1500", name: { ja: "1500点達成", en: "1500 SCORE" }, description: { ja: "スコア1500を達成する", en: "Score 1500 points" }, icon: "🌟" },
    { id: "coins_100", name: { ja: "コイン100枚", en: "100 COINS" }, description: { ja: "累計でコインを100枚集める", en: "Collect 100 coins in total" }, icon: "🤑" },
    { id: "coins_250", name: { ja: "コイン250枚", en: "250 COINS" }, description: { ja: "累計でコインを250枚集める", en: "Collect 250 coins in total" }, icon: "👑" },
    { id: "easy_500", name: { ja: "かんたんマスター", en: "EASY MASTER" }, description: { ja: "かんたんで500点を取る", en: "Score 500 on Easy" }, icon: "🟢" },
    { id: "normal_500", name: { ja: "ふつうマスター", en: "NORMAL MASTER" }, description: { ja: "ふつうで500点を取る", en: "Score 500 on Normal" }, icon: "🔵" },
    { id: "hard_500", name: { ja: "むずかしいマスター", en: "HARD MASTER" }, description: { ja: "むずかしいで500点を取る", en: "Score 500 on Hard" }, icon: "🔴" },
    { id: "hard_1000", name: { ja: "伝説のランナー", en: "HARD LEGEND" }, description: { ja: "むずかしいで1000点を取る", en: "Score 1000 on Hard" }, icon: "💀" }
];
let unlockedAchievements = [];
try {
    const a = JSON.parse(localStorage.getItem("dinoAchievements") || "[]");
    if (Array.isArray(a))
        unlockedAchievements = a;
}
catch { }
let achievementQueue = [];
let currentAchievementNotification = null;
let achievementNotificationTimer = 0;
const ACHIEVEMENT_NOTIFICATION_TIME = 180;
function unlockAchievement(id) {
    if (unlockedAchievements.includes(id))
        return;
    const a = achievements.find(x => x.id === id);
    if (!a)
        return;
    unlockedAchievements.push(id);
    localStorage.setItem("dinoAchievements", JSON.stringify(unlockedAchievements));
    if (id === "score_100")
        unlockAurora();
    achievementQueue.push(a);
    if (!currentAchievementNotification)
        showNextAchievementNotification();
}
function showNextAchievementNotification() {
    if (currentAchievementNotification || !achievementQueue.length)
        return;
    currentAchievementNotification = achievementQueue.shift() || null;
    achievementNotificationTimer = ACHIEVEMENT_NOTIFICATION_TIME;
    soundAchievement();
}
function updateAchievementNotification(frame) {
    if (!currentAchievementNotification) {
        showNextAchievementNotification();
        return;
    }
    achievementNotificationTimer -= frame;
    if (achievementNotificationTimer <= 0) {
        currentAchievementNotification = null;
        achievementNotificationTimer = 0;
        showNextAchievementNotification();
    }
}
function drawAchievementNotification() {
    if (!currentAchievementNotification)
        return;
    const a = currentAchievementNotification;
    const elapsed = ACHIEVEMENT_NOTIFICATION_TIME - achievementNotificationTimer;
    let slide = 1;
    if (elapsed < 18)
        slide = elapsed / 18;
    if (achievementNotificationTimer < 18)
        slide = achievementNotificationTimer / 18;
    slide = Math.max(0, Math.min(1, slide));
    const y = -50 + (58 * (1 - Math.pow(1 - slide, 3)));
    ctx.save();
    ctx.fillStyle = "rgba(20,22,28,.94)";
    ctx.fillRect(canvas.width / 2 - 130, y, 260, 42);
    ctx.strokeStyle = "#ffd43b";
    ctx.lineWidth = 2;
    ctx.strokeRect(canvas.width / 2 - 130, y, 260, 42);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd43b";
    ctx.font = "bold 11px Arial";
    ctx.fillText(tr("🏆 実績解除！", "🏆 ACHIEVEMENT UNLOCKED!"), canvas.width / 2, y + 15);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 12px Arial";
    ctx.fillText(`${a.icon} ${a.name[language]}`, canvas.width / 2, y + 32);
    ctx.restore();
}
// ======================================================
// AUDIO
// ======================================================
let audioContext = null;
function getAudioContext() {
    if (!soundEnabled)
        return null;
    if (!audioContext)
        audioContext = new AudioContext();
    if (audioContext.state === "suspended")
        void audioContext.resume();
    return audioContext;
}
function playTone(freq, duration = .08, volume = .06, delay = 0) {
    const ac = getAudioContext();
    if (!ac)
        return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "square";
    o.frequency.value = freq;
    g.gain.value = volume;
    o.connect(g);
    g.connect(ac.destination);
    const t = ac.currentTime + delay;
    o.start(t);
    g.gain.exponentialRampToValueAtTime(.001, t + duration);
    o.stop(t + duration);
}
function soundJump() { playTone(440, .07, .04); }
function soundDuck() { playTone(250, .04, .025); }
function soundPass() { playTone(620, .025, .018); }
function soundButton() { playTone(520, .045, .035); }
function soundStageChange() { playTone(523, .07, .05); playTone(784, .09, .04, .07); }
function soundGameOver() { playTone(300, .1, .06); playTone(220, .12, .06, .1); playTone(145, .2, .06, .22); }
function soundHighScore() { playTone(523, .07, .05); playTone(659, .07, .05, .07); playTone(784, .07, .05, .14); playTone(1047, .13, .05, .21); }
function soundAchievement() { playTone(660, .07, .04); playTone(880, .08, .04, .08); playTone(1320, .12, .04, .16); }
function soundCoin() { playTone(880, .05, .04); playTone(1175, .08, .04, .05); }
function soundBuy() { playTone(500, .05, .04); playTone(700, .06, .04, .05); playTone(950, .1, .04, .11); }
function soundError() { playTone(150, .12, .05); }
function toggleSound() { soundEnabled = !soundEnabled; localStorage.setItem("dinoSoundEnabled", String(soundEnabled)); }
// ======================================================
// GAME SETTINGS
// ======================================================
const GROUND_Y = 190, START_Y = 150;
let gameState = "home";
let difficulty = "normal";
let score = 0, lastResultScore = 0, isNewHighScore = false, runStartingHighScore = highScore, highScoreCelebrated = false;
let highScoreEffectTimer = 0;
const HIGH_SCORE_EFFECT_TIME = 130;
let gameSpeed = 5, distance = 0;
let obstacles = [], coins = [], particles = [], coinEffects = [], coinSparkles = [];
let spawnTimer = 80, coinSpawnTimer = 0;
const COIN_UNLOCK_SCORE = 100;
let lastTime = performance.now();
const stages = [
    { id: "desert", number: 1, name: { ja: "砂漠", en: "DESERT" }, minScore: 0 },
    { id: "city", number: 2, name: { ja: "夜の街", en: "NIGHT CITY" }, minScore: 300 },
    { id: "snow", number: 3, name: { ja: "雪原", en: "SNOW FIELD" }, minScore: 600 },
    { id: "volcano", number: 4, name: { ja: "火山", en: "VOLCANO" }, minScore: 900 },
    { id: "space", number: 5, name: { ja: "宇宙", en: "SPACE" }, minScore: 1200 }
];
let currentStageIndex = 0, previousStageIndex = 0, stageNotificationTimer = 0;
const STAGE_NOTIFICATION_TIME = 210, STAGE_NOTIFICATION_ENTER = 18, STAGE_NOTIFICATION_EXIT = 18;
function getStageIndex() {
    for (let i = stages.length - 1; i >= 0; i--)
        if (score >= stages[i].minScore)
            return i;
    return 0;
}
function getCurrentStage() { return stages[currentStageIndex]; }
function checkStageChange() {
    const n = getStageIndex();
    if (n === currentStageIndex)
        return;
    previousStageIndex = currentStageIndex;
    currentStageIndex = n;
    stageNotificationTimer = STAGE_NOTIFICATION_TIME;
    soundStageChange();
}
function updateStageNotification(frame) {
    if (stageNotificationTimer <= 0)
        return;
    stageNotificationTimer -= frame;
    if (stageNotificationTimer < 0)
        stageNotificationTimer = 0;
}
function drawStageNotification() {
    if (stageNotificationTimer <= 0)
        return;
    const stage = getCurrentStage(), elapsed = STAGE_NOTIFICATION_TIME - stageNotificationTimer;
    let slide = 1;
    if (elapsed < STAGE_NOTIFICATION_ENTER)
        slide = elapsed / STAGE_NOTIFICATION_ENTER;
    if (stageNotificationTimer < STAGE_NOTIFICATION_EXIT)
        slide = stageNotificationTimer / STAGE_NOTIFICATION_EXIT;
    slide = Math.max(0, Math.min(1, slide));
    const eased = 1 - Math.pow(1 - slide, 3);
    const w = portrait ? 310 : 220, h = portrait ? 36 : 28, x = canvas.width / 2 - w / 2;
    const target = portrait ? 393 : 154;
    const y = canvas.height + 10 + (target - canvas.height - 10) * eased;
    ctx.save();
    ctx.fillStyle = "rgba(15,15,20,.78)";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#ffd43b";
    ctx.fillRect(x, y, 4, h);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 12px Arial";
    if (portrait)
        ctx.font = "bold 18px Arial";
    ctx.fillText(`${tr("ステージ", "STAGE")} ${stage.number} — ${stage.name[language]}`, canvas.width / 2, y + h / 2);
    ctx.restore();
}
let resultAnimation = 0, resultAnimationRunning = false, resultAnimationLastTime = 0;
const RESULT_ANIMATION_DURATION = 520;
let helpOrigin = "pause", helpPage = 1, shopSelection = 0, shopMessage = "", achievementMenuPage = 0;
const ACHIEVEMENTS_PER_PAGE = 4;
let controllerConnected = false, controllerType = "playstation", controllerSelection = 0, previousPadButtons = [];
const PAD_CONFIRM = 0, PAD_BACK = 1, PAD_L1 = 4, PAD_R1 = 5, PAD_MENU = 9, PAD_UP = 12, PAD_DOWN = 13, PAD_LEFT = 14, PAD_RIGHT = 15;
const dino = { x: 55, y: START_Y, width: 30, height: 40, normalHeight: 40, duckHeight: 25, vy: 0, gravity: .65, jumpForce: 11.5, isJumping: false, isDucking: false };
// ======================================================
// BUTTONS
// ======================================================
const startBtn = { x: canvas.width / 2 - 70, y: 86, width: 140, height: 28 };
const skinBtn = { x: canvas.width / 2 - 70, y: 120, width: 140, height: 28 };
const achievementsBtn = { x: canvas.width / 2 - 70, y: 154, width: 140, height: 28 };
const settingsBtn = { x: canvas.width / 2 - 70, y: 188, width: 140, height: 25 };
const easyBtn = { x: 75, y: 120, width: 130, height: 42 }, normalBtn = { x: 235, y: 120, width: 130, height: 42 }, hardBtn = { x: 395, y: 120, width: 130, height: 42 };
const resumeBtn = { x: canvas.width / 2 - 135, y: 120, width: 120, height: 38 }, pauseHomeBtn = { x: canvas.width / 2 + 15, y: 120, width: 120, height: 38 }, pauseHelpBtn = { x: canvas.width / 2 - 60, y: 170, width: 120, height: 34 };
const settingsHelpBtn = { x: 200, y: 53, width: 200, height: 32 };
const soundToggleBtn = { ...settingsHelpBtn, y: 94 };
const languageBtn = { ...settingsHelpBtn, y: 135 };
const settingsBackBtn = { ...settingsHelpBtn, y: 176 };
const settingsButtons = [settingsHelpBtn, soundToggleBtn, languageBtn, settingsBackBtn];
const retryBtn = { x: canvas.width / 2 - 70, y: 155, width: 140, height: 28 }, resultHomeBtn = { x: canvas.width / 2 - 70, y: 188, width: 140, height: 26 };
const shopPrevBtn = { x: 55, y: 105, width: 55, height: 50 }, shopActionBtn = { x: canvas.width / 2 - 80, y: 155, width: 160, height: 30 }, shopNextBtn = { x: canvas.width - 110, y: 105, width: 55, height: 50 }, shopBackBtn = { x: canvas.width / 2 - 60, y: 191, width: 120, height: 23 };
const achievementPrevBtn = { x: 35, y: 188, width: 80, height: 25 }, achievementBackBtn = { x: canvas.width / 2 - 55, y: 188, width: 110, height: 25 }, achievementNextBtn = { x: canvas.width - 115, y: 188, width: 80, height: 25 };
// ======================================================
// UTILITY
// ======================================================
// Portrait has a taller drawing surface. Physics, spawn positions and the
// desktop layout keep their original 600 × 220 coordinates.
const baseHeight = 220;
const portraitQuery = matchMedia("(max-width:760px) and (orientation:portrait)");
let portrait = portraitQuery.matches;
const compactButtons = [
    [easyBtn, normalBtn, hardBtn],
    [shopPrevBtn, shopNextBtn],
    [achievementPrevBtn, achievementNextBtn]
].flat().map(button => ({ button, original: { ...button } }));
function resizeGame() {
    portrait = portraitQuery.matches;
    canvas.height = portrait ? baseHeight * 2 : baseHeight;
    for (const { button, original } of compactButtons)
        Object.assign(button, original);
    if (portrait) {
        [easyBtn, normalBtn, hardBtn].forEach((b, i) => Object.assign(b, { x: 215, y: 76 + i * 48, width: 170, height: 37 }));
        shopPrevBtn.x = 164;
        shopNextBtn.x = 381;
        achievementPrevBtn.x = 115;
        achievementNextBtn.x = 405;
    }
    if (gameState === "playing")
        drawGameScene();
    else
        redrawCurrentMenu();
}
function menuTransform() {
    if (!portrait)
        return;
    const scale = gameState === "achievements" ? 1.5 : gameState === "help" ? 1.7 : 1.84;
    ctx.setTransform(scale, 0, 0, scale, canvas.width / 2 * (1 - scale), (canvas.height - baseHeight * scale) / 2);
}
// Magnify the runner and nearby obstacles equally. Beyond the collision zone
// compress only the empty distance, keeping the far edge visible at x = 600.
function spriteTransform(x) {
    if (!portrait)
        return;
    const zoom = 1.8;
    const player = dino.x + 15;
    const screenPlayer = mode === "boss" ? 185 : 103;
    const near = player + 55;
    const remaining = canvas.width - near;
    const extra = Math.max(0, x - near);
    const compression = screenPlayer + zoom * (canvas.width - player) - canvas.width;
    const shift = compression * extra * extra / (extra + 60) * (remaining + 60) / (remaining * remaining);
    ctx.setTransform(zoom, 0, 0, zoom, screenPlayer - player * zoom - shift, GROUND_Y * (2 - zoom));
}
function canvasAction(clientX, clientY) {
    canvas.focus({ preventScroll: true });
    const r = canvas.getBoundingClientRect();
    const point = new DOMPoint((clientX - r.left) * canvas.width / r.width, (clientY - r.top) * canvas.height / r.height);
    const local = point.matrixTransform(ctx.getTransform().inverse());
    handlePointer(local.x, local.y);
}
const random = (min, max) => Math.random() * (max - min) + min;
function isInsideButton(x, y, b) { return x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height; }
function rectCollision(a, b) { return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y; }
function saveScoreToRanking(v) { ranking.push(v); ranking.sort((a, b) => b - a); ranking = ranking.slice(0, 3); localStorage.setItem(boardKey("dinoRanking"), JSON.stringify(ranking)); }
function checkScoreAchievements() {
    const s = Math.floor(score);
    if (s >= 100)
        unlockAchievement("score_100");
    if (s >= 200)
        unlockAchievement("score_200");
    if (s >= 300)
        unlockAchievement("score_300");
    if (s >= 500)
        unlockAchievement("score_500");
    if (s >= 750)
        unlockAchievement("score_750");
    if (s >= 1000)
        unlockAchievement("score_1000");
    if (s >= 1500)
        unlockAchievement("score_1500");
    if (difficulty === "easy" && s >= 500)
        unlockAchievement("easy_500");
    if (difficulty === "normal" && s >= 500)
        unlockAchievement("normal_500");
    if (difficulty === "hard" && s >= 300)
        unlockAchievement("hard_300");
    if (difficulty === "hard" && s >= 500)
        unlockAchievement("hard_500");
    if (difficulty === "hard" && s >= 1000)
        unlockAchievement("hard_1000");
}
function checkCoinAchievements() { if (lifetimeCoins >= 1)
    unlockAchievement("first_coin"); if (lifetimeCoins >= 10)
    unlockAchievement("coins_10"); if (lifetimeCoins >= 50)
    unlockAchievement("coins_50"); if (lifetimeCoins >= 100)
    unlockAchievement("coins_100"); if (lifetimeCoins >= 250)
    unlockAchievement("coins_250"); }
function checkSkinAchievements() { if (ownedSkins.length >= 2)
    unlockAchievement("first_skin"); if (ownedSkins.length >= 3)
    unlockAchievement("skins_3"); if (ownedSkins.length >= skins.length)
    unlockAchievement("all_skins"); }
const landscapes = new Map();
function createLandscape(stage) {
    const w = canvas.width, h = baseHeight;
    const layers = [];
    // Keep scenery stable across runs and independent of gameplay randomness.
    let seed = 314159;
    function noise() {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        return seed / 4294967296;
    }
    function layer(speed, paint) {
        const image = document.createElement("canvas");
        image.width = speed ? 2 * w : w;
        image.height = h;
        const g = image.getContext("2d");
        paint(g);
        if (speed)
            g.drawImage(image, 0, 0, w, h, w, 0, w, h);
        layers.push({ image, speed });
    }
    function gradient(g, top, bottom, ...colors) {
        const fill = g.createLinearGradient(0, top, 0, bottom);
        colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
        return fill;
    }
    function oval(g, fill, x, y, rx, ry = rx) {
        g.fillStyle = fill;
        g.beginPath();
        g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        g.fill();
    }
    function glow(g, x, y, r, color) {
        const light = g.createRadialGradient(x, y, 0, x, y, r);
        light.addColorStop(0, color);
        light.addColorStop(1, color.slice(0, 7) + "00");
        oval(g, light, x, y, r);
    }
    function polygon(g, fill, ...points) {
        g.fillStyle = fill;
        g.beginPath();
        for (let i = 0; i < points.length; i += 2)
            g.lineTo(points[i], points[i + 1]);
        g.closePath();
        g.fill();
    }
    // Periodic waves give each depth its own silhouette, with matching edges.
    function ridge(g, y, amplitude, roughness, fill) {
        const phase = noise() * Math.PI * 2;
        const points = [];
        for (let x = 0; x <= w; x += 2) {
            const t = x / w * 2 * Math.PI;
            const wave = Math.sin(2 * t + phase) + .5 * Math.cos(3 * t - phase) + .22 * Math.sin(5 * t);
            const edge = roughness * (Math.sin(19 * t) + .6 * Math.sin(43 * t) + .4 * Math.cos(97 * t));
            points.push(x, y + amplitude * wave + edge);
        }
        polygon(g, fill, ...points, w, GROUND_Y, 0, GROUND_Y);
    }
    const skies = {
        desert: ["#69b9dd", "#bbe1ed", "#ffe6be", "#ffbb79"],
        city: ["#101539", "#323774", "#985686", "#ffab7e"],
        snow: ["#79b7e1", "#c0e4fb", "#ffefec", "#e7f7ff"],
        volcano: ["#23192e", "#6e3443", "#f47142", "#ffd078"],
        space: ["#080d29", "#241c55", "#483878", "#9b78b2"]
    };
    layer(0, g => {
        g.fillStyle = gradient(g, 0, GROUND_Y, ...skies[stage]);
        g.fillRect(0, 0, w, h);
        if (stage === "city" || stage === "space") {
            if (stage === "space") {
                for (let i = 0; i < 80; i++) {
                    const x = noise() * w;
                    glow(g, x, 135 - x * .25 + noise() * 56, 20 + noise() * 60, i % 2 ? "#9469ff22" : "#46dfff13");
                }
            }
            const count = stage === "city" ? 65 : 360;
            for (let i = 0; i < count; i++) {
                const x = noise() * w, y = noise() * (stage === "city" ? 95 : 170);
                const r = noise() ** 5;
                if (r > .9)
                    glow(g, x, y, 6, "#bce9ff88");
                oval(g, "#ffffffbd", x, y, .3 + r * .85);
            }
        }
        if (stage === "space") {
            g.translate(466, 67);
            g.rotate(-.32);
            glow(g, 0, 0, 84, "#b99dff99");
            function rings(start) {
                for (let i = 0; i < 22; i++) {
                    const r = 58 + i;
                    g.beginPath();
                    g.ellipse(0, 0, r, r * .21, 0, start, start + Math.PI);
                    g.strokeStyle = i === 14 || i === 15 ? "#45377c33" : i % 3 ? "#ffd3ac99" : "#fff1dfcc";
                    g.stroke();
                }
            }
            rings(Math.PI);
            const planet = g.createRadialGradient(-22, -27, 2, -14, -19, 61);
            ["#fff0b9", "#f8a283", "#bd6188", "#43265f", "#291b51"].forEach((c, i) => planet.addColorStop(i / 4, c));
            oval(g, planet, 0, 0, 42);
            g.save();
            g.clip();
            for (let i = 0; i < 45; i++)
                oval(g, i % 2 ? "#ffce9324" : "#57398829", 0, noise() * 84 - 42, 50, .2 + noise() * 1.4);
            g.restore();
            rings(0);
        }
        else if (stage !== "volcano") {
            const night = stage === "city";
            glow(g, 486, 58, night ? 67 : 137, night ? "#bedbff5e" : "#fff1bdee");
            glow(g, 486, 58, 40, "#ffffffad");
            oval(g, night ? "#ebf4ff" : "#ffffec", 486, 58, night ? 14 : 19);
            if (night)
                for (let i = 0; i < 9; i++)
                    oval(g, "#afc7ed55", 478 + noise() * 15, 50 + noise() * 15, noise() * 3);
        }
    });
    if (stage === "desert" || stage === "snow") {
        layer(.024, g => {
            for (const [x, y, size] of [[84, 49, 1], [198, 77, .7], [364, 34, .65], [504, 78, 1.1], [292, 93, .5]]) {
                const mist = gradient(g, y - 17, y + 6, "#ffffffc9", "#fffaf199", "#fff3dc11");
                for (let i = 0; i < 35; i++) {
                    const dx = noise() * 2 - 1;
                    const height = (1 - dx * dx) * (1 + Math.cos(dx * 9 + x) * .6) * noise() * 12;
                    oval(g, mist, x + dx * 50 * size, y - height * .55 * size, (12 + noise() * 17) * size, (2 + height * .6) * size);
                }
            }
        });
    }
    if (stage === "desert") {
        layer(.05, g => {
            ridge(g, 119, 10, 1.6, gradient(g, 90, 152, "#c99ea0", "#f9d4ad"));
            ridge(g, 135, 8, 1.2, "#e8b399");
        });
        layer(.115, g => {
            // Sunlit sandstone faces, shadowed cliffs and sediment bands.
            for (const [x, y, s] of [[68, 108, .65], [130, 78, 1], [188, 114, .58], [380, 106, .78], [420, 98, .83], [544, 119, .58]]) {
                g.save();
                g.translate(x, y);
                g.scale(s * (.66 + noise() * .62), s);
                polygon(g, gradient(g, 0, 76, "#b96857", "#e79f72", "#ffce94"), -68, 80, -31, 46, -24, 39, -21, 10, -17, 9, -16, 2, 9, 0, 15, 6, 18, 36, 29, 49, 75, 80);
                polygon(g, "#ffbd7a", 8, 1, 17, 3, 19, 27, 24, 29, 27, 45, 75, 80, 39, 65, 12, 39);
                polygon(g, "#a6514c66", -18, 3, -10, 3, -12, 35, -25, 53, -20, 39);
                for (let i = 0; i < 20; i++) {
                    g.fillStyle = i % 3 ? "#80353833" : "#ffd89f77";
                    g.fillRect(-16, 4 + noise() * 35, 12 + noise() * 17, noise() * 2);
                    const dx = noise() * 26 - 17;
                    polygon(g, "#8d41402b", dx, 8, dx - 4, 34, dx - 8, 45 + noise() * 18, dx - 2, 31);
                }
                g.restore();
            }
            ridge(g, 148, 7, 1, gradient(g, 132, 167, "#d88459", "#f9bd7e"));
        });
        layer(.22, g => {
            ridge(g, 158, 8, 0, gradient(g, 147, 181, "#ffe1a0", "#efa45e"));
            ridge(g, 169, 9, 0, gradient(g, 154, 192, "#d8844f", "#ffcb83"));
        });
        layer(.4, g => {
            ridge(g, 179, 6, 0, gradient(g, 169, 190, "#ffe5a4", "#efab63"));
            for (let i = 0; i < 100; i++)
                oval(g, "#b660392e", noise() * w, 184 + noise() * 6, noise() * 8, .55);
        });
    }
    if (stage === "city") {
        for (const [depth, speed] of [.045, .11, .22].entries()) {
            layer(speed, g => {
                const width = [15, 25, 40][depth];
                const facade = ["#69527d", "#363961", "#1e2447"][depth];
                for (let x = 0; x < w; x += width) {
                    const top = 155 - (noise() * 68 + 18) * (1 - depth * .18);
                    const roof = top - (x === width * 4 ? 28 : 0);
                    g.fillStyle = facade;
                    g.fillRect(x, roof, width - 1, 170 - roof);
                    if (noise() > .48) {
                        g.fillRect(x + 4, roof - 5, width * .55, 6);
                        g.fillRect(x + 6, roof - 17, 1, 16);
                        oval(g, "#ff877f", x + 6, roof - 17, 1);
                    }
                    g.fillStyle = "#d1b1fb24";
                    g.fillRect(x, roof, width * .28, 170 - roof);
                    for (let y = roof + 4; y < 165; y += 6)
                        for (let j = 3; j < width - 3; j += 5) {
                            if (noise() > .44)
                                continue;
                            g.fillStyle = noise() > .5 ? "#ffda90bb" : "#86d6ffb3";
                            g.fillRect(x + j, y, depth + 1, 2);
                        }
                }
                if (depth === 2) {
                    g.fillStyle = gradient(g, 83, 163, "#70447a00", "#9a78c34d");
                    g.fillRect(0, 83, w, 80);
                    g.fillStyle = gradient(g, 163, 190, "#585783", "#262c54");
                    g.fillRect(0, 163, w, 27);
                    for (let i = 0; i < 30; i++) {
                        const x = noise() * w;
                        g.fillStyle = i % 2 ? "#fcb17d99" : "#8edaff80";
                        for (let j = 0; j < 8; j++)
                            g.fillRect(x + noise() * 7, 163 + noise() * 21, noise() * 7, 1);
                    }
                }
            });
        }
    }
    if (stage === "snow") {
        layer(.045, g => {
            ridge(g, 105, 23, 3, "#b6cfe7");
            for (const [x, y, s] of [[94, 56, .95], [216, 89, .68], [387, 72, .9], [516, 92, .7]]) {
                g.save();
                g.translate(x, y);
                g.scale(s, s);
                polygon(g, "#f8fcff", -118, 110, -52, 45, -39, 39, -24, 19, -17, 18, 0, 0, 18, 23, 30, 28, 78, 82, 123, 110);
                polygon(g, gradient(g, 0, 112, "#7097c6", "#d3e7f7"), 0, 0, 18, 23, 30, 28, 78, 82, 123, 110, -16, 110, 7, 55, -4, 59, 4, 31, -6, 39);
                polygon(g, "#a4c1d9", -90, 92, -39, 39, -54, 67, -39, 59, -67, 92);
                polygon(g, "#eaf5ff", 13, 21, 26, 34, 60, 77, 30, 52, 34, 66);
                polygon(g, "#cadeee", -11, 18, -39, 65, -20, 46, -23, 58);
                g.restore();
            }
            ridge(g, 135, 10, 1.4, "#a4c5df");
        });
        for (const [depth, speed] of [.13, .26].entries()) {
            layer(speed, g => {
                for (let x = 0; x < w; x += 3 + depth * 5) {
                    const y = 160 + depth * 17 + Math.sin(x / w * Math.PI * 6) * 5;
                    const size = 12 + noise() * (17 + depth * 15);
                    for (let j = 0; j < 4; j++) {
                        const r = (j + 2) * size * .059, base = y - size * (.57 - j * .19);
                        polygon(g, depth ? "#447894" : "#79a3bf", x, base - size * .44, x - r, base, x + r, base);
                        polygon(g, "#e3f5ffbc", x, base - size * .44, x - r, base, x, base - size * .18);
                    }
                }
                ridge(g, 151 + depth * 17, 5, 0, gradient(g, 151 + depth * 17, 190, "#f8fdff", "#97c4e5"));
            });
        }
        layer(.4, g => ridge(g, 182, 5, 0, "#e0f5ff"));
    }
    if (stage === "volcano") {
        layer(.045, g => {
            ridge(g, 122, 15, 3, "#a4463c");
            glow(g, 378, 65, 114, "#ff9d37ec");
            for (let i = 0; i < 85; i++) {
                const rise = noise() * 70;
                oval(g, "#311c3190", 378 - rise * 1.5 + (noise() - .5) * (rise + 7), 68 - rise, 4 + rise * .42, 2 + rise * .22);
            }
            polygon(g, gradient(g, 65, 164, "#843332", "#452238", "#9a4140"), 174, 166, 289, 125, 345, 85, 363, 65, 394, 65, 427, 98, 492, 136, 579, 169);
            for (let i = 0; i < 14; i++) {
                const x = 366 + noise() * 27, dx = (x - 379) * 6;
                polygon(g, i % 3 ? "#ff6727" : "#ffb344", x, 65, x + dx * .26, 91, x + dx * .24, 96, x + dx, 115 + noise() * 30, x + dx * .19, 96, x + dx * .2, 91, x - 3, 65);
            }
            glow(g, 378, 65, 42, "#ff7822ed");
            oval(g, "#ffe68c", 378, 65, 16, 2);
        });
        layer(.14, g => {
            ridge(g, 140, 11, 2, gradient(g, 124, 168, "#492337", "#a53f32"));
            ridge(g, 163, 6, .5, gradient(g, 153, 182, "#ff562d", "#ffb23a", "#d93720"));
            for (let i = 0; i < 90; i++)
                oval(g, "#ffec9399", noise() * w, 165 + noise() * 13, noise() * 10, .7);
        });
        layer(.34, g => ridge(g, 178, 6, 2, gradient(g, 162, 190, "#b7412a", "#3d2132", "#271c2f")));
    }
    if (stage === "space") {
        layer(.055, g => ridge(g, 142, 13, 2, "#7663a0"));
        layer(.16, g => ridge(g, 158, 14, 1.8, gradient(g, 134, 190, "#b09bd2", "#564d8c", "#353264")));
        layer(.36, g => {
            ridge(g, 175, 5, .8, gradient(g, 167, 190, "#ad9ece", "#56477f"));
            for (let i = 0; i < 15; i++) {
                const x = noise() * w, y = 181 + noise() * 9, r = 3 + noise() * 13;
                oval(g, "#c8bcde80", x, y, r, r * .2);
                oval(g, "#433b71aa", x, y - 1, r * .9, r * .15);
            }
        });
    }
    layer(1, g => {
        const surfaces = {
            desert: ["#ffe5a7", "#d89051", "#a75d3d"], snow: ["#ffffff", "#b4d8ef", "#82acce"],
            city: ["#91ccf6", "#373e5b", "#151932"], volcano: ["#ff9259", "#5a3031", "#221728"],
            space: ["#e2d4ff", "#7260a2", "#322654"]
        };
        const [edge, top, bottom] = surfaces[stage];
        g.fillStyle = gradient(g, GROUND_Y, h, top, bottom);
        g.fillRect(0, GROUND_Y, w, h - GROUND_Y);
        g.fillStyle = edge;
        g.fillRect(0, GROUND_Y, w, 2);
        for (let i = 0; i < 170; i++) {
            g.fillStyle = i % 3 ? "#110c292e" : "#ffffff42";
            g.fillRect(noise() * w, GROUND_Y + 3 + noise() * 27, 1 + noise() * 8, .5 + noise());
        }
        if (stage === "city") {
            g.fillStyle = "#fce7a5";
            for (let x = 0; x < w; x += 60)
                g.fillRect(x, 204, 32, 2);
        }
    });
    return layers;
}
function drawBackground() {
    ctx.resetTransform();
    const stage = getCurrentStage().id;
    let layers = landscapes.get(stage);
    if (!layers) {
        layers = createLandscape(stage);
        landscapes.set(stage, layers);
    }
    const w = canvas.width, h = canvas.height;
    for (const { image, speed } of layers) {
        const left = portrait && speed === 0 ? 235 : 0;
        ctx.drawImage(image, left + distance * speed % w, 0, portrait ? w / 2 : w, baseHeight, 0, 0, w, h);
    }
    if (stage === "snow" || stage === "volcano") {
        const snow = stage === "snow";
        ctx.fillStyle = snow ? "#ffffffdf" : "#ffb84b";
        for (let i = 0; i < 45; i++) {
            const t = distance * (.025 + .013 * (i % 4));
            const y = (i * 47 + t) % GROUND_Y;
            const x = w - ((i * 83 + t * 1.3) % w);
            ctx.fillRect(x, (snow ? y : GROUND_Y - y) * (portrait ? 2 : 1), i % 3 ? 1 : 2, 2);
        }
    }
}
function isNightStage() {
    const stage = getCurrentStage().id;
    return stage === "city" || stage === "volcano" || stage === "space";
}
function getHUDColor() { return isNightStage() ? "#fff" : "#273139"; }
// ======================================================
// DRAW GAME OBJECTS
// ======================================================
// ======================================================
// RUN MODES & PROGRESS
// ======================================================
const modes = ["classic", "survival", "time", "practice", "boss"];
const modeNames = {
    classic: { ja: "クラシック", en: "Classic" }, survival: { ja: "サバイバル", en: "Survival" },
    time: { ja: "タイムアタック", en: "Time attack" }, practice: { ja: "練習", en: "Practice" },
    boss: { ja: "ボス逃走", en: "Boss chase" }
};
let mode = "classic", practiceStage = 0;
let elapsed = 0, lives = 3, gap = 80, immunity = 0, landing = 0;
let result = null;
const $ = (id) => document.getElementById(id);
const pref = (key) => localStorage.getItem("dino." + key) !== "off";
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const options = {
    music: pref("music"), ghost: pref("ghost"),
    weather: localStorage.getItem("dino.weather") === null ? !reduced : pref("weather")
};
function readData(key, fallback) {
    try {
        const data = JSON.parse(localStorage.getItem(key) || "null");
        return data ?? fallback;
    }
    catch {
        return fallback;
    }
}
function boardKey(key) { return mode === "classic" ? key : key + "." + mode; }
function selectMode(next) {
    mode = next;
    highScore = Number(localStorage.getItem(boardKey("dinoHighScore"))) || 0;
    const saved = readData(boardKey("dinoRanking"), []);
    ranking = Array.isArray(saved) ? saved.filter(Number.isFinite).slice(0, 3) : [];
    if (gameState === "home")
        drawHome();
}
const stats = readData("dinoStats", { seconds: 0, meters: 0, runs: 0, deaths: 0, jumps: 0 });
function dayKey() {
    const d = new Date();
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
}
function newDay() {
    return { day: dayKey(), jumps: 0, passes: 0, items: 0, runs: 0, claimed: [] };
}
let daily = readData("dinoDaily", newDay());
function refreshDay() {
    if (daily.day !== dayKey())
        daily = newDay();
}
function missions() {
    const n = daily.day;
    const pool = [
        { key: "jumps", target: 8 + n % 5, name: tr("ジャンプ", "Jumps") },
        { key: "passes", target: 6 + n % 4, name: tr("障害物を回避", "Obstacles cleared") },
        { key: "items", target: 2 + n % 2, name: tr("アイテム獲得", "Power-ups collected") },
        { key: "runs", target: 3, name: tr("完走・ゲームオーバー", "Runs finished") }
    ];
    return pool.filter((_, i) => i !== n % pool.length);
}
function saveProgress() {
    localStorage.setItem("dinoStats", JSON.stringify(stats));
    localStorage.setItem("dinoDaily", JSON.stringify(daily));
}
let noticeTimer = 0;
function notifyPlayer(text) {
    const target = dock.open ? $("menuNotice") : $("message");
    target.textContent = text;
    clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(() => {
        $("message").textContent = "";
        $("menuNotice").textContent = "";
    }, 3200);
}
function progress(key) {
    if (mode === "practice")
        return;
    refreshDay();
    daily[key]++;
    const task = missions().find(q => q.key === key);
    if (task && daily[key] >= task.target && !daily.claimed.includes(key)) {
        daily.claimed.push(key);
        totalCoins += 10;
        saveCoins();
        soundAchievement();
        notifyPlayer(task.name + tr(" 達成！  +10 🪙", " complete!  +10 🪙"));
    }
    saveProgress();
}
window.addEventListener("pagehide", saveProgress);
document.addEventListener("visibilitychange", () => {
    if (document.hidden && gameState === "playing")
        controllerPause();
});
let replay = { best: 0, poses: [] }, poses = [];
function ghostKey() { return "dinoGhost." + mode + "." + difficulty; }
function beginRun() {
    elapsed = immunity = landing = 0;
    gap = 80;
    lives = 3;
    dino.x = mode === "boss" ? 142 : 55;
    if (mode === "practice")
        currentStageIndex = practiceStage;
    poses = [];
    replay = readData(ghostKey(), { best: 0, poses: [] });
    stats.runs++;
    refreshDay();
    saveProgress();
    powers.shield = powers.magnet = powers.double = 0;
    drop = null;
    dropTimer = 2.5;
    nextBeat = beat = 0;
    if (options.music && soundEnabled)
        getAudioContext();
    syncControls();
}
function finishRun() {
    if (mode === "practice")
        return;
    if (mode !== "time")
        stats.deaths++;
    progress("runs");
    result = { mode, difficulty, score: lastResultScore, sent: false };
    if (lastResultScore > replay.best) {
        try {
            localStorage.setItem(ghostKey(), JSON.stringify({ best: lastResultScore, poses }));
        }
        catch {
            notifyPlayer(tr("ゴーストの保存容量が足りません", "No space for ghost data"));
        }
    }
}
function drawGhost() {
    if (!options.ghost || mode === "practice")
        return;
    const pose = replay.poses[Math.floor(elapsed * 10)];
    if (!Number.isFinite(pose))
        return;
    ctx.save();
    ctx.globalAlpha = .32;
    drawDinoAt(dino.x + 45, Math.abs(pose), pose < 0);
    ctx.restore();
}
// Collectible effects use active play time, so pausing freezes their timers.
const powers = { shield: 0, magnet: 0, double: 0 };
const powerTypes = ["shield", "magnet", "double"];
const badges = { shield: "◆", magnet: "U", double: "×2" };
const badgeColors = { shield: "#00f2cd", magnet: "#ff83aa", double: "#ffd95e" };
let drop = null, dropTimer = 0;
function updatePowerUps(dt, step) {
    for (const kind of powerTypes)
        powers[kind] = Math.max(0, powers[kind] - dt);
    if (!drop && (dropTimer -= dt) <= 0 && !obstacles.some(o => o.x > 500) && spawnTimer > 20) {
        const kind = powerTypes[Math.floor(Math.random() * 3)];
        drop = { kind, x: canvas.width + 18, y: Math.random() < .5 ? 118 : 165 };
        dropTimer = random(7, 11);
    }
    if (!drop)
        return;
    drop.x -= step;
    if (drop.x < -18) {
        drop = null;
        return;
    }
    const { x, y, kind } = drop;
    if (rectCollision({ x: x - 12, y: y - 12, width: 24, height: 24 }, dino)) {
        powers[kind] = kind === "shield" ? 5 : 8;
        if (kind === "magnet") {
            for (let i = 0; i < 5; i++)
                coins.push({ x: 400 + i * 96, y: 110 + i % 3 * 20, width: 20, height: 20, rotation: 0 });
        }
        drop = null;
        soundBuy();
        progress("items");
    }
}
function drawDrop() {
    if (!drop)
        return;
    const { x, y, kind } = drop;
    ctx.save();
    ctx.fillStyle = "#0c1836";
    ctx.strokeStyle = badgeColors[kind];
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, 12 + Math.sin(elapsed * 6), 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = badgeColors[kind];
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "center";
    ctx.fillText(badges[kind], x, y + 4);
    ctx.restore();
}
function hitObstacle() {
    if (immunity > 0 || powers.shield > 0)
        return false;
    if (mode === "survival")
        lives--;
    if (mode === "boss")
        gap = Math.max(0, gap - 35);
    if (mode === "classic" || lives === 0 || gap <= 0) {
        gameOver();
        return true;
    }
    if (mode === "time")
        score = Math.max(0, score - 15);
    immunity = 1.6;
    soundError();
    return false;
}
function drawRunInfo() {
    const labels = [];
    if (mode === "survival")
        labels.push("♥".repeat(lives));
    if (mode === "time")
        labels.push("◷ " + Math.max(0, Math.ceil(60 - elapsed)) + "s");
    if (mode === "boss")
        labels.push(tr("距離 ", "GAP ") + Math.ceil(gap) + " m");
    if (mode === "practice")
        labels.push("∞ " + getCurrentStage().name[language]);
    for (const kind of powerTypes) {
        if (powers[kind] > 0)
            labels.push(badges[kind] + " " + Math.ceil(powers[kind]) + "s");
    }
    if (!labels.length)
        return;
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "bold 13px Arial";
    const text = labels.join("    ");
    const width = Math.min(portrait ? 178 : canvas.width, ctx.measureText(text).width + 24);
    const y = portrait ? 12 : currentAchievementNotification ? 65 : 7;
    ctx.fillStyle = "#0a1431dc";
    ctx.fillRect((canvas.width - width) / 2, y, width, 22);
    ctx.fillStyle = "#fff";
    ctx.fillText(text, canvas.width / 2, y + 16, width - 12);
    ctx.restore();
}
// Original synthesized backing patterns. Schedule only the next short beat.
let beat = 0, nextBeat = 0;
const scores = [
    { root: 50, notes: [0, 7, 10, 14, 15, 10, 7, 3], step: .215 },
    { root: 45, notes: [0, 12, 16, 19, 11, 7, 14, 16], step: .165 },
    { root: 53, notes: [12, 7, 2, 9, 16, 14, 7, 4], step: .28 },
    { root: 40, notes: [0, 7, 1, 12, 3, 10, 7, 13], step: .145 },
    { root: 48, notes: [7, 14, 19, 11, 16, 21, 18, 9], step: .24 }
];
function musicTick() {
    if (!options.music || !soundEnabled)
        return;
    const ac = audioContext;
    if (!ac || ac.currentTime < nextBeat)
        return;
    const { root, notes, step } = scores[currentStageIndex];
    nextBeat = ac.currentTime + step;
    const base = root + [0, -5, 3, -2][Math.floor(beat / 8) % 4];
    function note(midi, length, volume) {
        const osc = ac.createOscillator(), env = ac.createGain(), now = ac.currentTime;
        osc.type = currentStageIndex % 2 ? "triangle" : "sine";
        osc.frequency.value = 440 * 2 ** ((midi - 69) / 12);
        env.gain.setValueAtTime(.0001, now);
        env.gain.linearRampToValueAtTime(volume, now + .025);
        env.gain.exponentialRampToValueAtTime(.0001, now + length);
        osc.connect(env);
        env.connect(ac.destination);
        osc.start();
        osc.stop(now + length);
    }
    if (beat % 4 === 0)
        note(base - 12, step * 3, .045);
    if (beat % 8 !== 6)
        note(base + notes[beat % 8], step * 1.65, .026);
    beat++;
}
// ======================================================
// DASHBOARD & TOUCH CONTROLS
// ======================================================
let tab = 0;
let lastView = "";
const dock = $("dock");
const panel = $("panel"), tabs = $("tabs"), openMenu = $("openMenu");
openMenu.onclick = () => {
    if (gameState === "playing")
        return;
    renderPanel();
    dock.showModal();
    dock.scrollTop = 0;
};
$("closeMenu").onclick = () => dock.close();
dock.addEventListener("close", () => {
    $("menuNotice").textContent = "";
    rankingRequest++;
    canvas.focus({ preventScroll: true });
});
// The browser owns the local name. The optional public profile uses the existing
// anonymous Firebase account so changing names never rewrites a score.
const profile = $("profile");
const nameInput = $("runnerName");
const namePattern = /^[A-Za-z0-9ぁ-ゖァ-ヺー々一-鿿_-]{1,12}$/;
let nickname = localStorage.getItem("dinoNickname") || "";
let syncingName = false;
function profileButton() {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "profile-link";
    btn.textContent = nickname ? tr("ユーザー名　", "Name　") + nickname + "  ✎" : tr("ユーザー名を登録", "Choose a player name");
    if (syncingName) {
        btn.textContent = tr("ユーザー名を保存中…", "Saving player name…");
        btn.disabled = true;
    }
    btn.onclick = () => editProfile(false);
    panel.prepend(btn);
    if (!syncingName && localStorage.getItem("dinoNamePending")) {
        const warning = document.createElement("p");
        warning.className = "profile-warning";
        warning.textContent = tr("名前の同期が保留中です。ユーザー名を開いて再保存してください。", "Name not synced. Open your name and save again to retry.");
        btn.after(warning);
    }
}
function editProfile(first) {
    const online = location.protocol === "https:" || location.protocol === "http:";
    $("profileTitle").textContent = tr("ユーザー名", "Player name");
    $("profileHint").textContent = online ?
        tr("このブラウザに保存し、ランキングに公開します。本名や連絡先は使わないでください。", "Saved in this browser and shown publicly on the leaderboard. Avoid real names and contact details.") :
        tr("このブラウザだけに保存します。", "Saved only in this browser.");
    $("nameLabel").textContent = tr("ニックネーム", "Nickname");
    $("nameHelp").textContent = tr("1〜12文字の日本語・英数字・_・-", "1–12 letters (A–Z or Japanese), digits, _ or -");
    $("nameSkip").textContent = first ? tr("あとで", "Later") : tr("閉じる", "Close");
    $("nameSave").textContent = online ? tr("保存して公開", "Save & publish") : tr("保存", "Save");
    $("nameClear").textContent = tr("匿名に戻す", "Return to anonymous");
    $("nameClear").hidden = !nickname && !localStorage.getItem("dinoNamePending");
    $("nameError").textContent = "";
    nameInput.value = nickname;
    profile.showModal();
}
profile.onclose = () => {
    localStorage.setItem("dinoNamePrompted", "1");
    if (!dock.open)
        canvas.focus({ preventScroll: true });
};
$("nameSkip").onclick = () => profile.close();
$("nameClear").onclick = () => void saveProfile("");
$("nameForm").onsubmit = event => {
    event.preventDefault();
    const value = nameInput.value.normalize("NFKC").trim();
    if (!namePattern.test(value)) {
        $("nameError").textContent = tr("使える文字と長さを確認してください。", "Check the allowed characters and length.");
        nameInput.focus();
        return;
    }
    void saveProfile(value);
};
async function saveProfile(value) {
    if (syncingName)
        return;
    nickname = value;
    localStorage.setItem("dinoNickname", value);
    localStorage.setItem("dinoNamePending", "1");
    profile.close();
    syncingName = true;
    if (dock.open) {
        panel.querySelector(".profile-link")?.remove();
        panel.querySelector(".profile-warning")?.remove();
        profileButton();
    }
    try {
        const board = await getBoard();
        await board?.saveName?.(value);
        localStorage.removeItem("dinoNamePending");
        notifyPlayer(value ? tr("保存しました　", "Saved　") + value : tr("匿名に戻しました", "Anonymous again"));
    }
    catch {
        notifyPlayer(tr("端末に保存しました。オンライン同期は設定から再試行できます。", "Saved locally. Retry online sync in Options."));
    }
    finally {
        syncingName = false;
        if (dock.open)
            renderPanel();
    }
}
function control(action, label, active = false) {
    return `<button data-action="${action}" class="${active ? "active" : ""}" aria-pressed="${active}">${label}</button>`;
}
function syncControls() {
    const state = gameState + ":" + language + ":" + soundEnabled;
    if (lastView === state)
        return;
    lastView = state;
    const playing = gameState === "playing", paused = gameState === "paused";
    $("controls").hidden = !(playing || paused);
    openMenu.hidden = playing;
    document.body.dataset.state = gameState;
    $("menuLabel").textContent = tr("メニュー", "Menu");
    $("closeMenu").setAttribute("aria-label", tr("閉じる", "Close"));
    $("jump").textContent = tr("↑ ジャンプ", "↑ Jump");
    $("duck").textContent = tr("↓ しゃがむ", "↓ Duck");
    $("pause").textContent = paused ? tr("再開", "Resume") : tr("一時停止", "Pause");
    for (const key of ["jump", "duck"])
        $(key).disabled = paused;
    if (!playing) {
        saveProgress();
        if (gameState === "settings")
            tab = 3;
        if (gameState === "shop")
            tab = 2;
        if (gameState === "gameover")
            tab = 1;
        if (gameState === "home")
            tab = 0;
        if (dock.open)
            renderPanel();
    }
}
function renderPanel() {
    const titles = [tr("モード", "Modes"), tr("記録", "Stats"), tr("装備", "Gear"), tr("設定", "Options"), tr("順位", "Ranks")];
    tabs.innerHTML = titles.map((t, i) => control("tab-" + i, t, i === tab)).join("");
    if (tab === 0) {
        const tips = {
            classic: tr("1回のミスで終了。自己ベストに挑戦！", "One hit ends the run. Beat your best!"),
            survival: tr("ライフは3つ。衝突後は少しの間、無敵になります。", "Three lives and a brief shield after each hit."),
            time: tr("60秒でスコアに挑戦。衝突すると15点減点。", "Score as much as possible in 60 seconds. Each hit costs 15 points."),
            practice: tr("ステージを選んで何度でも練習。記録・報酬なし。一時停止からホームに戻れます。", "Pick a stage. Unlimited retries, no scores or rewards. Pause to exit."),
            boss: tr("巨大恐竜から逃げよう！ 障害物をかわすと距離が広がり、衝突すると35m縮まります。", "Outrun the giant dinosaur. Dodge to gain ground. Each hit closes the gap by 35 m.")
        };
        const editable = gameState === "home" || gameState === "difficulty";
        const stagePicker = mode === "practice" ? `<div class="choices">${stages.map((s, i) => control("stage-" + i, s.name[language], i === practiceStage)).join("")}</div>` : "";
        panel.innerHTML = `<h2>${tr("ゲームモード", "Game mode")}</h2>
            <div class="choices">${modes.map(m => control("mode-" + m, modeNames[m][language], m === mode)).join("")}</div>
            ${stagePicker}<p>${tips[mode]}</p>
            <small>${editable ? tr("難易度を選んですぐに開始", "Select a difficulty to start") : tr("モード変更はホーム画面から", "Return home to switch modes")}</small>
            ${editable ? `<div class="choices start-row">${["easy", "normal", "hard"].map(d => control("start-" + d, "▶ " + difficultyLabels[d][language])).join("")}</div>` : ""}
            <div class="line"><span>◆ ${tr("無敵", "Shield")} 5s</span><span>U ${tr("磁石", "Magnet")} 8s</span><span>×2 ${tr("得点", "Score")} 8s</span></div>`;
        if (!editable)
            panel.querySelectorAll("button").forEach(b => b.disabled = true);
    }
    else if (tab === 1) {
        refreshDay();
        panel.innerHTML = `<h2>${tr("デイリーミッション", "Daily missions")}</h2>` +
            missions().map(m => `<div class="line"><span>${m.name}</span><strong>${Math.min(m.target, daily[m.key])} / ${m.target}　${daily.claimed.includes(m.key) ? "✓" : "+10 🪙"}</strong></div>`).join("") +
            `<p>${tr("毎日0時に更新。達成報酬は自動で受け取れます。", "Resets at local midnight. Rewards are automatic.")}</p>
            <h2>${tr("累計記録", "Lifetime stats")}</h2>
            <div class="line">${tr("プレイ時間", "Time")}　${Math.floor(stats.seconds / 60)}m ${Math.floor(stats.seconds % 60)}s<span>${tr("距離", "Distance")}　${Math.floor(stats.meters).toLocaleString()} m</span></div>
            <div class="line">${tr("プレイ", "Runs")} ${stats.runs}<span>${tr("死亡", "Deaths")} ${stats.deaths}</span><span>${tr("ジャンプ", "Jumps")} ${stats.jumps}</span></div>`;
    }
    else if (tab === 2) {
        panel.innerHTML = `<h2>${tr("アクセサリーと軌跡", "Accessories & trails")}　🪙 ${totalCoins}</h2>` +
            extras.map((item, i) => {
                const owned = outfit.owned.includes(item.id), active = outfit[item.slot] === item.id;
                const label = active ? tr("外す", "Remove") : owned ? tr("装備", "Equip") : tr("購入 ", "Buy ") + item.price + " 🪙";
                return `<div class="line">${item[language]}${control("gear-" + i, label, active)}</div>`;
            }).join("") + `<p>${tr("虹色や実績限定のスキンは、ホームのスキンショップへ。", "Visit the Skin Shop for rainbow and achievement skins.")}</p>`;
    }
    else if (tab === 3) {
        const labels = { music: tr("ステージBGM", "Stage music"), weather: tr("天候・昼夜", "Weather & time of day"), ghost: tr("自己ベストのゴースト", "Personal best ghost") };
        panel.innerHTML = `<h2>${tr("プレイ設定", "Play settings")}</h2>` +
            Object.keys(options).map(k => `<div class="line">${labels[k]}${control("option-" + k, options[k] ? "ON" : "OFF", options[k])}</div>`).join("") +
            `<p>${tr("半透明の恐竜は同じモード・難易度でのベスト走行です。サウンドをオフにするとBGMも止まります。", "The translucent runner replays your best for this mode and difficulty. Sound off also mutes music.")}</p>`;
    }
    else {
        renderRanks();
    }
    if (tab === 3 || tab === 4)
        profileButton();
}
dock.addEventListener("click", event => {
    if (event.target === dock) {
        const bounds = dock.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom)
            dock.close();
        return;
    }
    if (!(event.target instanceof HTMLButtonElement) || !event.target.dataset.action)
        return;
    const [action, value] = event.target.dataset.action.split("-");
    if (action === "level")
        return;
    if (action === "start" && (gameState === "home" || gameState === "difficulty")) {
        dock.close();
        startGame(value);
        canvas.focus({ preventScroll: true });
        canvas.scrollIntoView({ block: "nearest" });
        return;
    }
    if (action === "submit") {
        void submitScore();
        return;
    }
    if (action === "gear") {
        changeGear(Number(value));
        return;
    }
    if (action === "tab")
        tab = Number(value);
    if (action === "mode")
        selectMode(value);
    if (action === "stage") {
        practiceStage = Number(value);
        if (gameState === "home")
            drawHome();
    }
    if (action === "option") {
        const key = value;
        options[key] = !options[key];
        if (key === "music" && options.music)
            getAudioContext();
        localStorage.setItem("dino." + key, options[key] ? "on" : "off");
    }
    renderPanel();
});
$("pause").onclick = () => { controllerPause(); syncControls(); canvas.focus({ preventScroll: true }); };
$("jump").onpointerdown = e => { e.preventDefault(); jump(); };
$("duck").onpointerdown = e => {
    e.preventDefault();
    $("duck").setPointerCapture(e.pointerId);
    startDuck();
};
for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
    $("duck").addEventListener(event, stopDuck);
window.addEventListener("blur", stopDuck);
// Scores are shared only after an explicit click on the submit button.
let rankingRequest = 0;
const serverBoard = {
    async list(mode, difficulty) {
        const response = await fetch(`/api/scores?mode=${mode}&difficulty=${difficulty}`, { signal: AbortSignal.timeout(5000) });
        if (!response.ok)
            throw Error();
        return response.json();
    },
    async submit(mode, difficulty, score) {
        const response = await fetch("/api/scores", { method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode, difficulty, score, name: nickname }), signal: AbortSignal.timeout(6000) });
        if (!response.ok)
            throw Error();
        return response.json();
    }
};
let activeBoard = null;
let boardRequest;
async function getBoard() {
    boardRequest ??= connectBoard();
    try {
        return await boardRequest;
    }
    catch (error) {
        boardRequest = undefined;
        throw error;
    }
}
async function connectBoard() {
    if (!["http:", "https:"].includes(location.protocol))
        return null;
    if (["127.0.0.1", "localhost", "[::1]"].includes(location.hostname))
        return serverBoard;
    const response = await fetch("./firebase-config.json", { cache: "no-cache", signal: AbortSignal.timeout(5000) });
    if (!response.ok && response.status !== 404)
        throw Error();
    const config = response.ok ? await response.json() : {};
    if (!config.apiKey) {
        return location.hostname.endsWith(".github.io") ? null : serverBoard;
    }
    if (!config.projectId || !config.appId)
        throw Error();
    const modulePath = "./firebase-leaderboard.js";
    const { createLeaderboard } = await import(modulePath);
    return createLeaderboard(config);
}
function renderRanks() {
    const id = ++rankingRequest;
    panel.innerHTML = `<h2>${tr("端末の記録", "Local scores")} · ${modeNames[mode][language]}</h2>
        <p>${ranking.join("　/　") || "—"}</p><h2>${tr("オンライン順位", "Online leaderboard")}</h2>
        <div id="board" role="status"></div>`;
    if (mode === "practice") {
        $("board").textContent = tr("練習は対象外です。", "Practice is unranked.");
        return;
    }
    $("board").textContent = tr("読み込み中…", "Loading…");
    void openBoard(id);
}
async function openBoard(id) {
    try {
        activeBoard = await getBoard();
    }
    catch {
        boardRequest = undefined;
        showBoardError(id);
        return;
    }
    if (tab !== 4 || id !== rankingRequest)
        return;
    if (!activeBoard) {
        boardRequest = undefined;
        $("board").textContent = tr("この版では端末内の順位を表示します。", "This version shows local rankings.");
        return;
    }
    const level = result?.mode === mode ? result.difficulty : difficulty;
    $("board").innerHTML = `<div class="choices">${["easy", "normal", "hard"].map(d => control("level-" + d, difficultyLabels[d][language], d === level)).join("")}</div><div id="scores"></div>`;
    const buttons = $("board").querySelectorAll("button");
    buttons.forEach(b => b.onclick = () => {
        buttons.forEach(el => {
            el.classList.toggle("active", el === b);
            el.setAttribute("aria-pressed", String(el === b));
        });
        void loadScores(b.dataset.action.slice(6), ++rankingRequest);
    });
    void loadScores(level, id);
}
function showBoardError(id) {
    if (tab !== 4 || id !== rankingRequest)
        return;
    $("board").textContent = tr("オンライン順位を取得できませんでした。", "Could not load online scores.");
    $("board").insertAdjacentHTML("beforeend", control("tab-4", tr("再試行", "Retry")));
}
async function loadScores(level, id) {
    $("scores").textContent = tr("読み込み中…", "Loading…");
    try {
        const rows = await activeBoard.list(mode, level);
        if (tab !== 4 || id !== rankingRequest)
            return;
        const table = $("scores");
        table.replaceChildren();
        if (result?.mode === mode && result.difficulty === level && !result.sent && result.score > 0) {
            table.innerHTML = control("submit", tr("直近のスコアを送信 ", "Submit last score ") + result.score);
        }
        if (!rows.length)
            table.append(tr(" まだ記録はありません", " No scores yet"));
        rows.forEach((r, i) => {
            const row = document.createElement("div");
            row.className = "line";
            row.textContent = `#${i + 1}　${r.player}　·　${r.score}`;
            table.append(row);
        });
    }
    catch {
        showBoardError(id);
    }
}
async function submitScore() {
    const run = result;
    if (!run || run.sent || !activeBoard)
        return;
    run.sent = true;
    try {
        const { player, improved } = await activeBoard.submit(run.mode, run.difficulty, run.score);
        notifyPlayer((improved === false ? tr("登録済みのベストを維持 ", "Best unchanged ") : tr("登録しました ", "Submitted ")) + ((!localStorage.getItem("dinoNamePending") && nickname) || player));
    }
    catch {
        run.sent = false;
        notifyPlayer(tr("送信できませんでした", "Could not submit score"));
    }
    if (tab === 4 && dock.open && run === result)
        renderPanel();
}
function getDinoColor(skin) {
    if (skin === "rainbow")
        return `hsl(${elapsed * 105 % 360} 82% 48%)`;
    return skins.find(s => s.id === skin)?.color || "#333";
}
function fillSilhouette(color) {
    // A thin rim keeps dark skins distinct from the night skyline.
    if (isNightStage()) {
        ctx.save();
        ctx.strokeStyle = "#ffefcfcc";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
    }
    ctx.fillStyle = color;
    ctx.fill();
}
// ======================================================
// WEATHER, CHASE & COSMETICS
// ======================================================
function drawWeather() {
    if (!options.weather)
        return;
    ctx.save();
    const stage = getCurrentStage().id;
    const night = (1 - Math.cos(elapsed * Math.PI / 24)) / 2;
    ctx.fillStyle = isNightStage() ? "#fba572" : "#0c174e";
    ctx.globalAlpha = night * (isNightStage() ? .18 : .46);
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!isNightStage()) {
        ctx.globalAlpha = night * .86;
        ctx.fillStyle = "#fff9dd";
        ctx.beginPath();
        ctx.arc(110, portrait ? 106 : 53, portrait ? 24 : 13, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 45; i++)
            ctx.fillRect(i * 73 % 600, i * 41 % 97 * (portrait ? 2 : 1), 1.4, 1.4);
    }
    if (portrait)
        ctx.scale(1, 2);
    const period = elapsed % 30;
    const strength = Math.min(1, Math.max(0, (period - 4) / 3), Math.max(0, (25 - period) / 3));
    if (strength > 0) {
        const sand = stage === "desert", snow = stage === "snow";
        const rain = stage === "city" || (sand && period > 14);
        ctx.globalAlpha = strength * .16;
        ctx.fillStyle = rain ? "#243050" : snow ? "#fff" : sand ? "#f9b656" : "#a5a2ff";
        ctx.fillRect(0, 0, 600, 190);
        ctx.globalAlpha = strength * .68;
        ctx.strokeStyle = rain ? "#addfff" : snow ? "#fff" : sand ? "#fff0bb" : "#ffca84";
        ctx.lineWidth = snow ? 2 : 1;
        ctx.beginPath();
        for (let i = 0; i < (snow ? 110 : 66); i++) {
            const speed = 1 + i % 5 * .21;
            const x = 620 - (i * 71 + elapsed * speed * (rain ? 70 : 210)) % 640;
            const y = (i * 129 + elapsed * speed * (rain ? 260 : snow ? 60 : 19)) % 206 - 10;
            ctx.moveTo(x, y);
            ctx.lineTo(x - (rain ? 3 : snow ? 3 : 13), y + (rain ? 11 : snow ? 3 : 1));
        }
        ctx.stroke();
        if (rain && period % 9 < .38 && !reduced) {
            ctx.globalAlpha = strength * .8 * (1 - period % 9 / .38);
            ctx.strokeStyle = "#fff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(416, 0);
            ctx.lineTo(379, 49);
            ctx.lineTo(405, 44);
            ctx.lineTo(370, 100);
            ctx.stroke();
            ctx.globalAlpha *= .2;
            ctx.fillStyle = "#e0ecff";
            ctx.fillRect(0, 0, 600, 190);
        }
    }
    ctx.restore();
}
function drawBoss() {
    if (mode !== "boss")
        return;
    ctx.save();
    ctx.translate(dino.x - gap * (portrait ? .45 : .9) - 98, GROUND_Y + Math.sin(distance / 15) * 2);
    ctx.fillStyle = "#451d36";
    ctx.fillRect(0, -78, 61, 68);
    ctx.fillRect(31, -93, 49, 40);
    ctx.fillRect(55, -77, 48, 15);
    ctx.fillRect(55, -52 + Math.sin(elapsed * 8) * 3, 44, 10);
    ctx.fillStyle = "#bd4642";
    for (let i = 0; i < 4; i++)
        ctx.fillRect(9 + i * 11, -79 - i * 6, 8, 16);
    ctx.fillRect(51, -90, 28, 7);
    ctx.fillRect(66, -74, 35, 6);
    ctx.fillStyle = "#ffce50";
    ctx.fillRect(62, -82, 10, 6);
    ctx.fillStyle = "#fff0c7";
    for (let i = 0; i < 5; i++) {
        const x = 64 + i * 8;
        ctx.beginPath();
        ctx.moveTo(x, -62);
        ctx.lineTo(x + 3, -55);
        ctx.lineTo(x + 6, -62);
        ctx.fill();
    }
    for (let i = 0; i < 2; i++) {
        const stride = Math.sin(distance / 14 + i * Math.PI);
        ctx.fillStyle = i ? "#712841" : "#371832";
        ctx.fillRect(14 + i * 24 + stride * 9, -26, 17, 26 - Math.max(0, stride) * 9);
    }
    ctx.restore();
}
const extras = [
    { id: "cap", slot: "head", ja: "キャップ", en: "Cap", price: 12 },
    { id: "shades", slot: "eyes", ja: "サングラス", en: "Shades", price: 15 },
    { id: "fire", slot: "trail", ja: "炎の軌跡", en: "Fire trail", price: 20 },
    { id: "stars", slot: "trail", ja: "星の軌跡", en: "Star trail", price: 25 }
];
const outfit = readData("dinoOutfit", { owned: [], head: "", eyes: "", trail: "" });
function changeGear(index) {
    const item = extras[index];
    if (!item)
        return;
    if (!outfit.owned.includes(item.id)) {
        if (totalCoins < item.price)
            return notifyPlayer(tr("コインが足りません", "Not enough coins"));
        totalCoins -= item.price;
        saveCoins();
        outfit.owned.push(item.id);
        soundBuy();
    }
    outfit[item.slot] = outfit[item.slot] === item.id ? "" : item.id;
    localStorage.setItem("dinoOutfit", JSON.stringify(outfit));
    if (gameState === "shop")
        drawSkinShop();
    renderPanel();
}
function drawTrail() {
    if (!outfit.trail)
        return;
    ctx.save();
    for (let i = 0; i < 9; i++) {
        const f = (elapsed * 2 + i / 9) % 1;
        const x = dino.x - 55 * f, y = dino.y + 25 + Math.cos(f * 9 + i) * 6;
        ctx.globalAlpha = 1 - f;
        if (outfit.trail === "fire") {
            ctx.fillStyle = i % 2 ? "#ff430e" : "#ffe13f";
            ctx.beginPath();
            ctx.ellipse(x, y, 10 * (1 - f), 5 * (1 - f), 0, 0, 2 * Math.PI);
            ctx.fill();
        }
        else {
            ctx.font = "bold 14px Arial";
            ctx.fillStyle = i % 2 ? "#ffeb57" : "#b4ffff";
            ctx.fillText("✦", x, y);
        }
    }
    ctx.restore();
}
function drawDinoAt(x, y, duck = false, running = false, skin = equippedSkin) {
    ctx.save();
    ctx.translate(x, y);
    const stride = running && !dino.isJumping ? Math.sin(distance / 8) : 0;
    const bounce = running && !duck ? Math.abs(stride) * 2 - landing * 5 : 0;
    const headX = duck ? 27 : 20, headY = (duck ? 4 : -7) - bounce;
    ctx.beginPath();
    if (duck) {
        ctx.rect(0, 10, 40, 20);
        ctx.rect(5 + stride * 6, 29, 8, 11);
        ctx.rect(25 - stride * 6, 29, 8, 11);
    }
    else {
        ctx.rect(5, -bounce, 23, 27);
        ctx.rect(0, 18 - bounce, 12, 8);
        for (let i = 0; i < 2; i++) {
            const phase = i === 0 ? stride : -stride;
            const footX = 8 + i * 13 + phase * 6;
            const raise = running && dino.isJumping ? (i ? 8 : 3) : 7 * Math.max(0, phase);
            ctx.rect(footX, 25 - bounce, 6, 15 + bounce - raise);
            ctx.rect(footX, 36 - raise, 9, 4);
        }
    }
    ctx.rect(headX, headY, 18, 17);
    fillSilhouette(getDinoColor(skin));
    ctx.fillStyle = "#fff";
    ctx.fillRect(headX + 11, headY + 4, 3, 3);
    if (outfit.head === "cap") {
        ctx.fillStyle = "#fb4c53";
        ctx.fillRect(headX, headY - 6, 17, 7);
        ctx.fillStyle = "#9b233f";
        ctx.fillRect(headX, headY - 1, 23, 3);
    }
    if (outfit.eyes === "shades") {
        ctx.fillStyle = "#101830";
        ctx.fillRect(headX, headY + 3, 20, 6);
        ctx.fillStyle = "#66d7ff";
        ctx.fillRect(headX + 11, headY + 4, 6, 2);
    }
    ctx.restore();
}
function drawDino() {
    const lift = Math.min(1, (START_Y - dino.y) / 100);
    ctx.fillStyle = `rgba(21,16,35,${.32 - .2 * lift})`;
    ctx.beginPath();
    ctx.ellipse(dino.x + 14, GROUND_Y + 2, 22 - 9 * lift, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    drawBoss();
    drawGhost();
    drawTrail();
    ctx.save();
    if (immunity > 0)
        ctx.globalAlpha = .55 + .3 * Math.cos(elapsed * 16);
    drawDinoAt(dino.x, dino.y, dino.isDucking, true);
    if (powers.shield > 0) {
        ctx.strokeStyle = badgeColors.shield;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(dino.x + 18, dino.y + 16, 30, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.restore();
}
function drawCactus(o) {
    ctx.beginPath();
    ctx.rect(o.x + 7, o.y, 8, o.height);
    ctx.rect(o.x, o.y + 10, 8, 7);
    ctx.rect(o.x + 14, o.y + 15, 8, 7);
    fillSilhouette(getCurrentStage().id === "snow" ? "#286252" : "#207747");
}
function drawBird(o) {
    const flap = Math.sin(o.anim * .35) > 0 ? 0 : 8;
    ctx.beginPath();
    ctx.rect(o.x + 8, o.y + 8, o.width - 14, 12);
    ctx.rect(o.x + o.width - 10, o.y + 4, 10, 10);
    ctx.moveTo(o.x + 17, o.y + 10);
    ctx.lineTo(o.x + 5, o.y - flap);
    ctx.lineTo(o.x + 28, o.y + 12);
    ctx.closePath();
    fillSilhouette(getCurrentStage().id === "space" ? "#c9d4ff" : "#353343");
}
function createDust() { for (let i = 0; i < 3; i++)
    particles.push({ x: dino.x + random(2, 22), y: GROUND_Y - 2, vx: random(-1.5, -.2), vy: random(-1.3, -.2), life: random(15, 28), maxLife: 28 }); }
function updateParticles(frame) { for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * frame;
    p.y += p.vy * frame;
    p.vy += .08 * frame;
    p.life -= frame;
    if (p.life <= 0)
        particles.splice(i, 1);
} }
function drawParticles() { for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = "#999";
    ctx.fillRect(p.x, p.y, 3, 3);
} ctx.globalAlpha = 1; }
function createCoinEffect(x, y) { coinEffects.push({ x, y, life: 42, maxLife: 42 }); for (let i = 0; i < 12; i++) {
    const a = Math.random() * Math.PI * 2, s = random(1.1, 3.2);
    coinSparkles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, size: random(1.5, 3.5), life: random(22, 38), maxLife: 38 });
} }
function updateCoinEffects(frame) { for (let i = coinEffects.length - 1; i >= 0; i--) {
    coinEffects[i].life -= frame;
    if (coinEffects[i].life <= 0)
        coinEffects.splice(i, 1);
} for (let i = coinSparkles.length - 1; i >= 0; i--) {
    const p = coinSparkles[i];
    p.x += p.vx * frame;
    p.y += p.vy * frame;
    p.vy += .05 * frame;
    p.life -= frame;
    if (p.life <= 0)
        coinSparkles.splice(i, 1);
} }
function drawCoinEffects() { for (const e of coinEffects) {
    const progress = 1 - e.life / e.maxLife, alpha = e.life / e.maxLife, g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, 28);
    g.addColorStop(0, `rgba(255,245,160,${alpha * .9})`);
    g.addColorStop(.35, `rgba(255,215,0,${alpha * .55})`);
    g.addColorStop(1, "rgba(255,215,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(e.x, e.y, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.textAlign = "center";
    ctx.font = "bold 12px Arial";
    ctx.fillText("+1 🪙", e.x, e.y - 15 - progress * 12);
} for (const p of coinSparkles) {
    ctx.fillStyle = `rgba(255,230,80,${Math.max(0, p.life / p.maxLife)})`;
    ctx.fillRect(p.x, p.y, p.size, p.size);
} ctx.textAlign = "start"; }
function drawCoin(c) { c.rotation += .12; const scale = Math.abs(Math.cos(c.rotation)); ctx.save(); ctx.translate(c.x + 10, c.y + 10); ctx.scale(Math.max(.15, scale), 1); ctx.fillStyle = "#f1c40f"; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#ffd95a"; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#c99200"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "bold 10px Arial"; ctx.fillText("C", 0, 1); ctx.restore(); }
const difficultyLabels = {
    easy: { ja: "かんたん", en: "EASY" },
    normal: { ja: "ふつう", en: "NORMAL" },
    hard: { ja: "むずかしい", en: "HARD" }
};
function drawHUD() {
    ctx.save();
    ctx.fillStyle = getHUDColor();
    if (portrait) {
        ctx.fillStyle = "rgba(7,16,37,.78)";
        ctx.fillRect(0, 0, canvas.width, 67);
        ctx.fillStyle = "#fff";
    }
    ctx.font = portrait ? "bold 21px Arial" : "bold 12px Arial";
    ctx.textAlign = "left";
    const top = portrait ? 27 : 18, bottom = portrait ? 54 : 34;
    ctx.fillText(`${tr("スコア", "SCORE")} ${Math.floor(score)}`, 12, top);
    ctx.fillText(`${tr("ベスト", "HI")} ${highScore}`, 12, bottom);
    ctx.textAlign = "right";
    ctx.fillText(`🪙 ${totalCoins}`, canvas.width - 12, top);
    ctx.fillText(difficultyLabels[difficulty][language], canvas.width - 12, bottom);
    ctx.restore();
}
function drawHighScoreEffect() {
    if (highScoreEffectTimer <= 0 || currentAchievementNotification)
        return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, highScoreEffectTimer / 30);
    ctx.fillStyle = "#ffd43b";
    ctx.textAlign = "center";
    ctx.font = portrait ? "bold 22px Arial" : "bold 18px Arial";
    ctx.fillText(tr("ハイスコア更新！", "NEW HIGH SCORE!"), canvas.width / 2, portrait ? 98 : 55);
    ctx.restore();
}
function updateHighScoreEffect(frame) { if (highScoreEffectTimer > 0)
    highScoreEffectTimer = Math.max(0, highScoreEffectTimer - frame); }
function drawGameScene() {
    drawBackground();
    drawWeather();
    spriteTransform(dino.x);
    drawParticles();
    drawDino();
    if (drop) {
        spriteTransform(drop.x);
        drawDrop();
    }
    for (const o of obstacles) {
        spriteTransform(o.x + o.width / 2);
        if (o.type === "cactus")
            drawCactus(o);
        else
            drawBird(o);
    }
    for (const c of coins) {
        spriteTransform(c.x + c.width / 2);
        drawCoin(c);
    }
    spriteTransform(dino.x);
    drawCoinEffects();
    ctx.resetTransform();
    drawHUD();
    drawHighScoreEffect();
    if (portrait) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 67, canvas.width, canvas.height - 67);
        ctx.clip();
        ctx.setTransform(1.3, 0, 0, 1.3, -90, 67);
        if (gameState === "playing")
            drawAchievementNotification();
        ctx.restore();
    }
    else
        drawAchievementNotification();
    if (portrait)
        ctx.setTransform(1.4, 0, 0, 1.4, -120, 0);
    drawRunInfo();
    ctx.resetTransform();
    drawStageNotification();
}
// ======================================================
// PLAYER / SPAWN
// ======================================================
function jump() { if (gameState !== "playing" || dino.isJumping)
    return; stopDuck(); dino.isJumping = true; dino.vy = -dino.jumpForce; stats.jumps++; progress("jumps"); soundJump(); }
function startDuck() { if (gameState !== "playing" || dino.isJumping)
    return; if (!dino.isDucking)
    soundDuck(); dino.isDucking = true; dino.height = dino.duckHeight; }
function stopDuck() { dino.isDucking = false; dino.height = dino.normalHeight; }
function spawnObstacle() {
    const birdChance = difficulty === "easy" ? .20 : difficulty === "hard" ? .42 : .32;
    const birdUnlocked = score >= 35, duckUnlocked = score >= 60;
    if (birdUnlocked && Math.random() < birdChance) {
        const low = duckUnlocked && Math.random() < .55;
        obstacles.push({ type: "bird", x: canvas.width + 20, y: low ? 137 : (Math.random() < .5 ? 112 : 120), width: low ? 42 : 38, height: low ? 25 : 22, passed: false, anim: 0, requiresDuck: low, variant: 0 });
    }
    else {
        const v = Math.random() < .75 ? 1 : 2;
        obstacles.push({ type: "cactus", variant: v, x: canvas.width + 20, y: v === 1 ? 158 : 150, width: v === 1 ? 22 : 27, height: v === 1 ? 32 : 40, passed: false, anim: 0, requiresDuck: false });
    }
    const base = difficulty === "easy" ? random(95, 145) : difficulty === "hard" ? random(62, 100) : random(76, 122);
    spawnTimer = Math.max(48, base - Math.min(score / 22, 18));
}
function spawnCoin() { if (score < COIN_UNLOCK_SCORE)
    return; const heights = [155, 130, 105]; const y = heights[Math.floor(Math.random() * heights.length)]; coins.push({ x: canvas.width + 30, y, width: 20, height: 20, rotation: 0 }); coinSpawnTimer = random(250, 470); }
// ======================================================
// SHOP
// ======================================================
function unlockAurora() {
    if (!ownedSkins.includes("aurora")) {
        ownedSkins.push("aurora");
        saveOwnedSkins();
        checkSkinAchievements();
        notifyPlayer(tr("実績スキン「オーロラ」を獲得！", "Achievement skin unlocked: Aurora!"));
    }
}
function getSelectedSkin() { return skins[shopSelection]; }
function previousSkin() { soundButton(); shopSelection = (shopSelection - 1 + skins.length) % skins.length; shopMessage = ""; drawSkinShop(); }
function nextSkin() { soundButton(); shopSelection = (shopSelection + 1) % skins.length; shopMessage = ""; drawSkinShop(); }
function buyOrEquipSelectedSkin() {
    const skin = getSelectedSkin();
    if (skin.id === "aurora" && !ownedSkins.includes(skin.id)) {
        shopMessage = tr("100点達成で解放", "Reach 100 points");
        soundError();
        drawSkinShop();
        return;
    }
    if (ownedSkins.includes(skin.id)) {
        equippedSkin = skin.id;
        saveEquippedSkin();
        shopMessage = tr("装備しました！", "Equipped!");
        soundButton();
    }
    else if (totalCoins >= skin.price) {
        totalCoins -= skin.price;
        ownedSkins.push(skin.id);
        equippedSkin = skin.id;
        saveCoins();
        saveOwnedSkins();
        saveEquippedSkin();
        shopMessage = tr("購入しました！", "Purchased!");
        soundBuy();
        checkSkinAchievements();
    }
    else {
        shopMessage = tr("コインが足りません", "Not enough coins");
        soundError();
    }
    drawSkinShop();
}
// ======================================================
// MENUS
// ======================================================
function button(b, text, color = "#555") { ctx.fillStyle = color; ctx.fillRect(b.x, b.y, b.width, b.height); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = "bold 12px Arial"; ctx.fillText(text, b.x + b.width / 2, b.y + b.height / 2 + 4); ctx.textAlign = "start"; }
function menuBase() {
    drawBackground();
    ctx.fillStyle = isNightStage() ? "rgba(15,18,37,.32)" : "rgba(255,255,255,.18)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    menuTransform();
}
function menuTitle(text, y, size) {
    ctx.fillStyle = getHUDColor();
    ctx.textAlign = "center";
    ctx.font = `bold ${size}px Arial`;
    ctx.fillText(text, canvas.width / 2, y);
}
function drawHome() {
    currentStageIndex = mode === "practice" ? practiceStage : 0;
    menuBase();
    menuTitle(modeNames[mode][language], 47, 24);
    ctx.font = "12px Arial";
    ctx.fillText(`${tr("ハイスコア", "HIGH SCORE")} ${highScore}　🪙 ${totalCoins}`, canvas.width / 2, 69);
    button(startBtn, tr("スタート", "START"), "#28a745");
    button(skinBtn, tr("スキンショップ", "SKIN SHOP"), "#7b5cc7");
    button(achievementsBtn, tr("実績", "ACHIEVEMENTS"), "#b77a00");
    button(settingsBtn, tr("設定", "SETTINGS"));
    drawControllerSelection();
}
function drawDifficultyMenu() {
    menuBase();
    menuTitle(tr("難易度", "DIFFICULTY"), 65, 24);
    button(easyBtn, difficultyLabels.easy[language], "#28a745");
    button(normalBtn, difficultyLabels.normal[language], "#2677c9");
    button(hardBtn, difficultyLabels.hard[language], "#c33");
    drawControllerSelection();
}
function drawSettingsMenu() {
    menuBase();
    menuTitle(tr("設定", "SETTINGS"), 36, 23);
    button(settingsHelpBtn, tr("ヘルプ", "HELP"), "#2677c9");
    button(soundToggleBtn, soundEnabled ? tr("サウンド オン", "SOUND ON") : tr("サウンド オフ", "SOUND OFF"), soundEnabled ? "#24854d" : "#666");
    button(languageBtn, tr("言語　日本語  ⇄  English", "Language　English  ⇄  日本語"), "#6748ad");
    button(settingsBackBtn, tr("戻る", "BACK"));
    drawControllerSelection();
}
function activateSetting(selected) {
    soundButton();
    if (selected === settingsHelpBtn)
        return openHelp("settings");
    if (selected === settingsBackBtn) {
        gameState = "home";
        resetControllerSelection();
        return drawHome();
    }
    if (selected === soundToggleBtn)
        toggleSound();
    if (selected === languageBtn)
        toggleLanguage();
    drawSettingsMenu();
}
function drawPauseMenu() {
    drawGameScene();
    ctx.fillStyle = "rgba(0,0,0,.55)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    menuTransform();
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = "bold 24px Arial";
    ctx.fillText(tr("一時停止", "PAUSED"), canvas.width / 2, 78);
    button(resumeBtn, tr("再開", "RESUME"), "#28a745");
    button(pauseHomeBtn, tr("ホーム", "HOME"));
    button(pauseHelpBtn, tr("ヘルプ", "HELP"), "#2677c9");
    drawControllerSelection();
}
function drawSkinShop() {
    menuBase();
    const s = getSelectedSkin();
    menuTitle(tr("スキンショップ", "SKIN SHOP"), 35, 22);
    ctx.font = "12px Arial";
    ctx.fillText(`🪙 ${totalCoins}`, canvas.width / 2, 55);
    drawDinoAt(canvas.width / 2 - 15, 86, false, false, s.id);
    const hidden = s.id === "aurora" && !ownedSkins.includes(s.id);
    menuTitle(hidden ? "???" : s.name[language], 143, 14);
    button(shopPrevBtn, "←");
    button(shopNextBtn, "→");
    const owned = ownedSkins.includes(s.id);
    const action = equippedSkin === s.id ? tr("装備中", "EQUIPPED") : tr("装備する", "EQUIP");
    button(shopActionBtn, hidden ? tr("実績限定", "Achievement only") : owned ? action : `${tr("購入", "BUY")} 🪙 ${s.price}`, owned ? "#2677c9" : "#b77a00");
    button(shopBackBtn, tr("戻る", "BACK"));
    if (shopMessage) {
        ctx.fillStyle = "rgba(20,22,28,.9)";
        ctx.fillRect(220, 58, 160, 16);
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.font = "11px Arial";
        ctx.fillText(shopMessage, canvas.width / 2, 70);
        ctx.textAlign = "start";
    }
}
function drawAchievementsMenu() {
    menuBase();
    const pageCount = Math.ceil(achievements.length / ACHIEVEMENTS_PER_PAGE);
    const start = achievementMenuPage * ACHIEVEMENTS_PER_PAGE;
    menuTitle(`${tr("実績", "ACHIEVEMENTS")} ${achievementMenuPage + 1}/${pageCount}`, 27, 20);
    for (let i = 0; i < ACHIEVEMENTS_PER_PAGE; i++) {
        const a = achievements[start + i];
        if (!a)
            break;
        const y = 42 + i * 34, ok = unlockedAchievements.includes(a.id);
        ctx.fillStyle = ok ? "rgba(22,119,60,.9)" : "rgba(45,49,60,.82)";
        ctx.fillRect(115, y, 370, 28);
        ctx.fillStyle = "#fff";
        ctx.textAlign = "left";
        ctx.font = "bold 11px Arial";
        ctx.fillText(`${ok ? "✓" : "🔒"} ${a.icon} ${a.name[language]}`, 125, y + 12);
        ctx.font = "10px Arial";
        ctx.fillText(a.description[language], 125, y + 24);
    }
    button(achievementPrevBtn, tr("← 前", "← PREV"), achievementMenuPage > 0 ? "#2677c9" : "#777");
    button(achievementBackBtn, tr("戻る", "BACK"));
    button(achievementNextBtn, tr("次 →", "NEXT →"), achievementMenuPage < pageCount - 1 ? "#2677c9" : "#777");
}
function getControllerHelpText() { return controllerType === "xbox" ? { confirm: "A", back: "B", pause: "Menu", leftPage: "LB", rightPage: "RB" } : { confirm: "×", back: "○", pause: "OPTIONS", leftPage: "L1", rightPage: "R1" }; }
function openHelp(origin) { helpOrigin = origin; helpPage = 1; gameState = "help"; drawHelpMenu(); }
function closeHelp() { soundButton(); gameState = helpOrigin === "settings" ? "settings" : "paused"; helpOrigin === "settings" ? drawSettingsMenu() : drawPauseMenu(); }
function changeHelpPage(direction) { if (gameState !== "help")
    return; const old = helpPage; helpPage = Math.max(1, Math.min(2, helpPage + direction)); if (old !== helpPage) {
    soundButton();
    drawHelpMenu();
} }
function drawHelpMenu() {
    if (helpOrigin === "settings") {
        drawBackground();
    }
    else
        drawGameScene();
    ctx.fillStyle = "rgba(0,0,0,.84)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    menuTransform();
    ctx.textAlign = "center";
    const c = getControllerHelpText();
    function line(y, text, color = "#fff", font = "12px Arial") {
        ctx.fillStyle = color;
        ctx.font = font;
        ctx.fillText(text, canvas.width / 2, y);
    }
    line(26, `${tr("ヘルプ", "HELP")}  ${helpPage} / 2`, "#fff", "bold 22px Arial");
    if (helpPage === 1) {
        line(48, tr("── キーボード ──", "── KEYBOARD ──"), "#ffd43b", "bold 13px Arial");
        line(66, tr("Space / ↑　ジャンプ", "Space / ↑   Jump"));
        line(82, tr("↓ / Shift　しゃがむ", "↓ / Shift   Duck"));
        line(98, tr("Esc　一時停止 / 再開", "Esc   Pause / Resume"));
        line(121, tr("── コントローラー ──", "── CONTROLLER ──"), "#ffd43b", "bold 13px Arial");
        line(139, `${c.confirm}　${tr("ジャンプ / 決定", "Jump / Confirm")}`);
        line(155, tr("十字キー ↓　しゃがむ", "D-pad ↓   Duck"));
        line(171, `${c.back}　${tr("戻る", "Back")}　　${c.pause}　${tr("一時停止", "Pause")}`);
        line(193, `${c.rightPage} / →　${tr("次のページ", "Next page")}`, "#ccc");
    }
    else {
        line(47, tr("── 遊び方 ──", "── HOW TO PLAY ──"), "#ffd43b", "bold 13px Arial");
        line(68, tr("🌵 サボテン：ジャンプで回避", "🌵 Jump over cacti."));
        line(86, tr("🐦 高い鳥：ジャンプで回避", "🐦 Jump over high birds."));
        line(107, tr("🐦 低い鳥：しゃがんで回避！", "🐦 Duck under low birds!"), "#ffcf5c");
        line(124, tr("低い鳥はジャンプでは回避できません", "You can't jump over low birds."), "#ff9f7a");
        line(147, tr("🪙 コイン", "🪙 COINS"), "#ffd43b");
        line(164, tr("スコア100以上になると時々出現！", "Coins start appearing at 100 points."));
        line(180, tr("集めたコインでスキンを購入できます", "Spend coins on new skins."));
        line(199, `${c.leftPage} / ←　${tr("前のページ", "Previous page")}`, "#ccc");
    }
    ctx.textAlign = "start";
}
// ======================================================
// CONTROLLER SELECTION
// ======================================================
function resetControllerSelection() { controllerSelection = 0; }
function drawSelectionBox(b) { if (!b)
    return; ctx.save(); ctx.strokeStyle = "#ffd43b"; ctx.lineWidth = 3; ctx.strokeRect(b.x - 3, b.y - 3, b.width + 6, b.height + 6); ctx.restore(); }
function drawControllerSelection() {
    if (!controllerConnected)
        return;
    let b;
    if (gameState === "home")
        b = [startBtn, skinBtn, achievementsBtn, settingsBtn][controllerSelection];
    else if (gameState === "difficulty")
        b = [easyBtn, normalBtn, hardBtn][controllerSelection];
    else if (gameState === "settings")
        b = settingsButtons[controllerSelection];
    else if (gameState === "paused")
        b = [resumeBtn, pauseHomeBtn, pauseHelpBtn][controllerSelection];
    else if (gameState === "gameover")
        b = [retryBtn, resultHomeBtn][controllerSelection];
    if (!["help", "shop", "achievements"].includes(gameState))
        drawSelectionBox(b);
}
// ======================================================
// RESULT
// ======================================================
function drawResultPanel(offsetY = 0) {
    const px = 145, py = 10 + offsetY, pw = 310, ph = 205;
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,.28)";
    ctx.fillRect(px + 5, py + 5, pw, ph);
    ctx.fillStyle = "rgba(20,22,28,.96)";
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = isNewHighScore ? "#ffd43b" : "#777";
    ctx.lineWidth = isNewHighScore ? 3 : 2;
    ctx.strokeRect(px, py, pw, ph);
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff";
    ctx.font = "bold 23px Arial";
    ctx.fillText(tr("リザルト", "RESULTS"), canvas.width / 2, py + 25);
    ctx.font = "bold 16px Arial";
    ctx.fillText(`${tr("スコア", "SCORE")} ${lastResultScore}`, canvas.width / 2, py + 48);
    ctx.fillStyle = isNewHighScore ? "#ffd43b" : "#aaa";
    ctx.font = isNewHighScore ? "bold 13px Arial" : "12px Arial";
    const best = isNewHighScore ? tr("✨ ハイスコア更新！ ✨", "✨ NEW HIGH SCORE! ✨") : `${tr("ハイスコア", "HIGH SCORE")} ${highScore}`;
    ctx.fillText(best, canvas.width / 2, py + 66);
    ctx.fillStyle = "#ffd43b";
    ctx.font = "bold 12px Arial";
    ctx.fillText(`${tr("所持コイン", "COINS")} 🪙 ${totalCoins}`, canvas.width / 2, py + 84);
    ctx.fillStyle = "#fff";
    ctx.fillText(tr("ランキング", "TOP SCORES"), canvas.width / 2, py + 102);
    ctx.font = "10px Arial";
    for (let i = 0; i < 3; i++) {
        const rank = tr(`${i + 1}位`, `#${i + 1}`);
        ctx.fillText(`${rank}　${ranking[i] ?? "---"}`, canvas.width / 2, py + 116 + i * 11);
    }
    button({ ...retryBtn, y: retryBtn.y + offsetY }, tr("リトライ", "RETRY"), "#28a745");
    button({ ...resultHomeBtn, y: resultHomeBtn.y + offsetY }, tr("ホーム", "HOME"), "#6c757d");
    ctx.restore();
}
function drawGameOver() { drawGameScene(); ctx.fillStyle = "rgba(0,0,0,.58)"; ctx.fillRect(0, 0, canvas.width, canvas.height); menuTransform(); drawResultPanel(); drawControllerSelection(); }
function startResultAnimation() { resultAnimation = 0; resultAnimationRunning = true; resultAnimationLastTime = performance.now(); requestAnimationFrame(animateResult); }
function animateResult(time) { if (!resultAnimationRunning || gameState !== "gameover")
    return; const delta = Math.min(time - resultAnimationLastTime, 40); resultAnimationLastTime = time; resultAnimation += delta / RESULT_ANIMATION_DURATION; if (resultAnimation >= 1) {
    resultAnimation = 1;
    resultAnimationRunning = false;
} const eased = 1 - Math.pow(1 - resultAnimation, 3), offsetY = (1 - eased) * canvas.height; drawGameScene(); ctx.fillStyle = `rgba(0,0,0,${.58 * eased})`; ctx.fillRect(0, 0, canvas.width, canvas.height); menuTransform(); drawResultPanel(offsetY); if (resultAnimationRunning)
    requestAnimationFrame(animateResult);
else
    drawGameOver(); }
// ======================================================
// START / GAME OVER
// ======================================================
function startGame(selectedDifficulty = difficulty) {
    difficulty = selectedDifficulty;
    gameState = "playing";
    score = 0;
    distance = 0;
    currentStageIndex = 0;
    previousStageIndex = 0;
    stageNotificationTimer = 0;
    lastResultScore = 0;
    isNewHighScore = false;
    runStartingHighScore = highScore;
    highScoreCelebrated = false;
    highScoreEffectTimer = 0;
    resultAnimation = 0;
    resultAnimationRunning = false;
    obstacles = [];
    coins = [];
    particles = [];
    coinEffects = [];
    coinSparkles = [];
    achievementQueue = [];
    currentAchievementNotification = null;
    achievementNotificationTimer = 0;
    spawnTimer = 75;
    coinSpawnTimer = random(120, 220);
    gameSpeed = difficulty === "easy" ? 4.2 : difficulty === "hard" ? 6.2 : 5;
    dino.y = START_Y;
    dino.vy = 0;
    dino.isJumping = false;
    dino.isDucking = false;
    dino.height = dino.normalHeight;
    resetControllerSelection();
    beginRun();
    if (mode !== "practice")
        unlockAchievement("first_play");
    lastTime = performance.now();
    scheduleRun();
}
function checkLiveHighScore() { const s = Math.floor(score); if (!highScoreCelebrated && s > runStartingHighScore) {
    highScoreCelebrated = true;
    highScoreEffectTimer = HIGH_SCORE_EFFECT_TIME;
    soundHighScore();
} }
function gameOver() { if (gameState !== "playing")
    return; lastResultScore = Math.floor(score); isNewHighScore = lastResultScore > runStartingHighScore; if (lastResultScore > highScore) {
    highScore = lastResultScore;
    localStorage.setItem(boardKey("dinoHighScore"), String(highScore));
} saveScoreToRanking(lastResultScore); checkScoreAchievements(); finishRun(); gameState = "gameover"; stopDuck(); resetControllerSelection(); soundGameOver(); startResultAnimation(); }
// ======================================================
// INPUT
// ======================================================
window.addEventListener("keydown", (e) => {
    if (profile.open || dock.open || e.target === openMenu)
        return;
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code))
        e.preventDefault();
    if (e.code === "Escape") {
        if (gameState === "playing") {
            soundButton();
            stopDuck();
            gameState = "paused";
            resetControllerSelection();
            drawPauseMenu();
            return;
        }
        if (gameState === "paused") {
            soundButton();
            gameState = "playing";
            lastTime = performance.now();
            scheduleRun();
            return;
        }
        if (gameState === "help") {
            closeHelp();
            return;
        }
        if (["shop", "achievements", "settings", "difficulty", "gameover"].includes(gameState)) {
            soundButton();
            resultAnimationRunning = false;
            gameState = "home";
            resetControllerSelection();
            drawHome();
            return;
        }
    }
    if (gameState === "help") {
        if (e.code === "ArrowLeft")
            changeHelpPage(-1);
        if (e.code === "ArrowRight")
            changeHelpPage(1);
        return;
    }
    if (gameState === "shop") {
        if (e.code === "ArrowLeft")
            previousSkin();
        else if (e.code === "ArrowRight")
            nextSkin();
        else if (e.code === "Space" || e.code === "Enter")
            buyOrEquipSelectedSkin();
        return;
    }
    if (gameState === "achievements") {
        const pc = Math.ceil(achievements.length / ACHIEVEMENTS_PER_PAGE);
        if (e.code === "ArrowLeft" && achievementMenuPage > 0) {
            soundButton();
            achievementMenuPage--;
            drawAchievementsMenu();
            return;
        }
        if (e.code === "ArrowRight" && achievementMenuPage < pc - 1) {
            soundButton();
            achievementMenuPage++;
            drawAchievementsMenu();
            return;
        }
    }
    if (gameState === "playing") {
        if (e.code === "Space" || e.code === "ArrowUp")
            jump();
        if (e.code === "ArrowDown" || e.code === "ShiftLeft" || e.code === "ShiftRight")
            startDuck();
        return;
    }
    if (gameState === "gameover" && (e.code === "Space" || e.code === "Enter" || e.code === "ArrowUp") && !resultAnimationRunning) {
        soundButton();
        startGame(difficulty);
    }
});
window.addEventListener("keyup", (e) => { if (["ArrowDown", "ShiftLeft", "ShiftRight"].includes(e.code) && gameState === "playing")
    stopDuck(); if ((e.code === "Space" || e.code === "ArrowUp") && gameState === "playing" && dino.vy < -4)
    dino.vy = -4; });
function handlePointer(mx, my) {
    if (gameState === "home") {
        if (isInsideButton(mx, my, startBtn)) {
            soundButton();
            gameState = "difficulty";
            resetControllerSelection();
            drawDifficultyMenu();
        }
        else if (isInsideButton(mx, my, skinBtn)) {
            soundButton();
            gameState = "shop";
            shopSelection = Math.max(0, skins.findIndex(s => s.id === equippedSkin));
            controllerSelection = 1;
            shopMessage = "";
            drawSkinShop();
        }
        else if (isInsideButton(mx, my, achievementsBtn)) {
            soundButton();
            gameState = "achievements";
            achievementMenuPage = 0;
            controllerSelection = 1;
            drawAchievementsMenu();
        }
        else if (isInsideButton(mx, my, settingsBtn)) {
            soundButton();
            gameState = "settings";
            resetControllerSelection();
            drawSettingsMenu();
        }
        return;
    }
    if (gameState === "difficulty") {
        if (isInsideButton(mx, my, easyBtn)) {
            soundButton();
            startGame("easy");
        }
        else if (isInsideButton(mx, my, normalBtn)) {
            soundButton();
            startGame("normal");
        }
        else if (isInsideButton(mx, my, hardBtn)) {
            soundButton();
            startGame("hard");
        }
        return;
    }
    if (gameState === "shop") {
        if (isInsideButton(mx, my, shopPrevBtn))
            previousSkin();
        else if (isInsideButton(mx, my, shopNextBtn))
            nextSkin();
        else if (isInsideButton(mx, my, shopActionBtn))
            buyOrEquipSelectedSkin();
        else if (isInsideButton(mx, my, shopBackBtn)) {
            soundButton();
            gameState = "home";
            resetControllerSelection();
            drawHome();
        }
        return;
    }
    if (gameState === "achievements") {
        const pc = Math.ceil(achievements.length / ACHIEVEMENTS_PER_PAGE);
        if (isInsideButton(mx, my, achievementPrevBtn)) {
            if (achievementMenuPage > 0) {
                soundButton();
                achievementMenuPage--;
                drawAchievementsMenu();
            }
            else
                soundError();
        }
        else if (isInsideButton(mx, my, achievementNextBtn)) {
            if (achievementMenuPage < pc - 1) {
                soundButton();
                achievementMenuPage++;
                drawAchievementsMenu();
            }
            else
                soundError();
        }
        else if (isInsideButton(mx, my, achievementBackBtn)) {
            soundButton();
            gameState = "home";
            resetControllerSelection();
            drawHome();
        }
        return;
    }
    if (gameState === "settings") {
        const selected = settingsButtons.find(b => isInsideButton(mx, my, b));
        if (selected)
            activateSetting(selected);
        return;
    }
    if (gameState === "gameover") {
        if (resultAnimationRunning)
            return;
        if (isInsideButton(mx, my, retryBtn)) {
            soundButton();
            startGame(difficulty);
        }
        else if (isInsideButton(mx, my, resultHomeBtn)) {
            soundButton();
            gameState = "home";
            resetControllerSelection();
            drawHome();
        }
        return;
    }
    if (gameState === "playing") {
        jump();
        return;
    }
    if (gameState === "paused") {
        if (isInsideButton(mx, my, resumeBtn))
            resumeGameFromController();
        else if (isInsideButton(mx, my, pauseHomeBtn)) {
            soundButton();
            gameState = "home";
            resetControllerSelection();
            drawHome();
        }
        else if (isInsideButton(mx, my, pauseHelpBtn)) {
            soundButton();
            openHelp("pause");
        }
        return;
    }
    if (gameState === "help") {
        const edge = canvas.width * (portrait ? .4 : .3);
        if (mx < edge)
            changeHelpPage(-1);
        else if (mx > canvas.width - edge)
            changeHelpPage(1);
        else if (my > 185)
            closeHelp();
    }
}
canvas.addEventListener("click", e => canvasAction(e.clientX, e.clientY));
canvas.addEventListener("touchstart", e => {
    e.preventDefault();
    const t = e.touches[0];
    if (t)
        canvasAction(t.clientX, t.clientY);
}, { passive: false });
// ======================================================
// GAMEPAD
// ======================================================
function padPressed(g, index) { const b = g.buttons[index]; if (!b)
    return false; return b.pressed && !(previousPadButtons[index] || false); }
function detectControllerType(g) { const n = g.id.toLowerCase(); controllerType = n.includes("xbox") || n.includes("xinput") || n.includes("microsoft") ? "xbox" : "playstation"; }
function getMenuItemCount() { switch (gameState) {
    case "home": return 4;
    case "difficulty": return 3;
    case "settings": return settingsButtons.length;
    case "paused": return 3;
    case "gameover": return 2;
    case "shop": return 4;
    case "achievements": return 3;
    default: return 0;
} }
function redrawCurrentMenu() { switch (gameState) {
    case "home":
        drawHome();
        break;
    case "difficulty":
        drawDifficultyMenu();
        break;
    case "settings":
        drawSettingsMenu();
        break;
    case "paused":
        drawPauseMenu();
        break;
    case "help":
        drawHelpMenu();
        break;
    case "gameover":
        if (!resultAnimationRunning)
            drawGameOver();
        break;
    case "shop":
        drawSkinShop();
        break;
    case "achievements":
        drawAchievementsMenu();
        break;
} }
function moveControllerSelection(d) { const c = getMenuItemCount(); if (c <= 0)
    return; soundButton(); controllerSelection = (controllerSelection + d + c) % c; redrawCurrentMenu(); }
function resumeGameFromController() { soundButton(); stopDuck(); gameState = "playing"; lastTime = performance.now(); scheduleRun(); }
function controllerConfirm() {
    if (gameState === "playing") {
        jump();
        return;
    }
    if (gameState === "home") {
        soundButton();
        if (controllerSelection === 0) {
            gameState = "difficulty";
            resetControllerSelection();
            drawDifficultyMenu();
        }
        else if (controllerSelection === 1) {
            gameState = "shop";
            shopSelection = Math.max(0, skins.findIndex(s => s.id === equippedSkin));
            controllerSelection = 1;
            shopMessage = "";
            drawSkinShop();
        }
        else if (controllerSelection === 2) {
            gameState = "achievements";
            achievementMenuPage = 0;
            controllerSelection = 1;
            drawAchievementsMenu();
        }
        else {
            gameState = "settings";
            resetControllerSelection();
            drawSettingsMenu();
        }
        return;
    }
    if (gameState === "difficulty") {
        soundButton();
        startGame(controllerSelection === 0 ? "easy" : controllerSelection === 1 ? "normal" : "hard");
        return;
    }
    if (gameState === "shop") {
        if (controllerSelection === 0)
            previousSkin();
        else if (controllerSelection === 1)
            buyOrEquipSelectedSkin();
        else if (controllerSelection === 2)
            nextSkin();
        else {
            soundButton();
            gameState = "home";
            resetControllerSelection();
            drawHome();
        }
        return;
    }
    if (gameState === "achievements") {
        const pc = Math.ceil(achievements.length / ACHIEVEMENTS_PER_PAGE);
        if (controllerSelection === 0) {
            if (achievementMenuPage > 0) {
                soundButton();
                achievementMenuPage--;
                drawAchievementsMenu();
            }
            else
                soundError();
        }
        else if (controllerSelection === 1) {
            soundButton();
            gameState = "home";
            resetControllerSelection();
            drawHome();
        }
        else {
            if (achievementMenuPage < pc - 1) {
                soundButton();
                achievementMenuPage++;
                drawAchievementsMenu();
            }
            else
                soundError();
        }
        return;
    }
    if (gameState === "settings") {
        activateSetting(settingsButtons[controllerSelection]);
        return;
    }
    if (gameState === "paused") {
        if (controllerSelection === 0)
            resumeGameFromController();
        else if (controllerSelection === 1) {
            soundButton();
            gameState = "home";
            resetControllerSelection();
            drawHome();
        }
        else {
            soundButton();
            openHelp("pause");
        }
        return;
    }
    if (gameState === "help") {
        if (helpPage === 1)
            changeHelpPage(1);
        else
            closeHelp();
        return;
    }
    if (gameState === "gameover" && !resultAnimationRunning) {
        soundButton();
        if (controllerSelection === 0)
            startGame(difficulty);
        else {
            gameState = "home";
            resetControllerSelection();
            drawHome();
        }
    }
}
function controllerBack() { if (gameState === "help") {
    closeHelp();
    return;
} if (["shop", "achievements", "difficulty", "settings", "gameover"].includes(gameState)) {
    soundButton();
    resultAnimationRunning = false;
    gameState = "home";
    resetControllerSelection();
    drawHome();
} }
function controllerPause() { if (gameState === "playing") {
    soundButton();
    stopDuck();
    gameState = "paused";
    resetControllerSelection();
    drawPauseMenu();
    return;
} if (gameState === "paused")
    resumeGameFromController(); }
function updateGamepad() {
    syncControls();
    const gps = navigator.getGamepads ? navigator.getGamepads() : [];
    let g = null;
    for (const p of gps)
        if (p) {
            g = p;
            break;
        }
    if (!g) {
        controllerConnected = false;
        previousPadButtons = [];
        requestAnimationFrame(updateGamepad);
        return;
    }
    if (profile.open || dock.open) {
        if (padPressed(g, PAD_BACK))
            (profile.open ? profile : dock).close();
        previousPadButtons = g.buttons.map(b => b.pressed);
        requestAnimationFrame(updateGamepad);
        return;
    }
    if (!controllerConnected) {
        controllerConnected = true;
        detectControllerType(g);
        resetControllerSelection();
        redrawCurrentMenu();
    }
    if (gameState === "help") {
        if (padPressed(g, PAD_L1) || padPressed(g, PAD_LEFT))
            changeHelpPage(-1);
        if (padPressed(g, PAD_R1) || padPressed(g, PAD_RIGHT))
            changeHelpPage(1);
    }
    else if (gameState === "shop") {
        if (padPressed(g, PAD_L1) || padPressed(g, PAD_LEFT))
            previousSkin();
        if (padPressed(g, PAD_R1) || padPressed(g, PAD_RIGHT))
            nextSkin();
        if (padPressed(g, PAD_UP))
            moveControllerSelection(-1);
        if (padPressed(g, PAD_DOWN))
            moveControllerSelection(1);
    }
    else if (gameState === "achievements") {
        if (padPressed(g, PAD_UP))
            moveControllerSelection(-1);
        if (padPressed(g, PAD_DOWN))
            moveControllerSelection(1);
    }
    else {
        if (padPressed(g, PAD_UP) && gameState !== "playing")
            moveControllerSelection(-1);
        if (padPressed(g, PAD_LEFT) && gameState !== "playing")
            moveControllerSelection(-1);
        if (padPressed(g, PAD_RIGHT) && gameState !== "playing")
            moveControllerSelection(1);
        if (padPressed(g, PAD_DOWN)) {
            if (gameState === "playing")
                startDuck();
            else
                moveControllerSelection(1);
        }
    }
    const downNow = g.buttons[PAD_DOWN]?.pressed || false, downBefore = previousPadButtons[PAD_DOWN] || false;
    if (gameState === "playing" && !downNow && downBefore)
        stopDuck();
    if (padPressed(g, PAD_CONFIRM))
        controllerConfirm();
    if (padPressed(g, PAD_BACK))
        controllerBack();
    if (padPressed(g, PAD_MENU))
        controllerPause();
    previousPadButtons = g.buttons.map(b => b.pressed);
    requestAnimationFrame(updateGamepad);
}
window.addEventListener("gamepadconnected", (e) => { controllerConnected = true; detectControllerType(e.gamepad); previousPadButtons = e.gamepad.buttons.map(() => false); resetControllerSelection(); redrawCurrentMenu(); console.log("🎮 Controller:", e.gamepad.id); });
window.addEventListener("gamepaddisconnected", () => { controllerConnected = false; previousPadButtons = []; stopDuck(); redrawCurrentMenu(); });
// ======================================================
// MAIN LOOP
// ======================================================
let frameRequest = 0;
function scheduleRun() {
    cancelAnimationFrame(frameRequest);
    frameRequest = requestAnimationFrame(update);
}
function update(time) {
    if (gameState !== "playing")
        return;
    const dt = Math.max(0, (time - lastTime) / 1000);
    lastTime = time;
    const frame = Math.min(dt * 60, 2.4);
    elapsed += dt;
    stats.seconds += dt;
    immunity = Math.max(0, immunity - dt);
    landing = Math.max(0, landing - 7 * dt);
    if (mode === "time" && elapsed >= 60) {
        gameOver();
        return;
    }
    score += .06 * frame * (powers.double > 0 ? 2 : 1);
    if (mode !== "practice") {
        checkScoreAchievements();
        if (mode !== "time")
            checkLiveHighScore();
        checkStageChange();
    }
    updateStageNotification(frame);
    updateHighScoreEffect(frame);
    updateAchievementNotification(frame);
    musicTick();
    if (difficulty === "easy")
        gameSpeed = Math.min(9.5, 4.2 + score / 360);
    else if (difficulty === "hard")
        gameSpeed = Math.min(14, 6.2 + score / 190);
    else
        gameSpeed = Math.min(12, 5 + score / 250);
    const step = gameSpeed * frame;
    distance += step;
    stats.meters += step / 30;
    if (mode === "boss") {
        gap = Math.max(0, gap - dt * 2);
        if (gap <= 0) {
            gameOver();
            return;
        }
    }
    if (dino.isJumping) {
        dino.vy += dino.gravity * frame;
        dino.y += dino.vy * frame;
        if (dino.y >= START_Y) {
            dino.y = START_Y;
            dino.vy = 0;
            dino.isJumping = false;
            landing = 1;
            createDust();
        }
    }
    if (mode !== "practice" && elapsed < 3600) {
        const sample = Math.floor(elapsed * 10);
        while (poses.length <= sample)
            poses.push(Math.round(dino.y) * (dino.isDucking ? -1 : 1));
    }
    if (!dino.isJumping && !dino.isDucking && Math.random() < .08)
        createDust();
    updateParticles(frame);
    updatePowerUps(dt, step);
    spawnTimer -= frame;
    if (spawnTimer <= 0)
        spawnObstacle();
    if (score >= COIN_UNLOCK_SCORE) {
        coinSpawnTimer -= frame;
        if (coinSpawnTimer <= 0) {
            if (obstacles.some(o => o.x > canvas.width - 70))
                coinSpawnTimer = 35;
            else
                spawnCoin();
        }
    }
    const hitbox = { x: dino.x + 3, y: dino.isDucking ? dino.y + 4 : dino.y + 2,
        width: dino.isDucking ? 38 : dino.width - 5, height: dino.isDucking ? 18 : dino.height - 4 };
    for (let i = obstacles.length - 1; i >= 0; i--) {
        const o = obstacles[i];
        o.x -= step;
        o.anim += frame;
        const collision = o.requiresDuck
            ? !dino.isDucking && dino.x + 4 < o.x + o.width - 4 && dino.x + dino.width - 4 > o.x + 4
            : rectCollision(hitbox, { x: o.x + 2, y: o.y + 2, width: o.width - 4, height: o.height - 4 });
        if (collision) {
            if (hitObstacle())
                return;
            obstacles.splice(i, 1);
            continue;
        }
        if (!o.passed && o.x + o.width < dino.x) {
            o.passed = true;
            if (mode === "boss")
                gap = Math.min(90, gap + 4);
            progress("passes");
            soundPass();
        }
        if (o.x + o.width < -20)
            obstacles.splice(i, 1);
    }
    for (let i = coins.length - 1; i >= 0; i--) {
        const c = coins[i];
        c.x -= step;
        if (powers.magnet > 0 && Math.abs(c.x - dino.x) < 170) {
            c.y += (dino.y + 8 - c.y) * Math.min(1, .3 * frame);
            c.x += (dino.x + 5 - c.x) * Math.min(1, .09 * frame);
        }
        if (rectCollision(hitbox, { x: c.x + 2, y: c.y + 2, width: 16, height: 16 })) {
            if (mode !== "practice") {
                totalCoins++;
                lifetimeCoins++;
                saveCoins();
                checkCoinAchievements();
                createCoinEffect(c.x + 10, c.y + 10);
            }
            soundCoin();
            coins.splice(i, 1);
            continue;
        }
        if (c.x + c.width < -20)
            coins.splice(i, 1);
    }
    updateCoinEffects(frame);
    drawGameScene();
    scheduleRun();
}
// ======================================================
// INITIALIZE
// ======================================================
if (unlockedAchievements.includes("score_100"))
    unlockAurora();
checkCoinAchievements();
checkSkinAchievements();
achievementQueue = [];
currentAchievementNotification = null;
achievementNotificationTimer = 0;
syncControls();
requestAnimationFrame(updateGamepad);
portraitQuery.addEventListener("change", resizeGame);
resizeGame();
if (!nickname && !localStorage.getItem("dinoNamePrompted"))
    editProfile(true);
