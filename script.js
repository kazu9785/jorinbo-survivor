// ■■■ 緊急修復：カーソル表示 ■■■
document.body.style.cursor = 'default';

// ■■■ 要素の取得 ■■■
const authScreen = document.getElementById('auth-screen');
const homeScreen = document.getElementById('home-screen');
const rankingScreen = document.getElementById('ranking-screen');
const weaponShopScreen = document.getElementById('weapon-shop-screen');
const playerShopScreen = document.getElementById('player-shop-screen');
const skillShopScreen = document.getElementById('skill-shop-screen');
const waveShopScreen = document.getElementById('wave-shop-screen');

const gameScreen = document.getElementById('game-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const gameClearScreen = document.getElementById('game-clear-screen');
const gameArea = document.getElementById('game-area');
const worldLayer = document.getElementById('world-layer');
const player = document.getElementById('player');

const totalCoinsDisplay = document.getElementById('total-coins');
const weaponShopCoinsDisplay = document.getElementById('weapon-shop-coins');
const playerShopCoinsDisplay = document.getElementById('player-shop-coins');
const skillShopCoinsDisplay = document.getElementById('skill-shop-coins');
const gameCoinsDisplay = document.getElementById('game-coins');

const weaponShopItemsContainer = document.getElementById('weapon-shop-items');
const playerShopItemsContainer = document.getElementById('player-shop-items');
const skillItemsContainer = document.getElementById('skill-items-container');

const waveDisplay = document.getElementById('wave-display');
const nextWaveNum = document.getElementById('next-wave-num');
const timerText = document.getElementById('timer');
const hpDisplay = document.getElementById('hp-display');
const enemyCountText = document.getElementById('enemy-count');
const bossHud = document.getElementById('boss-hud');
const bossHpBar = document.getElementById('boss-hp-bar');
const playerHpMeter = {
    hpFrame: document.getElementById('player-hp-meter'),
    hpFill: document.getElementById('player-hp-bar'),
    hpLabel: hpDisplay
};
const bossHpMeter = {
    hpFrame: document.getElementById('boss-hp-meter'),
    hpFill: bossHpBar,
    hpLabel: document.getElementById('boss-hp-display')
};
const bossAttackName = document.getElementById('boss-attack-name');
const waveModal = document.getElementById('wave-modal');
const waveTitle = document.getElementById('wave-title');
const usernameInput = document.getElementById('username-input');

const bombGaugeBar = document.getElementById('bomb-gauge-bar');
const gameSkillName = document.getElementById('game-skill-name');
const currentEquipName = document.getElementById('current-equip-name');

const resultWave = document.getElementById('result-wave');
const resultCoins = document.getElementById('result-coins');
const clearCoins = document.getElementById('clear-coins');

const authForm = document.getElementById('auth-form');
const loginUsername = document.getElementById('login-username');
const loginPassword = document.getElementById('login-password');
const authStatus = document.getElementById('auth-status');
const currentUserName = document.getElementById('current-user-name');
const rankingBody = document.getElementById('ranking-body');
const rankingStatus = document.getElementById('ranking-status');
const deleteAccountModal = document.getElementById('delete-account-modal');
const deleteAccountPassword = document.getElementById('delete-account-password');
const deleteAccountStatus = document.getElementById('delete-account-status');

// Buttons
const btnBattle = document.getElementById('btn-battle');
const btnWeapon = document.getElementById('btn-weapon');
const btnPlayer = document.getElementById('btn-player');
const btnSkillShop = document.getElementById('btn-skill-shop');
const btnBackWeapon = document.getElementById('btn-back-weapon');
const btnBackPlayer = document.getElementById('btn-back-player');
const btnBackSkill = document.getElementById('btn-back-skill');
const btnReset = document.getElementById('btn-reset');
const btnNextWave = document.getElementById('btn-next-wave');
const btnRetry = document.getElementById('btn-retry');
const btnReturnHome = document.getElementById('btn-return-home');
const btnClearHome = document.getElementById('btn-clear-home');
const btnLogin = document.getElementById('btn-login');
const btnRegister = document.getElementById('btn-register');
const btnLogout = document.getElementById('btn-logout');
const btnDeleteAccount = document.getElementById('btn-delete-account');
const btnCancelDeleteAccount = document.getElementById('btn-cancel-delete-account');
const btnConfirmDeleteAccount = document.getElementById('btn-confirm-delete-account');
const btnRanking = document.getElementById('btn-ranking');
const btnAuthRanking = document.getElementById('btn-auth-ranking');
const btnBackRanking = document.getElementById('btn-back-ranking');

// Audio (ダミー)
function playSound(el = "confirm", vol = 0.5) { window.GameAudio?.effect(el, vol); }

// ■■■ セーブデータ管理 ■■■
function getDefaultData() {
    return {
        expedition: defaultExpedition(),
        journey: defaultJourney(),
        forge: defaultForge(),
        training: createDefaultTraining(),
        equipment: createDefaultEquipment(),
        codex: {},
        records: { normal: 0, endless: 0 },
        lastResult: null,
        coins: 0,
        endlessUnlocked: false,
        name: "HERO",
        character: "rookie",
        roster: {version:1, owned:['rookie']},
        upgrade: { damage: 1, fireRate: 1, count: 1, bulletSize: 1, speed: 1, maxHp: 1 },
        skills: {
            owned: ['sphere'], 
            equipped: 'sphere',
            levels: { sphere: 1, bomb: 1, energy: 1, satellite: 1 }
        }
    };
}

let gameData = getDefaultData();
let currentUsername = '';
let isDeveloper = false;
let pendingRegistrationName = '';
let rankingReturnScreen = 'auth';
let waveResultSaved = false;
let gameMode = 'normal';
let clearReturnTimer = null;
let startingRun = false;

// キャラクター選択はアカウント別にこのブラウザへ保存する。
const CHARACTERS = {
    rookie: {name:'見習い',role:'基礎型',image:'hero_rookie.png',hp:10,damage:1,speed:1,detail:'素直な単発射撃。育成で少しずつ成長。冒険者の装備を共用。'},
    balance: { name: '冒険者', role: 'バランス型', image: 'hero_balance.png', hp: 12, damage: 1.15, speed: 1.05, detail: '青い斬撃。5回の射撃ごとに強撃。' },
    power: { name: '魔導士', role: '攻撃型', image: 'hero_power.png', hp: 8, damage: 1.4, speed: 0.9, detail: '紫の魔法弾。命中時に周囲にも小ダメージ。' },
    speed: { name: 'レンジャー', role: 'スピード型', image: 'hero_speed.png', hp: 8, damage: 0.9, speed: 1.3, detail: '緑の高速弾。敵を2体まで貫通。移動が得意。' },
    tank: { name: '重装騎士', role: '耐久型', image: 'hero_tank.png', hp: 16, damage: 1, speed: 0.8, detail: '金の衝撃波。敵を押し戻す。被ダメージ10％減。' },
    ...OATH_RECRUITS
};
function getSelectedCharacter() {
    return Object.hasOwn(CHARACTERS, gameData.character) ? CHARACTERS[gameData.character] : CHARACTERS.rookie;
}
function getPlayerMaxHp() {
    return getSelectedCharacter().hp + ((gameData.upgrade.maxHp || 1) - 1) * 5 + (runUpgrades.maxHp || 0) * 5 + trainingHpBonus() + equipmentStats().hp;
}
function updateCharacterDisplay() {
    expeditionHome();
    const character = getSelectedCharacter();
    player.style.backgroundImage = 'none';
    heroSetPose(0);
    document.getElementById('home-hero-name').textContent = character.name;
    document.getElementById('home-hero-role').textContent = character.role;
    heroPortrait(character, document.getElementById('selected-character-image'));
}
function selectCharacter(id) {
    if (!Object.hasOwn(CHARACTERS, id) || homeScreen.classList.contains('hidden') || btnBattle.disabled) return;
    if (!heroOwned(id) || !canEditTraining()) return;
    gameData.character = id;
    saveData();
    updateCharacterDisplay();
    renderCharacterCards();
}
function renderCharacterCards() {
    const container = document.getElementById('character-cards');
    const filter = document.getElementById('oath-filter').value;
    const ids = HERO_IDS.filter(id => filter === 'all' ||
        (filter === 'owned' ? heroOwned(id) : OATH_RARITY.get(id) === Number(filter)));
    document.getElementById('oath-owned-count').textContent = HERO_IDS.filter(heroOwned).length + ' / ' + HERO_IDS.length + '体';
    const character = getSelectedCharacter();
    const summary = document.getElementById('character-active');
    if (summary.dataset.hero !== gameData.character) {
        summary.dataset.hero = gameData.character;
        const info = document.createElement('div');
        const title = document.createElement('strong');
        title.textContent = character.name + ' ・ ' + character.role;
        const trait = document.createElement('p');
        trait.textContent = character.detail;
        const label = document.createElement('small');
        label.textContent = '出撃中';
        info.append(label, title, trait);
        summary.replaceChildren(heroPortrait(character), info);
    }
    renderHeroBox(container, ids, {
        selected: gameData.character,
        onPick(id) {
            if (!heroOwned(id)) oathShowHero(id);
            else if (id !== gameData.character) selectCharacter(id);
        }
    });
}
const oathFilter=document.getElementById('oath-filter');
OATH_TIERS.forEach((tier,index)=>oathFilter.add(new Option(tier.name,index+1)));
oathFilter.addEventListener('change',renderCharacterCards);
document.getElementById('btn-character').addEventListener('click', () => {
    if (homeScreen.classList.contains('hidden') || btnBattle.disabled) return;
    renderCharacterCards();
    document.getElementById('character-modal').classList.remove('hidden');
    document.querySelector('#character-modal .persistent-panel-content').scrollTop = 0;
    document.getElementById('btn-close-character').focus({preventScroll:true});
});
function closeCharacterSelect() {
    document.getElementById('character-modal').classList.add('hidden');
    document.getElementById('btn-character').focus();
}
document.getElementById('btn-close-character').addEventListener('click', closeCharacterSelect);
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !document.getElementById('oath-hero-dialog').open &&
        !document.getElementById('character-modal').classList.contains('hidden')) closeCharacterSelect();
});

// 3択強化はこの挑戦の間だけ保持。gameDataやFirebaseには保存しない。
let runUpgrades = {};
let rewardChoices = [];
let rewardPending = false;
let lastRewardWave = 0;
const RUN_REWARDS = [
    { id: 'damage', name: '火力アップ', detail: '通常弾の攻撃力 ＋20％' },
    { id: 'fireRate', name: '連射アップ', detail: '通常弾の連射速度 ＋10％' },
    { id: 'speed', name: '俊足', detail: '移動速度 ＋10％' },
    { id: 'maxHp', name: '生命力', detail: '最大HP ＋5、現在HPも5回復' },
    { id: 'count', name: '追加ショット', detail: '通常弾の同時発射数 ＋1' },
    { id: 'bulletSize', name: '大型弾', detail: '通常弾のサイズ ＋20％' }
];

const UPGRADE_ARTWORK = {
    fireRate: 'upgrade-fire-rate.webp',
    damage: 'upgrade-damage.webp',
    count: 'upgrade-multishot.webp',
    bulletSize: 'upgrade-projectile-size.webp',
    speed: 'upgrade-speed.webp',
    maxHp: 'upgrade-max-hp.webp'
};

function createUpgradeIllustration(key) {
    const image = document.createElement('img');
    image.className = 'upgrade-illustration';
    image.alt = '';
    image.width = 480;
    image.height = 320;
    image.decoding = 'async';
    image.draggable = false;
    image.src = gameAssetUrl(UPGRADE_ARTWORK[key] + '?v=2.2.2');
    return image;
}

function resetRunUpgrades() {
    resetCamp();
    stageRoute={kind:'normal',until:0};routeChoosing=false;
    runUpgrades = Object.fromEntries(RUN_REWARDS.map(reward => [reward.id, 0]));
    rewardChoices = [];
    rewardPending = false;
    lastRewardWave = 0;
    document.getElementById('reward-screen').classList.add('hidden');
    updateRunUpgradeSummary();
}

function updateRunUpgradeSummary() {
    const acquired = RUN_REWARDS.filter(reward => runUpgrades[reward.id] > 0)
        .map(reward => reward.name + ' ×' + runUpgrades[reward.id]);
    document.getElementById('run-upgrade-summary').textContent =
        '今回の強化：' + ([...acquired, ...(runEvolution ? [EVOLUTIONS[runEvolution].name] : [])].join(' ／ ') || 'なし');
}

function openWaveReward() {
    if ((gameMode === 'normal' && currentWave >= NORMAL_WAVE_LIMIT) || currentWave <= lastRewardWave || rewardPending) return;
    rewardPending = true;
    prepareCamp();
    document.body.style.cursor = 'default';
    const pool = [...RUN_REWARDS];
    for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    rewardChoices = pool.slice(0, 3).map(reward => reward.id);
    const cards = document.getElementById('reward-cards');
    cards.replaceChildren();
    document.getElementById('reward-wave').textContent = currentWave;
    pool.slice(0, 3).forEach(reward => {
        const button = document.createElement('button');
        button.classList.add('reward-card');
        const name = document.createElement('strong');
        name.textContent = reward.name;
        const detail = document.createElement('span');
        detail.textContent = reward.detail;
        const level = document.createElement('small');
        const combo = !runEvolution && Object.values(EVOLUTIONS).find(e => e.needs.includes(reward.id) && e.needs.some(key => key !== reward.id && runUpgrades[key] > 0));
        level.textContent = combo ? '組み合わせで「' + combo.name + '」' : '獲得済み ' + (runUpgrades[reward.id] || 0) + '回';
        button.appendChild(createUpgradeIllustration(reward.id));
        button.appendChild(name);
        button.appendChild(detail);
        button.appendChild(level);
        button.addEventListener('click', () => selectWaveReward(reward.id));
        cards.appendChild(button);
    });
    document.getElementById('reward-screen').classList.remove('hidden');
}

function selectWaveReward(id) {
    if (!rewardPending || !rewardChoices.includes(id) || currentWave <= lastRewardWave) return;
    rewardPending = false;
    lastRewardWave = currentWave;
    runUpgrades[id] = (runUpgrades[id] || 0) + 1;
    if (id === 'maxHp') {
        playerMaxHp = getPlayerMaxHp();
        playerCurrentHp = Math.min(playerMaxHp, playerCurrentHp + 5);
        updateHpDisplay();
    }
    rewardChoices = [];
    updateRunUpgradeSummary();
    finishCampChoice(id);
}

// イベント設定：3WAVEごとに必ず1種類。倍率はこのWAVE内だけ有効。
const WAVE_EVENT_INTERVAL = 3;
const WAVE_EVENTS = {
    coin: { name: 'コインラッシュ', description: 'このWAVEの撃破報酬が2倍！', coins: 2 },
    rage: { name: '暴走WAVE', description: '敵速度＋30％・ダメージ＋50％！ 撃破報酬3倍', coins: 3 },
    treasure: { name: '宝物スライム', description: '金色スライムを15秒以内に倒してボーナス！', coins: 1 },
    barrage: { name: '弾幕地獄', description: '通常敵は約60％。上から来る弾幕の隙間を避けよう！', coins: 1 }
};
let currentWaveEvent = null;
let lastWaveEvent = null;
let waveEventActive = false;
let nextBarrageTime = 0;
let waveIntroTimer = null;

function prepareWaveEvent() {
    currentWaveEvent = null;
    if (!challengeMode(gameMode) && currentWave % WAVE_EVENT_INTERVAL === 0) {
        const choices = Object.keys(WAVE_EVENTS).filter(key => key !== lastWaveEvent);
        currentWaveEvent = choices[Math.floor(Math.random() * choices.length)];
        lastWaveEvent = currentWaveEvent;
    }
    if (isDeveloper && gameMode === 'test' && developerTest && developerTest.event !== 'auto') {
        currentWaveEvent = developerTest.event === 'none' ? null : developerTest.event;
    }
    const event = WAVE_EVENTS[currentWaveEvent];
    document.getElementById('wave-event-title').textContent = event ? event.name : '';
    document.getElementById('wave-event-description').textContent = event ? event.description : '生き残れ…';
    const hud = document.getElementById('wave-event-hud');
    hud.textContent = event ? event.name + '：' + event.description : '';
    hud.classList.toggle('hidden', !event);
}

function stopWaveEvent() {
    clearEvolutionEffects();
    clearTerrain();clearFinisher();
    if(assistRun)assistRun.last=null;
    document.getElementById('challenge-hud').hidden=true;
    bossHud.classList.add('hidden');
    stagePendingEnemies = [];
    clearWorldEffects();
    finishCombatSegment();
    combatSessionActive = false;
    clearPause();
    stopTouchMovement();
    waveEventActive = false;
    cancelGameTimer(waveIntroTimer);
    // ボーナス敵は通常敵の残数に含めない。消えてもWAVE進行を止めない。
    for (let i = enemies.length - 1; i >= 0; i--) {
        if (enemies[i].type === 'treasure') {
            enemies[i].worldNode.remove();
            enemies.splice(i, 1);
        }
    }
    enemyBullets.forEach(b => b.element.remove());
    enemyBullets = [];
}

function updateWaveEvent(now) {
    if (!waveEventActive || isGameOver || isPaused) return;
    if (currentWaveEvent === 'treasure') {
        const treasure = enemies.find(e => e.type === 'treasure');
        if (treasure) {
            const remaining = Math.max(0, Math.ceil((treasure.expiresAt - now) / 1000));
            document.getElementById('wave-event-hud').textContent =
                '宝物スライム：残り' + remaining + '秒 ／ 撃破で' + treasure.coinDrop + 'G';
            if (remaining === 0) {
                treasure.worldNode.remove();
                enemies.splice(enemies.indexOf(treasure), 1);
                document.getElementById('wave-event-hud').textContent = '宝物スライムは逃げ出した！';
            }
        }
    }
    if (currentWaveEvent !== 'barrage' || now < nextBarrageTime) return;
    nextBarrageTime = now + 1800;
    if (enemyBullets.length > 180) return;
    const width = getViewportSize().width;
    const lanes = 12;
    const gap = Math.floor(Math.random() * (lanes - 2));
    for (let i = 0; i < lanes; i++) {
        if (i >= gap && i < gap + 3) continue;
        const element = document.createElement('div');
        element.classList.add('enemy-bullet', 'event-bullet');
        const x = cameraX + (i + 0.5) * width / lanes;
        const y = Math.max(0,cameraY - 20);
        element.style.left = x + 'px';
        element.style.top = y + 'px';
        worldLayer.appendChild(element);
        enemyBullets.push({
            source:'弾幕地獄の落下弾', element, x, y, vx: 0, vy: 2.5,
            damage: 1, hitRadius: 6, createdAt: gameNow(), lifetime: 10000
        });
    }
}

function getSaveKey() {
    if (typeof auth !== 'undefined' && auth && auth.currentUser) {
        return `neonSurvivorData_${auth.currentUser.uid}${isDeveloper ? '_developer' : ''}`;
    }
    return 'neonSurvivorData';
}

function repairGameData(saved) {
    if (!saved || !saved.upgrade) return getDefaultData();

    const legacyHeroes = !saved.roster;
    const repaired = saved;
    repaired.roster = repairRoster(saved.roster);
    if ('wishes' in saved) repaired.wishes = readEquipmentWishes(saved.wishes).join(',');
    repaired.expedition = repairExpedition(saved.expedition);
    repaired.journey = repairJourney(saved.journey);
    repaired.forge = repairForge(saved.forge);
    repaired.training = legacyHeroes ? createDefaultTraining() : repairTraining(saved.training,repaired.roster.owned);
    if (legacyHeroes) {
        repaired.character='rookie';
        try { localStorage.removeItem(getSaveKey()+'_checkpoint'); } catch (_) {}
    }
    repaired.equipment = repairEquipment(saved.equipment);
    repaired.codex = repaired.codex && typeof repaired.codex === 'object' ? repaired.codex : {};
    repaired.records ||= { normal: 0, endless: 0 };
    repaired.lastResult ||= null;
    repaired.endlessUnlocked = repaired.endlessUnlocked === true;
    if (!Object.hasOwn(CHARACTERS, repaired.character)) repaired.character = "rookie";
    if (!repaired.roster.owned.includes(repaired.character)) repaired.character="rookie";
    if(!repaired.upgrade.count) repaired.upgrade.count = 1;
    if(!repaired.upgrade.maxHp) repaired.upgrade.maxHp = 1;
    if(!repaired.upgrade.bulletSize) repaired.upgrade.bulletSize = 1;

    if(!repaired.skills) {
        repaired.skills = { owned: ['sphere'], equipped: 'sphere', levels: { sphere: 1, bomb: 1, energy: 1, satellite: 1 } };
    }
    if(!repaired.skills.levels.energy) repaired.skills.levels.energy = 1;
    if(!repaired.skills.levels.satellite) repaired.skills.levels.satellite = 1;
    return repaired;
}

