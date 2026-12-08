// Targets are equipment families, series and parts. Rarity does not alter a match.
function readEquipmentWishes(value = gameData.wishes) {
    if (typeof value !== 'string') return [];
    return [...new Set(value.split(',').filter(key => /^(balance|power|speed|tank):[0-7]:[0-3]$/.test(key)))].slice(0,12);
}
function wishCollection() {
    const sets = new Map();
    for (const item of equipmentItems()) {
        const series = EQ_CHARS[Math.floor(item.slot/4)]+':'+equipmentSeries(item);
        sets.set(series,(sets.get(series)||0) | (1 << (item.slot%4)));
    }
    return sets;
}
function recordWishDrop(item,targets,sets) {
    const part = item.slot%4;
    const series = EQ_CHARS[Math.floor(item.slot/4)]+':'+equipmentSeries(item);
    const before = sets.get(series)||0, after = before | (1<<part);
    sets.set(series,after);
    item.wishHit = targets.includes(series+':'+part);
    item.wishComplete = before!==15 && after===15 && targets.some(key=>key.startsWith(series+':'));
}
function addWishBadge(element,item) {
    if (!item.wishHit && !item.wishComplete) return;
    const tag = document.createElement('span'); tag.className='wish-badge';
    tag.textContent = item.wishComplete ? 'シリーズ完成！' : '目標装備！';
    element.append(tag);
    if (element.hasAttribute('aria-label')) element.setAttribute('aria-label',element.getAttribute('aria-label')+' '+tag.textContent);
}
function setupWishPanel() {
    const dialog=document.getElementById('equipment-wish-dialog');
    const trigger = document.getElementById('wish-character');
    const box = document.getElementById('wish-character-choices');
    const series=document.getElementById('wish-series'),part=document.getElementById('wish-part');
    const submit=document.getElementById('wish-add'),list=document.getElementById('wish-list');
    let wishHero = 'rookie';
    SERIES_NAMES.forEach((name,i)=>series.add(new Option(name,i)));
    EQ_SLOTS.forEach((name,i)=>part.add(new Option(name,i)));
    const chosen=()=>[heroEquipmentCharacter(wishHero),series.value,part.value].join(':');
    function update(targets) {gameData.wishes=targets.join(',');saveData();render();}
    function setChooser(open) {
        box.hidden = !open;
        trigger.setAttribute('aria-expanded', String(open));
    }
    function render() {
        const name = CHARACTERS[wishHero].name;
        const family = CHARACTERS[heroEquipmentCharacter(wishHero)].name;
        document.getElementById('wish-character-name').textContent = name;
        document.getElementById('wish-character-family').textContent =
            (heroOwned(wishHero) ? '所持' : '未入手') + ' ・ ' + family + '系の装備を共用';
        trigger.setAttribute('aria-label', '装備の目標にする仲間を変更　' + name);
        if (!box.hidden) {
            renderHeroBox(box, HERO_IDS, {
                selected: wishHero, selectedLabel: '選択中', lockedAction: '装備の目標に選ぶ',
                onPick(id) {
                    wishHero = id;
                    setChooser(false);
                    render();
                    trigger.focus();
                }
            });
        }
        const targets=readEquipmentWishes(),sets=wishCollection(); list.replaceChildren();
        submit.disabled=!canEditTraining() || targets.includes(chosen()) || targets.length>=12;
        submit.textContent = targets.includes(chosen()) ? '登録済み' : '目標に追加';
        for(const key of targets) {
            const [f,s,p]=key.split(':'),set=sets.get(f+':'+s)||0;
            const li=document.createElement('li'),label=document.createElement('span'),remove=document.createElement('button');
            label.textContent=CHARACTERS[f].name+'系　'+SERIES_NAMES[s]+'・'+EQ_SLOTS[p]+((set&(1<<p))?'　✓ 所持':'　未入手');
            const detail=document.createElement('small'),missing=EQ_SLOTS.filter((_,i)=>!(set&(1<<i)));
            detail.textContent=missing.length ? (4-missing.length)+'/4部位　残り '+missing.join('・') : '4/4部位　シリーズ完成！';
            remove.type='button';remove.textContent='解除';remove.disabled=!canEditTraining();remove.onclick=()=>update(readEquipmentWishes().filter(k=>k!==key));
            li.append(label,detail,remove);list.append(li);
        }
        document.getElementById('wish-count').textContent=targets.length+' / 12件';
    }
    trigger.onclick = () => {
        setChooser(box.hidden);
        render();
    };
    for (const select of [series,part]) select.onchange=render;
    dialog.addEventListener('wishes-updated', render);
    submit.onclick=()=>{const targets=readEquipmentWishes();if(canEditTraining()&&targets.length<12&&!targets.includes(chosen()))update([...targets,chosen()]);};
    document.querySelectorAll('[data-open-wishes]').forEach(button=>button.onclick=()=>{
        const initial = button.closest('#equipment-dialog') ? armoryHero : gameData.character;
        wishHero = HERO_IDS.includes(initial) ? initial : 'rookie';
        setChooser(false);
        render();
        if (!dialog.open) dialog.showModal();
        dialog.querySelector('.persistent-panel-content').scrollTop = 0;
    });
    document.getElementById('wish-close').onclick=()=>dialog.close();
}
