const ARENA_GROUNDS = [
    {tile:1,name:'溶岩の亀裂',hint:'赤い輪が閉じる前に外へ',kind:'burn',color:'#ff925e'},
    {tile:0,name:'薄氷',hint:'氷の上では足が滑る',kind:'ice',color:'#97eaff'},
    {tile:2,name:'古樹の茨',hint:'茨の上では移動が遅くなる',kind:'slow',color:'#a6ee9a'},
    {tile:3,name:'影の渦',hint:'紫の渦が中心へ引き寄せる',kind:'pull',color:'#d5abff'},
    {tile:4,name:'落雷の印',hint:'光の輪が閉じると落雷',kind:'burn',color:'#ffde72'},
    {tile:5,name:'流砂',hint:'砂の上では足を取られる',kind:'slow',color:'#e6bb77'},
    {tile:3,name:'海底の潮流',hint:'青い渦が中心へ引き寄せる',kind:'pull',color:'#80dbdf'},
    {tile:6,name:'月の泉',hint:'泉が光ると中にいる者のHPが回復',kind:'heal',color:'#d4c4ff'},
    {tile:7,name:'流星痕',hint:'星の輪が閉じると落星',kind:'burn',color:'#ffc4b0'}
];
let groundTheme=-1,groundPatches=[],groundPlayerMotion={},finisherTimer=null,finishingEnemy=null;
function clearTerrain() {
    for(const z of groundPatches)z.node.remove();
    groundPatches=[];groundTheme=-1;groundPlayerMotion={};
    document.getElementById('terrain-note').hidden=true;
}
function prepareTerrain(index,boss=false) {
    if(groundTheme===index || gameMode==='trial')return;
    clearTerrain();groundTheme=index;
    const info=ARENA_GROUNDS[index],bounds=worldBounds(),view=getViewportSize();
    const origin=boss?{x:playerX,y:playerY}:{x:bounds.width/2,y:bounds.height/2};
    const now=gameNow(),layer=document.getElementById('terrain-layer');
    const radius=Math.max(46,Math.min(72,view.width*.125)),spread=Math.min(205,Math.max(115,view.width*.27));
    for(let i=0;i<3;i++){
        const angle=(currentWave*.63+index*.51+i*2*Math.PI/3);
        const x=Math.min(bounds.width-radius-12,Math.max(radius+12,origin.x+Math.cos(angle)*spread));
        const y=Math.min(bounds.height-radius-12,Math.max(radius+12,origin.y+Math.sin(angle)*spread));
        if(groundPatches.some(p=>Math.hypot(x-p.x,y-p.y)<radius*1.75))continue;
        const node=document.createElement('div');node.className='terrain-patch ground-'+info.kind;
        node.style.left=x+'px';node.style.top=y+'px';node.style.width=node.style.height=radius*2+'px';
        node.style.setProperty('--ground',info.color);
        const art=document.createElement('span');art.className='terrain-art';
        art.style.backgroundPosition=(info.tile%4*100/3)+'% '+(Math.floor(info.tile/4)*100)+'%';
        node.append(art);layer.append(node);
        groundPatches.push({x,y,radius,node,stage:'idle',pulse:now+3600+850*i});
    }
    const hud=document.getElementById('terrain-note');hud.textContent=info.name+'　'+info.hint;hud.hidden=false;
}
function groundMove(actor,x,y,oldX,oldY) {
    const z=groundPatches.find(p=>(oldX-p.x)**2+(oldY-p.y)**2<=p.radius**2);
    let dx=x-oldX,dy=y-oldY;
    if(!z) {actor.iceX=0;actor.iceY=0;return null;}
    const kind=ARENA_GROUNDS[groundTheme].kind;
    if(kind==='slow'){dx*=.58;dy*=.58;}
    else if(kind==='pull'){const d=Math.max(12,Math.hypot(z.x-oldX,z.y-oldY));dx+=(z.x-oldX)/d*.9;dy+=(z.y-oldY)/d*.9;}
    else if(kind==='ice'){
        const vx=actor.iceX??dx,vy=actor.iceY??dy;
        dx=vx*.89+dx*.13;dy=vy*.89+dy*.13;actor.iceX=dx;actor.iceY=dy;
    }else return null;
    return {x:oldX+dx,y:oldY+dy};
}
function groundPlayerStep(oldX,oldY) {
    const pos=groundMove(groundPlayerMotion,playerX,playerY,oldX,oldY);
    if(pos){playerX=pos.x;playerY=pos.y;}
}
function groundEnemyStep(e) {
    const pos=groundMove(e,e.x,e.y,e.hitPrevX,e.hitPrevY);
    if(pos){e.x=pos.x;e.y=pos.y;}
}
function tickTerrain(now) {
    const info=ARENA_GROUNDS[groundTheme];if(!info || (info.kind!=='burn' && info.kind!=='heal'))return;
    for(const z of groundPatches){
        if(now>=z.pulse && z.stage!=='active'){
            z.stage='active';z.node.dataset.stage='active';
            const healing=info.kind==='heal',inside=(x,y)=>Math.hypot(x-z.x,y-z.y)<=z.radius;
            if(inside(playerX,playerY)){
                if(healing){playerCurrentHp=Math.min(playerMaxHp,playerCurrentHp+Math.max(1,Math.ceil(playerMaxHp*.1)));updateHpDisplay();}
                else takePlayerDamage(Math.max(1,Math.ceil(playerMaxHp*.12)), '地形・'+info.name, false);
            }
            if(isGameOver||!waveEventActive)return;
            worldBurst(z.x,z.y,info.color,true);
            for(const e of [...enemies]) {
                if(!inside(e.x,e.y))continue;
                if(healing){e.hp=Math.min(e.maxHp,e.hp+Math.max(1,Math.ceil(e.maxHp*.06)));if(e.type==='boss')updateBossHpBar(e.hp);else renderHealthMeter(e,e.hp,e.maxHp);}
                else damageEnemy(e,Math.max(1,e.maxHp*(e.type==='boss'?.025:.32)),'terrain');
                if(isGameOver||!waveEventActive)return;
            }
        } else if(z.stage==='active' && now>z.pulse+450){
            z.stage='idle';z.node.dataset.stage='idle';z.pulse=now+4900;
        } else if(z.stage==='idle' && now>=z.pulse-1400){
            z.stage='warning';z.node.dataset.stage='warning';
        }
    }
}
function supportCue(x,y,color,label) {
    const node=document.createElement('div');node.className='support-flare world-transient';
    node.style.setProperty('--cue',color);node.style.left=x+'px';node.style.top=y+'px';
    const text=document.createElement('span');text.textContent=label;node.append(text);worldLayer.append(node);
    gameSetTimeout(()=>node.remove(),650);
}
function clearFinisher() {
    cancelGameTimer(finisherTimer);finisherTimer=null;finishingEnemy?.worldNode.remove();finishingEnemy=null;
    const fx=document.getElementById('boss-finish-flash');fx.hidden=true;gameArea.classList.remove('finisher-hold');
}
function finishBoss(enemy,source,onComplete) {
    if(finisherTimer!==null)return;
    finishingEnemy=enemy;
    const quiet=reducedEffects(),fx=document.getElementById('boss-finish-flash');
    const color=source==='terrain'?(ARENA_GROUNDS[groundTheme]?.color||'#ffe09a'):expeditionColor(source);
    const point=hitEnemyAim(enemy),v=getViewportSize();
    fx.style.setProperty('--finish-color',color);
    fx.style.setProperty('--impact-x',Math.max(8,Math.min(92,100*(point.x-cameraX)/v.width))+'%');
    fx.style.setProperty('--impact-y',Math.max(12,Math.min(88,100*(point.y-cameraY)/v.height))+'%');
    fx.hidden=false;fx.classList.toggle('quiet',quiet);
    fx.querySelector('span').textContent=source==='terrain'?'地形で撃破':(CHARACTERS[source]?.name||'')+'のとどめ';
    isGameOver=true;waveEventActive=false;clearBossAttackTimers();gameArea.classList.add('finisher-hold');
    finisherTimer=gameSetTimeout(()=>{
        finisherTimer=null;finishingEnemy=null;fx.hidden=true;gameArea.classList.remove('finisher-hold');enemy.worldNode.remove();onComplete();
    },quiet?90:330);
}