// 上限なしの育成に対する、負荷を抑えた開発テスト用プリセット。
function applyDeveloperPreset() {
    if (!isDeveloper) return;
    gameData.roster={version:1,owned:[...HERO_IDS]};
    gameData.coins = Math.max(gameData.coins, 1000000);
    applyDeveloperEquipment();
    gameData.endlessUnlocked = true;
    gameData.training = repairTraining(gameData.training);
    for (const id of TRAINING_CHARACTERS) {
        const p = gameData.training[id]; p.uses = Math.max(100,p.uses); p.bestWave = Math.max(100,p.bestWave); p.levels = {a:5,b:5,c:5};
    }
    gameData.upgrade = { damage: 100, fireRate: 11, count: 10, bulletSize: 6, speed: 93, maxHp: 100 };
    gameData.skills.owned = ['sphere', 'bomb', 'energy', 'satellite'];
    gameData.skills.levels = { sphere: 20, bomb: 20, energy: 20, satellite: 20 };
    if (!gameData.skills.owned.includes(gameData.skills.equipped)) gameData.skills.equipped = 'sphere';
}

function loadData() {
    const saveKey = getSaveKey();
    let json = localStorage.getItem(saveKey);

    // 初回ログイン時だけ、以前のセーブデータをこのアカウントへ引き継ぐ
    if (!json && !isDeveloper && saveKey !== 'neonSurvivorData') {
        const oldJson = localStorage.getItem('neonSurvivorData');
        if (oldJson) {
            json = oldJson;
            localStorage.setItem(saveKey, oldJson);
        }
    }

    try {
        gameData = json ? repairGameData(JSON.parse(json)) : getDefaultData();
    } catch (e) {
        localStorage.removeItem(saveKey);
        gameData = getDefaultData();
    }

    if (isDeveloper) applyDeveloperPreset();
    if (currentUsername) gameData.name = currentUsername;
    updateCoinDisplays();
    if(usernameInput) usernameInput.value = gameData.name;
}

// 表示設定は端末ごとに保存。ゲームバランスやクラウドの育成データとは分離。
let liteMode = false;
try { liteMode = localStorage.getItem('jorinbo-lite-v1') === 'true'; } catch (_) {}
function applyLiteMode() {
    document.body.classList.toggle('lite-mode', liteMode);
    document.getElementById('lite-mode').checked = liteMode;
}
applyLiteMode();
document.getElementById('lite-mode').addEventListener('change', e => {
    liteMode = e.target.checked;
    applyLiteMode();
    try { localStorage.setItem('jorinbo-lite-v1', String(liteMode)); } catch (_) {}
});
const bulletElementPool = [];
function acquireBulletElement() {
    const el = bulletElementPool.pop() || document.createElement('div');
    el.className = 'bullet';
    return el;
}
function releaseBulletElement(el) {
    el.remove();
    if (bulletElementPool.length < 256) bulletElementPool.push(el);
}
// Index every cell occupied by the enemy's silhouette over this tick, including large wings.
let enemySpatialVersion = 0;
const HIT_GRID_CELL = 96;
function buildEnemyGrid() {
    const cells=new Map();
    enemies.forEach((e,order)=>{
        const shape=hitEnemyPose(e),px=e.hitPrevX??e.x,py=e.hitPrevY??e.y,entry={enemy:e,order,shape};
        const x0=Math.floor((Math.min(px,e.x)+shape.l)/HIT_GRID_CELL),x1=Math.floor((Math.max(px,e.x)+shape.r)/HIT_GRID_CELL);
        const y0=Math.floor((Math.min(py,e.y)+shape.t)/HIT_GRID_CELL),y1=Math.floor((Math.max(py,e.y)+shape.b)/HIT_GRID_CELL);
        for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){
            const key=x+','+y;let bucket=cells.get(key);
            if(!bucket){bucket=[];cells.set(key,bucket);}bucket.push(entry);
        }
    });
    return cells;
}
function nearbyBulletTargets(cells,shape,x0,y0,x1,y1) {
    const out=new Set();
    const left=Math.floor((Math.min(x0,x1)+shape.l)/HIT_GRID_CELL),right=Math.floor((Math.max(x0,x1)+shape.r)/HIT_GRID_CELL);
    const top=Math.floor((Math.min(y0,y1)+shape.t)/HIT_GRID_CELL),bottom=Math.floor((Math.max(y0,y1)+shape.b)/HIT_GRID_CELL);
    for(let x=left;x<=right;x++)for(let y=top;y<=bottom;y++){
        const bucket=cells.get(x+','+y);if(bucket)for(const entry of bucket)out.add(entry);
    }
    return out;
}
let frameLastTime = null, frameAccumulator = 0;
function resetFrameClock() { frameLastTime = null; frameAccumulator = 0; }

// 一時停止中も実時間は進むため、戦闘専用の時計で管理する。
let isPaused = false, pauseStarted = 0, pausedTotal = 0;
let combatSessionActive = false, resumeTimer = null, resumeCount = 0;
let waveDeadline = 0;
function gameNow() { return (isPaused ? pauseStarted : Date.now()) - pausedTotal; }
function gameSetTimeout(callback, delay) {
    const task = { due: gameNow() + delay, cancelled: false, timer: null };
    const tick = () => {
        if (task.cancelled) return;
        if (!isPaused && gameNow() >= task.due) { callback(); return; }
        task.timer = setTimeout(tick, Math.max(10, Math.min(50, task.due - gameNow())));
    };
    task.timer = setTimeout(tick, Math.min(50, delay));
    return task;
}
function cancelGameTimer(task) {
    if (!task) return;
    task.cancelled = true;
    clearTimeout(task.timer);
}
function clearPause() {
    clearTimeout(resumeTimer); resumeTimer = null;
    if (isPaused) pausedTotal += Date.now() - pauseStarted;
    isPaused = false; resumeCount = 0;
    resetFrameClock();
    document.body.classList.remove('battle-paused');
    document.getElementById('pause-modal').classList.add('hidden');
}
function pauseGame() {
    if (!combatSessionActive) return;
    clearTimeout(resumeTimer); resumeTimer = null; resumeCount = 0;
    if (!isPaused) { pauseStarted = Date.now(); isPaused = true; }
    stopTouchMovement();
    document.body.classList.add('battle-paused');
    document.body.style.cursor = 'default';
    document.getElementById('pause-modal').classList.remove('hidden');
    document.getElementById('pause-message').textContent = '一時停止中';
    document.getElementById('btn-resume').disabled = false;
    window.GameAudio?.scene('silent');
}
function resumeGame() {
    void window.GameAudio?.unlock?.();
    if (!isPaused || resumeCount || document.hidden) return;
    resumeCount = 3;
    document.getElementById('btn-resume').disabled = true;
    const tick = () => {
        if (document.hidden) { pauseGame(); return; }
        document.getElementById('pause-message').textContent = resumeCount + '秒後に再開';
        resumeTimer = setTimeout(() => {
            resumeCount--;
            if (resumeCount) tick();
            else {
                clearPause(); stopTouchMovement();
                document.body.style.cursor = 'none';
                const boss = enemies.find(e => e.type === 'boss');
                window.GameAudio?.scene(boss ? (boss.bossPhase === 2 ? 'awakened' : 'boss') : 'battle');
            }
        }, 1000);
    };
    tick();
}
document.getElementById('btn-pause').addEventListener('click', pauseGame);
document.getElementById('btn-resume').addEventListener('click', resumeGame);
document.addEventListener('keydown', e => {
    if (e.code !== 'Escape' || !combatSessionActive || e.repeat) return;
    e.preventDefault();
    if (isPaused && !resumeCount) resumeGame(); else pauseGame();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
window.addEventListener('blur', pauseGame);

let runRecord = null, combatSegmentStart = null;
function beginRunRecord() {
    tutorialOrigin=null;
    equipmentStartRun();
    trainingStartRun();
    runRecord = { kills: 0, bosses: 0, elapsed: 0, character: gameData.character,
        mode: gameMode, finalized: false };
    combatSegmentStart = null;
}
function finishCombatSegment() {
    if (runRecord && combatSegmentStart !== null) runRecord.elapsed += Math.max(0, gameNow() - combatSegmentStart);
    combatSegmentStart = null;
}
function enemyCodexKey(enemy) {
    return enemy.type === 'boss' ? 'boss_' + getBossType(enemy).id + (enemy.bossPhase === 2 ? '_phase2' : '') : enemy.type;
}
function recordEncounter(enemy) {
    if(challengeMode(gameMode))return;
    gameData.codex ||= {};
    const key = enemyCodexKey(enemy);
    if (!Object.hasOwn(gameData.codex, key)) { gameData.codex[key] = 0; saveData(); }
}
function recordDefeat(enemy) {
    gameData.codex ||= {};
    const key = enemyCodexKey(enemy);
    if(!challengeMode(gameMode)) gameData.codex[key] = (gameData.codex[key] || 0) + 1;
    if (runRecord && !runRecord.finalized) {
        runRecord.kills++;
        if (enemy.type === 'boss') runRecord.bosses++;
    }
}
function finalizeRun(reason) {
    if (!runRecord || runRecord.finalized) return;
    finishCombatSegment();
    document.getElementById('tutorial-hint').hidden=true;
    runRecord.finalized = true;
    gameData.records ||= { normal: 0, endless: 0 };
    const mode = runRecord.mode;
    const ranked = mode === 'normal' || mode === 'endless';
    const best = ranked ? gameData.records[mode] || 0 : 0;
    const result = {
        wave: currentWave, coins: sessionCoins, kills: runRecord.kills, bosses: runRecord.bosses,
        seconds: Math.floor(runRecord.elapsed / 1000), character: runRecord.character,
        mode, reason, newBest: ranked && currentWave > best
    };
    if (ranked) gameData.records[mode] = Math.max(best, currentWave);
    gameData.lastResult = result;
    saveData();
}
function resultText(result) {
    if (!result) return 'まだ戦闘結果はありません。';
    const mode = { normal: '通常', endless: 'エンドレス', test: '開発者テスト' }[result.mode] || '通常';
    const character = CHARACTERS[result.character]?.name || '冒険者';
    return `${result.newBest ? '★ 自己ベスト更新！\n' : ''}${mode} ／ ${character}\n${result.reason}\n到達 WAVE：${result.wave}\n獲得コイン：${result.coins} G\n討伐数：${result.kills}体（ボス ${result.bosses}体）\n戦闘時間：${Math.floor(result.seconds / 60)}分${result.seconds % 60}秒`;
}
function renderRunResult(id) { document.getElementById(id).textContent = resultText(gameData.lastResult); renderDefeatActions(id,gameData.lastResult); }
function openLastResult() {
    renderRunResult('last-result-content');
    document.getElementById('last-result-modal').classList.remove('hidden');
}
document.getElementById('btn-last-result').addEventListener('click', openLastResult);
document.getElementById('btn-close-result').addEventListener('click', () => document.getElementById('last-result-modal').classList.add('hidden'));
function getCodexEntries() {
    const entries = [
        { id:'minion', name:'スライム', image:'slime.png', detail:'跳ねる瞬間に急加速。接触するとダメージ。' },
        { id:'shooter', name:'遠距離兵', image:'のび太.png', detail:'離れた位置からプレイヤーを狙って射撃する。' },
        { id:'golem', name:'ゴーレム', image:'ゴーレム.png', detail:'高HP・低速。大きな弾を発射する。' },
        { id:'rusher', name:'常林暴', image:'常林暴.png?v=1.9.6', detail:'HPは低めだが足が速く、接触ダメージが高い。' },
        { id:'treasure', name:'黄金スライム', image:'slime.png', detail:'最速で逃げ回る。攻撃はしない。15秒以内の撃破で大量コイン！' }
    ];
    STAGE_ENEMIES.forEach((e,i)=>entries.push({id:e.id,name:e.name,atlas:i,tier:e.tier,detail:(e.rare?'◆ レア個体 ／ ':'')+'WAVE'+e.unlock+'〜 ／ '+e.detail}));
    BOSS_TYPES.forEach((boss, i) => {
        entries.push({ id:'boss_'+boss.id, name:boss.name, image:`boss${i+1}.png`, atlas:boss.atlas, bossAtlas:true, phase:1, detail:boss.detail+'。HP半分で第2形態へ。第1形態の撃破数は0のままです。' });
        entries.push({ id:'boss_'+boss.id+'_phase2', name:boss.awakened, image:`boss${i+1}_phase2.png`, atlas:boss.atlas, bossAtlas:true, phase:2, detail:boss.detail+'がさらに強化された姿。攻撃間隔と移動速度が変化する。' });
    });
    entries.forEach(e=>{e.tier=e.bossAtlas?6:(e.tier||LEGACY_ENEMY_TIERS[e.id]||1);});
    return entries.sort((a,b)=>a.tier-b.tier);
}
function openCodex() {
    const container = document.getElementById('codex-list');
    container.replaceChildren();
    const entries = getCodexEntries();
    gameData.codex ||= {};
    document.getElementById('codex-progress').textContent = `発見 ${entries.filter(e => Object.hasOwn(gameData.codex,e.id)).length} / ${entries.length}`;
    let group=-1;
    entries.forEach(entry => {
        if(group!==entry.tier){group=entry.tier;const heading=document.createElement('h3');heading.className='codex-tier-title';heading.textContent=group===6?'ボス':ENEMY_TIERS[group].name;container.appendChild(heading);}
        const seen = Object.hasOwn(gameData.codex, entry.id);
        const card = document.createElement('article');
        card.classList.add('codex-card');
        const image = document.createElement(entry.atlas == null ? 'img' : 'div');
        if (entry.atlas != null) {
            stageSetSprite(image, entry.atlas, entry.bossAtlas, entry.phase || 1);
            image.classList.add('codex-sprite'); image.setAttribute('role','img');
            image.setAttribute('aria-label',seen ? entry.name : '未遭遇の敵');
        } else { image.src = entry.image; image.alt = seen ? entry.name : '未遭遇の敵'; }
        if (!seen) image.classList.add('undiscovered');
        if (entry.id === 'treasure' && seen) image.classList.add('gold-slime');
        const title = document.createElement('h3'); title.textContent = seen ? entry.name : '？？？';
        const detail = document.createElement('p'); detail.textContent = seen ? entry.detail : '遭遇すると情報が解放されます。';
        const count = document.createElement('p'); count.textContent = seen ? `撃破数：${gameData.codex[entry.id]}体` : '未発見';
        [image,title,detail,count].forEach(el => card.appendChild(el)); container.appendChild(card);
    });
    document.getElementById('codex-modal').classList.remove('hidden');
}
document.getElementById('btn-codex').addEventListener('click', openCodex);
document.getElementById('btn-close-codex').addEventListener('click', () => document.getElementById('codex-modal').classList.add('hidden'));

function upgradeComparison(key, includeRun = true) {
    const originalRun = runUpgrades;
    if (!includeRun) runUpgrades = {};
    const capture = () => ({ ...getPlayerStats(), maxHp: getPlayerMaxHp() });
    const before = capture();
    const level = gameData.upgrade[key];
    let after;
    try { gameData.upgrade[key] = level + 1; after = capture(); }
    finally { gameData.upgrade[key] = level; runUpgrades = originalRun; }
    const format = stats => {
        const n = displayInteger;
        return { damage:`${Math.floor(stats.damage)}`, fireRate:`${n(1000 / stats.shotInterval)}発/秒`,
            speed:`追従率 ${n(stats.moveSpeed * 100)}％`, count:`${stats.bulletCount}発`,
            bulletSize:`${n(stats.bulletSize)}px`, maxHp:`${Math.floor(stats.maxHp)}` }[key];
    };
    const a = format(before), b = format(after);
    return `${a} → ${b}${a === b ? '（表示差なし・端数は非表示）' : ''}`;
}

// 非公開の育成データ。ランキングと分離し、世代番号で古い端末からの上書きを防ぐ。
let cloudReady = false, cloudRevision = 0, cloudDirty = false;
let cloudTimer = null, cloudWriting = null, cloudConflict = false;
let cloudRef = null;
let sessionGeneration = 0;
let observedUserId = null;
let developerTest = null;
function cloudStatus(message) {
    const el = document.getElementById('cloud-status');
    if (el) el.textContent = message;
}
function pendingSaveKey() { return getSaveKey() + '_pending'; }

// 診断情報には値・名前・UIDを含めず、処理と項目名だけを表示する。
function saveDiagnosticFields(d) {
    const errors = [];
    const check = (ok, path) => { if (!ok) errors.push(path); };
    const count = v => Number.isSafeInteger(v) && v >= 0 && v <= 1000000000;
    const map = v => v && typeof v === 'object' && !Array.isArray(v);
    const keys = (v, allowed, required, path) => {
        if (!map(v)) { errors.push(path + '（形式）'); return false; }
        Object.keys(v).forEach(k => check(allowed.includes(k), path + '.' + k + '（未許可項目）'));
        required.forEach(k => check(k in v, path + '.' + k + '（不足）'));
        return true;
    };
    const base = ['coins','endlessUnlocked','name','character','upgrade','skills'];
    if (!keys(d, [...base,'wishes','expedition','codex','records','lastResult','training','equipment','journey','forge','roster'], base, 'data')) return errors;
    check(Number.isSafeInteger(d.coins) && d.coins >= 0, 'data.coins');
    if ('wishes' in d) check(typeof d.wishes==='string' && readEquipmentWishes(d.wishes).join(',')===d.wishes,'data.wishes');
    if ('expedition' in d) check(typeof d.expedition==='string' ? packExpedition(d.expedition)===d.expedition : typeof d.expedition==='object' && d.expedition!==null,'data.expedition');
    if ('forge' in d) check(validForge(d.forge),'data.forge');
    if ('journey' in d) check(validJourney(d.journey),'data.journey');
    if ('equipment' in d) check(validEquipmentLocal(d.equipment),'data.equipment');
    check(typeof d.endlessUnlocked === 'boolean', 'data.endlessUnlocked');
    check(typeof d.name === 'string' && d.name.length <= 64, 'data.name');
    const chars = HERO_IDS;
    if ('roster' in d) check(validRoster(d.roster),'data.roster');
    check(chars.includes(d.character), 'data.character');
    const upgrades = ['damage','fireRate','count','bulletSize','speed','maxHp'];
    if (keys(d.upgrade, upgrades, upgrades, 'data.upgrade')) upgrades.forEach(k => check(count(d.upgrade[k]) && d.upgrade[k] >= 1, 'data.upgrade.'+k));
    const skills = ['sphere','bomb','energy','satellite'];
    if (keys(d.skills, ['owned','equipped','levels'], ['owned','equipped','levels'], 'data.skills')) {
        check(Array.isArray(d.skills.owned) && d.skills.owned.length >= 1 && d.skills.owned.length <= 4 && d.skills.owned.every(k => skills.includes(k)) && d.skills.owned.includes(d.skills.equipped), 'data.skills.owned/equipped');
        if (keys(d.skills.levels, skills, skills, 'data.skills.levels')) skills.forEach(k => check(count(d.skills.levels[k]) && d.skills.levels[k] >= 1, 'data.skills.levels.'+k));
    }
    if ('training' in d && keys(d.training, TRAINING_CHARACTERS, TRAINING_CHARACTERS, 'data.training')) TRAINING_CHARACTERS.forEach(k => {
        const t=d.training[k], path='data.training.'+k;
        if (!keys(t,['uses','bestWave','route','levels'],['uses','bestWave','route','levels'],path)) return;
        check(count(t.uses),path+'.uses'); check(count(t.bestWave),path+'.bestWave');
        check(['a','b','c'].includes(t.route),path+'.route');
        if (keys(t.levels,['a','b','c'],['a','b','c'],path+'.levels')) ['a','b','c'].forEach(r => check(Number.isInteger(t.levels[r]) && t.levels[r]>=0 && t.levels[r]<=5,path+'.levels.'+r));
    });
    if ('records' in d && keys(d.records,['normal','endless'],['normal','endless'],'data.records')) ['normal','endless'].forEach(k=>check(count(d.records[k]),'data.records.'+k));
    const codex=['minion','shooter','golem','rusher','treasure',...STAGE_ENEMIES.map(e=>e.id),...BOSS_TYPES.flatMap(b=>['boss_'+b.id,'boss_'+b.id+'_phase2'])];
    if ('codex' in d && keys(d.codex,codex,[],'data.codex')) Object.keys(d.codex).forEach(k=>check(count(d.codex[k]),'data.codex.'+k));
    if (d.lastResult != null) {
        const r=d.lastResult, fields=['wave','coins','kills','bosses','seconds','character','mode','reason','newBest'];
        if (keys(r,fields,fields,'data.lastResult')) {
            ['wave','kills','bosses','seconds'].forEach(k=>check(count(r[k]),'data.lastResult.'+k));
            check(Number.isSafeInteger(r.coins)&&r.coins>=0,'data.lastResult.coins');
            check(chars.includes(r.character),'data.lastResult.character');
            check(['normal','endless','test'].includes(r.mode),'data.lastResult.mode');
            check(typeof r.reason==='string'&&r.reason.length<=100,'data.lastResult.reason');
            check(typeof r.newBest==='boolean','data.lastResult.newBest');
        }
    }
    return errors;
}
function diagnosticError(error, stage, data) {
    if (error.diagnostic) return error;
    const fields = data ? saveDiagnosticFields(data) : [];
    const result = new Error(error.message);
    result.code = error.code;
    result.diagnostic = 'Ver.2.3.4 / ' + stage + '\nプロジェクト: ' + (typeof firebaseConfig !== 'undefined' ? firebaseConfig.projectId : '不明') + '\nエラー: ' + (error.code || 'unknown') + '\n' + error.message + (data ? '\n保存形式: ' + (fields.length ? fields.slice(0,12).join(', ') : '基本項目の不一致なし（サーバー側判定の確認が必要）') : '');
    result.message = result.diagnostic;
    return result;
}
async function diagnosticTask(stage, work) {
    try { return await work(); } catch(error) { throw diagnosticError(error, stage); }
}

function cloudDocument(data, revision) {
    return { data:{...data,expedition:packExpedition(data.expedition),roster:packRoster(repairRoster(data.roster)),forge:packForge(repairForge(data.forge)),training:packTraining(repairTraining(data.training,repairRoster(data.roster).owned))}, revision, updatedAt: firebase.firestore.FieldValue.serverTimestamp() };
}
async function loadCloudData(user) {
    const generation = sessionGeneration;
    const saveKey = getSaveKey();
    cloudReady = false;
    cloudConflict = false;
    cloudDirty = false;
    clearTimeout(cloudTimer); cloudTimer = null;
    const ref = db.collection(isDeveloper ? 'developerSaves' : 'gameSaves').doc(user.uid);
    cloudRef = ref;
    cloudStatus('クラウド読み込み中…');
    let pending = null;
    try { pending = JSON.parse(localStorage.getItem(pendingSaveKey())); } catch (_) {}
    const local = JSON.parse(JSON.stringify(gameData));
    let diagnosticStage = ref.parent.id + " 読み込み";
    const result = await db.runTransaction(async transaction => {
        const snapshot = await transaction.get(ref);
        if (!snapshot.exists) {
            diagnosticStage = ref.parent.id + " 初回保存";
            transaction.set(ref, cloudDocument(local, 1));
            return { data: local, revision: 1, usedLocal: true };
        }
        const remote = snapshot.data();
        if (pending && pending.revision === remote.revision) {
            diagnosticStage = ref.parent.id + " 未同期データ保存";
            transaction.set(ref, cloudDocument(local, remote.revision + 1));
            return { data: local, revision: remote.revision + 1, usedLocal: true };
        }
        return { data: remote.data, revision: remote.revision, usedLocal: false };
    }).catch(error => { throw diagnosticError(error, diagnosticStage, local); });
    if (generation !== sessionGeneration || auth.currentUser?.uid !== user.uid) return;
    if (pending && !result.usedLocal) {
        localStorage.setItem(saveKey + '_conflictBackup', JSON.stringify(local));
    }
    gameData = repairGameData(result.data);
    cloudRevision = result.revision;
    gameData.name = currentUsername;
    if (isDeveloper) applyDeveloperPreset();
    localStorage.setItem(getSaveKey(), JSON.stringify(gameData));
    localStorage.removeItem(pendingSaveKey());
    cloudReady = true;
    updateCoinDisplays();
    updateCharacterDisplay();
    if (document.getElementById('equipment-dialog').open) renderEquipment();
    if (document.getElementById('training-dialog').open) refreshTrainingView();
    if (!document.getElementById('character-modal').classList.contains('hidden')) renderCharacterCards();
    const wishes = document.getElementById('equipment-wish-dialog');
    if (wishes.open) wishes.dispatchEvent(new Event('wishes-updated'));
    cloudStatus('クラウド同期済み');
}
function scheduleCloudSave() {
    if (!cloudReady) return;
    cloudDirty = true;
    localStorage.setItem(pendingSaveKey(), JSON.stringify({ revision: cloudRevision }));
    cloudStatus(cloudConflict ? '別の端末で更新されています。「同期」を押してください。' : '端末に保存済み・クラウド保存待ち');
    if (!cloudTimer && !cloudConflict) cloudTimer = setTimeout(() => {
        cloudTimer = null;
        flushCloudSave().catch(() => {});
    }, 2000);
}
async function flushCloudSave() {
    if (!cloudReady) return;
    if (cloudConflict) throw new Error('別の端末でデータが更新されました。ホームの「同期」で最新データを読み込んでください。');
    if (cloudWriting) {
        const sameSession = sessionGeneration;
        await cloudWriting;
        if (sameSession === sessionGeneration) return flushCloudSave();
        return;
    }
    if (!cloudDirty) return;
    clearTimeout(cloudTimer); cloudTimer = null;
    const data = JSON.parse(JSON.stringify(expeditionSaveData()));
    const revision = cloudRevision;
    const generation = sessionGeneration;
    const ref = cloudRef;
    cloudDirty = false;
    cloudStatus('クラウド保存中…');
    let diagnosticStage = ref.parent.id + " 保存前の読み込み";
    cloudWriting = db.runTransaction(async transaction => {
        const snapshot = await transaction.get(ref);
        if (!snapshot.exists || snapshot.data().revision !== revision) {
            const error = new Error('別の端末で更新されました。同期ボタンから最新データを読み込んでください。');
            error.code = 'save-conflict'; throw error;
        }
        diagnosticStage = ref.parent.id + " 更新保存";
        transaction.set(ref, cloudDocument(data, revision + 1));
    }).catch(error => { throw diagnosticError(error, diagnosticStage, data); });
    try {
        await cloudWriting;
        if (generation !== sessionGeneration) return;
        cloudRevision = revision + 1;
        if (cloudDirty) localStorage.setItem(pendingSaveKey(), JSON.stringify({ revision: cloudRevision }));
        else localStorage.removeItem(pendingSaveKey());
        cloudStatus(cloudDirty ? '追加の変更を保存待ち' : 'クラウド同期済み');
    } catch (error) {
        if (generation !== sessionGeneration) return;
        cloudDirty = true;
        cloudConflict = error.code === 'save-conflict';
        cloudStatus(cloudConflict ? '別の端末で更新あり。「同期」で読み直してください。' : 'クラウド保存失敗・端末には保存済み。「同期」で再試行');
        throw error;
    } finally { if (generation === sessionGeneration) cloudWriting = null; }
}
async function syncCloudManually() {
    if (!cloudReady || !auth?.currentUser || startingRun) return;
    const generation = sessionGeneration;
    homeScreen.inert = true;
    startingRun = true;
    try {
        if (cloudConflict) {
            if (!confirm('別端末の最新データを読み込みます。この端末の未同期分は反映されません。続けますか？')) return;
            localStorage.setItem(getSaveKey() + '_conflictBackup', JSON.stringify(expeditionSaveData()));
            localStorage.removeItem(pendingSaveKey());
            cloudDirty = false;
        } else await flushCloudSave();
        if (generation !== sessionGeneration || !auth.currentUser) return;
        await loadCloudData(auth.currentUser);
        if (generation === sessionGeneration) showHomeScreen();
    } catch (error) {
        if (generation !== sessionGeneration) return;
        if (!cloudReady) {
            homeScreen.setAttribute('aria-busy', 'true');
            showRestoreError(error, true);
        } else alert('同期できませんでした。通信とFirestoreルールを確認してください。\n' + error.message);
    } finally {
        if (generation === sessionGeneration) homeScreen.inert = !cloudReady;
        startingRun = false;
    }
}
window.addEventListener('online', () => { flushCloudSave().catch(() => {}); });
window.addEventListener('beforeunload', e => {
    if (cloudDirty || cloudWriting) { e.preventDefault(); e.returnValue = ''; }
});
document.getElementById('btn-cloud-sync').addEventListener('click', syncCloudManually);

function openDeveloperPanel() {
    if (!isDeveloper) return;
    document.getElementById('developer-panel').classList.toggle('hidden');
}
document.getElementById('btn-developer').addEventListener('click', openDeveloperPanel);
document.getElementById('btn-dev-stop').addEventListener('click', () => {
    if (!isDeveloper || gameMode !== 'test') return;
    clearTimeout(clearReturnTimer);
    gameOver('テスト終了');
    gameScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    gameClearScreen.classList.add('hidden');
    waveModal.classList.add('hidden');
    waveShopScreen.classList.add('hidden');
    document.getElementById('reward-screen').classList.add('hidden');
    showHomeScreen();
});
document.getElementById('btn-dev-start').addEventListener('click', async () => {
    if (!isDeveloper || startingRun) return;
    const wave = Number(document.getElementById('dev-wave').value);
    if (!Number.isInteger(wave) || wave < 1 || wave > 999) {
        alert('WAVEは1〜999の整数を入力してください。'); return;
    }
    const boss = document.getElementById('dev-boss').value;
    const event = document.getElementById('dev-event').value;
    const phase = Number(document.getElementById('dev-phase').value);
    developerTest = { wave, boss: ['random',...BOSS_TYPES.map(b=>b.id)].includes(boss) ? boss : 'random',
        event: event === 'none' || Object.hasOwn(WAVE_EVENTS, event) ? event : 'auto',
        phase: phase === 2 ? 2 : 1, bossOnly: document.getElementById('dev-scene').value === 'boss' };
    await startNewRun('test');
});

function saveData() {
    pruneForge();
    localStorage.setItem(getSaveKey(), JSON.stringify(expeditionSaveData()));
    scheduleCloudSave();
    updateCoinDisplays();
}

function updateCoinDisplays() {
    refreshAdventureHome();
    updateEquipmentBalance();
    if(totalCoinsDisplay) totalCoinsDisplay.textContent = gameData.coins;
    if(weaponShopCoinsDisplay) weaponShopCoinsDisplay.textContent = gameData.coins;
    if(playerShopCoinsDisplay) playerShopCoinsDisplay.textContent = gameData.coins;
    if(skillShopCoinsDisplay) skillShopCoinsDisplay.textContent = gameData.coins;
}

// ■■■ ログイン・共有ランキング ■■■
function setStatus(element, message, type = '') {
    if (!element) return;
    element.textContent = message;
    element.classList.remove('error', 'success');
    if (type) element.classList.add(type);
}

function normalizeUsername(name) {
    return name.trim().normalize('NFKC').toLowerCase();
}

function validateLoginInput() {
    const username = loginUsername.value.trim().normalize('NFKC');
    const password = loginPassword.value;

    if (username.length < 2 || username.length > 16) {
        throw new Error('名前は2～16文字で入力してください。');
    }
    if (/[\u0000-\u001f\u007f]/.test(username)) {
        throw new Error('名前に使用できない文字が含まれています。');
    }
    if (password.length < 6 || password.length > 64) {
        throw new Error('パスワードは6～64文字で入力してください。');
    }
    return { username, password };
}

async function usernameToInternalEmail(username) {
    const normalized = normalizeUsername(username);
    const bytes = new TextEncoder().encode(normalized);
    let hash = '';

    if (window.crypto && window.crypto.subtle) {
        const digest = await window.crypto.subtle.digest('SHA-256', bytes);
        hash = Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, '0')).join('');
    } else {
        // 古いブラウザ用の予備。通常は上のSHA-256が使われます。
        let hashA = 2166136261;
        let hashB = 3339675911;
        bytes.forEach(value => {
            hashA = Math.imul(hashA ^ value, 16777619);
            hashB = Math.imul(hashB ^ value, 2246822519);
        });
        hash = `${(hashA >>> 0).toString(16).padStart(8, '0')}${(hashB >>> 0).toString(16).padStart(8, '0')}`;
    }

    return `player-${hash.slice(0, 48)}@jorinbo.example.com`;
}

