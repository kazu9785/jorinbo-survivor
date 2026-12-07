function battleEnemyName(e) {
    if (e.type === 'boss') {
        const info = getBossType(e);
        return e.bossPhase === 2 ? info.awakened : info.name;
    }
    return e.archetype?.name || ({minion:'スライム',shooter:'射撃スライム',rusher:'常林暴',golem:'ゴーレム',treasure:'黄金スライム'})[e.type] || '敵';
}
const SHOT_NAMES={aim:'狙い弾',heavy:'巨岩',fan:'扇状弾',ring:'リング弾',cross:'十字弾'};
function enemyShotLabel(e,kind) { return battleEnemyName(e)+'の'+(SHOT_NAMES[kind] || '弾'); }
function describeDefeat(reason) {
    if (reason==='時間切れ') {
        const boss=enemies.find(e=>e.type==='boss');
        return '時間切れ：'+(boss ? battleEnemyName(boss)+'の残りHP '+Math.ceil(100*boss.hp/boss.maxHp)+'％' : '残りの敵 '+Math.max(0,enemiesRemaining)+'体');
    }
    if (reason==='体力ゼロ') return '最後の被弾：'+(runRecord?.lastHit || '敵の攻撃');
    return reason;
}
function bossAttackWave(boss) { return boss?.rehearsal?.wave ?? currentWave; }
function bossAimAngle(boss) {
    const target=boss.rehearsal?.player;
    return Math.atan2((target?.y ?? playerY)-boss.y,(target?.x ?? playerX)-boss.x);
}
function renderDefeatActions(id, result) {
    const text=document.getElementById(id);
    let actions=document.getElementById(id+'-actions');
    if (!actions) { actions=document.createElement('div');actions.id=id+'-actions';actions.className='defeat-actions';text.after(actions); }
    actions.replaceChildren();
    if (!result || !/^(最後の被弾：|時間切れ)/.test(result.reason)) return;
    function button(label,onClick) {
        const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=onClick;actions.append(b);
    }
    if(result.reason.startsWith('最後の被弾：')) button('この攻撃を10秒練習',()=>openDodgePractice(result));
    button('装備を見直す',()=>{
        if (id==='challenge-result-body') challengeReturn(false);
        else if (id==='result-details') returnToHomeAfterBattle();
        else document.getElementById('last-result-modal').classList.add('hidden');
        if(homeScreen.hasAttribute('data-mobile-home')) document.getElementById('tab-gear').click(); else openEquipmentMenu('equipment-dialog');
    });
}
function openDodgePractice(result) {
    const dialog=document.getElementById('dodge-practice');
    if(dialog.open)return;
    const canvas=document.getElementById('practice-field'),ctx=canvas.getContext('2d');
    const score=document.getElementById('practice-score'),label=result.reason.replace('最後の被弾：','');
    const width=canvas.width,height=canvas.height,player={x:width*.5,y:height*.8},origin={x:width*.5,y:height*.22};
    const target={...player},keys=new Set(),shots=[],timers=[];
    let elapsed=0,next=350,hits=0,grace=0,frame=0,last=0;
    function shoot(angle,speed,options={}) {
        if(shots.length>=240)return;
        shots.push({x:origin.x,y:origin.y,angle,speed:speed*.75,r:(options.size||14)*.27,curve:options.curve||0,born:elapsed});
    }
    const rehearsal={player,wave:result.wave,shoot,schedule:(fn,delay)=>timers.push({fn,at:elapsed+delay})};
    let replay=null;
    for(let i=0;i<BOSS_TYPES.length && !replay;i++) for(const phase of [1,2]) {
        const boss={...origin,type:'boss',bossImageIndex:i,bossPhase:phase,rehearsal};
        const name=battleEnemyName(boss);
        if(!label.startsWith(name+'の'))continue;
        const attack=getBossPatterns(boss).find(p=>label===name+'の'+p.name);
        if(attack)replay=()=>{boss.telegraphAngle=bossAimAngle(boss);attack.run(boss);};
    }
    const contact=label.endsWith('の接触'),ground=label.startsWith('地形・');
    function sample() {
        const aim=Math.atan2(player.y-origin.y,player.x-origin.x);
        if(replay){replay();return;}
        if(label.includes('落下弾')) {
            const gap=Math.floor(Math.random()*8);
            for(let i=0;i<11;i++)if(i<gap||i>gap+2){shoot(Math.PI/2,3);Object.assign(shots[shots.length-1],{x:(i+.5)*width/11,y:0});}
        } else if(ground){
            shots.push({x:player.x,y:player.y,r:30,zone:true,born:elapsed});
        } else if(contact) {
            shoot(aim,2.4,{size:48});
        } else {
            const angles=label.includes('リング')?Array.from({length:8},(_,i)=>aim+i*Math.PI/4):
                label.includes('十字')?Array.from({length:4},(_,i)=>aim+i*Math.PI/2):label.includes('扇状')?[aim-.3,aim,aim+.3]:[aim];
            angles.forEach(a=>shoot(a,3.6,{size:label.includes('巨岩')?46:16}));
        }
    }
    function point(e){const box=canvas.getBoundingClientRect();target.x=(e.clientX-box.left)*width/box.width;target.y=(e.clientY-box.top)*height/box.height;}
    const down=e=>{canvas.setPointerCapture(e.pointerId);point(e);}, key=e=>{
        if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
        e.preventDefault();if(e.type==='keydown')keys.add(e.key);else keys.delete(e.key);
    };
    function finish() {
        cancelAnimationFrame(frame);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',point);
        dialog.removeEventListener('keydown',key);dialog.removeEventListener('keyup',key);
    }
    function draw(now) {
        if(!dialog.open)return;
        const dt=last?Math.min(40,now-last):0;last=now;elapsed+=dt;const step=dt*60/1000;
        if(keys.size){target.x=player.x+((keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0))*8;target.y=player.y+((keys.has('ArrowDown')?1:0)-(keys.has('ArrowUp')?1:0))*8;}
        const dx=target.x-player.x,dy=target.y-player.y,ratio=Math.min(1,4.3*step/(Math.hypot(dx,dy)||1));
        player.x=Math.min(width-8,Math.max(8,player.x+dx*ratio));player.y=Math.min(height-8,Math.max(8,player.y+dy*ratio));
        if(elapsed>=next){sample();next=elapsed+(replay?2500:900);}
        for(let i=timers.length-1;i>=0;i--)if(timers[i].at<=elapsed)timers.splice(i,1)[0].fn();
        ctx.clearRect(0,0,width,height);
        function disc(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();}
        disc(origin.x,origin.y,10,'#ffb767');
        for(let i=shots.length-1;i>=0;i--) {
            const b=shots[i],age=elapsed-b.born;
            if(!b.zone){b.angle+=b.curve*step;b.x+=Math.cos(b.angle)*b.speed*step;b.y+=Math.sin(b.angle)*b.speed*step;}
            const armed=!b.zone||age>=700;
            disc(b.x,b.y,b.r,armed?'#ff747c':'#a0693d');
            if(armed&&elapsed>=grace&&Math.hypot(player.x-b.x,player.y-b.y)<7+b.r){hits++;grace=elapsed+350;shots.splice(i,1);continue;}
            if((b.zone&&age>=950)||age>6000||b.x< -40||b.x>width+40||b.y< -40||b.y>height+40)shots.splice(i,1);
        }
        disc(player.x,player.y,7,elapsed<grace?'white':'#5af7ed');
        score.textContent=elapsed>=10000?'練習終了　被弾 '+hits+'回':'残り '+Math.ceil((10000-elapsed)/1000)+'秒　被弾 '+hits+'回';
        if(elapsed<10000)frame=requestAnimationFrame(draw);else finish();
    }
    document.getElementById('practice-info').textContent=label+'　青い光を動かして回避しよう。';
    canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',point);
    dialog.addEventListener('keydown',key);dialog.addEventListener('keyup',key);dialog.addEventListener('close',finish,{once:true});
    document.getElementById('practice-close').onclick=()=>dialog.close();dialog.showModal();canvas.focus();frame=requestAnimationFrame(draw);
}
