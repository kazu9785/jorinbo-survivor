// 各画面は表示だけを共有する。所持判定や育成データの並びはセーブ形式に従う。
function heroBoxTile(id, owned, selectedLabel, onPick) {
    const character = CHARACTERS[id];
    const tier = OATH_TIERS[OATH_RARITY.get(id) - 1];
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'hero-box-tile';
    tile.dataset.hero = id;
    tile.style.setProperty('--hero-rank', tier?.color || '#9bcfe2');
    const frame = document.createElement('span');
    frame.className = 'hero-box-art';
    const image = document.createElement('img');
    image.src = gameAssetUrl(character.image + '?v=' + HERO_ART_VERSION);
    image.alt = '';
    image.decoding = 'async';
    image.loading = 'lazy';
    frame.append(image);
    if (!owned || selectedLabel) {
        const mark = document.createElement('span');
        mark.className = owned ? 'hero-box-current' : 'hero-box-lock';
        mark.setAttribute('aria-hidden', 'true');
        if (owned) mark.textContent = selectedLabel;
        frame.append(mark);
    }
    if (selectedLabel) tile.dataset.current = 'true';
    const name = document.createElement('strong');
    name.className = 'hero-box-name';
    name.textContent = character.name;
    tile.append(frame, name);
    tile.setAttribute('aria-label', [character.name, selectedLabel || (owned ? '所持' : '未入手・詳細を見る'), tier?.name].filter(Boolean).join('、'));
    tile.addEventListener('click', () => onPick(id));
    return tile;
}

function renderHeroBox(container, ids, {selected, selectedLabel = '出撃中', onPick}) {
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
            grid.append(heroBoxTile(id, owned, owned && id === selected ? selectedLabel : '', onPick));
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