function getAuthErrorMessage(error) {
    if (error.diagnostic) return error.diagnostic;
    const code = error && error.code ? error.code : '';
    const messages = {
        'auth/email-already-in-use': 'その名前はすでに使われています。',
        'auth/invalid-credential': '名前またはパスワードが違います。',
        'auth/user-not-found': '名前またはパスワードが違います。',
        'auth/wrong-password': '名前またはパスワードが違います。',
        'auth/requires-recent-login': '安全確認のため、いったんログアウトして再ログインしてからお試しください。',
        'auth/too-many-requests': '失敗回数が多いため一時停止中です。しばらく待ってください。',
        'auth/network-request-failed': '通信できませんでした。インターネット接続を確認してください。',
        'auth/operation-not-allowed': 'Firebaseでメール/パスワード認証を有効にしてください。',
        'permission-denied': 'Firestoreのルール設定を確認してください。',
        'firestore/permission-denied': 'Firestoreのルール設定を確認してください。'
    };
    return messages[code] || (error && error.message) || '処理に失敗しました。';
}

function setAuthButtonsDisabled(disabled) {
    btnLogin.disabled = disabled;
    btnRegister.disabled = disabled;
}

function updateReleaseHistoryAccess(allowed) {
    document.querySelectorAll('[data-info-dialog="release-guide"]').forEach(button => { button.hidden = !allowed; });
    const dialog = document.getElementById('release-guide');
    if (!allowed && dialog?.open) dialog.close();
}

function showAuthScreen() {
    document.documentElement.removeAttribute('data-resume-home');
    document.getElementById('session-notice').hidden = true;
    homeScreen.inert = true;
    saleSelection.clear();saleSelectionMode=false;
    updateReleaseHistoryAccess(false);
    window.GameAudio?.scene("menu");
    document.getElementById('character-modal').classList.add('hidden');
    authScreen.classList.remove('hidden');
    homeScreen.classList.add('hidden');
    rankingScreen.classList.add('hidden');
    document.body.style.cursor = 'default';
}

function showHomeScreen() {
    battleImages.init();
    expeditionRun=null;assistRun=null;clearTerrain();clearFinisher();
    refreshAdventureHome();
    updateReleaseHistoryAccess(isDeveloper && !!auth?.currentUser);
    equipmentRun = null;
    updateEquipmentBalance();
    activeTraining = null;
    updateContinueButton();
    window.GameAudio?.scene("menu");
    document.getElementById('btn-developer').classList.toggle('hidden', !isDeveloper);
    document.getElementById('developer-panel').classList.add('hidden');
    updateCharacterDisplay();
    document.getElementById('btn-endless').classList.toggle('hidden', !gameData.endlessUnlocked);
    authScreen.classList.add('hidden');
    rankingScreen.classList.add('hidden');
    homeScreen.classList.remove('hidden');
    document.body.style.cursor = 'default';
}

async function registerPlayer() {
    if (!isFirebaseConfigured || !auth || !db) {
        setStatus(authStatus, '先に firebase-config.js の設定を完了してください。', 'error');
        return;
    }

    try {
        const { username, password } = validateLoginInput();
        setAuthButtonsDisabled(true);
        setStatus(authStatus, '新しいアカウントを作成しています...');
        pendingRegistrationName = username;
        const email = await usernameToInternalEmail(username);
        await auth.createUserWithEmailAndPassword(email, password);
        // ホーム表示はAuth監視処理でクラウド保存の完了を待って行う。
        loginPassword.value = '';
    } catch (error) {
        pendingRegistrationName = '';
        setStatus(authStatus, getAuthErrorMessage(error), 'error');
    } finally {
        setAuthButtonsDisabled(false);
    }
}

async function loginPlayer() {
    if (!isFirebaseConfigured || !auth || !db) {
        setStatus(authStatus, '先に firebase-config.js の設定を完了してください。', 'error');
        return;
    }

    try {
        const { username, password } = validateLoginInput();
        setAuthButtonsDisabled(true);
        setStatus(authStatus, 'ログインしています...');
        pendingRegistrationName = '';
        const email = await usernameToInternalEmail(username);
        await auth.signInWithEmailAndPassword(email, password);
        loginPassword.value = '';
    } catch (error) {
        setStatus(authStatus, getAuthErrorMessage(error), 'error');
    } finally {
        setAuthButtonsDisabled(false);
    }
}

