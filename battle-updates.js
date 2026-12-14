// Keep the starting strength estimate in checkpoints, before wave balancing.
let runDifficulty = { hp: 1, attack: 1 };
let runEvolution = '';
let evolutionPending = false;
let evolutionMotion = 0, splitReadyAt = 0, wardReadyAt = 0, wardElement = null;
const EVOLUTIONS = {
    split: { name: '分裂弾', needs: ['bulletSize','count'], detail: '命中すると左右に小弾が分かれる。再発動は1.2秒後。' },
    stride: { name: '走撃', needs: ['speed','fireRate'], detail: '動き続けると、次の射撃に小弾を2発追加。' },
    ward: { name: '守護弾', needs: ['maxHp','bulletSize'], detail: '周囲を回る光が敵弾を1発防ぐ。6秒で復活。' }
};
function measureRunDifficulty() {
    const stats = getPlayerStats(), gear = equipmentStats(), hero = getSelectedCharacter();
    const damage = Math.max(1, stats.damage * (1 + gear.crit * (gear.critPower - 1)));
    const cadence = Math.max(1, 1000 / stats.shotInterval);
    const spread = Math.min(40, Math.max(1, stats.bulletCount));
    const coverage = 1 + .12 * Math.min(2, Math.max(0, stats.bulletSize / 10 - 1))
        + .10 * Math.max(0, Math.min(3, stats.moveSpeed / .08) - 1);
    const skillLevel = Math.max(1, gameData.skills.levels[gameData.skills.equipped] || 1);
    // Skill growth contributes separately: a high skill level must not multiply
    // an already large normal-attack budget a second time.
    const skillFactor = gameData.skills.equipped === 'sphere' ? 1/3 : .5;
    const cooldownFactor = Math.max(1, bombCooldown / Math.max(1, getSkillCooldown()));
    const skillPower = (1 + skillFactor * (skillLevel - 1)) * trainingSkillMultiplier() * cooldownFactor;
    const signature = 1 + .18 * Math.max(0, (hero.pierce || 1) - 1)
        + (hero.every ? .5 * ((hero.strike || 1) - 1 + (hero.power || 0)) / hero.every : 0)
        + (heroAscended() ? .35 : 0) + .03 * (activeTraining?.level || 0)
        + .20 * (gear.boss || 0);
    const offense = damage * (1 + .62 * (cadence - 1)) * (1 + .55 * (spread - 1)) * coverage * signature + .60 * Math.max(0, skillPower - 1);
    const guard = hero.guard || (heroFamily() === 'tank' ? .1 : 0);
    const effectiveHp = getPlayerMaxHp() / Math.max(.1, (1 - guard) * (1 - gear.reduction) * (1 - gear.evade));
    const defense = Math.max(1, (effectiveHp + gear.shield * .65 + gear.heal * .4) / 10);
    return { hp: 1 + .68 * (offense - 1) + .20 * Math.log2(defense),
        attack: 1 + .56 * (defense - 1) + .05 * Math.min(6, Math.log2(offense)) };
}
function enemyDifficultyForWave() {
    // Apply diminishing returns once, including when resuming an older adventure.
    const hp = runDifficulty.hp ** 0.4;
    const attack = runDifficulty.attack ** 0.6;
    if (challengeMode(gameMode)) return { hp, attack };

    // WAVE 1–14: leave time for the boss even with the rookie's single shot.
    // From WAVE 15, increase both multipliers faster until the full stage curve applies.
    const opening = Math.min(currentWave, 14) - 1;
    const ramp = Math.max(0, currentWave - 14);
    return {
        hp: hp * Math.min(1, 0.15 + 0.003 * opening + 0.012 * ramp),
        attack: attack * Math.min(1, 0.30 + 0.010 * opening + 0.018 * ramp)
    };
}
function battleEnemyHp(baseHp) {
    return Math.min(Number.MAX_SAFE_INTEGER, Math.ceil(baseHp * enemyDifficultyForWave().hp));
}
function restoreRunDifficulty(value) {
    if (value && [value.hp,value.attack].every(n => Number.isFinite(n) && n >= 1)) return {hp:value.hp,attack:value.attack};
    return measureRunDifficulty();
}
function clearEvolutionEffects() {
    evolutionMotion = 0; splitReadyAt = 0; wardReadyAt = 0;
    wardElement?.remove(); wardElement = null;
}
function resetCamp() {
    runEvolution = ''; evolutionPending = false; clearEvolutionEffects();
}
function availableEvolutions() {
    return runEvolution ? [] : Object.keys(EVOLUTIONS).filter(id => EVOLUTIONS[id].needs.every(key => runUpgrades[key] > 0));
}
function finishCampChoice(id) {
    const area = document.getElementById('evolution-options');
    area.replaceChildren();
    const candidates = availableEvolutions();
    const note = document.getElementById('wave-choice-note');
    note.textContent = RUN_REWARDS.find(r => r.id === id).name + 'を獲得！';
    document.getElementById('reward-cards').hidden = true;
    document.getElementById('reward-title').textContent = '次のWAVEへ';
    function commit(evolution) {
        if (!availableEvolutions().includes(evolution)) return;
        runEvolution = evolution; evolutionPending = false;
        area.replaceChildren(); note.textContent += '　' + EVOLUTIONS[evolution].name + 'が発動！';
        updateRunUpgradeSummary();
        document.getElementById('wave-actions').hidden = false;
    }
    if (candidates.length === 1) commit(candidates[0]);
    else if (candidates.length > 1) {
        evolutionPending = true;
        document.getElementById('reward-title').textContent = '冒険中の特殊効果を1つ選択';
        for (const key of candidates) {
            const button = document.createElement('button');
            button.className = 'menu-btn'; button.textContent = EVOLUTIONS[key].name + '　' + EVOLUTIONS[key].detail;
            button.onclick = () => commit(key); area.append(button);
        }
    }
    document.getElementById('wave-actions').hidden = evolutionPending;
    if (!evolutionPending) document.getElementById('btn-next-wave').focus();
}
function prepareCamp() {
    gameScreen.classList.add('hidden'); waveShopScreen.classList.remove('hidden');
    document.getElementById('reward-title').textContent = '冒険中の強化を1つ選択';
    document.getElementById('wave-choice-note').textContent = '無料で獲得。この冒険の終了まで有効。';
    document.getElementById('wave-chapter').textContent = currentWave % 10 === 0 ? '第' + currentWave / 10 + '章クリア！' : '';
    document.getElementById('evolution-options').replaceChildren();
    document.getElementById('reward-cards').hidden = false;
    document.getElementById('wave-actions').hidden = true;
    document.getElementById('btn-suspend-run').hidden = !rankedAdventure(gameMode);
    nextWaveNum.textContent = currentWave + 1;
}
function createEvolutionShot(hero, damage, x, y, angle, except) {
    if (bullets.length >= 220 || !waveEventActive || isGameOver) return;
    const element = acquireBulletElement();
    element.className = 'bullet hero-bullet';
    Object.assign(element.style,{width:'22px',height:'22px',left:x+'px',top:y+'px',transform:'translate(-50%,-50%) rotate('+angle+'rad)'});
    heroEffect(element,hero,1); worldLayer.append(element);
    bullets.push({element,hero,x,y,damage,secondary:true,vx:10*Math.cos(angle),vy:10*Math.sin(angle),remaining:1,
        hit:new Set(except ? [except] : []), hitShape:hitPose('shot/'+hero+'/1',22,22,.5,.5,angle),expiresAt:gameNow()+900});
}
function splitOnImpact(b, e, pos) {
    if (runEvolution !== 'split' || gameNow() < splitReadyAt) return;
    splitReadyAt = gameNow()+1200;
    for (const offset of [-.52,.52]) createEvolutionShot(b.hero,b.damage*.42,pos.x,pos.y,Math.atan2(b.vy,b.vx)+offset,e);
}
function strideVolley(id, damage, angle) {
    if (runEvolution !== 'stride' || evolutionMotion < 72) return;
    evolutionMotion = 0;
    for (const offset of [-.16,.16]) createEvolutionShot(id,damage*.50,playerX,playerY,angle+offset);
}
function wardPosition() {
    const phase = gameNow()/520;
    return {x:playerX+Math.cos(phase)*42, y:playerY+Math.sin(phase)*34};
}
function updateEvolution(oldX,oldY) {
    if (runEvolution === 'stride') evolutionMotion = Math.hypot(playerX-oldX,playerY-oldY)>.22 ? Math.min(72,evolutionMotion+1) : 0;
    if (runEvolution !== 'ward' || gameNow() < wardReadyAt) return;
    if (!wardElement) { wardElement=document.createElement('span'); wardElement.className='evolution-ward'; worldLayer.append(wardElement); }
    const point=wardPosition(); wardElement.style.left=point.x+'px'; wardElement.style.top=point.y+'px';
}
function wardBlocks(b,hitPlayer) {
    if (runEvolution !== 'ward' || gameNow()<wardReadyAt) return false;
    const pos=wardPosition();
    const dx=b.vx||0,dy=b.vy||0;
    const t=Math.max(0,Math.min(1,((b.x-pos.x)*dx+(b.y-pos.y)*dy)/(dx*dx+dy*dy||1)));
    if (!hitPlayer && Math.hypot(b.x-t*dx-pos.x,b.y-t*dy-pos.y)>19) return false;
    wardElement?.remove(); wardElement=null; wardReadyAt=gameNow()+6000;
    playSound('guard',.3); return true;
}
