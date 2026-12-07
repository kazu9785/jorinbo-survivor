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
    const family=document.getElementById('wish-family'),series=document.getElementById('wish-series'),part=document.getElementById('wish-part');
    const submit=document.getElementById('wish-add'),list=document.getElementById('wish-list');
    EQ_CHARS.forEach(id=>family.add(new Option(CHARACTERS[id].name+'系',id)));
    SERIES_NAMES.forEach((name,i)=>series.add(new Option(name,i)));
    EQ_SLOTS.forEach((name,i)=>part.add(new Option(name,i)));
    const chosen=()=>[family.value,series.value,part.value].join(':');
    function update(targets) {gameData.wishes=targets.join(',');saveData();render();}
    function render() {
        const targets=readEquipmentWishes(),sets=wishCollection(); list.replaceChildren();
        submit.disabled=!canEditTraining() || targets.includes(chosen()) || targets.length>=12;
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
    for (const select of [family,series,part]) select.onchange=render;
    submit.onclick=()=>{const targets=readEquipmentWishes();if(canEditTraining()&&targets.length<12&&!targets.includes(chosen()))update([...targets,chosen()]);};
    document.querySelectorAll('[data-open-wishes]').forEach(button=>button.onclick=()=>{
        family.value=heroEquipmentCharacter(armoryHero);render();dialog.showModal();
    });
    document.getElementById('wish-close').onclick=()=>dialog.close();
}
