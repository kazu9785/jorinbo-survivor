// 各画面は表示だけを共有する。所持判定や育成データの並びはセーブ形式に従う。
// 画像内の位置はセーブデータや所持順に左右されない。
const HERO_BOX_PORTRAITS = [
    'rookie', 'balance', 'power', 'speed', 'tank', 'scout',
    'medic', 'duelist', 'tide', 'falcon', 'bastion', 'spark',
    'frost', 'storm', 'thorn', 'echo', 'solar', 'lunar',
    'tempest', 'phoenix', 'void', 'astral'
];
const heroBoxSheet = new Image();
heroBoxSheet.addEventListener('error', () => {
    document.documentElement.classList.add('hero-box-use-originals');
});
heroBoxSheet.src = gameAssetUrl('hero-box-atlas.webp?v=2.3.2');
document.documentElement.style.setProperty('--hero-box-sheet', 'url("' + heroBoxSheet.src + '")');

function heroBoxTile(id, owned, selectedLabel, onPick, lockedAction) {
    const character = CHARACTERS[id];
    const tier = OATH_TIERS[OATH_RARITY.get(id) - 1];
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'hero-box-tile';
    tile.dataset.hero = id;
    tile.style.setProperty('--hero-rank', tier?.color || '#9bcfe2');
    const frame = document.createElement('span');
    frame.className = 'hero-box-art';
    frame.setAttribute('aria-hidden', 'true');
    const slot = HERO_BOX_PORTRAITS.indexOf(id);
    frame.style.setProperty('--hero-original', heroArtBackground(character.image));
    if (slot < 0) frame.classList.add('hero-box-original');
    else {
        frame.style.setProperty('--portrait-x', (slot % 6) * 100 / 5 + '%');
        frame.style.setProperty('--portrait-y', (Math.floor(slot / 6) + (owned ? 0 : 4)) * 100 / 7 + '%');
    }
    if (!owned) {
        const lock = document.createElement('span');
        lock.className = 'hero-box-lock';
        frame.append(lock);
    }
    if (selectedLabel) {
        const mark = document.createElement('span');
        mark.className = 'hero-box-current';
        mark.textContent = selectedLabel;
        frame.append(mark);
        tile.dataset.current = 'true';
    }
    const name = document.createElement('strong');
    name.className = 'hero-box-name';
    name.textContent = character.name;
    tile.append(frame, name);
    tile.setAttribute('aria-label', [character.name, owned ? '所持' : '未入手・' + lockedAction, selectedLabel, tier?.name].filter(Boolean).join('、'));
    tile.addEventListener('click', () => onPick(id));
    return tile;
}

function renderHeroBox(container, ids, {selected, selectedLabel = '出撃中', lockedAction = '詳細を見る', onPick}) {
    const previousFocus = container.contains(document.activeElement) ? document.activeElement.dataset.hero : null;
    const groups = {owned: [], locked: []};
    for (const id of ids) groups[heroOwned(id) ? 'owned' : 'locked'].push(id);
    const content = document.createDocumentFragment();
    for (const [state, members] of Object.entries(groups)) {
        if (!members.length) continue;
        const owned = state === 'owned';
        const section = document.createElement('section');
        section.className = 'hero-box-section';
        section.dataset.ownership = state;
        const heading = document.createElement('h3');
        heading.className = 'hero-box-heading';
        heading.id = container.id + '-' + state;
        heading.textContent = owned ? '所持キャラ' : '未入手キャラ';
        const count = document.createElement('small');
        count.textContent = members.length + '体';
        heading.append(count);
        section.setAttribute('aria-labelledby', heading.id);
        const grid = document.createElement('div');
        grid.className = 'hero-box-grid';
        for (const id of members) {
            grid.append(heroBoxTile(id, owned, id === selected ? selectedLabel : '', onPick, lockedAction));
        }
        section.append(heading, grid);
        content.append(section);
    }
    if (!ids.length) {
        const empty = document.createElement('p');
        empty.textContent = '表示できるキャラはいません。';
        content.append(empty);
    }
    container.replaceChildren(content);
    if (previousFocus) container.querySelector('[data-hero="' + previousFocus + '"]')?.focus({preventScroll:true});
}
