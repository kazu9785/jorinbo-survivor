let armoryHero = 'rookie';
function syncArmoryRoster() {
    const owned = HERO_IDS.filter(heroOwned);
    if (!owned.includes(armoryHero)) armoryHero = owned.includes(gameData.character) ? gameData.character : owned[0] || 'rookie';
    equipmentViewedCharacter = heroEquipmentCharacter(armoryHero);
    const trigger = document.getElementById('equipment-character');
    trigger.textContent = CHARACTERS[armoryHero].name + ' ▾';
    trigger.setAttribute('aria-label', '装備する仲間を選ぶ　' + CHARACTERS[armoryHero].name);
    const box = document.getElementById('armory-hero-choices');
    if (!box.hidden) {
        renderHeroBox(box, owned, {selected: armoryHero, selectedLabel: '装備先', onPick(id) {
            if (!heroOwned(id)) return;
            armoryHero = id;
            equipmentPage = 0;
            setArmoryChooser(false);
            renderEquipment();
            trigger.focus();
        }});
    }
}
function setArmoryChooser(open) {
    document.getElementById('armory-hero-choices').hidden = !open;
    document.getElementById('equipment-character').setAttribute('aria-expanded', String(open));
    if (open) syncArmoryRoster();
}
let armoryView='equip',armorySlot=0;
const SLOT_SIGILS=['⚔','♜','⛨','➟'];
function changeArmoryView(view) {
    setArmoryChooser(false);
    armoryView=view;equipmentPage=0;saleSelectionMode=false;renderEquipment();
}
function resetArmory() {
    setArmoryChooser(false);
    armoryView='equip';armorySlot=0;equipmentPage=0;saleSelectionMode=false;
    for(const id of ['equipment-filter-character','equipment-filter-slot','equipment-filter-grade','equipment-filter-affix'])document.getElementById(id).value='all';
}
function initArmoryUI() {
    document.getElementById('equipment-character').addEventListener('click', () => {
        setArmoryChooser(document.getElementById('armory-hero-choices').hidden);
    });
    for(const b of document.querySelectorAll('[data-armory-view]'))b.onclick=()=>changeArmoryView(b.dataset.armoryView);
}
function armorySide(parent,item,label) {
    const cell=document.createElement('div');cell.className='armory-compare-side';parent.append(cell);
    appendEqText(cell,label,'armory-kicker');
    if(!item){appendEqText(cell,'未装備','armory-item-name');return;}
    cell.append(equipmentIcon(item.slot,item.grade,item));
    appendEqText(cell,SERIES_NAMES[equipmentSeries(item)]+' '+EQ_GRADES[item.grade-1],'armory-item-name');
    appendEqText(cell,'耐久 '+item.durability+'/'+EQ_MAX_DURABILITY[item.grade],'exp-sub');
    if(item.skills.length)appendEqText(cell,item.skills.map(a=>EQ_AFFIXES[a].name).join(' ・ '),'armory-affixes');
}
function renderArmoryComparison(parent,current,item) {
    if(current?.uid===item.uid)return;
    const duo=document.createElement('div');duo.className='armory-compare';parent.append(duo);
    armorySide(duo,current,'現在');armorySide(duo,item,'候補');
}
function renderArmorySlots() {
    const $=id=>document.getElementById(id),dialog=$('equipment-dialog'),c=EQ_CHARS.indexOf(equipmentViewedCharacter);
    dialog.dataset.view=armoryView;
    for(const b of dialog.querySelectorAll('[data-armory-view]'))b.setAttribute('aria-pressed',String(b.dataset.armoryView===armoryView));
    $('armory-family').hidden=armoryView==='box';
    $('armory-loadout-area').hidden=armoryView!=='equip';
    $('armory-box-area').hidden=armoryView==='sets';
    $('armory-sets').hidden=armoryView!=='sets';
    $('armory-sales').hidden=armoryView!=='box';
    $('equipment-filter-character').parentElement.hidden=armoryView!=='box';
    $('equipment-filter-slot').parentElement.hidden=armoryView!=='box';
    const familyHero=armoryHero;
    $('armory-portrait').replaceChildren(previewHero(familyHero));
    $('armory-family-caption').textContent=CHARACTERS[equipmentViewedCharacter].name+'系の共通装備';
    const loadout=$('equipment-loadout');loadout.replaceChildren();
    for(const [slot,name] of EQ_SLOTS.entries()){
        const item=decodeEquipment(gameData.equipment.equipped[c*4+slot]);
        const button=document.createElement('button');button.type='button';button.className='armory-slot';
        button.setAttribute('aria-pressed',String(armorySlot===slot));
        button.setAttribute('aria-label',name+'の候補を表示 ・ '+(item?equipmentName(item):'未装備'));
        if(item)button.append(equipmentIcon(item.slot,item.grade,item));
        else {const sigil=document.createElement('span');sigil.className='armory-sigil';sigil.textContent=SLOT_SIGILS[slot];button.append(sigil);}
        const info=document.createElement('span');button.append(info);appendEqText(info,name,'armory-kicker');
        appendEqText(info,item?SERIES_NAMES[equipmentSeries(item)]+' '+EQ_GRADES[item.grade-1]:'未装備','armory-item-name');
        if(item){equipmentDurabilityGauge(info,item);appendEqText(info,'耐久 '+item.durability+'/'+EQ_MAX_DURABILITY[item.grade],'exp-sub');}
        button.onclick=()=>{armorySlot=slot;equipmentPage=0;renderEquipment();loadout.children[slot]?.focus({preventScroll:true});};
        loadout.append(button);
    }
    const chosen=decodeEquipment(gameData.equipment.equipped[c*4+armorySlot]),detail=$('armory-current');
    detail.hidden=!chosen;detail.onclick=chosen?()=>openItemDetails(chosen.uid):null;
    $('armory-marks-key').hidden=!gameData.equipment.items.length;
    $('armory-candidates').textContent=armoryView==='box'?'持っている装備':'交換候補 ・ '+EQ_SLOTS[armorySlot];
}
function renderArmoryEmpty(parent) {
    const block=document.createElement('div');block.className='armory-empty';parent.append(block);
    appendEqText(block,'該当する装備がありません。');
    if(armoryView==='equip')eqButton(block,'持っている全装備を見る',false,()=>changeArmoryView('box'));
    eqButton(block,'絞り込みを解除',false,()=>{
        for(const id of ['equipment-filter-character','equipment-filter-slot','equipment-filter-grade','equipment-filter-affix'])document.getElementById(id).value='all';
        equipmentPage=0;renderEquipment();
    });
}

