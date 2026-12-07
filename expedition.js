// One title per hero. These keys keep the same stable order as saved rosters.
const HERO_TRIALS = {
    rookie:  ['はじめての哨戒','一人前の見習い','kill',6,'敵を6体倒す'],
    balance: ['蒼刃の五拍子','蒼刃の達人','strong',3,'5射目の強撃を3回当てる'],
    power:   ['紫炎の集束','紫炎の使い手','splash',5,'爆風で周囲の敵に5回命中'],
    speed:   ['走り撃ちの道','疾風の走者','march',4,'移動ゲージを満たして敵を倒す。4回達成'],
    tank:    ['防衛線を守れ','不動の盾','defend',25,'中央の旗を25秒守る。耐久3'],
    scout:   ['水平線の狙撃','遠見の斥候','chain',4,'遠距離から4体連続で撃破'],
    medic:   ['野戦診療所','戦場の薬師','remedy',3,'6射ごとの薬草を3回発動'],
    duelist: ['緋剣の四拍','紅蓮の剣客','strong',4,'4射目の強撃を4回当てる'],
    tide:    ['引き潮の渦','潮目を読む者','splash',8,'水弾の波紋で8回巻き込む'],
    falcon:  ['隼の矢道','貫きの隼','pierce',4,'1本の矢で2体目に4回命中'],
    bastion: ['城門の番人','砦の守護者','defend',35,'中央の旗を35秒守る。耐久3'],
    spark:   ['導火線をつなげ','火花の細工師','pulse',4,'着弾点で火花を4回起こす'],
    frost:   ['白霜の輪','凍て星の術師','splash',10,'氷環に周囲の敵を10回巻き込む'],
    storm:   ['雷鳴の回廊','雷撃の先駆者','march',6,'移動ゲージを満たして敵を倒す。6回達成'],
    thorn:   ['茨の歩哨','茨冠の衛士','remedy',5,'4射ごとの再生を5回発動'],
    echo:    ['残響の二重奏','双響の剣士','volley',6,'同じ斉射で2発とも当てる。6回達成'],
    solar:   ['日輪の城塞','日輪の守り手','pulse',6,'日輪を6回炸裂させる'],
    lunar:   ['月蝕の詠唱','月蝕の語り手','skill',3,'装備スキルを3回発動。待機は最大8秒'],
    tempest: ['嵐を射抜く','暴風の狩人','pierce',7,'貫通で2体目以降に7回命中'],
    phoenix: ['再炎の灯火','不滅の継承者','pulse',7,'再炎の爆発を7回起こす'],
    void:    ['虚空の関門','虚壁の主','defend',42,'中央の旗を42秒守る。耐久3'],
    astral:  ['星界の最終試験','星々の覇者','pulse',9,'星域を9回爆発させる']
};
const RUSH_WAVES = [1, 4, 8, 12, 16];
const JST_WEEK_EPOCH = Date.UTC(1970, 0, 4, 15);
const WEEK_MS = 7*24*60*60*1000;
function challengeMode(mode) { return mode==='rush' || mode==='trial'; }
function rankedAdventure(mode) { return mode==='normal' || mode==='endless'; }
function expeditionWeek(now=Date.now()) { return Math.max(0, Math.floor((now-JST_WEEK_EPOCH)/WEEK_MS)); }
function rushLineup(week, count=BOSS_TYPES.length) {
    const bosses=Array.from({length:count},(_,i)=>i);
    let seed=(week+1)>>>0;
    for (let i=bosses.length-1;i>0;i--) {
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const j=Math.floor(seed/4294967296*(i+1));
        [bosses[i],bosses[j]]=[bosses[j],bosses[i]];
    }
    return bosses.slice(0,RUSH_WAVES.length);
}
function defaultExpedition() { return {partner:'',medals:0,title:'',week:0,bosses:0,seconds:0}; }
function hasTrialTitle(data,id) { const index=HERO_IDS.indexOf(id);return index>=0 && !!(data.medals & (1<<index)); }
const EXPEDITION_PATTERN=/^1\/(?:[0-9]|1[0-9]|2[0-2])\/[0-9]{1,7}\/(?:[0-9]|1[0-9]|2[0-2])\/[0-9]{1,5}\/[0-5]\/[0-9]{1,5}$/;
function repairExpedition(raw) {
    if (typeof raw==='string' && EXPEDITION_PATTERN.test(raw)) {
        const [,p,m,t,w,b,s]=raw.split('/').map(Number);
        raw={partner:HERO_IDS[p-1],medals:m,title:HERO_IDS[t-1],week:w,bosses:b,seconds:s};
    }
    if (!raw || typeof raw!=='object') return defaultExpedition();
    const int=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:0;
    const data={partner:HERO_IDS.includes(raw.partner)?raw.partner:'',medals:int(raw.medals,2**HERO_IDS.length-1),title:'',week:int(raw.week,99999),bosses:int(raw.bosses,5),seconds:int(raw.seconds,99999)};
    if (hasTrialTitle(data,raw.title)) data.title=raw.title;
    return data;
}
function packExpedition(raw) {
    const d=repairExpedition(raw);
    return [1,HERO_IDS.indexOf(d.partner)+1,d.medals,HERO_IDS.indexOf(d.title)+1,d.week,d.bosses,d.seconds].join('/');
}
function recordRushBest(d,week,bosses,seconds) {
    if (week<d.week || (week===d.week && (bosses<d.bosses || (bosses===d.bosses && (bosses===0 || seconds>=d.seconds))))) return false;
    Object.assign(d,{week,bosses,seconds});return true;
}
const ASSISTS={
    heal:{name:'救急手当',help:'HPが半分以下になると最大HPの25％を回復',wait:30},
    guard:{name:'護衛の盾',help:'近くの敵を押し戻し、最大HPの20％分の盾を張る',wait:22},
    volley:{name:'追撃の矢',help:'射程内の敵を最大3体まで狙い撃ち',wait:17},
    nova:{name:'魔力の輪',help:'近くの敵を中心に範囲攻撃',wait:23},
    blade:{name:'加勢の一閃',help:'近くの敵1体に強い追撃',wait:18}
};
function assistType(id) {
    if (CHARACTERS[id]?.heal) return 'heal';
    return ({tank:'guard',speed:'volley',power:'nova'})[heroFamily(id)] || 'blade';
}
function expeditionColor(id) {
    const base={rookie:45,balance:211,power:269,speed:145,tank:34};
    return 'hsl('+((base[heroFamily(id)]??42)+(CHARACTERS[id]?.effectHue||0))+' 90% 72%)';
}
let expeditionRun=null, assistRun=null, trialPreview='rookie', hudNextAt=0;
function expeditionStart(mode,hero,checkpoint) {
    const source=checkpoint===undefined?gameData.expedition.partner:checkpoint?.id;
    assistRun=mode!=='trial' && source!==hero && HERO_IDS.includes(source) && heroOwned(source)
        ? {id:source,remaining:Math.min(30000,Math.max(0,Number(checkpoint?.remaining)||0)),shield:Math.min(999,Math.max(0,Number(checkpoint?.shield)||0)),last:null}:null;
    const week=expeditionWeek();
    expeditionRun=challengeMode(mode)?{mode,hero,homeHero:gameData.character,week,lineup:mode==='rush'?rushLineup(week):[],wins:0,done:false,progress:0,steps:0,flagHp:3,wavesSpawned:0,nextSpawn:0}:null;
    hudNextAt=0;
    document.getElementById('challenge-retreat').hidden=!expeditionRun;
}
function expeditionSaveData() {
    // Fighting with a trial hero does not change the hero selected for normal adventures.
    return expeditionRun?.mode==='trial'?{...gameData,character:expeditionRun.homeHero}:gameData;
}
function assistCheckpoint() {
    if (!assistRun) return null;
    return {id:assistRun.id,remaining:Math.max(0,Math.ceil(assistRun.remaining)),shield:assistRun.shield};
}
function assistIncoming(damage) {
    if (!assistRun?.shield || damage<=0) return damage;
    const used=Math.min(assistRun.shield,damage);assistRun.shield-=used;
    if(used>0)showDamageText(playerX,playerY-38,'援護ガード');
    return damage-used;
}
function useAssist(now) {
    const a=assistRun;if(!a)return;
    if(a.last!==null)a.remaining=Math.max(0,a.remaining-Math.max(0,now-a.last));
    a.last=now;
    if(a.remaining>0)return;
    const type=assistType(a.id),kit=ASSISTS[type];
    if(type==='heal' && playerCurrentHp>playerMaxHp*.5)return;
    if(a.checkAt>now)return;
    a.checkAt=now+150;
    const near=type==='heal'?[]:enemies.filter(e=>e.hp>0 && Math.hypot(e.x-playerX,e.y-playerY)<(type==='guard'?145:510))
        .sort((x,y)=>Math.hypot(x.x-playerX,x.y-playerY)-Math.hypot(y.x-playerX,y.y-playerY));
    if(type!=='heal' && !near.length)return;
    a.remaining=kit.wait*1000;
    const color=expeditionColor(a.id),damage=getPlayerStats().damage,primary=near[0];
    const origin=(type==='heal'||type==='guard')?{x:playerX,y:playerY}:primary;
    supportCue(origin.x,origin.y,color,kit.name);
    if(type==='heal') {playerCurrentHp=Math.min(playerMaxHp,playerCurrentHp+Math.max(2,Math.ceil(playerMaxHp*.25)));updateHpDisplay();playSound('heal');return;}
    if(type==='guard') {
        a.shield=Math.max(a.shield,Math.max(2,Math.ceil(playerMaxHp*.2)));
        for(const e of near){if(e.type==='boss')continue;const ang=Math.atan2(e.y-playerY,e.x-playerX);e.x+=Math.cos(ang)*65;e.y+=Math.sin(ang)*65;clampWorldEnemy(e);positionEnemy(e);e.hitPrevX=e.x;e.hitPrevY=e.y;}
        enemySpatialVersion++;playSound('guard',.4);return;
    }
    const targets=type==='nova'?near.filter(e=>Math.hypot(e.x-primary.x,e.y-primary.y)<=130):near.slice(0,type==='volley'?3:1);
    for(const e of targets) {worldBurst(e.x,e.y,color);damageEnemy(e,damage*(type==='blade'?2.8:type==='volley'?1.35:1.6),a.id);}
}
function currentTrial() {return expeditionRun?.mode==='trial'?HERO_TRIALS[expeditionRun.hero]:null;}
function trialCount(kind,n=1) {
    const r=expeditionRun,t=currentTrial();
    if(!t || r.done || t[2]!==kind || !waveEventActive || isGameOver)return;
    r.progress=Math.min(t[3],r.progress+n);
}
function trialKill(enemy,source) {
    const t=currentTrial(),r=expeditionRun;if(!t||source!==r.hero)return;
    const distance=Math.hypot(enemy.x-playerX,enemy.y-playerY);
    if(t[2]==='chain' && distance<165) r.progress=0;
    else if(t[2]==='march') {if(r.steps>=120){trialCount('march');r.steps=0;}}
    else trialCount(t[2]==='chain'?'chain':'kill');
}
function trialProjectile(b) {
    if(!currentTrial())return;
    if(b.trialStrong && !b.salvo.strong){trialCount('strong');b.salvo.strong=true;}
    if(b.hit?.size>=2)trialCount('pierce');
    if(b.salvo && !b.trialTouched){b.trialTouched=true;b.salvo.hits++;if(b.salvo.hits===2)trialCount('volley');}
}
function trialSpawnGroup() {
    const r=expeditionRun,kind=currentTrial()[2],w=worldBounds();
    const line=kind==='pierce'||kind==='splash'||kind==='volley';
    const center=kind==='defend'?r.flag:{x:playerX,y:playerY};
    const angle=r.wavesSpawned++*2.39996+.49;
    const distance=kind==='chain'?300:kind==='defend'?320:235;
    const count=line?3:2;
    for(let i=0;i<count;i++){
        spawnEnemy(kind==='defend'?'golem':'minion');
        const e=enemies[enemies.length-1],radius=distance+i*(line?32:45);
        const bearing=kind==='volley'?angle+[0,-.14,.14][i]:angle;
        e.x=Math.max(38,Math.min(w.width-38,center.x+Math.cos(bearing)*radius));
        e.y=Math.max(38,Math.min(w.height-38,center.y+Math.sin(bearing)*radius));
        e.hitPrevX=e.x;e.hitPrevY=e.y;
        e.speed=kind==='defend'?.95:kind==='chain'?.35:.75;
        e.hp=e.maxHp=battleEnemyHp(kind==='defend'?4:line?3:2);
        e.lastAttackTime=gameNow()+999999;positionEnemy(e);renderHealthMeter(e,e.hp,e.maxHp);
    }
    enemySpatialVersion++;
}
function startTrialBattle() {
    const r=expeditionRun;r.started=gameNow();r.nextSpawn=r.started+1800;
    enemiesRemaining=0;
    if(currentTrial()[2]==='defend'){
        r.flag={x:playerX,y:playerY};
        const marker=document.createElement('div');marker.className='defence-flag';marker.textContent='⚑';
        marker.style.left=r.flag.x+'px';marker.style.top=r.flag.y+'px';worldLayer.appendChild(marker);r.marker=marker;
    }
    const text=currentTrial()[4];worldBanner(currentTrial()[0],text);
    trialSpawnGroup();if(enemyCountText)enemyCountText.textContent='修練';
}
function trialUpdate(now,dx,dy) {
    const t=currentTrial(),r=expeditionRun;if(!t||r.done)return;
    if(t[2]==='march')r.steps+=Math.hypot(dx,dy);
    if(t[2]==='defend'){
        for(const e of [...enemies])if(Math.hypot(e.x-r.flag.x,e.y-r.flag.y)<33){
            enemies.splice(enemies.indexOf(e),1);e.worldNode.remove();enemySpatialVersion++;r.flagHp--;
            supportCue(r.flag.x,r.flag.y,'#ffae8d','旗・残り'+r.flagHp);
            if(!r.flagHp){endChallenge(false,'旗が突破された');return;}
        }
        r.progress=Math.min(t[3],Math.floor((now-r.started)/1000));
    }
    if(r.progress>=t[3]){endChallenge(true,'目標達成');return;}
    if(now>=r.nextSpawn && enemies.length<=6){trialSpawnGroup();r.nextSpawn=now+(t[2]==='defend'?2900:1900);}
}
function challengeHud(now,force=false) {
    if(!force && now<hudNextAt)return;hudNextAt=now+200;
    const lines=[],r=expeditionRun,t=currentTrial();
    if(t) {
        let detail=t[2]==='defend'?'　旗 '+r.flagHp+'/3':t[2]==='march'?'　移動 '+Math.min(120,Math.floor(r.steps))+'/120':'';
        lines.push(t[0]+'　'+r.progress+'/'+t[3]+detail);
    } else if(r?.mode==='rush')lines.push('ボスラッシュ　'+(r.wins+1)+'/5');
    if(assistRun)lines.push(CHARACTERS[assistRun.id].name+'の援護　'+(assistRun.remaining>0?Math.ceil(assistRun.remaining/1000)+'秒':'準備OK'));
    const hud=document.getElementById('challenge-hud'),message=lines.join(' ｜ ');
    if(hud.textContent!==message)hud.textContent=message;hud.hidden=!message;
}
function newRushRound() {
    const r=expeditionRun;if(!r||r.done)return;
    r.wins++;
    if(r.wins>=5){endChallenge(true,'五連戦クリア！');return;}
    currentWave=RUSH_WAVES[r.wins];startWaveSequence();
}
function endChallenge(success,reason) {
    const r=expeditionRun;if(!r||r.done)return;
    r.done=true;const t=currentTrial();r.marker?.remove();
    stopWaveEvent();clearBossAttackTimers();clearInterval(windowTimerInterval);cancelAnimationFrame(animationFrameId);
    isGameOver=true;runRecord.finalized=true;
    const seconds=Math.min(99999,Math.floor(runRecord.elapsed/1000)),d=gameData.expedition;
    let message='',awarded=false;
    if(t){
        if(success && !hasTrialTitle(d,r.hero)) {
            d.medals|=1<<HERO_IDS.indexOf(r.hero);if(!d.title)d.title=r.hero;awarded=true;saveData();
        }
        message=t[0]+'　'+r.progress+'/'+t[3]+'　'+(awarded?'獲得称号「'+t[1]+'」':success?'称号「'+t[1]+'」達成済み':reason);
    }else{
        const best=recordRushBest(d,r.week,r.wins,seconds);
        if(best)saveData();
        message=r.wins+'/5体撃破　'+seconds+'秒'+(best?'　自己ベスト更新':'')+(success?'':'　'+reason);
    }
    document.body.style.cursor='default';window.GameAudio?.scene(success?'victory':'menu');playSound(success?'clear':'over');
    const dialog=document.getElementById('challenge-result');
    document.getElementById('challenge-result-title').textContent=success?'挑戦クリア！':'挑戦終了';
    document.getElementById('challenge-result-body').textContent=message;
    renderDefeatActions('challenge-result-body',success ? null : {reason,wave:currentWave});
    if(!dialog.open)dialog.showModal();
}
function challengeReturn(retry) {
    const r=expeditionRun;if(!r?.done)return;
    const {mode,hero}=r;
    if(mode==='trial')gameData.character=r.homeHero;
    document.getElementById('challenge-result').close();gameScreen.classList.add('hidden');showHomeScreen();
    if(retry)void startNewRun(mode,hero);
}
function expeditionHome() {
    const data=gameData.expedition,tag=document.getElementById('equipped-title');
    tag.hidden=!data.title;tag.textContent=data.title?'✦ '+HERO_TRIALS[data.title][1]:'';
    const partner=data.partner!==gameData.character && heroOwned(data.partner)?data.partner:'';
    document.getElementById('partner-caption').textContent=partner?CHARACTERS[partner].name:'未編成';
}
function makeOption(value,label) {
    const option=document.createElement('option');option.value=value;option.textContent=label;return option;
}
function previewHero(id) {return heroPortrait(CHARACTERS[id]);}
function renderPartnerPanel() {
    const list=document.getElementById('partner-list');list.replaceChildren();
    const d=gameData.expedition,current=d.partner!==gameData.character && heroOwned(d.partner)?d.partner:'';
    for(const id of ['',...HERO_IDS.filter(h=>heroOwned(h)&&h!==gameData.character)]){
        const button=document.createElement('button');button.type='button';button.className='partner-choice';
        button.setAttribute('aria-pressed',String(id===current));
        if(id)button.append(previewHero(id));
        const info=document.createElement('span');button.append(info);
        appendEqText(info,id?CHARACTERS[id].name:'単独で出撃','exp-name');
        if(id){const a=ASSISTS[assistType(id)];appendEqText(info,a.name+' ・ '+a.wait+'秒','exp-sub');appendEqText(info,a.help,'exp-help');}
        button.addEventListener('click',()=>{if(!canEditTraining())return;d.partner=id;saveData();expeditionHome();renderPartnerPanel();});
        list.append(button);
    }
    document.getElementById('partner-empty').hidden=gameData.roster.owned.length>1;
}
function renderTrials() {
    const id=trialPreview,t=HERO_TRIALS[id],d=gameData.expedition;
    const hero=document.getElementById('trial-art');hero.replaceChildren(previewHero(id));
    document.getElementById('trial-name').textContent=t[0];
    document.getElementById('trial-goal').textContent=t[4];
    document.getElementById('trial-title').textContent=(hasTrialTitle(d,id)?'獲得済み':'クリア報酬')+'　✦ '+t[1];
    const start=document.getElementById('trial-start');start.disabled=!heroOwned(id);start.textContent=heroOwned(id)?CHARACTERS[id].name+'で挑戦':'加入すると挑戦可能';
    const title=document.getElementById('trial-title-select');title.replaceChildren(makeOption('','称号を外す'));
    for(const h of HERO_IDS.filter(h=>hasTrialTitle(d,h)))title.append(makeOption(h,HERO_TRIALS[h][1]));
    title.value=d.title;
}
function renderRushPanel() {
    const week=expeditionWeek(),d=gameData.expedition,lineup=document.getElementById('rush-lineup');lineup.replaceChildren();
    for(const [i,index] of rushLineup(week).entries()){
        const info=BOSS_TYPES[index],entry=document.createElement('li'),art=document.createElement('span');
        art.className='rush-art';art.setAttribute('aria-hidden','true');
        if(info.atlas!=null)stageSetSprite(art,info.atlas,true);else art.style.backgroundImage='url('+bossImages[index]+')';
        entry.append(art);appendEqText(entry,'第'+(i+1)+'戦','exp-sub');appendEqText(entry,info.name,'exp-name');lineup.append(entry);
    }
    const fmt=new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',month:'numeric',day:'numeric'});
    const start=JST_WEEK_EPOCH+week*WEEK_MS;
    document.getElementById('rush-dates').textContent=fmt.format(start)+' 〜 '+fmt.format(start+WEEK_MS-1)+'　毎週月曜 0時更新（日本時間）';
    document.getElementById('rush-record').textContent=d.week===week && d.bosses>0?'今週の自己ベスト　'+d.bosses+'/5体 ・ '+d.seconds+'秒':'今週の自己ベスト　まだ撃破記録なし';
}
function initExpeditionUI() {
    const el=id=>document.getElementById(id);
    function open(id,render){if(!canEditTraining())return;render();el(id).showModal();}
    el('btn-partner').onclick=()=>open('partner-dialog',renderPartnerPanel);
    el('btn-rush').onclick=()=>open('rush-dialog',renderRushPanel);
    el('btn-trials').onclick=()=>open('trial-dialog',()=>{
        trialPreview=gameData.character;
        const select=el('trial-select');select.replaceChildren(...HERO_IDS.map(h=>makeOption(h,CHARACTERS[h].name+(hasTrialTitle(gameData.expedition,h)?' ✓':heroOwned(h)?'':'（未加入）'))));
        select.value=trialPreview;renderTrials();
    });
    el('trial-select').onchange=e=>{trialPreview=e.target.value;renderTrials();};
    el('trial-title-select').onchange=e=>{if(!canEditTraining())return;const id=e.target.value;if(id&&!hasTrialTitle(gameData.expedition,id))return;gameData.expedition.title=id;saveData();expeditionHome();};
    el('trial-start').onclick=()=>{if(!heroOwned(trialPreview))return;el('trial-dialog').close();void startNewRun('trial',trialPreview);};
    el('rush-start').onclick=()=>{el('rush-dialog').close();void startNewRun('rush');};
    el('challenge-retreat').onclick=()=>{if(challengeMode(gameMode)&&isPaused)endChallenge(false,'挑戦を終了');};
    el('challenge-home').onclick=()=>challengeReturn(false);el('challenge-again').onclick=()=>challengeReturn(true);
    el('challenge-result').addEventListener('cancel',e=>{e.preventDefault();challengeReturn(false);});
}