async function createPlayerDocument(user, username) {
    const playerRef = db.collection('players').doc(user.uid);
    await playerRef.set({
        username,
        usernameKey: normalizeUsername(username),
        highestWave: 0,
        latestWave: 0,
        attempts: 0,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
}

async function openRanking(fromScreen) {
    rankingReturnScreen = fromScreen;
    authScreen.classList.add('hidden');
    homeScreen.classList.add('hidden');
    rankingScreen.classList.remove('hidden');
    await loadRanking();
}

function appendRankingCell(row, text) {
    const cell = document.createElement('td');
    cell.textContent = text;
    row.appendChild(cell);
}

async function loadRanking() {
    const request=++rankingRequest;
    rankingBody.innerHTML = '';
    if (!isFirebaseConfigured || !db) {
        setStatus(rankingStatus, 'firebase-config.js の設定後にランキングを表示できます。', 'error');
        return;
    }

    setStatus(rankingStatus, 'ランキングを読み込んでいます...');
    try {
        const boardKey=selectedBoardKey();
        const snapshot = await db.collection('players').get();
        if(request!==rankingRequest)return;
        const players = [];
        snapshot.forEach(doc => {
            const data = doc.data();
            if (data.isDeveloper === true) return;
            const index=BOARD_KEYS.indexOf(boardKey)*3,boards=repairedBoards(data.boards);
            if(boardKey && (index<0||boards[index]===0))return;
            players.push({
                uid: doc.id,
                username: data.username || 'NO NAME',
                highestWave: boardKey?boards[index]:Number(data.highestWave) || 0,
                latestWave: boardKey?boards[index+1]:Number(data.latestWave) || 0,
                attempts: boardKey?boards[index+2]:Number(data.attempts) || 0
            });
        });

        players.sort((a, b) =>
            b.highestWave - a.highestWave ||
            b.latestWave - a.latestWave ||
            a.attempts - b.attempts ||
            a.username.localeCompare(b.username, 'ja')
        );

        players.forEach((playerData, index) => {
            const row = document.createElement('tr');
            if (auth && auth.currentUser && playerData.uid === auth.currentUser.uid) {
                row.classList.add('is-me');
            }
            appendRankingCell(row, index + 1);
            appendRankingCell(row, playerData.username);
            appendRankingCell(row, playerData.highestWave);
            appendRankingCell(row, playerData.latestWave);
            appendRankingCell(row, playerData.attempts);
            rankingBody.appendChild(row);
        });

        setStatus(rankingStatus, players.length ? `${players.length}人の記録` : 'まだ記録がありません。', 'success');
    } catch (error) {
        setStatus(rankingStatus, getAuthErrorMessage(error), 'error');
    }
}

async function registerAttempt(mode=gameMode) {
    if (isDeveloper && auth?.currentUser) return true;
    if (!auth || !auth.currentUser || !db) {
        alert('ログインしてから戦闘を開始してください。');
        return false;
    }

    if(challengeMode(mode))return true;
    try {
        const ref=db.collection('players').doc(auth.currentUser.uid),character=gameData.character;
        await db.runTransaction(async transaction=>{
            const snapshot=await transaction.get(ref);if(!snapshot.exists)throw new Error('プレイヤーデータがありません。');
            const data=snapshot.data();transaction.update(ref,{
                attempts:(Number(data.attempts)||0)+1,boards:updateBoards(data.boards,mode,character),
                updatedAt:firebase.firestore.FieldValue.serverTimestamp()
            });
        });
        return true;
    } catch (error) {
        alert(`挑戦回数を保存できませんでした。\n${getAuthErrorMessage(error)}`);
        return false;
    }
}

async function saveWaveResult(wave) {
    if (challengeMode(gameMode) || isDeveloper || waveResultSaved || !auth || !auth.currentUser || !db) return;
    waveResultSaved = true;
    const reachedWave = Math.max(1, Math.floor(Number(wave) || 1));
    const recordedMode=gameMode,recordedCharacter=runRecord?.character||gameData.character;
    const playerRef = db.collection('players').doc(auth.currentUser.uid);

    try {
        await db.runTransaction(async transaction => {
            const snapshot = await transaction.get(playerRef);
            if (!snapshot.exists) throw new Error('プレイヤーデータが見つかりません。');
            const data = snapshot.data();
            transaction.update(playerRef, {
                boards: updateBoards(data.boards,recordedMode,recordedCharacter,reachedWave),
                latestWave: reachedWave,
                highestWave: Math.max(Number(data.highestWave) || 0, reachedWave),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
        });
    } catch (error) {
        waveResultSaved = false;
        console.error('WAVE記録の保存に失敗しました。', error);
    }
}

async function resetAllData() {
    if (!auth || !auth.currentUser || !db) throw new Error('ログイン情報を確認できません。');
    await flushCloudSave();
    const player = db.collection('players').doc(auth.currentUser.uid);
    await db.runTransaction(async transaction => {
        const snapshot = await transaction.get(cloudRef);
        if (!snapshot.exists || snapshot.data().revision !== cloudRevision) throw new Error('別端末で更新されています。先に同期してください。');
        transaction.set(cloudRef, cloudDocument(getDefaultData(), cloudRevision + 1));
        transaction.update(player, { highestWave: 0, latestWave: 0, attempts: 0, boards:defaultBoards(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
    });
    cloudReady = false;
    localStorage.removeItem(pendingSaveKey());
    localStorage.removeItem(getSaveKey());
    localStorage.removeItem('neonSurvivorData');
    localStorage.removeItem(getSaveKey() + '_checkpoint');
}

function openDeleteAccountModal() {
    if (!deleteAccountModal) return;
    deleteAccountPassword.value = '';
    setStatus(deleteAccountStatus, '');
    deleteAccountModal.classList.remove('hidden');
    setTimeout(() => deleteAccountPassword.focus(), 0);
}

function closeDeleteAccountModal() {
    if (!deleteAccountModal || btnConfirmDeleteAccount.disabled) return;
    deleteAccountModal.classList.add('hidden');
    deleteAccountPassword.value = '';
    setStatus(deleteAccountStatus, '');
}

async function deleteCurrentAccount() {
    if (!auth || !auth.currentUser || !db) {
        setStatus(deleteAccountStatus, 'ログイン情報を確認できません。', 'error');
        return;
    }

    const password = deleteAccountPassword.value;
    if (!password) {
        setStatus(deleteAccountStatus, '現在のパスワードを入力してください。', 'error');
        return;
    }

    const user = auth.currentUser;
    const username = currentUsername;
    const accountSaveKey = getSaveKey();
    const playerRef = db.collection('players').doc(user.uid);
    let playerDocumentDeleted = false;

    btnConfirmDeleteAccount.disabled = true;
    btnCancelDeleteAccount.disabled = true;
    setStatus(deleteAccountStatus, '本人確認後、アカウントを削除しています...');

    try {
        // アカウント削除は重要な操作なので、現在のパスワードでもう一度本人確認する
        const email = await usernameToInternalEmail(username);
        const credential = firebase.auth.EmailAuthProvider.credential(email, password);
        await user.reauthenticateWithCredential(credential);

        // ログイン中でないとFirestoreを削除できないため、ランキングを先に削除する
        await flushCloudSave();
        const batch = db.batch();
        batch.delete(db.collection('gameSaves').doc(user.uid));
        batch.delete(db.collection('developerSaves').doc(user.uid));
        batch.delete(playerRef);
        await batch.commit();
        cloudReady = false;
        localStorage.removeItem(pendingSaveKey());
        playerDocumentDeleted = true;
        await user.delete();

        localStorage.removeItem(accountSaveKey);
        localStorage.removeItem('neonSurvivorData');
    localStorage.removeItem(getSaveKey() + '_checkpoint');
        alert('アカウントとすべてのゲームデータを削除しました。');
        location.reload();
    } catch (error) {
        // ランキング削除後に認証アカウントの削除だけ失敗した場合は、
        // ログイン不能な状態を避けるため初期状態のプレイヤーデータを作り直す
        if (playerDocumentDeleted && auth.currentUser) {
            try {
                await createPlayerDocument(auth.currentUser, username);
            } catch (restoreError) {
                console.error('プレイヤーデータの復旧に失敗しました。', restoreError);
            }
        }
        setStatus(deleteAccountStatus, getAuthErrorMessage(error), 'error');
    } finally {
        btnConfirmDeleteAccount.disabled = false;
        btnCancelDeleteAccount.disabled = false;
        deleteAccountPassword.value = '';
    }
}

if (authForm) authForm.addEventListener('submit', event => {
    event.preventDefault();
    loginPlayer();
});
if (btnRegister) btnRegister.addEventListener('click', registerPlayer);
if (btnLogout) btnLogout.addEventListener('click', async () => {
    try {
        await flushCloudSave();
        if (auth) await auth.signOut();
    } catch (error) { alert('保存が完了していません。同期してからログアウトしてください。'); }
});
if (btnDeleteAccount) btnDeleteAccount.addEventListener('click', openDeleteAccountModal);
if (btnCancelDeleteAccount) btnCancelDeleteAccount.addEventListener('click', closeDeleteAccountModal);
if (btnConfirmDeleteAccount) btnConfirmDeleteAccount.addEventListener('click', deleteCurrentAccount);
if (deleteAccountPassword) deleteAccountPassword.addEventListener('keydown', event => {
    if (event.key === 'Enter') deleteCurrentAccount();
});
if (btnRanking) btnRanking.addEventListener('click', () => openRanking('home'));
if (btnAuthRanking) btnAuthRanking.addEventListener('click', () => openRanking('auth'));
if (btnBackRanking) btnBackRanking.addEventListener('click', () => {
    rankingScreen.classList.add('hidden');
    if (rankingReturnScreen === 'home' && auth && auth.currentUser) showHomeScreen();
    else showAuthScreen();
});

function setHomeHint(signedIn) {
    try {
        if (signedIn) localStorage.setItem('jorinbo-resume-home', '1');
        else localStorage.removeItem('jorinbo-resume-home');
    } catch (_) {}
}

function showRestoreError(error, canSwitchAccount) {
    const notice = document.getElementById('session-notice');
    notice.hidden = false;
    notice.classList.add('session-error');
    document.getElementById('session-message').textContent = getAuthErrorMessage(error);
    document.getElementById('session-actions').hidden = false;
    document.getElementById('session-switch').hidden = !canSwitchAccount;
}
document.getElementById('session-switch').addEventListener('click', async () => {
    try { await auth.signOut(); }
    catch (error) { showRestoreError(error, true); }
});

async function restorePlayerSession(user) {
    const generation = ++sessionGeneration;
    const uid = user?.uid || null;
    const changedAccount = observedUserId !== null && observedUserId !== uid;
    observedUserId = uid;
    clearTimeout(cloudTimer); cloudTimer = null;
    cloudReady = false; cloudWriting = null; cloudDirty = false; cloudConflict = false;
    isDeveloper = false;
    currentUsername = '';
    updateReleaseHistoryAccess(false);
    // Another tab may sign out or switch accounts while combat or a private dialog is open.
    if (changedAccount && !user && btnConfirmDeleteAccount.disabled) {
        // Let deleteCurrentAccount finish its local cleanup and navigation.
        setHomeHint(false);
        return;
    }
    if (changedAccount && (homeScreen.classList.contains('hidden') || document.querySelector('dialog[open], .account-modal:not(.hidden)'))) {
        setHomeHint(!!user);
        location.reload();
        return;
    }
    if (changedAccount || !user) homeScreen.dispatchEvent(new Event('home-account-changed'));
    if (!user) {
        setHomeHint(false);
        showAuthScreen();
        return;
    }

    // The home layout is visible while the save loads. Personal values are shown
    // only after checking the UID and role, and editing waits for cloud reconciliation.
    const notice = document.getElementById('session-notice');
    homeScreen.inert = true;
    homeScreen.setAttribute('aria-busy', 'true');
    homeScreen.setAttribute('data-awaiting-profile', '');
    authScreen.classList.add('hidden');
    rankingScreen.classList.add('hidden');
    homeScreen.classList.remove('hidden');
    document.documentElement.removeAttribute('data-resume-home');
    notice.classList.remove('session-error');
    document.getElementById('session-actions').hidden = true;
    document.getElementById('session-message').textContent = 'セーブデータを読み込み中…';
    notice.hidden = false;
    const stillCurrent = () => generation === sessionGeneration && auth.currentUser?.uid === uid;
    try {
        const playerRef = db.collection('players').doc(uid);
        let snapshot = await diagnosticTask('players 読み込み', () => playerRef.get());
        if (!stillCurrent()) return;
        if (!snapshot.exists && pendingRegistrationName) {
            await diagnosticTask('players 新規登録', () => createPlayerDocument(user, pendingRegistrationName));
            if (!stillCurrent()) return;
            snapshot = await playerRef.get();
            if (!stillCurrent()) return;
        }
        if (!snapshot.exists) throw new Error('プレイヤーデータが見つかりません。アカウントを確認してください。');
        isDeveloper = snapshot.data().isDeveloper === true;
        currentUsername = snapshot.data().username;
        pendingRegistrationName = '';
        if (currentUserName) currentUserName.textContent = currentUsername + (isDeveloper ? '（開発者・ランキング対象外）' : '');
        const hasAccountSave = localStorage.getItem(getSaveKey()) !== null;
        loadData();
        if (hasAccountSave) {
            showHomeScreen();
            homeScreen.removeAttribute('data-awaiting-profile');
        }
        await loadCloudData(user);
        if (!stillCurrent()) return;
        showHomeScreen();
        homeScreen.removeAttribute('data-awaiting-profile');
        homeScreen.removeAttribute('aria-busy');
        homeScreen.inert = false;
        notice.hidden = true;
        setHomeHint(true);
        setStatus(authStatus, '');
    } catch (error) {
        if (stillCurrent()) showRestoreError(error, true);
    }
}
if (isFirebaseConfigured && auth && db) {
    auth.onAuthStateChanged(restorePlayerSession, error => showRestoreError(error, false));
} else if (document.documentElement.hasAttribute('data-resume-home')) {
    showRestoreError(new Error('ログイン状態を確認できません。通信とFirebaseの接続設定を確認して再試行してください。'), false);
} else {
    showAuthScreen();
    setAuthButtonsDisabled(true);
    setStatus(authStatus, 'Firebaseの初期設定が必要です。FIREBASE_SETUP.mdの手順を進めてください。', 'error');
}

// ■■■ ゲーム内変数 ■■■
let currentWave = 1;
let waveTimeLeft = 60;
let enemiesRemaining = 0;
let sessionCoins = 0;
let isBossPhase = false;
let bossMaxHp = 0;
let isGameOver = false;

let playerMaxHp = 10;
let playerCurrentHp = 10;
let lastDamageTime = 0;

let bombCooldown = 30000; 
let lastBombTime = -30000;

let playerX = window.innerWidth / 2;
let playerY = window.innerHeight / 2;
let mouseX = playerX;
let mouseY = playerY;

let animationFrameId = null;
let lastShotTime = 0;
let windowTimerInterval = null;

const bossImages = ['boss1.png', 'boss2.png', 'boss3.png', 'boss4.png'];
const BOSS_TYPES = [
    { id: 'fire', name: '炎竜', awakened: '獄炎竜', hp: 1, speed: 0.85, bulletSpeed: 1, damage: 1.35, interval: 1, phaseSpeed: 1.25, detail: '高火力・連続火炎弾', reward: 8 },
    { id: 'ice', name: '氷竜', awakened: '氷晶竜', hp: 1.15, speed: 0.65, bulletSpeed: 1.2, damage: 1, interval: 1.1, phaseSpeed: 1.15, detail: '移動は遅いが氷槍が速い', reward: 9 },
    { id: 'forest', name: '森竜', awakened: '古樹竜', hp: 1.4, speed: 0.55, bulletSpeed: 0.8, damage: 1, interval: 1.15, phaseSpeed: 1.15, detail: '高HP・曲がる種子弾', reward: 11 },
    { id: 'dark', name: '闇竜', awakened: '深淵竜', hp: 0.85, speed: 1.05, bulletSpeed: 1.1, damage: 1, interval: 0.95, phaseSpeed: 1.25, detail: '低HP・高速移動・らせん弾', reward: 8 },
    ...EXTRA_BOSSES
];
function getBossType(boss) { return BOSS_TYPES[boss.bossImageIndex] || BOSS_TYPES[0]; }
function resetBossArena() {
    gameArea.classList.remove(...BOSS_TYPES.map(b=>'arena-'+b.id), 'arena-awakened');
}
function updateBossArena(boss) {
    resetBossArena();
    gameArea.classList.add('arena-' + getBossType(boss).id);
    if (boss.bossPhase === 2) gameArea.classList.add('arena-awakened');
    worldBossTheme(boss);
}
function updateBossIdentity(boss) {
    const info = getBossType(boss);
    updateBossArena(boss);
    bossHud.querySelector('.boss-name').textContent = boss.bossPhase === 2 ? info.awakened : info.name;
    document.getElementById('boss-phase').textContent = 'BOSS · 第' + boss.bossPhase + '形態';
    document.getElementById('boss-trait').textContent = info.detail;
}


let enemies = [];
let bullets = [];
let hearts = [];
let enemyBullets = [];
let involuteBullets = []; 
let bossAttackTimers = [];

updateCoinDisplays();
if(gameData.name && usernameInput) usernameInput.value = gameData.name;

function getArenaSize() {
    return worldBounds();
}
function clampPlayerPosition() {
    const { width, height } = getArenaSize();
    const margin = Math.min(30, width / 2, height / 2);
    playerX = Math.max(margin, Math.min(width - margin, playerX));
    playerY = Math.max(margin, Math.min(height - margin, playerY));
    mouseX = Math.max(margin, Math.min(width - margin, mouseX));
    mouseY = Math.max(margin, Math.min(height - margin, mouseY));
}
let movementPointerId = null;
let lastTouchX = 0;
let lastTouchY = 0;
function stopTouchMovement() {
    worldMouse = null;
    if (movementPointerId !== null && gameArea.hasPointerCapture(movementPointerId)) gameArea.releasePointerCapture(movementPointerId);
    movementPointerId = null;
    mouseX = playerX;
    mouseY = playerY;
}
gameArea.addEventListener('pointerdown', e => {
    if (!waveEventActive || isGameOver || isPaused) return;
    if (e.pointerType === 'mouse') {
        if (e.button === 2) {
            e.preventDefault();
            attemptSkill();
        }
        return;
    }
    if (movementPointerId !== null) return;
    document.body.classList.add('touch-controls');
    worldMouse = null;
    movementPointerId = e.pointerId;
    lastTouchX = e.clientX;
    lastTouchY = e.clientY;
    mouseX = playerX;
    mouseY = playerY;
    gameArea.setPointerCapture(e.pointerId);
    e.preventDefault();
});
gameArea.addEventListener('pointermove', e => {
    if (!waveEventActive || isGameOver || isPaused) return;
    if (e.pointerType === 'mouse') {
        const rect = gameArea.getBoundingClientRect();
        worldMouse = {x:e.clientX-rect.left,y:e.clientY-rect.top};
        worldPointerTarget();
    } else if (e.pointerId === movementPointerId) {
        // 相対移動なので指でキャラを隠さず、どこからでもドラッグできる。
        mouseX += (e.clientX - lastTouchX) * controlSettings.sensitivity;
        mouseY += (e.clientY - lastTouchY) * controlSettings.sensitivity;
        lastTouchX = e.clientX;
        lastTouchY = e.clientY;
        e.preventDefault();
    } else return;
    clampPlayerPosition();
});
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => gameArea.addEventListener(type, e => {
    if (e.pointerId === movementPointerId) {
        movementPointerId = null;
        mouseX = playerX;
        mouseY = playerY;
    }
}));
window.addEventListener('blur', stopTouchMovement);
window.addEventListener('resize', () => { stopTouchMovement(); clampPlayerPosition(); });
document.getElementById('btn-touch-skill').addEventListener('click', () => attemptSkill());

// 戦闘中のゲーム領域では右クリックメニューを表示しない。
// 発動はpointerdownだけで行い、contextmenuでの二重発動を防ぐ。
gameArea.addEventListener('contextmenu', e => {
    if (!isGameOver && waveEventActive) e.preventDefault();
});

function attemptSkill() {
    if (!waveEventActive || isGameOver || isPaused) return;
    const now = gameNow();
    if (now - lastBombTime >= getSkillCooldown()) {
        if (gameData.skills.equipped === 'sphere') {
            triggerInvoluteSphere();
        } else if (gameData.skills.equipped === 'bomb') {
            triggerBomb();
        } else if (gameData.skills.equipped === 'energy') {
            triggerHighEnergyCircle();
        } else if (gameData.skills.equipped === 'satellite') {
            triggerSatellite();
        }
        // Each skill supplies its own color and visual cue.
        trainingOnSkill();
        trialCount('skill');
        if(!challengeMode(gameMode) && !isDeveloper && gameData.journey.tutorial===1)completeTutorial();
        lastBombTime = now;
    }
}

// ■■■ メニュー操作 ■■■
async function startNewRun(mode = 'normal', hero=gameData.character) {
    if(!heroOwned(hero))return;
    void window.GameAudio?.unlock?.();
    if (startingRun || preflightPending || homeScreen.classList.contains('hidden')) return;
    preflightPending=true;
    try { if(!isDeveloper && !await confirmEquipmentReady(hero))return; } finally { preflightPending=false; }
    if (!challengeMode(mode) && readCheckpoint() && !confirm('新しい挑戦を始めると中断データが消えます。始めますか？')) return;
    if (mode === 'test' && (!isDeveloper || !developerTest)) return;
    if (cloudConflict) { alert('ホームの「同期」で最新データを読み込んでください。'); return; }
    if (isDeveloper) applyDeveloperPreset();
    if (mode === 'endless' && !gameData.endlessUnlocked) return;
    startingRun = true;
    const endlessButton = document.getElementById('btn-endless');
    endlessButton.disabled = true;
    btnBattle.disabled = true;
    const attemptSaved = await registerAttempt(mode);
    btnBattle.disabled = false;
    endlessButton.disabled = false;
    startingRun = false;
    if (!attemptSaved) return;
    gameMode=mode;expeditionStart(mode,hero);
    if(mode==='trial')gameData.character=hero;
    if(!challengeMode(mode)) localStorage.removeItem(getSaveKey() + '_checkpoint');

    if(usernameInput) gameData.name = usernameInput.value;
    saveData();

    homeScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    gameOverScreen.classList.add('hidden');
    gameClearScreen.classList.add('hidden');
    document.body.style.cursor = 'none';

    document.getElementById('btn-dev-stop').classList.toggle('hidden', !isDeveloper || mode !== 'test');
    currentWave = gameMode === 'test' && isDeveloper && developerTest ? developerTest.wave : gameMode === 'endless' ? NORMAL_WAVE_LIMIT + 1 : 1;
    sessionCoins = 0;
    beginRunRecord();
    resetRunUpgrades();
    runDifficulty = measureRunDifficulty();
    lastWaveEvent = null;
    waveResultSaved = false;
    lastBombTime = -30000;
    if(gameCoinsDisplay) gameCoinsDisplay.textContent = 0;
    
    const skillNames = { sphere: "インボリュート", bomb: "ボム", energy: "ハイエナジー", satellite: "サテライト" };
    if(gameSkillName) gameSkillName.textContent = skillNames[gameData.skills.equipped] || "SKILL";

    updateCharacterDisplay();
    playerMaxHp = getPlayerMaxHp(); 
    playerCurrentHp = playerMaxHp;
    updateHpDisplay();

    startWaveSequence();
}
btnBattle.addEventListener('click', () => startNewRun('normal'));
document.getElementById('btn-endless').addEventListener('click', () => startNewRun('endless'));

btnWeapon.addEventListener('click', () => openWeaponShop());
btnPlayer.addEventListener('click', () => openPlayerShop());
btnSkillShop.addEventListener('click', () => openSkillShop());

btnBackWeapon.addEventListener('click', () => { weaponShopScreen.classList.add('hidden'); homeScreen.classList.remove('hidden'); });
btnBackPlayer.addEventListener('click', () => { playerShopScreen.classList.add('hidden'); homeScreen.classList.remove('hidden'); });
btnBackSkill.addEventListener('click', () => { skillShopScreen.classList.add('hidden'); homeScreen.classList.remove('hidden'); });

btnReset.addEventListener('click', async () => {
    if(!confirm("【警告】\n装備・召喚結晶・強化・コイン・最高WAVE・直近WAVE・挑戦回数を全て0に戻し、エンドレス解放もリセットしますか？")) return;

    btnReset.disabled = true;
    try {
        await resetAllData();
        alert('ゲームデータとランキング記録をリセットしました。');
        location.reload();
    } catch (error) {
        btnReset.disabled = false;
        alert(`リセットできませんでした。\n${getAuthErrorMessage(error)}`);
    }
});

btnRetry.addEventListener('click', async () => {
    if(preflightPending||btnRetry.disabled)return;
    preflightPending=true;
    try{if(!isDeveloper&&!await confirmEquipmentReady())return;}finally{preflightPending=false;}
    btnRetry.disabled = true;
    const attemptSaved = await registerAttempt();
    btnRetry.disabled = false;
    if (!attemptSaved) return;

    if (isDeveloper) applyDeveloperPreset();
    expeditionStart(gameMode,gameData.character);
    gameOverScreen.classList.add('hidden');
    currentWave = gameMode === 'test' && isDeveloper && developerTest ? developerTest.wave : gameMode === 'endless' ? NORMAL_WAVE_LIMIT + 1 : 1;
    sessionCoins = 0;
    beginRunRecord();
    resetRunUpgrades();
    runDifficulty = measureRunDifficulty();
    lastWaveEvent = null;
    waveResultSaved = false;
    lastBombTime = -30000;
    gameCoinsDisplay.textContent = 0;
    document.body.style.cursor = 'none';
    
    updateCharacterDisplay();
    playerMaxHp = getPlayerMaxHp(); 
    playerCurrentHp = playerMaxHp;
    updateHpDisplay();
    startWaveSequence();
});

function returnToHomeAfterBattle() {
    clearTimeout(clearReturnTimer);
    clearReturnTimer = null;
    gameOverScreen?.classList.add('hidden');
    gameClearScreen?.classList.add('hidden');
    gameScreen.classList.add('hidden');
    waveModal.classList.add('hidden');
    waveShopScreen.classList.add('hidden');
    if (!auth?.currentUser) { showAuthScreen(); return; }
    showHomeScreen();
    // The result was already written locally by finalizeRun. The same save queue
    // can finish here even on slow connections, without delaying the home screen.
    flushCloudSave().catch(() => {});
}
btnReturnHome.addEventListener('click', returnToHomeAfterBattle);
btnClearHome.addEventListener('click', returnToHomeAfterBattle);

btnNextWave.addEventListener('click', () => {
    if (btnNextWave.disabled || evolutionPending || rewardPending || lastRewardWave !== currentWave || waveShopScreen.classList.contains('hidden')) return;
    waveShopScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    document.body.style.cursor = 'none';
    currentWave++;
    startWaveSequence();
});

// ■■■ ショップシステム ■■■
function renderWeaponItems(container) {
    container.innerHTML = '';
    createShopItem(container, "連射速度", "発射間隔短縮", "fireRate", "weapon");
    createShopItem(container, "攻撃力", "威力アップ", "damage", "weapon");
    createShopItem(container, "同時発射数", "弾数アップ", "count", "weapon");
    createShopItem(container, "弾サイズ", "巨大化", "bulletSize", "weapon");
}

function renderPlayerItems(container) {
    container.innerHTML = '';
    createShopItem(container, "移動速度", "スピードアップ", "speed", "player");
    createShopItem(container, "最大体力", "HP上限アップ", "maxHp", "player");
}

// ★スキルショップ
function renderSkillItems() {
    skillItemsContainer.innerHTML = '';
    const skillNames = { sphere: "インボリュート", bomb: "ボム", energy: "ハイエナジー", satellite: "サテライト" };
    currentEquipName.textContent = skillNames[gameData.skills.equipped];

    const skillList = [
        { id: 'sphere', name: 'インボリュート', cost: 0, desc: '回転する弾で広範囲攻撃' },
        { id: 'bomb', name: 'ボム', cost: 50, desc: '画面全体攻撃＆弾消し' },
        { id: 'energy', name: 'ハイエナジー', cost: 150, desc: '画面全体に広がる衝撃波' },
        { id: 'satellite', name: 'サテライト', cost: 300, desc: '宇宙からの自動狙撃' }
    ];

    skillList.forEach(skill => {
        const isOwned = gameData.skills.owned.includes(skill.id);
        const isEquipped = gameData.skills.equipped === skill.id;
        const level = gameData.skills.levels[skill.id] || 1;
        const upgradeCost = Math.floor(1 + (level * level * 2));

        const itemDiv = document.createElement('div');
        itemDiv.classList.add('shop-item');
        
        let html = `<div class="skill-card-heading"><img class="skill-card-art" src="${gameAssetUrl(`skill_${skill.id}.png?v=1.9.2`)}" alt="" width="96" height="96" decoding="async"><div class="skill-card-copy"><h3>${skill.name}</h3><p>${skill.desc}</p></div></div>`;
        
        if (isOwned) {
            html += `<div class="lvl-display">Lv.${level}</div>`;
            if (isEquipped) {
                html += `<button class="equip-btn" disabled>装備中</button>`;
            } else {
                html += `<button class="equip-btn" id="equip-${skill.id}">装備する</button>`;
            }
            html += `<button class="buy-btn" id="upgrade-${skill.id}">強化 (${upgradeCost}G)</button>`;
            html += `<button class="item-reset-btn" id="reset-skill-${skill.id}">Lvリセット</button>`;
        } else {
            html += `<button class="buy-btn" id="buy-skill-${skill.id}">購入 (${skill.cost}G)</button>`;
        }
        
        itemDiv.innerHTML = html;
        skillItemsContainer.appendChild(itemDiv);

        if (!isOwned) {
            const buyBtn = itemDiv.querySelector(`#buy-skill-${skill.id}`);
            if (gameData.coins < skill.cost) buyBtn.disabled = true;
            buyBtn.addEventListener('click', () => {
                if (gameData.coins >= skill.cost) {
                    gameData.coins -= skill.cost;
                    gameData.skills.owned.push(skill.id);
                    saveData();
                    renderSkillItems();
                }
            });
        } else {
            if (!isEquipped) {
                const equipBtn = itemDiv.querySelector(`#equip-${skill.id}`);
                equipBtn.addEventListener('click', () => {
                    gameData.skills.equipped = skill.id;
                    saveData();
                    renderSkillItems();
                });
            }
            const upBtn = itemDiv.querySelector(`#upgrade-${skill.id}`);
            if (gameData.coins < upgradeCost) upBtn.disabled = true;
            upBtn.addEventListener('click', () => {
                if (gameData.coins >= upgradeCost) {
                    gameData.coins -= upgradeCost;
                    gameData.skills.levels[skill.id]++;
                    saveData();
                    renderSkillItems();
                }
            });
            const resetBtn = itemDiv.querySelector(`#reset-skill-${skill.id}`);
            if(level <= 1) {
                resetBtn.disabled = true;
                resetBtn.style.opacity = 0.3;
            }
            resetBtn.addEventListener('click', () => {
                if (level > 1) {
                    let refundAmount = 0;
                    for (let l = level - 1; l >= 1; l--) {
                        refundAmount += Math.floor(1 + (l * l * 2));
                    }
                    if(confirm(`${skill.name}をLv.1にリセットしますか？\n消費した ${refundAmount}G が戻ります。`)) {
                        gameData.coins += refundAmount;
                        gameData.skills.levels[skill.id] = 1;
                        saveData();
                        renderSkillItems();
                    }
                }
            });
        }
    });
}

// The phone embeds the same controls that desktop opens as separate screens.
function showHomePanel(panel) {
    const embedded = !!panel.closest('#mobile-home-pages');
    if (panel.tagName === 'DIALOG') {
        if (panel.open) return;
        if (embedded) panel.show();
        else panel.showModal();
    } else {
        if (!embedded) homeScreen.classList.add('hidden');
        panel.classList.remove('hidden');
    }
}

function openWeaponShop() {
    showHomePanel(weaponShopScreen);
    renderWeaponItems(weaponShopItemsContainer);
}

function openPlayerShop() {
    showHomePanel(playerShopScreen);
    renderPlayerItems(playerShopItemsContainer);
}

function openSkillShop() {
    showHomePanel(skillShopScreen);
    renderSkillItems();
}

function createShopItem(container, name, desc, key, shopType) {
    const level = gameData.upgrade[key] || 1;
    const cost = Math.floor(1 + (level * level * 2));

    const itemDiv = document.createElement('div');
    itemDiv.classList.add('shop-item', 'upgrade-card');
    itemDiv.dataset.upgrade = key;
    itemDiv.innerHTML = `
        <div class="upgrade-card-heading">
            <div class="upgrade-card-copy">
                <span class="lvl-display">Lv.${level}</span>
                <h3>${name}</h3><p>${desc}</p>
            </div>
        </div>
        <div class="upgrade-card-body">
            <p class="upgrade-comparison">${upgradeComparison(key, false)}</p>
            <div class="upgrade-card-actions">
                <button class="buy-btn" id="buy-${key}-${shopType}">強化 (${cost}G)</button>
                <button class="item-reset-btn" id="reset-${key}-${shopType}">Lvリセット</button>
            </div>
        </div>
    `;
    itemDiv.querySelector('.upgrade-card-heading').appendChild(createUpgradeIllustration(key));
    container.appendChild(itemDiv);

    const buyBtn = itemDiv.querySelector(`#buy-${key}-${shopType}`);
    if (gameData.coins < cost) {
        buyBtn.disabled = true;
        buyBtn.textContent = "資金不足";
    }
    buyBtn.addEventListener('click', () => {
        if (gameData.coins >= cost) {
            gameData.coins -= cost;
            gameData.upgrade[key]++;
            playSound();
            saveData();
            
            if(shopType === 'weapon') renderWeaponItems(container);
            else if(shopType === 'player') renderPlayerItems(container);
            
            if(key === 'maxHp') {
                playerMaxHp = getPlayerMaxHp();
                playerCurrentHp = playerMaxHp; 
                updateHpDisplay();
            }
        }
    });

    const resetBtn = itemDiv.querySelector(`#reset-${key}-${shopType}`);
    if(level <= 1) {
        resetBtn.disabled = true;
        resetBtn.style.opacity = 0.3;
    }
    resetBtn.addEventListener('click', () => {
        if (level > 1) {
            let refundAmount = 0;
            for (let l = level - 1; l >= 1; l--) {
                let paidCost = Math.floor(1 + (l * l * 2));
                refundAmount += paidCost;
            }
            if(confirm(`${name}をLv.1にリセットしますか？\n消費した ${refundAmount}G が戻ります。`)) {
                gameData.coins += refundAmount;
                gameData.upgrade[key] = 1;
                saveData();
                playSound();
                
                if(shopType === 'weapon') renderWeaponItems(container);
                else if(shopType === 'player') renderPlayerItems(container);

                if(key === 'maxHp') {
                    playerMaxHp = getPlayerMaxHp();
                    if(playerCurrentHp > playerMaxHp) playerCurrentHp = playerMaxHp;
                    updateHpDisplay();
                }
            }
        }
    });
}

function getPlayerStats() {
    let dmg = gameData.upgrade.damage || 1;
    let rate = gameData.upgrade.fireRate || 1;
    let spd = gameData.upgrade.speed || 1;
    let cnt = gameData.upgrade.count || 1;
    let sizeLevel = gameData.upgrade.bulletSize || 1;
    let bSize = 10 + (sizeLevel - 1) * 4;

    return {
        shotInterval: Math.max(50, Math.max(100, 1000 - (rate - 1) * 60) / (1 + (runUpgrades.fireRate || 0) * 0.1) / (1+personalTrainingBonus('rate')/100) / trainingFireRateMultiplier() / equipmentStats().fireRate / (getSelectedCharacter().cadence || 1)),
        damage: dmg * (1 + (runUpgrades.damage || 0) * 0.2) * getSelectedCharacter().damage * (1+personalTrainingBonus('damage')/100) * (1+.02*trainingLevel('rookie','a')) * equipmentStats().damage,
        moveSpeed: Math.min(1, (0.08 + (spd - 1) * 0.01) * (1 + (runUpgrades.speed || 0) * 0.1) * getSelectedCharacter().speed * (1+personalTrainingBonus('move')/100) * (1+.02*trainingLevel('rookie','c')) * equipmentStats().speed),
        bulletCount: cnt + (runUpgrades.count || 0) + (getSelectedCharacter().extra || 0),
        bulletSize: bSize * (1 + (runUpgrades.bulletSize || 0) * 0.2)
    };
}

// ■■■ ゲームループ関連 ■■■
function startWaveSequence() {
    battleImages.pause();
    if(challengeMode(gameMode)){launchWaveSequence();return;}
    chooseStageRoute(()=>chooseTrainingAdaptation(launchWaveSequence));
}
function launchWaveSequence() {
    resetBossArena();
    window.GameAudio?.scene("battle");
    stopWaveEvent();
    combatSessionActive = true;
    if (document.hidden) pauseGame();
    isGameOver = true;
    prepareWaveEvent();
    prepareWorldWave();
    isBossPhase = false;
    clearBossAttackTimers();
    if(bossAttackName) bossAttackName.textContent = '攻撃準備中...';
    
    enemies.forEach(e => e.worldNode.remove());
    bullets.forEach(b => releaseBulletElement(b.element));
    enemyBullets.forEach(b => b.element.remove());
    involuteBullets.forEach(b => b.element.remove());
    hearts.forEach(h => h.element.remove());
    enemies = [];
    bullets = [];
    enemyBullets = [];
    involuteBullets = [];
    hearts = [];
    
    waveDisplay.textContent = currentWave;
    waveTimeLeft = gameMode==='trial'?75:gameMode==='rush'?110:stageStats().time;
    timerText.textContent = waveTimeLeft;

    waveModal.classList.remove('hidden');
    waveTitle.textContent = gameMode==='trial'?currentTrial()[0]:gameMode==='rush'?'ボスラッシュ 第'+(expeditionRun.wins+1)+'戦':'WAVE '+currentWave;
    if(gameMode==='trial'){
        document.getElementById('wave-stage-name').textContent=CHARACTERS[expeditionRun.hero].name+'の腕試し';
        document.getElementById('wave-event-description').textContent=currentTrial()[4];
    }else if(gameMode==='rush'){
        document.getElementById('wave-stage-name').textContent=BOSS_TYPES[expeditionRun.lineup[expeditionRun.wins]].name;
        document.getElementById('wave-event-description').textContent='残りHPを引き継いで5体撃破';
    }
    
    waveIntroTimer = gameSetTimeout(() => {
        waveModal.classList.add('hidden');
        startBattle();
    }, 2000);
}

function startBattle() {
    const carriedHp=playerCurrentHp;
    heroResetCombat();
    trainingOnWaveStart();
    equipmentWaveStart();
    if(gameMode==='rush' && expeditionRun.wins){playerCurrentHp=Math.min(playerMaxHp,carriedHp);updateHpDisplay();}
    document.body.style.cursor = 'none';
    resetFrameClock();
    const arena = getArenaSize();
    playerX = mouseX = arena.width / 2;
    playerY = mouseY = arena.height / 2;
    updateWorldCamera();
    clampPlayerPosition();
    isGameOver = false;
    waveEventActive = true;
    combatSegmentStart = gameNow();
    waveDeadline = gameNow() + waveTimeLeft * 1000;
    nextBarrageTime = gameNow() + 2500;
    playSound("start");
    if(gameMode==='rush'){enemiesRemaining=0;spawnBoss();}
    else if(gameMode==='trial')startTrialBattle();
    else if (isDeveloper && gameMode === 'test' && developerTest?.bossOnly) {
        enemiesRemaining = 0;
        spawnBoss();
        if (developerTest.phase === 2) beginBossSecondPhase(enemies.find(e => e.type === 'boss'));
    } else spawnWaveEnemies();
    challengeHud(gameNow(),true);
    if (currentWaveEvent === 'treasure') spawnEnemy('treasure');

    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    gameLoop();
    
    clearInterval(windowTimerInterval);
    windowTimerInterval = setInterval(() => {
        if(isGameOver || isPaused) return;
        waveTimeLeft = Math.max(0, Math.ceil((waveDeadline - gameNow()) / 1000));
        timerText.textContent = waveTimeLeft;
        if (waveTimeLeft <= 0) gameOver("時間切れ");
    }, 1000);
}

function gameLoop() {
    if(!isPaused)tutorialTick();
    if (isGameOver) return;
    const now = gameNow();
    if (isPaused) { resetFrameClock(); animationFrameId = requestAnimationFrame(gameLoop); return; }
    const step = 1000 / 60;
    if (frameLastTime === null) frameAccumulator = step;
    else frameAccumulator += Math.max(0, Math.min(100, now - frameLastTime));
    frameLastTime = now;
    // 120Hz画面でも移動が倍速にならない。低FPSでは最大6ステップまで追いつく。
    let steps = 0;
    while (frameAccumulator + 0.0001 >= step && steps < 6) {
        frameAccumulator -= step;
        simulateCombatStep();
        steps++;
        if (isGameOver || !waveEventActive || isPaused) break;
    }
    if (!isGameOver) animationFrameId = requestAnimationFrame(gameLoop);
}

function simulateCombatStep() {
    if (isGameOver) return;
    if (isPaused) return;

    const oldPlayerX = playerX, oldPlayerY = playerY;
    const stats = getPlayerStats();

    if (!isNaN(mouseX) && !isNaN(mouseY)) {
        worldMovePlayer(stats.moveSpeed);
    }
    groundPlayerStep(oldPlayerX,oldPlayerY);
    clampPlayerPosition();
    updateEvolution(oldPlayerX,oldPlayerY);
    updateTrainingCombat(oldPlayerX, oldPlayerY);
    heroUpdateMotion(oldPlayerX,oldPlayerY);
    player.style.left = playerX + 'px';
    player.style.top = playerY + 'px';

    const now = gameNow();
    updateWaveEvent(now);
    if (now - lastShotTime > stats.shotInterval) {
        fireBullet(stats.damage, stats.bulletCount, stats.bulletSize);
        lastShotTime = now;
    }

    updateBombGauge(now);
    // Determine both ends of each enemy movement before testing this tick's shots.
    // Newly fired enemy shots start moving next tick, as before.
    const movingEnemyShots=enemyBullets.length;
    updateEnemies(oldPlayerX,oldPlayerY,true);
    tickTerrain(now);
    if(!waveEventActive||isGameOver)return;
    useAssist(now);
    if(!waveEventActive||isGameOver)return;
    updateBullets();
    if (!waveEventActive || isGameOver || isPaused) return;
    updateInvoluteBullets();
    if (!waveEventActive || isGameOver || isPaused) return;
    updateEnemyBullets(oldPlayerX,oldPlayerY,movingEnemyShots);
    if (!waveEventActive || isGameOver || isPaused) return;
    trialUpdate(now,playerX-oldPlayerX,playerY-oldPlayerY);
    if(!waveEventActive||isGameOver)return;
    challengeHud(now);
    applyEnemyContacts(oldPlayerX,oldPlayerY);
    if(isGameOver)return;
    updateHearts();
    updateWorldCamera();
    updateWorldEffects();

}

function triggerInvoluteSphere() {
    playSound("skill_sphere");
    skillCastVisual("sphere");
    const level = gameData.skills.levels.sphere;
    const sphereCount = 6 + (level - 1) * 2;
    const radiusPx=20*trainingSkillRadius();
    
    for (let i = 0; i < sphereCount; i++) {
        const el = document.createElement('div');
        el.classList.add('involute-bullet');
        el.style.width=el.style.height=radiusPx*2+'px';
        worldLayer.appendChild(el);
        let startAngle = (Math.PI * 2 / sphereCount) * i;
        involuteBullets.push({
            element: el, angle: startAngle, radius: 0, active: true, x:playerX, y:playerY, hitRadius:radiusPx
        });
    }
}

function triggerBomb() {
    playSound("skill_bomb");
    skillCastVisual("bomb");

    const level = gameData.skills.levels.bomb;
    const damage = (100 + (level - 1) * 50) * trainingSkillMultiplier();

    for (let i = enemies.length - 1; i >= 0; i--) {
        damageEnemy(enemies[i], damage);
    }
    enemyBullets.forEach(b => b.element.remove());
    enemyBullets = [];
}

// ★ハイエナジーサークル (画面全体)
function triggerHighEnergyCircle() {
    playSound("skill_energy");
    const level = gameData.skills.levels.energy;
    // 画面全体を覆うほど大きな半径にする
    const maxDim = Math.max(getArenaSize().width, getArenaSize().height);
    const radius = maxDim; 
    const damage = (20 + (level - 1) * 10) * trainingSkillMultiplier();

    skillCastVisual("energy");

    for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        // 画面内の敵すべてにヒット
        damageEnemy(e, damage);
    }
}

function triggerSatellite() {
    playSound("skill_satellite");
    skillCastVisual("satellite");
    const level = gameData.skills.levels.satellite;
    const beamCount = 2 + Math.floor(level / 2); 
    const damage = (30 + (level - 1) * 15) * trainingSkillMultiplier();

    if (enemies.length > 0) {
        for (let i = 0; i < beamCount; i++) {
            if (enemies.length === 0) break;
            const target = enemies[Math.floor(Math.random() * enemies.length)];
            
            const center=hitEnemyAim(target);
            skillSatelliteImpact(center.x,center.y);

            damageEnemy(target, damage);
        }
    }
}

function updateInvoluteBullets() {
    const expandSpeed = 5; 
    const rotationSpeed = 0.1;
    const maxRadius = 1000;

    for (let i = involuteBullets.length - 1; i >= 0; i--) {
        const b = involuteBullets[i];
        const x0=b.x??playerX,y0=b.y??playerY;
        b.radius += expandSpeed;
        b.angle += rotationSpeed;
        const bx = playerX + Math.cos(b.angle) * b.radius;
        const by = playerY + Math.sin(b.angle) * b.radius;
        b.x=bx;b.y=by;
        b.element.style.left = bx + 'px';
        b.element.style.top = by + 'px';

        if (b.radius > maxRadius) {
            b.element.remove();
            involuteBullets.splice(i, 1);
            continue;
        }

        for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (!e || !waveEventActive || isGameOver) break;
            if (hitDisk(hitEnemyPose(e),x0-(e.hitPrevX??e.x),y0-(e.hitPrevY??e.y),bx-e.x,by-e.y,b.hitRadius)) {
                damageEnemy(e, 5 * trainingSkillMultiplier()); 
                if (liteMode) continue;
                const hitEffect = document.createElement('div');
                hitEffect.style.position = 'absolute';
                hitEffect.style.left = e.x + 'px';
                hitEffect.style.top = e.y + 'px';
                hitEffect.style.width = '20px';
                hitEffect.style.height = '20px';
                hitEffect.style.background = '#fff';
                hitEffect.style.borderRadius = '50%';
                hitEffect.style.zIndex = '99';
                hitEffect.style.pointerEvents = 'none';
                worldLayer.appendChild(hitEffect);
                gameSetTimeout(() => hitEffect.remove(), 100);
            }
        }
    }
}

function updateBombGauge(now) {
    const button = document.getElementById('btn-touch-skill');
    const seconds = Math.max(0, Math.ceil((getSkillCooldown() - (now - lastBombTime)) / 1000));
    button.disabled = isGameOver || !waveEventActive || seconds > 0;
    button.textContent = seconds > 0 ? 'あと ' + seconds + '秒' : 'スキル発動';
    const elapsed = now - lastBombTime;
    let percentage = (elapsed / getSkillCooldown()) * 100;
    if (percentage > 100) percentage = 100;
    if (bombGaugeBar) {
        bombGaugeBar.style.width = `${percentage}%`;
        bombGaugeBar.style.background = percentage >= 100 ? '#ffff00' : 'linear-gradient(90deg, #00ffff, #0099ff)';
    }
}

function spawnWaveEnemies() {
    let count = stageStats().count;
    if (currentWaveEvent === 'barrage') count = Math.max(3, Math.ceil(count * 0.6));
    enemiesRemaining = count;
    if (enemyCountText) enemyCountText.textContent = enemiesRemaining;
    stagePendingEnemies = Array.from({length:count}, () => stageChooseEnemy());
    stageFillEnemies(true);
}

// 黄金スライム：画面内で距離を確保して出現し、周回しながら逃げる。
function getTreasureBounds() {
    const { width, height } = getArenaSize();
    const marginX = Math.min(35, width / 4);
    const marginY = Math.min(35, height / 4);
    return { left: marginX, right: width - marginX, top: marginY, bottom: height - marginY };
}

function getTreasureSpawnPosition() {
    const b = worldVisibleBounds(35);
    const corners = [
        { x: b.left, y: b.top }, { x: b.right, y: b.top },
        { x: b.right, y: b.bottom }, { x: b.left, y: b.bottom }
    ];
    const distance = p => Math.hypot(p.x - playerX, p.y - playerY);
    const farthest = corners.reduce((a, c) => distance(a) > distance(c) ? a : c);
    const minimumDistance = Math.min(320, distance(farthest) * 0.75);
    for (let i = 0; i < 80; i++) {
        const point = {
            x: b.left + Math.random() * (b.right - b.left),
            y: b.top + Math.random() * (b.bottom - b.top)
        };
        if (distance(point) >= minimumDistance) return point;
    }
    return farthest; // 狭い画面でも無限ループせず、最も遠い位置を選ぶ。
}

function getTreasureSpeed() {
    // 通常スライムのジャンプ中の3倍速・暴走倍率も含めて上回る。
    const fastest = Math.max((1.5 + Math.min(1.2, currentWave*.04))*3*1.16,
        (2.8 + Math.min(1.8, currentWave*.04))*1.2*1.16,
        ...STAGE_ENEMIES.map(e=>e.speed*stageStats().speed*1.2*(e.move==='charge'?1.8:1)),
        ...BOSS_TYPES.map(info=>info.speed*info.phaseSpeed*stageStats().speed));
    return fastest * 1.3 * 1.15;
}

function moveTreasure(e) {
    const b = getTreasureBounds();
    e.x = Math.max(b.left, Math.min(b.right, e.x));
    e.y = Math.max(b.top, Math.min(b.bottom, e.y));
    const insetX = (b.right - b.left) * 0.12;
    const insetY = (b.bottom - b.top) * 0.12;
    const points = [
        { x: b.left + insetX, y: b.top + insetY },
        { x: b.right - insetX, y: b.top + insetY },
        { x: b.right - insetX, y: b.bottom - insetY },
        { x: b.left + insetX, y: b.bottom - insetY }
    ];
    if (e.patrolIndex == null) {
        e.patrolIndex = Math.floor(Math.random() * points.length);
        e.patrolDirection = Math.random() < 0.5 ? -1 : 1;
        e.escapeAngle = Math.random() * Math.PI * 2;
    }
    let target = points[e.patrolIndex];
    if (Math.hypot(target.x - e.x, target.y - e.y) < Math.max(30, e.speed * 2)) {
        e.patrolIndex = (e.patrolIndex + e.patrolDirection + points.length) % points.length;
        target = points[e.patrolIndex];
    }
    const distance = Math.hypot(e.x - playerX, e.y - playerY);
    const dangerRadius = Math.min(240, Math.min(b.right - b.left, b.bottom - b.top) * 0.65);
    const fleeWeight = Math.max(0, 1 - distance / dangerRadius) * 4;
    // 壁の外へ向かう候補を除外するため、角でも停止せず横へ逃げられる。
    const step = Math.min(e.speed, (b.right - b.left) / 8, (b.bottom - b.top) / 8);
    let best = null;
    for (let i = 0; i < 32; i++) {
        const angle = i * Math.PI * 2 / 32;
        const x = e.x + Math.cos(angle) * step;
        const y = e.y + Math.sin(angle) * step;
        if (x < b.left || x > b.right || y < b.top || y > b.bottom) continue;
        const score = -Math.hypot(target.x - x, target.y - y)
            + fleeWeight * Math.hypot(x - playerX, y - playerY)
            + Math.cos(angle - e.escapeAngle) * step * 0.6;
        if (!best || score > best.score) best = { x, y, angle, score };
    }
    if (best) {
        e.x = best.x;
        e.y = best.y;
        e.escapeAngle = best.angle;
    }
    groundEnemyStep(e);
    e.x=Math.max(b.left,Math.min(b.right,e.x));e.y=Math.max(b.top,Math.min(b.bottom,e.y));
    positionEnemy(e);
}

// Bearing uses world movement, including retreat and orbit. A stopped enemy keeps
// its last direction. Sprite sheets load once per group; the original art covers the first load.
const foeArtLoads = new Map();
function foeArtKey(enemy) {
    return enemy.type==='boss' ? 'boss/'+enemy.bossImageIndex+'/'+enemy.bossPhase
        : 'mob/'+(enemy.type==='treasure'?'minion':enemy.type);
}
function paintFoeTurn(enemy,key,entry) {
    if (foeArtKey(enemy)!==key) return;
    const [file,row,rows]=entry;
    if(enemy.turnArtKey===key && enemy.renderedBearing===enemy.bearing) return;
    enemy.turnArtKey=key;
    enemy.renderedBearing=enemy.bearing;
    const css=enemy.element.style;
    css.backgroundImage=battleImages.get(file).background;
    css.backgroundSize='800% '+rows*100+'%';
    css.backgroundRepeat='no-repeat';
    css.backgroundPosition=(enemy.bearing*100/7)+'% '+(rows>1?row*100/(rows-1):0)+'%';
    if (enemy.type==='boss') enemy.renderedBossPhase=enemy.bossPhase;
    else alignEnemyHpMeter(enemy);
    enemySpatialVersion++;
}
function updateFoeBearing(enemy) {
    const initial=enemy.facingX===undefined;
    const sign=enemy.type==='treasure'?-1:1;
    const dx=initial?(playerX-enemy.x)*sign:enemy.x-enemy.facingX;
    const dy=initial?(playerY-enemy.y)*sign:enemy.y-enemy.facingY;
    enemy.facingX=enemy.x;enemy.facingY=enemy.y;
    if (initial) enemy.bearing=heroDirection(dx,dy);
    else if (dx*dx+dy*dy>.0025) {
        const a=Math.atan2(dx,dy)-enemy.bearing*Math.PI/4;
        if (Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))>Math.PI/8+.075) enemy.bearing=heroDirection(dx,dy);
    }
    const key=foeArtKey(enemy),entry=FOE_TURNS[key];
    if (!entry || (enemy.turnArtKey===key && enemy.renderedBearing===enemy.bearing)) return;
    const file=entry[0];
    const art = battleImages.get(file);
    if (art.ready) {
        paintFoeTurn(enemy, key, entry);
        return;
    }
    let load=foeArtLoads.get(file);
    if (!load) {
        const image=new Image();
        load={image,ready:false,waiting:new Set()};foeArtLoads.set(file,load);
        image.onload=()=>{
            load.ready=true;
            for (const e of load.waiting) {
                const k=foeArtKey(e),v=FOE_TURNS[k];
                if (enemies.includes(e) && v?.[0]===file) paintFoeTurn(e,k,v);
            }
            load.waiting.clear();
        };
        image.onerror=()=>{load.failed=true;load.waiting.clear();};
        image.src=art.src;
    }
    if (load.ready) paintFoeTurn(enemy,key,entry);
    else if (!load.failed) load.waiting.add(enemy);
}
function positionEnemy(enemy) {
    updateFoeBearing(enemy);
    enemy.worldNode.style.left = enemy.x + 'px';
    enemy.worldNode.style.top = enemy.y + 'px';
}

function createEnemyHpMeter(name) {
    const hpFrame = document.createElement('div');
    const hpFill = document.createElement('span');
    const hpLabel = document.createElement('span');
    hpFrame.className = 'mini-hp-bar';
    hpFrame.setAttribute('role', 'meter');
    hpFrame.setAttribute('aria-label', name + 'のHP');
    hpFrame.setAttribute('aria-valuemin', '0');
    hpFill.className = 'health-fill';
    hpLabel.className = 'mini-hp-value health-number';
    hpFrame.append(hpFill, hpLabel);
    return {hpFrame, hpFill, hpLabel};
}

function alignEnemyHpMeter(enemy) {
    // The collision outline already accounts for transparent padding and the slime's jump.
    enemy.hpFrame.style.top = (hitEnemyPose(enemy).t - 3) + 'px';
}

function spawnEnemy(type) {
    const el = document.createElement('div');
    el.classList.add('enemy');
    let {x:ex,y:ey} = worldSpawnPosition();

    let hp, speed, coinDrop, jumpOffset;
    let bossImageIndex = null;
    
    const archetype = STAGE_ENEMY_MAP[type];
    if (archetype) {
        el.classList.add('enemy-expanded');
        stageSetSprite(el, archetype.atlas);
        hp = (3 + currentWave * 1.5) * archetype.hp;
        speed = archetype.speed * stageStats().speed;
        coinDrop = 1 + archetype.tier * 2 + Math.floor(currentWave / 10);
        jumpOffset = 0;
    } else if (type === 'minion') {
        el.classList.add('enemy-minion');
        hp = 2 + Math.floor(currentWave * 1.5);
        speed = 1.5 + Math.min(1.2, currentWave * 0.04);
        coinDrop = Math.floor(Math.random() * 2); 
        jumpOffset = Math.floor(Math.random() * 60);
    } else if (type === 'shooter') {
        el.classList.add('enemy-shooter');
        hp = 3 + Math.floor(currentWave * 1.2);
        speed = 1.2;
        coinDrop = Math.floor(Math.random() * 3) + 1; 
        jumpOffset = 0;
    } else if (type === 'golem') {
        el.classList.add('enemy-golem');
        hp = 15 + (currentWave * 5);
        speed = 0.6;
        coinDrop = Math.floor(Math.random() * 4) + 1;
        jumpOffset = 0;
    } else if (type === 'rusher') {
        el.classList.add('enemy-rusher');
        hp = Math.max(1, Math.floor((2 + currentWave * 1.5) * 0.7));
        speed = (2.8 + Math.min(1.8, currentWave * 0.04)) * 1.2;
        coinDrop = 3;
        jumpOffset = 0;
    } else if (type === 'treasure') {
        el.classList.add('enemy-minion', 'enemy-treasure');
        hp = 5 + currentWave * 2;
        speed = getTreasureSpeed();
        coinDrop = 30 + currentWave * 5;
        jumpOffset = 0;
        const position = getTreasureSpawnPosition();
        ex = position.x;
        ey = position.y;
    } else { // boss
        el.classList.add('enemy-boss');
        let imgIndex = stageBossIndex();
        if (isDeveloper && gameMode === 'test' && developerTest?.boss !== 'random') {
            const selected = BOSS_TYPES.findIndex(info => info.id === developerTest?.boss);
            if (selected >= 0) imgIndex = selected;
        }
        bossImageIndex = imgIndex;
        const info = BOSS_TYPES[imgIndex];
        if (info.atlas != null) stageSetSprite(el, info.atlas, true);
        else el.style.backgroundImage = `url('${bossImages[imgIndex]}?v=dragons-1')`;
        hp = gameMode==='rush' ? Math.round((34+18*expeditionRun.wins)*info.hp) : Math.round((50 + currentWave * 30) * info.hp * stageStats().hp);
        speed = info.speed * stageStats().speed;
        coinDrop = info.reward + Math.floor(currentWave * 1.5);
        jumpOffset = 0;
    }
    
    const strengthTier = STAGE_ENEMY_MAP[type]?.tier || equipmentEnemyTier(type);
    if (type !== 'boss' && type !== 'treasure') {
        hp = Math.ceil(hp * [0,1,1.35,1.75,2.2,2.8][strengthTier] * stageStats().hp);
        speed *= [0,1,1.05,1.1,1.15,1.2][strengthTier];
        coinDrop=ENEMY_TIERS[strengthTier].coins*(archetype?.rare?2:1);
        el.classList.add('enemy-tier-'+strengthTier);
        if(archetype?.rare)el.classList.add('enemy-crystal-rare');
    }

    if (currentWaveEvent === 'rage') speed *= 1.3;
    hp = battleEnemyHp(hp);
    const isBoss = type === 'boss';
    if (isBoss) bossMaxHp = hp;
    const worldNode = isBoss ? el : document.createElement('div');
    const meter = isBoss ? bossHpMeter : createEnemyHpMeter(archetype?.name || (type === 'treasure' ? '黄金スライム' : '敵'));
    const enemy = {
        element: el, worldNode, ...meter, strengthTier: strengthTier,
        archetype, spawnedAt:gameNow(), motionSeed:Math.random()*Math.PI*2, orbitDirection:Math.random()<.5?-1:1,
        x: ex, y: ey, hp: hp, maxHp: hp, type: type, speed: speed, coinDrop: coinDrop,
        jumpTimer: jumpOffset,
        lastAttackTime: gameNow(),
        lastBossPattern: null,
        bossImageIndex: bossImageIndex,
        bossPhase: 1,
        renderedBossPhase: 1,
        phase2Type: null,
        transformingUntil: 0,
        expiresAt: type === 'treasure' ? gameNow() + 15000 : null
    };
    if (isBoss) {
        updateBossIdentity(enemy);
        updateBossHpBar(hp);
    } else {
        // One world position for both nodes. Only the artwork receives scale, glow or tint.
        worldNode.className = 'enemy-anchor';
        worldNode.append(el, enemy.hpFrame);
        alignEnemyHpMeter(enemy);
        renderHealthMeter(enemy, hp, hp);
    }
    positionEnemy(enemy);
    worldLayer.appendChild(worldNode);
    enemies.push(enemy);
    enemySpatialVersion++;
    recordEncounter(enemy);
}

function fireBullet(damage, count, size) { heroFire(damage,count,size); }

function enemyFireBullet(enemy) {
    if (enemyBullets.length >= 180) return;
    const el = document.createElement('div');
    const speed = 30 + (currentWave * 1);
    el.classList.add('enemy-bullet');
    el.style.left = enemy.x + 'px';
    el.style.top = enemy.y + 'px';
    worldLayer.appendChild(el);

    const angle = Math.atan2(playerY - enemy.y, playerX - enemy.x);
    const vx = Math.cos(angle) * 5;
    const vy = Math.sin(angle) * 5;

    enemyBullets.push({ element: el, x: enemy.x, y: enemy.y, vx: vx, vy: vy, source:enemyShotLabel(enemy,'aim'), hitRadius:6, damage: Math.ceil(2 * stageStats().damage) * (1 + ((enemy.strengthTier || 1)-1)*.2) });
}

function golemFireBullet(enemy) {
    if (enemyBullets.length >= 180) return;
    const el = document.createElement('div');
    el.classList.add('enemy-bullet');
    el.style.width = '60px';
    el.style.height = '60px';
    el.style.backgroundColor = '#555';
    el.style.boxShadow = '0 0 10px #aaa';
    el.style.left = enemy.x + 'px';
    el.style.top = enemy.y + 'px';
    worldLayer.appendChild(el);

    const angle = Math.atan2(playerY - enemy.y, playerX - enemy.x);
    const vx = Math.cos(angle) * 4;
    const vy = Math.sin(angle) * 4;

    enemyBullets.push({ element: el, x: enemy.x, y: enemy.y, vx: vx, vy: vy, source:enemyShotLabel(enemy,'heavy'), hitRadius:30, damage: Math.ceil(3 * stageStats().damage) * (1 + ((enemy.strengthTier || 1)-1)*.2) });
}

// ■■■ ボスのランダム攻撃 ■■■
function getBossAttackStats(boss) {
    const info = getBossType(boss);
    return {
        speed: Math.min(6.2, 3.5 + bossAttackWave(boss) * 0.13) * (boss?.bossPhase === 2 ? 1.15 : 1) * info.bulletSpeed,
        damage: Math.ceil((2 + (bossAttackWave(boss) - 1) * .105) * info.damage * routeMultipliers().damage)
    };
}

function isBossAlive(boss) {
    return !isGameOver && isBossPhase && enemies.includes(boss);
}

function clearBossAttackTimers() {
    clearBossWarnings();
    bossAttackTimers.forEach(timerId => cancelGameTimer(timerId));
    bossAttackTimers = [];
}

function scheduleBossAttack(boss, callback, delay) {
    if (boss.rehearsal) { boss.rehearsal.schedule(callback,delay); return; }
    const source = boss.attackSource;
    const phase = boss.bossPhase;
    const timerId = gameSetTimeout(() => {
        bossAttackTimers = bossAttackTimers.filter(id => id !== timerId);
        if (isBossAlive(boss) && boss.bossPhase === phase && gameNow() >= boss.transformingUntil) {
            const previous = boss.attackSource; boss.attackSource = source;
            try { callback(); } finally { boss.attackSource = previous; }
        }
    }, delay);
    bossAttackTimers.push(timerId);
}

function showBossAttackName(name) {
    if (!bossAttackName) return;
    bossAttackName.textContent = name;
    bossAttackName.classList.remove('is-changing');
    void bossAttackName.offsetWidth;
    bossAttackName.classList.add('is-changing');
}

function createBossBullet(boss, angle, speed, damage, options = {}) {
    if (boss.rehearsal) { boss.rehearsal.shoot(angle,speed,options); return; }
    if (enemyBullets.length >= 200) return;
    if (!isBossAlive(boss) || gameNow() < boss.transformingUntil) return;

    const el = document.createElement('div');
    const size = options.size || 24;
    el.classList.add('boss-fire');
    if (options.className) el.classList.add(options.className);
    el.classList.add('boss-bullet-' + getBossType(boss).id);
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.left = boss.x + 'px';
    el.style.top = boss.y + 'px';
    worldLayer.appendChild(el);

    enemyBullets.push({
        element: el,
        source: boss.attackSource || battleEnemyName(boss)+'の弾',
        x: boss.x,
        y: boss.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        damage: damage,
        curve: options.curve || 0,
        hitRadius: size / 2,
        createdAt: gameNow(),
        lifetime: options.lifetime || 7000
    });
}

// 1. プレイヤー方向を中心に広げる扇状攻撃
function bossAttackFan(boss) {
    const stats = getBossAttackStats(boss);
    const baseAngle = (boss.telegraphAngle ?? bossAimAngle(boss));
    const count = Math.min(13, 7 + Math.floor(bossAttackWave(boss) / 3));
    const spread = 1.45;

    for (let i = 0; i < count; i++) {
        const offset = count === 1 ? 0 : -spread / 2 + (spread / (count - 1)) * i;
        createBossBullet(boss, baseAngle + offset, stats.speed, stats.damage, {
            className: 'boss-fire-fan',
            size: 22
        });
    }
}

// 2. ボスを中心に360度へ放つ円形攻撃
function bossAttackCircle(boss) {
    const stats = getBossAttackStats(boss);
    const count = Math.min(24, 12 + Math.floor(bossAttackWave(boss) / 2));
    const startAngle = Math.random() * Math.PI * 2;

    for (let i = 0; i < count; i++) {
        const angle = startAngle + (Math.PI * 2 / count) * i;
        createBossBullet(boss, angle, stats.speed * 0.78, stats.damage, {
            className: 'boss-fire-circle',
            size: 20
        });
    }
}

// 3. 時間差で角度を回しながら撃つ二重らせん攻撃
function bossAttackSpiral(boss) {
    const stats = getBossAttackStats(boss);
    const steps = Math.min(18, 10 + Math.floor(bossAttackWave(boss) / 2));
    const stepDelay = Math.max(70, 115 - bossAttackWave(boss) * 2);
    const startAngle = Math.random() * Math.PI * 2;

    for (let i = 0; i < steps; i++) {
        scheduleBossAttack(boss, () => {
            const angle = startAngle + i * 0.43;
            createBossBullet(boss, angle, stats.speed * 0.88, stats.damage, {
                className: 'boss-fire-spiral',
                size: 18,
                curve: 0.004
            });
            createBossBullet(boss, angle + Math.PI, stats.speed * 0.88, stats.damage, {
                className: 'boss-fire-spiral',
                size: 18,
                curve: -0.004
            });
        }, i * stepDelay);
    }
}

// 4. 発射するたびに向きが変わる回転十字攻撃
function bossAttackRotatingCross(boss) {
    const stats = getBossAttackStats(boss);
    const volleys = bossAttackWave(boss) >= 10 ? 4 : 3;
    const startAngle = Math.random() * Math.PI * 2;

    for (let volley = 0; volley < volleys; volley++) {
        scheduleBossAttack(boss, () => {
            for (let arm = 0; arm < 4; arm++) {
                const angle = startAngle + volley * 0.24 + arm * (Math.PI / 2);
                createBossBullet(boss, angle, stats.speed * 0.95, stats.damage, {
                    className: 'boss-fire-cross',
                    size: 22
                });
            }
        }, volley * 180);
    }
}

// 5. プレイヤーの現在位置を狙い直す3方向×3連射
function bossAttackTripleAim(boss) {
    const stats = getBossAttackStats(boss);

    for (let volley = 0; volley < 3; volley++) {
        scheduleBossAttack(boss, () => {
            const baseAngle = (boss.telegraphAngle ?? bossAimAngle(boss));
            [-0.16, 0, 0.16].forEach(offset => {
                createBossBullet(boss, baseAngle + offset, stats.speed * 1.15, stats.damage, {
                    className: 'boss-fire-aim',
                    size: 19
                });
            });
        }, volley * 250);
    }
}

// 第2形態は同じボスの残りHPで戦う。大ダメージでも一度は変身する。
function beginBossSecondPhase(boss) {
    if (!isBossAlive(boss) || boss.bossPhase === 2) return;
    clearBossAttackTimers();
    enemyBullets.forEach(b => b.element.remove());
    enemyBullets = [];
    boss.bossPhase = 2;
    enemySpatialVersion++;
    recordEncounter(boss);
    window.GameAudio?.scene("awakened");
    playSound("warning");
    boss.phase2Type = getBossType(boss).id;
    boss.transformingUntil = gameNow() + 1500;
    boss.lastAttackTime = boss.transformingUntil;
    boss.lastBossPattern = null;
    boss.speed *= getBossType(boss).phaseSpeed;
    boss.turnArtKey=null;
    // A loaded turn sheet contains both phases. Fetch the static pose only as a fallback.
    updateFoeBearing(boss);
    if (!boss.turnArtKey && getBossType(boss).atlas != null) {
        stageSetSprite(boss.element, getBossType(boss).atlas, true, 2);
        boss.renderedBossPhase=2;
    } else if (!boss.turnArtKey) {
        const phaseImage = new Image();
        phaseImage.onload = () => {
            if (!isBossAlive(boss) || boss.turnArtKey===foeArtKey(boss)) return;
            boss.element.style.backgroundImage = `url('boss${boss.bossImageIndex + 1}_phase2.png?v=dragons-1')`;
            boss.renderedBossPhase=2;enemySpatialVersion++;
        };
        phaseImage.src = `boss${boss.bossImageIndex + 1}_phase2.png?v=dragons-1`;
    }
    boss.element.classList.add('boss-phase2', 'boss-phase2-' + boss.phase2Type, 'boss-transforming');
    if (bossHud) bossHud.classList.add('boss-hud-phase2');
    updateBossIdentity(boss);
    showBossAttackName('覚醒中…！');
    worldBanner('AWAKENING',getBossType(boss).awakened);
    worldPulse(boss.x,boss.y,ARENA_THEMES[worldTheme].color,240);
}

function bossAttackDoubleCircle(boss) {
    const stats = getBossAttackStats(boss);
    const count = Math.min(24, 12 + Math.floor(bossAttackWave(boss) / 2));
    const start = Math.random() * Math.PI * 2;
    for (let volley = 0; volley < 2; volley++) {
        scheduleBossAttack(boss, () => {
            for (let i = 0; i < count; i++) {
                createBossBullet(boss, start + (i + volley * 0.5) * Math.PI * 2 / count,
                    stats.speed * 0.78, stats.damage, { size: 18 });
            }
        }, volley * 450);
    }
}

function bossAttackAwakenedSpiral(boss) {
    const stats = getBossAttackStats(boss);
    const start = Math.random() * Math.PI * 2;
    const steps = Math.min(18, 10 + Math.floor(bossAttackWave(boss) / 2));
    for (let i = 0; i < steps; i++) {
        scheduleBossAttack(boss, () => {
            for (let arm = 0; arm < 3; arm++) {
                createBossBullet(boss, start + i * 0.38 + arm * Math.PI * 2 / 3,
                    stats.speed * 0.85, stats.damage, { size: 16, curve: 0.003 });
            }
        }, i * 90);
    }
}

// 属性専用攻撃。時間差発射は既存のタイマー管理で中断できる。
function bossAttackFlameBreath(boss) {
    const stats = getBossAttackStats(boss);
    const angle = (boss.telegraphAngle ?? bossAimAngle(boss));
    const volleys = boss.bossPhase === 2 ? 5 : 3;
    for (let i = 0; i < volleys; i++) scheduleBossAttack(boss, () => {
        for (let j = -2; j <= 2; j++) createBossBullet(boss, angle + j * 0.15,
            stats.speed * (0.85 + i * 0.06), stats.damage, { size: 22 });
    }, i * 220);
}
function bossAttackIceLances(boss) {
    const stats = getBossAttackStats(boss);
    // 初弾の狙いを固定。弾の間に逃げ道を残す。
    const angle = (boss.telegraphAngle ?? bossAimAngle(boss));
    const volleys = boss.bossPhase === 2 ? 4 : 2;
    for (let i = 0; i < volleys; i++) scheduleBossAttack(boss, () => {
        [-0.42, 0, 0.42].forEach(offset => createBossBullet(boss, angle + offset,
            stats.speed * 1.2, stats.damage, { size: 16 }));
    }, i * 300);
}
function bossAttackVineSeeds(boss) {
    const stats = getBossAttackStats(boss);
    const count = boss.bossPhase === 2 ? 16 : 12;
    const angle = Math.random() * Math.PI * 2;
    const rounds = boss.bossPhase === 2 ? 2 : 1;
    for (let round = 0; round < rounds; round++) scheduleBossAttack(boss, () => {
        for (let i = 0; i < count; i++) createBossBullet(boss,
            angle + (i + round * 0.5) * Math.PI * 2 / count,
            stats.speed, stats.damage, { size: 18, curve: (i % 2 ? 1 : -1) * 0.008, lifetime: 5500 });
    }, round * 550);
}
function getBossPatterns(boss) {
    if (getBossType(boss).atlas != null) return stageBossPatterns(boss);
    const phase2 = boss.bossPhase === 2;
    const circle = phase2 ? bossAttackDoubleCircle : bossAttackCircle;
    const spiral = phase2 ? bossAttackAwakenedSpiral : bossAttackSpiral;
    const pools = {
        fire: [
            ['breath', '連続火炎ブレス', bossAttackFlameBreath], ['fan', '爆炎扇状弾', bossAttackFan],
            ['circle', '火炎リング', circle], ['aim', '火炎3連射', bossAttackTripleAim], ['cross', '回転火炎弾', bossAttackRotatingCross]
        ],
        ice: [
            ['lances', '氷槍連射', bossAttackIceLances], ['cross', '回転氷晶', bossAttackRotatingCross],
            ['circle', '氷のリング', circle], ['fan', '氷片拡散', bossAttackFan], ['aim', '追撃氷弾', bossAttackTripleAim]
        ],
        forest: [
            ['seeds', '蔓の種子弾', bossAttackVineSeeds], ['circle', '種子リング', circle],
            ['fan', '葉刃拡散', bossAttackFan], ['spiral', '蔓のらせん', spiral], ['cross', '回転葉刃', bossAttackRotatingCross]
        ],
        dark: [
            ['spiral', '闇のらせん', spiral], ['aim', '影の追撃', bossAttackTripleAim],
            ['cross', '回転暗黒弾', bossAttackRotatingCross], ['circle', '暗黒リング', circle], ['fan', '闇刃拡散', bossAttackFan]
        ]
    };
    return pools[getBossType(boss).id].slice(0, bossAttackWave(boss) >= 3 ? 5 : 4)
        .map(([id, name, run]) => ({ id, name: (phase2 ? '覚醒・' : '') + name, run }));
}
function bossFireAttack(boss) {
    if (!isBossAlive(boss) || gameNow() < boss.transformingUntil || gameNow() < (boss.warningUntil || 0)) return;
    const patterns = getBossPatterns(boss).filter(pattern => pattern.id !== boss.lastBossPattern);
    const selected = patterns[Math.floor(Math.random() * patterns.length)];
    boss.attackSource = battleEnemyName(boss)+'の'+selected.name;
    boss.lastBossPattern = selected.id;
    showBossAttackName(selected.name);
    // 一発ごとではなく攻撃パターンの開始時に鳴らす。
    playSound('boss_' + ({ring:'circle',vortex:'spiral'}[selected.id] || selected.id), 0.65);
    if (boss.bossPhase === 2) playSound('boss_power', 0.3);
    const delay = 850;
    boss.warningUntil = gameNow() + delay;
    boss.telegraphAngle = Math.atan2(playerY - boss.y, playerX - boss.x);
    showBossWarning(boss, selected);
    scheduleBossAttack(boss, () => {
        clearBossWarnings();
        showBossAttackName(selected.name);
        selected.run(boss);
        boss.telegraphAngle = null;
    }, delay);
}

function updateBullets() {
    if (!bullets.length) return;
    const arena = getArenaSize();
    let grid = buildEnemyGrid(), version = enemySpatialVersion;
    for (let i=bullets.length-1;i>=0;i--) {
        if(!waveEventActive||isGameOver||isPaused)break;
        const b=bullets[i],x0=b.x,y0=b.y;
        if(gameNow()>b.expiresAt){releaseBulletElement(b.element);bullets.splice(i,1);continue;}
        b.x+=b.vx;b.y+=b.vy;b.element.style.left=b.x+'px';b.element.style.top=b.y+'px';
        if(version!==enemySpatialVersion){grid=buildEnemyGrid();version=enemySpatialVersion;}
        const hits=[];
        for(const entry of nearbyBulletTargets(grid,b.hitShape,x0,y0,b.x,b.y)){
            const e=entry.enemy;
            if(b.hit.has(e)||(e.type==='boss'&&gameNow()<e.transformingUntil))continue;
            const t=hitBodyTime(b.hitShape,x0,y0,b.x,b.y,entry.shape,e.hitPrevX??e.x,e.hitPrevY??e.y,e.x,e.y);
            if(Number.isFinite(t))hits.push({e,t,order:entry.order});
        }
        hits.sort((a,b)=>a.t-b.t||b.order-a.order);
        for(const {e,t} of hits){
            if(!enemies.includes(e)||(e.type==='boss'&&gameNow()<e.transformingUntil))continue;
            b.hit.add(e);heroHit(b,e,{x:x0+(b.x-x0)*t,y:y0+(b.y-y0)*t});
            if(bullets[i]!==b)break;
            if(--b.remaining<=0){releaseBulletElement(b.element);bullets.splice(i,1);break;}
            if(!waveEventActive||isGameOver||isPaused)break;
        }
        if(bullets[i]===b&&(b.x<0||b.x>arena.width||b.y<0||b.y>arena.height)){
            releaseBulletElement(b.element);bullets.splice(i,1);
        }
    }
}

function updateEnemyBullets(oldPlayerX=playerX,oldPlayerY=playerY,limit=enemyBullets.length) {
    const now=gameNow(),hero=hitCurrentHero();
    for(let i=Math.min(limit,enemyBullets.length)-1;i>=0;i--){
        if(!waveEventActive||isGameOver)break;
        const b=enemyBullets[i],x0=b.x,y0=b.y;

        // curveが設定されたボス弾は、毎フレーム進行方向を少し回転させる
        if (b.curve) {
            const cos = Math.cos(b.curve);
            const sin = Math.sin(b.curve);
            const nextVx = b.vx * cos - b.vy * sin;
            const nextVy = b.vx * sin + b.vy * cos;
            b.vx = nextVx;
            b.vy = nextVy;
        }

        b.x += b.vx;
        b.y += b.vy;
        b.element.style.left = b.x + 'px';
        b.element.style.top = b.y + 'px';

        const expired=b.createdAt!=null && now-b.createdAt>b.lifetime;
        const hit=!expired&&hitDisk(hero.pose,x0-oldPlayerX-hero.x,y0-oldPlayerY-hero.y,
                                   b.x-playerX-hero.x,b.y-playerY-hero.y,b.hitRadius??6);
        const blocked = !expired && wardBlocks(b,hit);
        if(blocked||hit||expired||b.x < -80||b.x>getArenaSize().width+80||b.y < -80||b.y>getArenaSize().height+80){
            b.element.remove();enemyBullets.splice(i,1);
            if(hit && !blocked)takePlayerDamage(b.damage,b.source);
        }
    }
}

function updateEnemies(oldPlayerX=playerX,oldPlayerY=playerY,deferContact=false) {
    stageFillEnemies();
    const now = gameNow();
    for (let i=enemies.length-1;i>=0;i--){
        const e=enemies[i];if(!waveEventActive||isGameOver)break;
        e.hitPrevX=e.x;e.hitPrevY=e.y;
        if (e.type === 'boss' && now < (e.warningUntil || 0)) continue;
        if (e.type === 'treasure') {
            moveTreasure(e);
            continue; // 接触ダメージや攻撃処理を行わない。
        }
        
        let moveSpeed = e.speed;

        if (e.archetype) {
            stageMoveEnemy(e, now);
            moveSpeed = 0; // 専用移動で座標を更新済み。
        }
        else if (e.type === 'minion') {
            const previousPose = e.slimePose;
            e.jumpTimer++;
            const cycle = e.jumpTimer % 60;
            if (cycle > 40) {
                moveSpeed = e.speed * 3.0;
                e.slimePose='leap';
                e.element.style.transform = 'translate(-50%, -50%) scale(1.2)';
            } else {
                moveSpeed = 0;
                e.slimePose='squash';
                e.element.style.transform = 'translate(-50%, -50%) scale(0.9, 0.8)';
            }
            if (e.slimePose !== previousPose) alignEnemyHpMeter(e);
        } 
        else if (e.type === 'shooter') {
            const dist = Math.sqrt((playerX - e.x)**2 + (playerY - e.y)**2);
            if (dist < 300) moveSpeed = 0;

            if (now - e.lastAttackTime > 2000) {
                enemyFireBullet(e);
                e.lastAttackTime = now;
            }
            e.element.style.transform = 'translate(-50%, -50%)';
        } 
        else if (e.type === 'golem') {
            const dist = Math.sqrt((playerX - e.x)**2 + (playerY - e.y)**2);
            if (dist < 400 && now - e.lastAttackTime > 3000) {
                golemFireBullet(e);
                e.lastAttackTime = now;
            }
            e.element.style.transform = 'translate(-50%, -50%)';
        }
        else if (e.type === 'rusher') {
            e.element.style.transform = 'translate(-50%, -50%)';
        }
        else { // boss
            if (now < e.transformingUntil) continue;
            e.element.classList.remove('boss-transforming');
            const bossAttackInterval = Math.max(2200, 3200 - currentWave * 50) * (e.bossPhase === 2 ? 0.8 : 1) * getBossType(e).interval;
            if (now - e.lastAttackTime > bossAttackInterval) {
                bossFireAttack(e);
                e.lastAttackTime = now;
            }
            e.element.style.transform = 'translate(-50%, -50%)';
        }

        const flag=expeditionRun?.flag;
        const angle = Math.atan2((flag?.y??playerY)-e.y,(flag?.x??playerX)-e.x);
        e.x += Math.cos(angle) * moveSpeed;
        e.y += Math.sin(angle) * moveSpeed;
        
        groundEnemyStep(e);
        clampWorldEnemy(e);
        positionEnemy(e);

    }
    if(!deferContact)applyEnemyContacts(oldPlayerX,oldPlayerY);
}
function applyEnemyContacts(oldPlayerX=playerX,oldPlayerY=playerY){
    const now=gameNow();
    if(!waveEventActive||isGameOver||isPaused||now-lastDamageTime<=1000)return;
    const hero=hitCurrentHero();
    for(let i=enemies.length-1;i>=0;i--){
        const e=enemies[i];
        if(e.type==='treasure'||(e.type==='boss'&&(now<(e.warningUntil||0)||now<e.transformingUntil)))continue;
        const t=hitBodyTime(hero.pose,oldPlayerX+hero.x,oldPlayerY+hero.y,playerX+hero.x,playerY+hero.y,
                    hitEnemyPose(e),e.hitPrevX??e.x,e.hitPrevY??e.y,e.x,e.y,true);
        if(t===Infinity)continue;
        lastDamageTime=now;
        takePlayerDamage(Math.ceil(stageStats().damage*(e.archetype?.damage||(e.type==='rusher'?2:e.type==='boss'?getBossType(e).damage:1)))*(e.type==='boss'?1:1+((e.strengthTier||1)-1)*.2), battleEnemyName(e)+'の接触');
        break;
    }
}

function takePlayerDamage(dmg, source = '敵の攻撃', scalesWithEnemy = true) {
    if (isGameOver || !waveEventActive) return;
    if (scalesWithEnemy) dmg *= enemyDifficultyForWave().attack;
    if (currentWaveEvent === 'rage') dmg = Math.ceil(dmg * 1.5);
    dmg*=1-(getSelectedCharacter().guard || (heroFamily()==='tank' ? .1 : 0));
    dmg = assistIncoming(dmg);
    dmg = equipmentIncomingDamage(dmg);
    if (dmg <= 0) { playSound("guard", .3); updateHpDisplay(); return; }
    dmg = trainingIncomingDamage(dmg);
    if (dmg <= 0) { playSound("guard", .3); updateHpDisplay(); return; }
    if (runRecord) runRecord.lastHit = source;
    playerCurrentHp = Math.max(0, Math.round((playerCurrentHp - dmg) * 1000) / 1000);
    updateHpDisplay();
    heroHurtUntil=gameNow()+220;
    playSound("hurt");
    
    if (!liteMode) {
        gameArea.classList.remove('screen-shake');
        void gameArea.offsetWidth;
        gameArea.classList.add('screen-shake');
    }

    if (playerCurrentHp <= 0) {
        gameOver("体力ゼロ");
    } else trainingCounterAttack();
}

function renderHealthMeter(meter, current, maximum) {
    const max = Math.max(1, maximum);
    const hp = Math.max(0, Math.min(current, max));
    const fraction = hp / max;
    const belowOne = hp > 0 && hp < 1;
    const value = belowOne ? '<1' : String(Math.floor(hp));
    const limit = Math.floor(max);
    const state = hp === 0 ? 'empty' : fraction <= 0.25 ? 'low' : fraction <= 0.5 ? 'mid' : 'high';
    meter.hpFrame.setAttribute('data-health', state);
    meter.hpFrame.setAttribute('aria-valuemax', String(max));
    meter.hpFrame.setAttribute('aria-valuenow', String(hp));
    meter.hpFrame.setAttribute('aria-valuetext', '残り' + (belowOne ? '1未満' : value) + '、最大' + limit);
    meter.hpLabel.textContent = value + '/' + limit;
    meter.hpFill.style.width = (fraction * 100) + '%';
}

function updateHpDisplay() {
    renderHealthMeter(playerHpMeter, playerCurrentHp, playerMaxHp);
}

function damageEnemy(e, dmg, source=gameData.character) {
    if (!waveEventActive || isGameOver || isPaused || !enemies.includes(e)) return;
    if (e.type === 'boss' && gameNow() < e.transformingUntil) return;
    e.hp -= dmg;
    if (e.type === 'boss' && !reducedEffects()) {
        e.element.classList.remove('enemy-hit');void e.element.offsetWidth;e.element.classList.add('enemy-hit');
    }
    if (e.type === 'boss' && e.bossPhase === 1 && e.hp <= e.maxHp * 0.5) {
        e.hp = e.maxHp * 0.5;
        beginBossSecondPhase(e);
    }
    showDamageText(e.x, e.y, dmg);
    playSound("hit");
    
    if (e.type === 'boss') updateBossHpBar(e.hp);
    else renderHealthMeter(e, e.hp, e.maxHp);
    if (e.hp <= 0) killEnemy(e,source);
}

function killEnemy(e,source=gameData.character) {
    if (!enemies.includes(e)) return;
    worldBurst(e.x,e.y,e.strengthTier===3?'#dab0ff':e.strengthTier===2?'#7edaff':'#ffc98b',e.type==='boss');
    enemySpatialVersion++;
    recordDefeat(e);
    let reward=0;
    if(!challengeMode(gameMode)){
        playSound("coin");
        reward=stageCoinReward(Math.floor(trainingCoinReward(e.coinDrop*(WAVE_EVENTS[currentWaveEvent]?.coins||1))*routeMultipliers().coins));
        sessionCoins+=reward;
        if(gameCoinsDisplay)gameCoinsDisplay.textContent=sessionCoins;
        gameData.coins+=reward;equipmentDrop(e);saveData();
        if(reward>0)showCoinText(e.x,e.y,reward);
        if(e.type==='boss' || Math.random()<.1)spawnHeart(e.x,e.y);
    }
    enemies.splice(enemies.indexOf(e),1);
    if(e.type==='boss'){
        finishBoss(e,source,gameMode==='rush'?newRushRound:waveClear);
        return;
    }
    e.worldNode.remove();
    if(gameMode==='trial'){trialKill(e,source);return;}
    if (e.type === 'treasure') {
        document.getElementById('wave-event-hud').textContent = '宝物スライム撃破！ +' + reward + 'G';
        return;
    }
    enemiesRemaining--;
    if(enemyCountText)enemyCountText.textContent=enemiesRemaining;
    if(enemiesRemaining<=0 && !isBossPhase)spawnBoss();
}

function spawnHeart(x, y) {
    const el = document.createElement('div');
    el.classList.add('heart-item');
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    worldLayer.appendChild(el);
    hearts.push({ element: el, x: x, y: y });
}

function updateHearts() {
    for (let i = hearts.length - 1; i >= 0; i--) {
        const h = hearts[i];
        const dist = Math.sqrt((playerX - h.x)**2 + (playerY - h.y)**2);
        if (dist < 40) {
            playerCurrentHp = Math.min(playerCurrentHp + 3, playerMaxHp);
            updateHpDisplay();
            playSound("heal");
            showDamageText(playerX, playerY - 30, "♥");
            
            h.element.remove();
            hearts.splice(i, 1);
        }
    }
}

function spawnBoss() {
    window.GameAudio?.scene("boss");
    isBossPhase = true;
    bossHud.classList.remove('boss-hud-phase2', 'hidden');
    if(bossAttackName) bossAttackName.textContent = '攻撃準備中...';
    playSound("warning");
    spawnEnemy('boss');
    const spawned=enemies.find(e=>e.type==='boss');
    if(spawned) worldBanner('BOSS ENCOUNTER',getBossType(spawned).name+' ─ '+ARENA_THEMES[worldTheme].name);
    if(enemyCountText) enemyCountText.textContent = "BOSS";
}

function waveClear() {
    document.getElementById('tutorial-hint').hidden=true;
    if (rewardPending || currentWave <= lastRewardWave) return;
    stopWaveEvent();
    isGameOver = true;
    clearBossAttackTimers();
    if (gameMode === 'normal' && currentWave >= NORMAL_WAVE_LIMIT) {
        gameClear();
        return;
    }

    window.GameAudio?.scene("menu");
    playSound("clear");
    clearInterval(windowTimerInterval);
    cancelAnimationFrame(animationFrameId);
    openWaveReward();
}

function gameClear() {
    finalizeRun('WAVE' + NORMAL_WAVE_LIMIT + 'クリア');
    renderRunResult('clear-details');
    window.GameAudio?.scene("victory");
    stopWaveEvent();
    isGameOver = true;
    gameData.endlessUnlocked = true;
    saveData();
    saveWaveResult(NORMAL_WAVE_LIMIT);
    clearBossAttackTimers();
    playSound("victory");
    clearInterval(windowTimerInterval);
    cancelAnimationFrame(animationFrameId);
    document.body.style.cursor = 'default';
    
    if(gameClearScreen) {
        gameClearScreen.classList.remove('hidden');
        if(clearCoins) clearCoins.textContent = sessionCoins;
        clearTimeout(clearReturnTimer);
        clearReturnTimer = setTimeout(returnToHomeAfterBattle, 4000);
    } else {
        alert("GAME CLEAR!! CONGRATULATIONS!!");
        returnToHomeAfterBattle();
    }
}

function gameOver(reason) {
    reason = describeDefeat(reason);
    if(challengeMode(gameMode)){endChallenge(false,reason);return;}
    finalizeRun(reason || 'HPがなくなった');
    renderRunResult('result-details');
    window.GameAudio?.scene("silent");
    playSound("over");
    stopWaveEvent();
    isGameOver = true;
    flushCloudSave().catch(() => {});
    saveWaveResult(currentWave);
    clearBossAttackTimers();
    clearInterval(windowTimerInterval);
    cancelAnimationFrame(animationFrameId);
    document.body.style.cursor = 'default';

    if(gameOverScreen) {
        gameOverScreen.classList.remove('hidden');
        if(resultWave) resultWave.textContent = currentWave;
        if(resultCoins) resultCoins.textContent = sessionCoins;
    } else {
        alert(`GAME OVER\nREASON: ${reason}`);
        returnToHomeAfterBattle();
    }
}

function showDamageText(x, y, txt) {
    if (liteMode && typeof txt === 'number') return;
    const el = document.createElement('div');
    el.classList.add('damage-text','world-transient');
    el.textContent = typeof txt === 'number' ? Math.floor(txt) : txt;
    el.style.left = x + 'px'; el.style.top = y + 'px';
    worldLayer.appendChild(el);
    gameSetTimeout(() => el.remove(), 800);
}

function showCoinText(x, y, txt) {
    if (liteMode) return;
    const el = document.createElement('div');
    el.classList.add('damage-text','world-transient');
    el.style.color = '#ffd700'; el.textContent = `+${displayInteger(txt)}G`;
    el.style.left = x + 'px'; el.style.top = (y-20) + 'px'; el.style.zIndex = 101;
    worldLayer.appendChild(el);
    gameSetTimeout(() => el.remove(), 800);
}

function updateBossHpBar(hp) {
    renderHealthMeter(bossHpMeter, hp, bossMaxHp);
}



// Device-local controls and account-local between-wave checkpoint.
const controlSettings = { side: 'right', size: 'normal', sensitivity: 1 };
try {
    const saved = JSON.parse(localStorage.getItem('jorinbo-controls-v1') || '{}');
    if (['left','right'].includes(saved.side)) controlSettings.side = saved.side;
    if (['normal','large'].includes(saved.size)) controlSettings.size = saved.size;
    if (Number.isFinite(saved.sensitivity)) controlSettings.sensitivity = Math.max(.5, Math.min(2, saved.sensitivity));
} catch (_) {}
function applyControlSettings() {
    document.body.classList.toggle('skill-left', controlSettings.side === 'left');
    document.body.classList.toggle('skill-large', controlSettings.size === 'large');
    for (const key of ['side','size','sensitivity']) document.getElementById('control-' + key).value = controlSettings[key];
    document.getElementById('control-sensitivity-value').textContent = displayInteger(controlSettings.sensitivity * 100) + '％';
}
for (const key of ['side','size','sensitivity']) document.getElementById('control-' + key).addEventListener('input', e => {
    controlSettings[key] = key === 'sensitivity' ? Number(e.target.value) : e.target.value;
    applyControlSettings();
    try { localStorage.setItem('jorinbo-controls-v1', JSON.stringify(controlSettings)); } catch (_) {}
});
applyControlSettings();
const clearShotsControl = document.getElementById('control-clear-shots');
try { clearShotsControl.checked = localStorage.getItem('jorinbo-clear-shots') === '1'; } catch (_) {}
document.body.classList.toggle('clear-enemy-shots',clearShotsControl.checked);
clearShotsControl.onchange = () => {
    document.body.classList.toggle('clear-enemy-shots',clearShotsControl.checked);
    try { localStorage.setItem('jorinbo-clear-shots',clearShotsControl.checked ? '1' : '0'); } catch (_) {}
};
function readCheckpoint() {
    try {
        const c = JSON.parse(localStorage.getItem(getSaveKey() + '_checkpoint') || 'null');
        if (!c || c.version !== 1 || !['normal','endless'].includes(c.mode) || !Number.isInteger(c.wave) || c.wave < 1 || (c.mode === 'normal' && c.wave >= NORMAL_WAVE_LIMIT) || !Object.hasOwn(CHARACTERS,c.character) || !heroOwned(c.character) || !c.upgrades || !c.record) return null;
        return c;
    } catch (_) { return null; }
}
function updateContinueButton() {
    const c = readCheckpoint(), button = document.getElementById('btn-continue-run');
    button.classList.toggle('hidden', !c);
    if (c) button.textContent = `WAVE ${c.wave + 1}から再開（${CHARACTERS[c.character].name}）`;
}
document.getElementById('btn-suspend-run').addEventListener('click', async () => {
    if (waveShopScreen.classList.contains('hidden') || evolutionPending || rewardPending || lastRewardWave !== currentWave) return;
    if (!rankedAdventure(gameMode)) { alert('中断保存は通常・エンドレスで使えます。'); return; }
    const button = document.getElementById('btn-suspend-run'); if (button.disabled) return; button.disabled = btnNextWave.disabled = true;
    try {
        saveData();
        await flushCloudSave();
        if (cloudConflict) throw new Error('同期が必要です。ホームで同期してください。');
        const c = { version:1, mode:gameMode, wave:currentWave, character:gameData.character,
            difficulty:{...runDifficulty}, evolution:runEvolution, partner:assistCheckpoint(), hp:playerCurrentHp, upgrades:{...runUpgrades}, coins:sessionCoins, record:{...runRecord},
            cooldown:Math.max(0,getSkillCooldown()-(gameNow()-lastBombTime)), lastEvent:lastWaveEvent, training:trainingCheckpoint(), equipment:equipmentCheckpoint(), stageRoute:{...stageRoute} };
        localStorage.setItem(getSaveKey() + '_checkpoint', JSON.stringify(c));
        stopWaveEvent(); waveShopScreen.classList.add('hidden'); gameScreen.classList.add('hidden');
        showHomeScreen();
    } catch (error) { alert('中断保存できませんでした。画面を閉じずに再試行してください。\n' + error.message); }
    finally { button.disabled = btnNextWave.disabled = false; }
});
document.getElementById('btn-continue-run').addEventListener('click', () => {
    const c = readCheckpoint();
    if (!c || startingRun || homeScreen.classList.contains('hidden')) return;
    if (cloudConflict) { alert('先にホームの「同期」を押してください。'); return; }
    // Consume once before playing: defeated enemies and coins cannot be replayed from this checkpoint.
    try { localStorage.removeItem(getSaveKey() + '_checkpoint'); }
    catch (_) { alert('中断データを更新できません。再試行してください。'); return; }
    gameData.character = c.character; gameMode = c.mode; currentWave = c.wave + 1;
    expeditionStart(c.mode,c.character,c.partner);
    resetRunUpgrades(); if(c.stageRoute&&['safe','risk'].includes(c.stageRoute.kind)&&Number.isInteger(c.stageRoute.until)&&c.stageRoute.until>=currentWave&&c.stageRoute.until<=currentWave+9)stageRoute=c.stageRoute; lastRewardWave = c.wave;
    equipmentStartRun(c.equipment);
    restoreTrainingCheckpoint(c.training);
    runDifficulty = restoreRunDifficulty(c.difficulty);
    runUpgrades = c.upgrades;
    if (Object.hasOwn(EVOLUTIONS,c.evolution)) runEvolution = c.evolution;
    runRecord = c.record; combatSegmentStart = null; sessionCoins = c.coins;
    lastWaveEvent = c.lastEvent; waveResultSaved = false;
    lastBombTime = gameNow() - getSkillCooldown() + Math.min(getSkillCooldown(),c.cooldown);
    updateRunUpgradeSummary(); updateCharacterDisplay();
    playerMaxHp = getPlayerMaxHp(); playerCurrentHp = Math.max(1,Math.min(playerMaxHp,c.hp)); updateHpDisplay();
    gameCoinsDisplay.textContent = sessionCoins;
    const names = {sphere:'インボリュート',bomb:'ボム',energy:'ハイエナジー',satellite:'サテライト'};
    if (gameSkillName) gameSkillName.textContent = names[gameData.skills.equipped] || 'SKILL';
    homeScreen.classList.add('hidden'); gameScreen.classList.remove('hidden');
    gameOverScreen.classList.add('hidden'); gameClearScreen.classList.add('hidden');
    document.getElementById('btn-dev-stop').classList.add('hidden');
    document.body.style.cursor = 'none'; saveData(); startWaveSequence();
});
let bossWarnings = [];
function clearBossWarnings() {
    bossWarnings.forEach(el => el.remove()); bossWarnings = [];
}
function showBossWarning(boss, pattern) {
    clearBossWarnings();
    const aimed = ['fan','breath','lances','aim'].includes(pattern.id);
    showBossAttackName('予告：' + pattern.name + (aimed ? '（狙い方向）' : '（全方向・回転）'));
    const el = document.createElement('div');
    el.className = 'boss-warning ' + (aimed ? 'boss-warning-cone' : 'boss-warning-ring');
    el.style.left = boss.x + 'px'; el.style.top = boss.y + 'px';
    if (aimed) el.style.transform = `rotate(${boss.telegraphAngle}rad)`;
    worldLayer.appendChild(el); bossWarnings.push(el);
}

initExpeditionUI();
initArmoryUI();
initTrainingUI();
initEquipmentUI();
initPresentation();
initAdventureUI();
initForgeUI();

// Called only from the home/login update action; the modal prevents changes while saving.
async function prepareGameUpdate() {
    if (startingRun || combatSessionActive) throw new Error('戦闘を終了するか、中断保存してホームへ戻ってください。');
    if (auth?.currentUser) {
        if (!cloudReady) throw new Error('ログイン・クラウド読み込みの完了を待ってください。');
        await flushCloudSave();
    }
}
