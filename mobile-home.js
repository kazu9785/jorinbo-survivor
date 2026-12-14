// Move the original controls so both layouts operate on the same game and save data.
(() => {
    const get = id => document.getElementById(id);
    const home = get('home-screen');
    const nav = get('mobile-home-nav');
    const pages = get('mobile-home-pages');
    const layout = matchMedia('(max-width: 740px), (max-width: 1024px) and (max-height: 560px) and (any-pointer: coarse)');
    const tabs = [...nav.querySelectorAll('[role=tab]')];
    const kinds = [...get('mobile-growth-kinds').querySelectorAll('button')];
    const views = {
        summon: {node: get('summon-menu-dialog'), open: () => openEquipmentMenu('summon-menu-dialog')},
        gear: {node: get('equipment-dialog'), open: () => openEquipmentMenu('equipment-dialog')},
        weapon: {node: get('weapon-shop-screen'), open: openWeaponShop},
        ability: {node: get('player-shop-screen'), open: openPlayerShop},
        skill: {node: get('skill-shop-screen'), open: openSkillShop},
        training: {node: get('training-dialog'), open: openCharacterTraining}
    };
    const placements = [
        ['mobile-party-hero', '.home-character-panel .selected-character', '#equipped-title'],
        ['mobile-party-actions', '#btn-character', '#btn-partner'],
        ['mobile-battle-modes', '#battle-prep', '.home-mode-grid', '.exp-home-modes'],
        ['mobile-summon-content', '#summon-menu-dialog'],
        ['mobile-gear-content', '#equipment-dialog'],
        ['mobile-growth-goal', '#home-next-goal'],
        ['mobile-growth-content', '#weapon-shop-screen', '#player-shop-screen', '#skill-shop-screen', '#training-dialog'],
        ['mobile-records', '.home-records'],
        ['mobile-settings', '.home-footer', '.home-developer-area']
    ].flatMap(([id, ...selectors]) => selectors.map(selector => {
        const node = document.querySelector(selector);
        const marker = document.createComment('Desktop position');
        node.before(marker);
        return {node, marker, host: get(id)};
    }));
    const sound = get('audio-settings');
    const soundOrigin = document.createComment('Volume control');
    if (sound) sound.before(soundOrigin);
    const done = get('gacha-done');
    const desktopDone = done.textContent;
    const status = get('mobile-home-status');
    let mobile = false;
    let page = 'battle';
    let kind = 'weapon';

    function currentView() {
        return views[page === 'growth' ? kind : page];
    }
    function openAlready({node}) {
        return node.tagName === 'DIALOG' ? node.open : !node.classList.contains('hidden');
    }
    function conceal(view) {
        if (!view || !openAlready(view)) return;
        if (view.node.tagName === 'DIALOG') view.node.close();
        else view.node.classList.add('hidden');
    }
    function nestedOpen() {
        return !!document.querySelector('dialog[open]:not(#summon-menu-dialog):not(#equipment-dialog):not(#training-dialog), .account-modal:not(.hidden), .feature-modal:not(.hidden)');
    }
    function placeAudio() {
        if (!sound) return;
        const host = get('mobile-audio-slot');
        const inside = mobile && !home.classList.contains('hidden');
        if (inside === (sound.parentNode === host)) return;
        sound.open = false;
        if (inside) host.append(sound);
        else soundOrigin.after(sound);
    }
    function drawTabs() {
        home.dataset.mobilePage = page;
        get('mobile-page-growth').dataset.growth = kind;
        for (const tab of tabs) {
            const active = tab.dataset.tab === page;
            tab.setAttribute('aria-selected', String(active));
            tab.tabIndex = active ? 0 : -1;
            get(tab.getAttribute('aria-controls')).hidden = !active;
        }
        for (const button of kinds) button.setAttribute('aria-pressed', String(button.dataset.growth === kind));
    }
    function resetTabs() {
        if (mobile) conceal(currentView());
        page = 'battle';
        kind = 'weapon';
        status.textContent = '';
        if (mobile) drawTabs();
    }
    function select(nextPage, nextKind, control) {
        if (!mobile || home.inert || home.classList.contains('hidden') || startingRun || preflightPending || nestedOpen()) return;
        if (page === nextPage && kind === nextKind) return;
        if ((nextPage === 'gear' || nextPage === 'summon' || nextPage === 'growth') && !canEditTraining()) {
            status.textContent = 'データの同期を確認してから、もう一度開いてね。';
            return;
        }
        status.textContent = '';
        if (sound && page === 'menu') sound.open = false;
        conceal(currentView());
        page = nextPage;
        kind = nextKind;
        drawTabs();
        currentView()?.open();
        home.scrollTop = 0;
        control.focus({preventScroll: true});
    }
    function syncLayout() {
        if (mobile === layout.matches || nestedOpen()) return;
        const focus = document.activeElement;
        const previous = Object.entries(views).find(([, view]) => openAlready(view));
        if (previous) conceal(previous[1]);
        mobile = layout.matches;
        home.toggleAttribute('data-mobile-home', mobile);
        pages.hidden = nav.hidden = !mobile;
        for (const {node, host, marker} of placements) {
            if (mobile) host.append(node);
            else marker.after(node);
        }
        done.textContent = mobile ? '召喚に戻る' : desktopDone;
        if (mobile) {
            page = 'battle';
            if (previous) {
                const [key, view] = previous;
                if (key === 'gear' || key === 'summon') page = key;
                else { page = 'growth'; kind = key; }
                if (view.node.tagName !== 'DIALOG') home.classList.remove('hidden');
            }
            drawTabs();
        } else {
            delete home.dataset.mobilePage;
        }
        if (previous) showHomePanel(previous[1].node);
        placeAudio();
        if (focus && focus !== document.body && focus.getClientRects().length) focus.focus({preventScroll:true});
    }
    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => select(tab.dataset.tab, kind, tab));
        tab.addEventListener('keydown', event => {
            const dest = {ArrowRight: (index+1)%tabs.length, ArrowLeft: (index+tabs.length-1)%tabs.length, Home: 0, End: tabs.length-1}[event.key];
            if (dest === undefined) return;
            event.preventDefault();
            select(tabs[dest].dataset.tab, kind, tabs[dest]);
        });
    });
    for (const button of kinds) button.addEventListener('click', () => select('growth', button.dataset.growth, button));
    home.addEventListener('home-account-changed', resetTabs);
    new MutationObserver(placeAudio).observe(home, {attributes:true, attributeFilter:['class']});
    const game = get('game-screen');
    new MutationObserver(() => {
        if (!game.classList.contains('hidden')) resetTabs();
    }).observe(game, {attributes:true, attributeFilter:['class']});
    // Keep native modal focus during rotation and switch layout when the overlay closes.
    document.addEventListener('close', syncLayout, true);
    const overlayChanges = new MutationObserver(syncLayout);
    document.querySelectorAll('.account-modal,.feature-modal').forEach(node => overlayChanges.observe(node, {attributes:true, attributeFilter:['class']}));
    layout.addEventListener('change', syncLayout);
    syncLayout();
})();
