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
    { id: "classic", name: "CLASSIC", price: 0, color: "#333333" },
    { id: "green", name: "GREEN", price: 10, color: "#2ecc71" },
    { id: "blue", name: "BLUE", price: 25, color: "#3498db" },
    { id: "purple", name: "PURPLE", price: 50, color: "#9b59b6" },
    { id: "gold", name: "GOLD", price: 100, color: "#f1c40f" },
    { id: "shadow", name: "SHADOW", price: 250, color: "#111111" }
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
    { id: "first_play", name: "FIRST RUN", description: "初めてプレイ", icon: "🎮" },
    { id: "score_100", name: "100 SCORE", description: "スコア100", icon: "💯" },
    { id: "score_300", name: "300 SCORE", description: "スコア300", icon: "🔥" },
    { id: "score_500", name: "500 SCORE", description: "スコア500", icon: "⭐" },
    { id: "score_1000", name: "1000 SCORE", description: "スコア1000", icon: "👑" },
    { id: "first_coin", name: "FIRST COIN", description: "初コイン", icon: "🪙" },
    { id: "coins_10", name: "10 COINS", description: "累計10コイン", icon: "💰" },
    { id: "coins_50", name: "50 COINS", description: "累計50コイン", icon: "💎" },
    { id: "first_skin", name: "FIRST SKIN", description: "新しいスキン", icon: "🎨" },
    { id: "skins_3", name: "3 SKINS", description: "スキン3種類", icon: "🧥" },
    { id: "all_skins", name: "ALL SKINS", description: "全スキン", icon: "🏆" },
    { id: "hard_300", name: "HARD 300", description: "HARDで300", icon: "😈" },
    { id: "score_200", name: "200 SCORE", description: "スコア200", icon: "🚀" },
    { id: "score_750", name: "750 SCORE", description: "スコア750", icon: "⚡" },
    { id: "score_1500", name: "1500 SCORE", description: "スコア1500", icon: "🌟" },
    { id: "coins_100", name: "100 COINS", description: "累計100コイン", icon: "🤑" },
    { id: "coins_250", name: "250 COINS", description: "累計250コイン", icon: "👑" },
    { id: "easy_500", name: "EASY MASTER", description: "EASYで500", icon: "🟢" },
    { id: "normal_500", name: "NORMAL MASTER", description: "NORMALで500", icon: "🔵" },
    { id: "hard_500", name: "HARD MASTER", description: "HARDで500", icon: "🔴" },
    { id: "hard_1000", name: "HARD LEGEND", description: "HARDで1000", icon: "💀" }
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
    ctx.fillText("🏆 実績解除！", canvas.width / 2, y + 15);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 12px Arial";
    ctx.fillText(`${a.icon} ${a.name}`, canvas.width / 2, y + 32);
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
let obstacles = [], coins = [], particles = [], coinEffects = [], coinSparkles = [], clouds = [];
let spawnTimer = 80, coinSpawnTimer = 0;
const COIN_UNLOCK_SCORE = 100;
let lastTime = performance.now();
const stages = [
    { id: "desert", number: 1, name: "DESERT", minScore: 0 },
    { id: "city", number: 2, name: "NIGHT CITY", minScore: 300 },
    { id: "snow", number: 3, name: "SNOW FIELD", minScore: 600 },
    { id: "volcano", number: 4, name: "VOLCANO", minScore: 900 },
    { id: "space", number: 5, name: "SPACE", minScore: 1200 }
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
    const w = 220, h = 28, x = canvas.width / 2 - w / 2, y = canvas.height + 10 + (154 - (canvas.height + 10)) * eased;
    ctx.save();
    ctx.fillStyle = "rgba(15,15,20,.78)";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#ffd43b";
    ctx.fillRect(x, y, 4, h);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 12px Arial";
    ctx.fillText(`STAGE ${stage.number} — ${stage.name}`, canvas.width / 2, y + h / 2);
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
const settingsHelpBtn = { x: canvas.width / 2 - 80, y: 68, width: 160, height: 34 }, soundToggleBtn = { x: canvas.width / 2 - 80, y: 112, width: 160, height: 34 }, settingsBackBtn = { x: canvas.width / 2 - 80, y: 162, width: 160, height: 32 };
const retryBtn = { x: canvas.width / 2 - 70, y: 155, width: 140, height: 28 }, resultHomeBtn = { x: canvas.width / 2 - 70, y: 188, width: 140, height: 26 };
const shopPrevBtn = { x: 55, y: 105, width: 55, height: 50 }, shopActionBtn = { x: canvas.width / 2 - 80, y: 155, width: 160, height: 30 }, shopNextBtn = { x: canvas.width - 110, y: 105, width: 55, height: 50 }, shopBackBtn = { x: canvas.width / 2 - 60, y: 191, width: 120, height: 23 };
const achievementPrevBtn = { x: 35, y: 188, width: 80, height: 25 }, achievementBackBtn = { x: canvas.width / 2 - 55, y: 188, width: 110, height: 25 }, achievementNextBtn = { x: canvas.width - 115, y: 188, width: 80, height: 25 };
// ======================================================
// UTILITY
// ======================================================
const random = (min, max) => Math.random() * (max - min) + min;
function isInsideButton(x, y, b) { return x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height; }
function rectCollision(a, b) { return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y; }
function saveScoreToRanking(v) { ranking.push(v); ranking.sort((a, b) => b - a); ranking = ranking.slice(0, 3); localStorage.setItem("dinoRanking", JSON.stringify(ranking)); }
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
// ======================================================
// BACKGROUNDS
// ======================================================
function drawBackground() {
    const stage = getCurrentStage();
    if (stage.id === "desert")
        drawDesertBackground();
    else if (stage.id === "city")
        drawCityBackground();
    else if (stage.id === "snow")
        drawSnowBackground();
    else if (stage.id === "volcano")
        drawVolcanoBackground();
    else
        drawSpaceBackground();
}
function drawDesertBackground() {
    const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    g.addColorStop(0, "#87ceeb");
    g.addColorStop(1, "#ffe0a0");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffd65a";
    ctx.beginPath();
    ctx.arc(500, 48, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e6bd6b";
    ctx.beginPath();
    ctx.moveTo(0, 170);
    ctx.quadraticCurveTo(140, 125, 280, 170);
    ctx.quadraticCurveTo(430, 130, 600, 168);
    ctx.lineTo(600, GROUND_Y);
    ctx.lineTo(0, GROUND_Y);
    ctx.fill();
}
function drawCityBackground() {
    const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    g.addColorStop(0, "#071226");
    g.addColorStop(1, "#182744");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#e8eefc";
    ctx.beginPath();
    ctx.arc(505, 43, 18, 0, Math.PI * 2);
    ctx.fill();
    const buildings = [0, 42, 92, 135, 185, 230, 282, 330, 375, 430, 480, 530, 570];
    buildings.forEach((x, i) => { const h = 45 + (i % 4) * 13; ctx.fillStyle = i % 2 ? "#101725" : "#151d2e"; ctx.fillRect(x, GROUND_Y - h, 48, h); ctx.fillStyle = "#ffd85a"; for (let yy = GROUND_Y - h + 10; yy < GROUND_Y - 6; yy += 14)
        for (let xx = x + 8; xx < x + 42; xx += 15)
            if ((xx + yy + i) % 3)
                ctx.fillRect(xx, yy, 4, 5); });
}
function drawSnowBackground() {
    const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    g.addColorStop(0, "#bfe4ff");
    g.addColorStop(1, "#f5fbff");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#b8cedd";
    ctx.beginPath();
    ctx.moveTo(0, 165);
    ctx.lineTo(95, 85);
    ctx.lineTo(180, 165);
    ctx.lineTo(280, 75);
    ctx.lineTo(390, 165);
    ctx.lineTo(490, 95);
    ctx.lineTo(600, 165);
    ctx.lineTo(600, GROUND_Y);
    ctx.lineTo(0, GROUND_Y);
    ctx.fill();
    ctx.fillStyle = "#fff";
    for (let i = 0; i < 32; i++) {
        const x = (i * 83 + distance * .08) % 620 - 10, y = (i * 47 + distance * .04) % 150;
        ctx.fillRect(x, y, 2, 2);
    }
}
function drawVolcanoBackground() {
    const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    g.addColorStop(0, "#241018");
    g.addColorStop(1, "#8b2b17");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#321718";
    ctx.beginPath();
    ctx.moveTo(230, GROUND_Y);
    ctx.lineTo(365, 65);
    ctx.lineTo(500, GROUND_Y);
    ctx.fill();
    ctx.fillStyle = "#ff5b20";
    ctx.beginPath();
    ctx.moveTo(330, 105);
    ctx.lineTo(365, 65);
    ctx.lineTo(397, 105);
    ctx.quadraticCurveTo(365, 93, 330, 105);
    ctx.fill();
    ctx.fillStyle = "rgba(255,100,20,.18)";
    ctx.beginPath();
    ctx.arc(365, 80, 70, 0, Math.PI * 2);
    ctx.fill();
}
function drawSpaceBackground() {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, "#03040d");
    g.addColorStop(1, "#111535");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    for (let i = 0; i < 55; i++) {
        const x = (i * 97) % canvas.width, y = (i * 53) % 150, r = i % 7 === 0 ? 2 : 1;
        ctx.fillRect(x, y, r, r);
    }
    ctx.fillStyle = "#6859aa";
    ctx.beginPath();
    ctx.arc(500, 55, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8d7bc6";
    ctx.beginPath();
    ctx.arc(490, 48, 7, 0, Math.PI * 2);
    ctx.fill();
}
function updateClouds(delta) { if (!["desert", "snow"].includes(getCurrentStage().id))
    return; for (const c of clouds) {
    c.x -= c.speed * (delta / 16.6667);
    if (c.x < -80) {
        c.x = canvas.width + random(20, 120);
        c.y = random(30, 85);
    }
} }
function drawClouds() { if (!["desert", "snow"].includes(getCurrentStage().id))
    return; ctx.fillStyle = getCurrentStage().id === "snow" ? "rgba(255,255,255,.7)" : "rgba(255,255,255,.75)"; for (const c of clouds) {
    ctx.beginPath();
    ctx.arc(c.x, c.y, 14 * c.size, 0, Math.PI * 2);
    ctx.arc(c.x + 17 * c.size, c.y - 6 * c.size, 18 * c.size, 0, Math.PI * 2);
    ctx.arc(c.x + 37 * c.size, c.y, 14 * c.size, 0, Math.PI * 2);
    ctx.fill();
} }
function drawGround() { const s = getCurrentStage().id; ctx.strokeStyle = s === "city" || s === "volcano" || s === "space" ? "#9aa6bd" : "#666"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, GROUND_Y); ctx.lineTo(canvas.width, GROUND_Y); ctx.stroke(); ctx.fillStyle = s === "snow" ? "#eefaff" : s === "volcano" ? "#251718" : s === "space" ? "#15182c" : s === "city" ? "#20293b" : "#d9b66d"; ctx.fillRect(0, GROUND_Y, canvas.width, canvas.height - GROUND_Y); ctx.fillStyle = s === "city" || s === "volcano" || s === "space" ? "#596273" : "#aaa"; const off = distance % 35; for (let x = -off; x < canvas.width; x += 35)
    ctx.fillRect(x, GROUND_Y + 12, 18, 2); }
function getHUDColor() { return ["city", "volcano", "space"].includes(getCurrentStage().id) ? "#fff" : "#333"; }
// ======================================================
// DRAW GAME OBJECTS
// ======================================================
function getDinoColor() { return skins.find(s => s.id === equippedSkin)?.color || "#333"; }
function drawDinoAt(x, y, duck = false) {
    ctx.fillStyle = getDinoColor();
    if (duck) {
        ctx.fillRect(x, y + 10, 40, 20);
        ctx.fillRect(x + 27, y + 4, 18, 18);
        ctx.fillStyle = "#fff";
        ctx.fillRect(x + 37, y + 8, 3, 3);
        return;
    }
    ctx.fillRect(x + 5, y, 23, 27);
    ctx.fillRect(x + 20, y - 7, 18, 17);
    ctx.fillRect(x, y + 18, 12, 8);
    ctx.fillRect(x + 8, y + 27, 6, 13);
    ctx.fillRect(x + 21, y + 27, 6, 13);
    ctx.fillStyle = "#fff";
    ctx.fillRect(x + 31, y - 3, 3, 3);
}
function drawDino() { drawDinoAt(dino.x, dino.y, dino.isDucking); }
function drawCactus(o) { ctx.fillStyle = getCurrentStage().id === "snow" ? "#4d8c70" : "#2f8b57"; ctx.fillRect(o.x + 7, o.y, 8, o.height); ctx.fillRect(o.x, o.y + 10, 8, 7); ctx.fillRect(o.x + 14, o.y + 15, 8, 7); }
function drawBird(o) { ctx.fillStyle = getCurrentStage().id === "space" ? "#c9d4ff" : "#555"; ctx.fillRect(o.x + 8, o.y + 8, o.width - 14, 12); ctx.fillRect(o.x + o.width - 10, o.y + 4, 10, 10); const flap = Math.sin(o.anim * .35) > 0 ? 0 : 8; ctx.beginPath(); ctx.moveTo(o.x + 17, o.y + 10); ctx.lineTo(o.x + 5, o.y - flap); ctx.lineTo(o.x + 28, o.y + 12); ctx.fill(); }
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
function drawHUD() { ctx.fillStyle = getHUDColor(); ctx.font = "bold 12px Arial"; ctx.textAlign = "left"; ctx.fillText(`SCORE ${Math.floor(score)}`, 12, 18); ctx.fillText(`HI ${highScore}`, 12, 34); ctx.textAlign = "right"; ctx.fillText(`🪙 ${totalCoins}`, canvas.width - 12, 18); ctx.fillText(difficulty.toUpperCase(), canvas.width - 12, 34); ctx.textAlign = "start"; }
function drawHighScoreEffect() { if (highScoreEffectTimer <= 0)
    return; const a = Math.min(1, highScoreEffectTimer / 30); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "#ffd43b"; ctx.textAlign = "center"; ctx.font = "bold 18px Arial"; ctx.fillText("NEW HIGH SCORE!", canvas.width / 2, 55); ctx.restore(); }
function updateHighScoreEffect(frame) { if (highScoreEffectTimer > 0)
    highScoreEffectTimer = Math.max(0, highScoreEffectTimer - frame); }
function drawGameScene() { drawBackground(); drawClouds(); drawGround(); drawParticles(); drawDino(); for (const o of obstacles)
    o.type === "cactus" ? drawCactus(o) : drawBird(o); for (const c of coins)
    drawCoin(c); drawCoinEffects(); drawHUD(); drawHighScoreEffect(); drawAchievementNotification(); drawStageNotification(); }
// ======================================================
// PLAYER / SPAWN
// ======================================================
function jump() { if (gameState !== "playing" || dino.isJumping)
    return; stopDuck(); dino.isJumping = true; dino.vy = -dino.jumpForce; soundJump(); }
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
function getSelectedSkin() { return skins[shopSelection]; }
function previousSkin() { soundButton(); shopSelection = (shopSelection - 1 + skins.length) % skins.length; shopMessage = ""; drawSkinShop(); }
function nextSkin() { soundButton(); shopSelection = (shopSelection + 1) % skins.length; shopMessage = ""; drawSkinShop(); }
function buyOrEquipSelectedSkin() {
    const skin = getSelectedSkin();
    if (ownedSkins.includes(skin.id)) {
        equippedSkin = skin.id;
        saveEquippedSkin();
        shopMessage = "装備しました！";
        soundButton();
    }
    else if (totalCoins >= skin.price) {
        totalCoins -= skin.price;
        ownedSkins.push(skin.id);
        equippedSkin = skin.id;
        saveCoins();
        saveOwnedSkins();
        saveEquippedSkin();
        shopMessage = "購入しました！";
        soundBuy();
        checkSkinAchievements();
    }
    else {
        shopMessage = "コインが足りません";
        soundError();
    }
    drawSkinShop();
}
// ======================================================
// MENUS
// ======================================================
function button(b, text, color = "#555") { ctx.fillStyle = color; ctx.fillRect(b.x, b.y, b.width, b.height); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = "bold 12px Arial"; ctx.fillText(text, b.x + b.width / 2, b.y + b.height / 2 + 4); ctx.textAlign = "start"; }
function menuBase() { drawBackground(); drawClouds(); drawGround(); ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
function drawHome() { menuBase(); ctx.fillStyle = getHUDColor(); ctx.textAlign = "center"; ctx.font = "bold 30px Arial"; ctx.fillText("DINO RUNNER", canvas.width / 2, 47); ctx.font = "12px Arial"; ctx.fillText(`HIGH SCORE ${highScore}　🪙 ${totalCoins}`, canvas.width / 2, 69); button(startBtn, "START", "#28a745"); button(skinBtn, "SKIN SHOP", "#7b5cc7"); button(achievementsBtn, "ACHIEVEMENTS", "#d19a00"); button(settingsBtn, "SETTINGS", "#555"); ctx.textAlign = "start"; drawControllerSelection(); }
function drawDifficultyMenu() { menuBase(); ctx.fillStyle = getHUDColor(); ctx.textAlign = "center"; ctx.font = "bold 24px Arial"; ctx.fillText("DIFFICULTY", canvas.width / 2, 65); button(easyBtn, "EASY", "#28a745"); button(normalBtn, "NORMAL", "#2677c9"); button(hardBtn, "HARD", "#c33"); ctx.textAlign = "start"; drawControllerSelection(); }
function drawSettingsMenu() { menuBase(); ctx.fillStyle = getHUDColor(); ctx.textAlign = "center"; ctx.font = "bold 23px Arial"; ctx.fillText("SETTINGS", canvas.width / 2, 42); button(settingsHelpBtn, "HELP", "#2677c9"); button(soundToggleBtn, `SOUND : ${soundEnabled ? "ON" : "OFF"}`, soundEnabled ? "#28a745" : "#777"); button(settingsBackBtn, "BACK", "#555"); ctx.textAlign = "start"; drawControllerSelection(); }
function drawPauseMenu() { drawGameScene(); ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = "bold 24px Arial"; ctx.fillText("PAUSED", canvas.width / 2, 78); button(resumeBtn, "RESUME", "#28a745"); button(pauseHomeBtn, "HOME", "#555"); button(pauseHelpBtn, "HELP", "#2677c9"); ctx.textAlign = "start"; drawControllerSelection(); }
function drawSkinShop() { menuBase(); const s = getSelectedSkin(); ctx.fillStyle = getHUDColor(); ctx.textAlign = "center"; ctx.font = "bold 22px Arial"; ctx.fillText("SKIN SHOP", canvas.width / 2, 35); ctx.font = "12px Arial"; ctx.fillText(`🪙 ${totalCoins}`, canvas.width / 2, 55); drawDinoAt(canvas.width / 2 - 15, 83, false); ctx.fillStyle = getHUDColor(); ctx.font = "bold 14px Arial"; ctx.fillText(s.name, canvas.width / 2, 143); button(shopPrevBtn, "←", "#555"); button(shopNextBtn, "→", "#555"); const owned = ownedSkins.includes(s.id); button(shopActionBtn, owned ? (equippedSkin === s.id ? "EQUIPPED" : "EQUIP") : `BUY 🪙 ${s.price}`, owned ? "#2677c9" : "#d19a00"); button(shopBackBtn, "BACK", "#555"); if (shopMessage) {
    ctx.fillStyle = "#e33";
    ctx.font = "11px Arial";
    ctx.fillText(shopMessage, canvas.width / 2, 188);
} ctx.textAlign = "start"; }
function drawAchievementsMenu() { menuBase(); const pageCount = Math.ceil(achievements.length / ACHIEVEMENTS_PER_PAGE), start = achievementMenuPage * ACHIEVEMENTS_PER_PAGE; ctx.fillStyle = getHUDColor(); ctx.textAlign = "center"; ctx.font = "bold 20px Arial"; ctx.fillText(`ACHIEVEMENTS ${achievementMenuPage + 1}/${pageCount}`, canvas.width / 2, 27); for (let i = 0; i < ACHIEVEMENTS_PER_PAGE; i++) {
    const a = achievements[start + i];
    if (!a)
        break;
    const y = 42 + i * 34, ok = unlockedAchievements.includes(a.id);
    ctx.fillStyle = ok ? "rgba(40,167,69,.78)" : "rgba(80,80,80,.65)";
    ctx.fillRect(115, y, 370, 28);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "left";
    ctx.font = "bold 11px Arial";
    ctx.fillText(`${ok ? "✓" : "🔒"} ${a.icon} ${a.name}`, 125, y + 12);
    ctx.font = "9px Arial";
    ctx.fillText(a.description, 125, y + 23);
} button(achievementPrevBtn, "← 前", achievementMenuPage > 0 ? "#2677c9" : "#999"); button(achievementBackBtn, "戻る", "#555"); button(achievementNextBtn, "次 →", achievementMenuPage < pageCount - 1 ? "#2677c9" : "#999"); ctx.textAlign = "start"; }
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
        drawClouds();
        drawGround();
    }
    else
        drawGameScene();
    ctx.fillStyle = "rgba(0,0,0,.84)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = "center";
    const c = getControllerHelpText();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 22px Arial";
    ctx.fillText(`ヘルプ  ${helpPage} / 2`, canvas.width / 2, 26);
    if (helpPage === 1) {
        ctx.fillStyle = "#ffd43b";
        ctx.font = "bold 13px Arial";
        ctx.fillText("── キーボード ──", canvas.width / 2, 48);
        ctx.fillStyle = "#fff";
        ctx.font = "12px Arial";
        ctx.fillText("Space / ↑　ジャンプ", canvas.width / 2, 66);
        ctx.fillText("↓ / Shift　しゃがむ", canvas.width / 2, 82);
        ctx.fillText("Esc　ポーズ / 再開", canvas.width / 2, 98);
        ctx.fillStyle = "#ffd43b";
        ctx.font = "bold 13px Arial";
        ctx.fillText("── コントローラー ──", canvas.width / 2, 121);
        ctx.fillStyle = "#fff";
        ctx.font = "12px Arial";
        ctx.fillText(`${c.confirm}　ジャンプ / 決定`, canvas.width / 2, 139);
        ctx.fillText("十字キー ↓　しゃがむ", canvas.width / 2, 155);
        ctx.fillText(`${c.back}　戻る　　${c.pause}　ポーズ`, canvas.width / 2, 171);
        ctx.fillStyle = "#aaa";
        ctx.font = "11px Arial";
        ctx.fillText(`${c.rightPage} / →　次のページ`, canvas.width / 2, 193);
    }
    else {
        ctx.fillStyle = "#ffd43b";
        ctx.font = "bold 13px Arial";
        ctx.fillText("── 遊び方 ──", canvas.width / 2, 47);
        ctx.fillStyle = "#fff";
        ctx.font = "12px Arial";
        ctx.fillText("🌵 サボテン：ジャンプで回避", canvas.width / 2, 68);
        ctx.fillText("🐦 高い鳥：ジャンプで回避", canvas.width / 2, 86);
        ctx.fillStyle = "#ffcf5c";
        ctx.fillText("🐦 低い鳥：しゃがんで回避！", canvas.width / 2, 107);
        ctx.fillStyle = "#ff9f7a";
        ctx.fillText("低い鳥はジャンプでは回避できません", canvas.width / 2, 124);
        ctx.fillStyle = "#ffd43b";
        ctx.fillText("🪙 コイン", canvas.width / 2, 147);
        ctx.fillStyle = "#fff";
        ctx.font = "11px Arial";
        ctx.fillText("スコア100以上になると時々出現！", canvas.width / 2, 164);
        ctx.fillText("集めたコインでスキンを購入できます", canvas.width / 2, 180);
        ctx.fillStyle = "#aaa";
        ctx.fillText(`${c.leftPage} / ←　前のページ`, canvas.width / 2, 199);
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
        b = [settingsHelpBtn, soundToggleBtn, settingsBackBtn][controllerSelection];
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
function drawResultPanel(offsetY = 0) { const px = 145, py = 10 + offsetY, pw = 310, ph = 205; ctx.save(); ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.fillRect(px + 5, py + 5, pw, ph); ctx.fillStyle = "rgba(20,22,28,.96)"; ctx.fillRect(px, py, pw, ph); ctx.strokeStyle = isNewHighScore ? "#ffd43b" : "#777"; ctx.lineWidth = isNewHighScore ? 3 : 2; ctx.strokeRect(px, py, pw, ph); ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.font = "bold 23px Arial"; ctx.fillText("リザルト", canvas.width / 2, py + 28); ctx.font = "bold 16px Arial"; ctx.fillText(`スコア ${lastResultScore}`, canvas.width / 2, py + 53); ctx.fillStyle = isNewHighScore ? "#ffd43b" : "#aaa"; ctx.font = isNewHighScore ? "bold 13px Arial" : "12px Arial"; ctx.fillText(isNewHighScore ? "✨ NEW HIGH SCORE! ✨" : `HIGH SCORE ${highScore}`, canvas.width / 2, py + 73); ctx.fillStyle = "#ffd43b"; ctx.font = "bold 12px Arial"; ctx.fillText(`所持コイン 🪙 ${totalCoins}`, canvas.width / 2, py + 93); ctx.fillStyle = "#fff"; ctx.fillText("ランキング", canvas.width / 2, py + 111); ctx.font = "10px Arial"; for (let i = 0; i < 3; i++)
    ctx.fillText(ranking[i] !== undefined ? `${i + 1}位　${ranking[i]}` : `${i + 1}位　---`, canvas.width / 2, py + 125 + i * 11); button({ ...retryBtn, y: retryBtn.y + offsetY }, "リトライ", "#28a745"); button({ ...resultHomeBtn, y: resultHomeBtn.y + offsetY }, "ホーム", "#6c757d"); ctx.restore(); }
function drawGameOver() { drawGameScene(); ctx.fillStyle = "rgba(0,0,0,.58)"; ctx.fillRect(0, 0, canvas.width, canvas.height); drawResultPanel(); drawControllerSelection(); }
function startResultAnimation() { resultAnimation = 0; resultAnimationRunning = true; resultAnimationLastTime = performance.now(); requestAnimationFrame(animateResult); }
function animateResult(time) { if (!resultAnimationRunning || gameState !== "gameover")
    return; const delta = Math.min(time - resultAnimationLastTime, 40); resultAnimationLastTime = time; resultAnimation += delta / RESULT_ANIMATION_DURATION; if (resultAnimation >= 1) {
    resultAnimation = 1;
    resultAnimationRunning = false;
} const eased = 1 - Math.pow(1 - resultAnimation, 3), offsetY = (1 - eased) * canvas.height; drawGameScene(); ctx.fillStyle = `rgba(0,0,0,${.58 * eased})`; ctx.fillRect(0, 0, canvas.width, canvas.height); drawResultPanel(offsetY); if (resultAnimationRunning)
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
    unlockAchievement("first_play");
    lastTime = performance.now();
    requestAnimationFrame(update);
}
function checkLiveHighScore() { const s = Math.floor(score); if (!highScoreCelebrated && s > runStartingHighScore) {
    highScoreCelebrated = true;
    highScoreEffectTimer = HIGH_SCORE_EFFECT_TIME;
    soundHighScore();
} }
function gameOver() { if (gameState !== "playing")
    return; lastResultScore = Math.floor(score); isNewHighScore = lastResultScore > runStartingHighScore; if (lastResultScore > highScore) {
    highScore = lastResultScore;
    localStorage.setItem("dinoHighScore", String(highScore));
} saveScoreToRanking(lastResultScore); checkScoreAchievements(); gameState = "gameover"; stopDuck(); resetControllerSelection(); soundGameOver(); startResultAnimation(); }
// ======================================================
// INPUT
// ======================================================
window.addEventListener("keydown", (e) => {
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
            requestAnimationFrame(update);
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
        if (isInsideButton(mx, my, settingsHelpBtn)) {
            soundButton();
            openHelp("settings");
        }
        else if (isInsideButton(mx, my, soundToggleBtn)) {
            if (soundEnabled)
                soundButton();
            toggleSound();
            drawSettingsMenu();
        }
        else if (isInsideButton(mx, my, settingsBackBtn)) {
            soundButton();
            gameState = "home";
            resetControllerSelection();
            drawHome();
        }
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
        if (mx < canvas.width * .3) {
            changeHelpPage(-1);
            return;
        }
        if (mx > canvas.width * .7) {
            changeHelpPage(1);
            return;
        }
        if (my > 185)
            closeHelp();
    }
}
canvas.addEventListener("click", (e) => { canvas.focus(); const r = canvas.getBoundingClientRect(); handlePointer((e.clientX - r.left) * (canvas.width / r.width), (e.clientY - r.top) * (canvas.height / r.height)); });
canvas.addEventListener("touchstart", (e) => { e.preventDefault(); canvas.focus(); const t = e.touches[0]; if (!t)
    return; const r = canvas.getBoundingClientRect(); handlePointer((t.clientX - r.left) * (canvas.width / r.width), (t.clientY - r.top) * (canvas.height / r.height)); }, { passive: false });
// ======================================================
// GAMEPAD
// ======================================================
function padPressed(g, index) { const b = g.buttons[index]; if (!b)
    return false; return b.pressed && !(previousPadButtons[index] || false); }
function detectControllerType(g) { const n = g.id.toLowerCase(); controllerType = n.includes("xbox") || n.includes("xinput") || n.includes("microsoft") ? "xbox" : "playstation"; }
function getMenuItemCount() { switch (gameState) {
    case "home": return 4;
    case "difficulty": return 3;
    case "settings": return 3;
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
function resumeGameFromController() { soundButton(); stopDuck(); gameState = "playing"; lastTime = performance.now(); requestAnimationFrame(update); }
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
        if (controllerSelection === 0) {
            soundButton();
            openHelp("settings");
        }
        else if (controllerSelection === 1) {
            if (soundEnabled)
                soundButton();
            toggleSound();
            drawSettingsMenu();
        }
        else {
            soundButton();
            gameState = "home";
            resetControllerSelection();
            drawHome();
        }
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
function update(time) {
    if (gameState !== "playing")
        return;
    const delta = Math.min(time - lastTime, 40);
    lastTime = time;
    const frame = delta / 16.6667;
    score += .06 * frame;
    checkScoreAchievements();
    checkLiveHighScore();
    checkStageChange();
    updateStageNotification(frame);
    updateHighScoreEffect(frame);
    updateAchievementNotification(frame);
    if (difficulty === "easy")
        gameSpeed = Math.min(9.5, 4.2 + score / 360);
    else if (difficulty === "hard")
        gameSpeed = Math.min(14, 6.2 + score / 190);
    else
        gameSpeed = Math.min(12, 5 + score / 250);
    distance += gameSpeed * frame;
    drawBackground();
    updateClouds(delta);
    drawClouds();
    drawGround();
    if (dino.isJumping) {
        dino.vy += dino.gravity * frame;
        dino.y += dino.vy * frame;
        if (dino.y >= START_Y) {
            dino.y = START_Y;
            dino.vy = 0;
            dino.isJumping = false;
            createDust();
        }
    }
    if (!dino.isJumping && !dino.isDucking && Math.random() < .08)
        createDust();
    updateParticles(frame);
    drawParticles();
    drawDino();
    spawnTimer -= frame;
    if (spawnTimer <= 0)
        spawnObstacle();
    if (score >= COIN_UNLOCK_SCORE) {
        coinSpawnTimer -= frame;
        if (coinSpawnTimer <= 0) {
            const near = obstacles.some(o => o.x > canvas.width - 70);
            if (near)
                coinSpawnTimer = 35;
            else
                spawnCoin();
        }
    }
    for (let i = obstacles.length - 1; i >= 0; i--) {
        const o = obstacles[i];
        o.x -= gameSpeed * frame;
        if (o.type === "cactus")
            drawCactus(o);
        else {
            o.anim += frame;
            drawBird(o);
        }
        const dh = { x: dino.x + 3, y: dino.isDucking ? dino.y + 4 : dino.y + 2, width: dino.isDucking ? 38 : dino.width - 5, height: dino.isDucking ? 18 : dino.height - 4 };
        if (o.type === "bird" && o.requiresDuck) {
            const hh = dino.x + 4 < o.x + o.width - 4 && dino.x + dino.width - 4 > o.x + 4;
            if (hh && !dino.isDucking) {
                gameOver();
                return;
            }
        }
        else {
            const oh = { x: o.x + 2, y: o.y + 2, width: o.width - 4, height: o.height - 4 };
            if (rectCollision(dh, oh)) {
                gameOver();
                return;
            }
        }
        if (!o.passed && o.x + o.width < dino.x) {
            o.passed = true;
            soundPass();
        }
        if (o.x + o.width < -20)
            obstacles.splice(i, 1);
    }
    for (let i = coins.length - 1; i >= 0; i--) {
        const c = coins[i];
        c.x -= gameSpeed * frame;
        drawCoin(c);
        const dh = { x: dino.x + 2, y: dino.y + 1, width: dino.isDucking ? 40 : dino.width, height: dino.isDucking ? 24 : dino.height }, ch = { x: c.x + 2, y: c.y + 2, width: c.width - 4, height: c.height - 4 };
        if (rectCollision(dh, ch)) {
            totalCoins++;
            lifetimeCoins++;
            saveCoins();
            soundCoin();
            createCoinEffect(c.x + c.width / 2, c.y + c.height / 2);
            coins.splice(i, 1);
            checkCoinAchievements();
            continue;
        }
        if (c.x + c.width < -20)
            coins.splice(i, 1);
    }
    updateCoinEffects(frame);
    drawCoinEffects();
    drawHUD();
    drawHighScoreEffect();
    drawAchievementNotification();
    drawStageNotification();
    requestAnimationFrame(update);
}
// ======================================================
// INITIALIZE
// ======================================================
clouds = [{ x: 100, y: 45, size: .9, speed: .3 }, { x: 350, y: 65, size: 1.1, speed: .4 }];
checkCoinAchievements();
checkSkinAchievements();
achievementQueue = [];
currentAchievementNotification = null;
achievementNotificationTimer = 0;
requestAnimationFrame(updateGamepad);
drawHome();
