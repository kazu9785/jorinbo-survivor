// The renderer and the optional preloader use the same sources. Only battle art
// is cached, scoped to this game's directory even on a shared GitHub Pages host.
const battleImages = (() => {
    const entries = new Map();
    const version = document.querySelector('meta[name="app-version"]').content;
    const panel = document.getElementById('battle-prep');
    const button = document.getElementById('btn-preload-images');
    const pauseButton = document.getElementById('btn-pause-preload');
    const label = document.getElementById('prep-label');
    const hint = document.getElementById('prep-hint');
    const count = document.getElementById('prep-count');
    const status = document.getElementById('prep-status');
    const progress = document.getElementById('prep-progress');
    let initialized = false;
    let cache = null;
    let job = null;

    function add(file, revision) {
        if (entries.has(file)) return;
        const src = gameAssetUrl(revision ? file + '?v=' + revision : file);
        entries.set(file, {file, src, background:'url("' + src + '")', ready:false, saved:false});
    }
    add('arena_atlas.png');
    add('terrain_marks.webp', '2.2.0');
    add('hero_effects.png');
    for (const [file] of Object.values(FOE_TURNS)) add(file, HERO_ART_VERSION);
    for (const kind of Object.keys(SKILL_VISUAL_COLORS)) add('skill_' + kind + '.png', '1.9.3');
    add('summon_crystal.png');
    for (const atlas of Object.values(HERO_MOTION_FRAMES)) {
        if (atlas.file) add(atlas.file, HERO_ART_VERSION);
    }
    progress.max = entries.size;

    function display(state, title, description, detail) {
        panel.dataset.state = state;
        label.textContent = title;
        hint.textContent = description;
        count.textContent = detail;
        button.disabled = state === 'checking' || state === 'loading' || state === 'done';
        pauseButton.hidden = state !== 'loading';
        progress.hidden = state !== 'loading' && state !== 'paused' && state !== 'error';
        status.textContent = title + '。' + description;
    }
    function showProgress() {
        const ready = [...entries.values()].filter(entry => entry.ready).length;
        progress.value = ready;
        count.textContent = Math.floor(ready * 100 / entries.size) + '%';
        hint.textContent = ready + ' / ' + entries.size + ' 枚　出撃OK';
    }
    function showResult(failed) {
        const remaining = [...entries.values()].filter(entry => !entry.ready).length;
        const complete = entries.size - remaining;
        progress.value = complete;
        const detail = complete + ' / ' + entries.size + ' 枚';
        if (!remaining) {
            const saved = [...entries.values()].every(entry => entry.saved);
            display('done', 'バトル画像の準備完了', saved ? 'この端末に保存済み' : 'このページで使用できます', detail);
        } else if (failed) {
            display('error', '残り' + remaining + '枚を再試行', '接続を確認してもう一度タップ', detail);
        } else if (complete) {
            display('paused', '画像の読み込みを再開', '残り' + remaining + '枚を準備します', detail);
        } else {
            display('idle', 'バトル画像を先に読み込む', '初回・更新後の表示待ちを短縮', '約34 MB');
        }
    }

    // Some browser storage operations and image decoders don't accept AbortSignal.
    async function withTimeout(operation, milliseconds) {
        let timer;
        const expired = new Promise((_, reject) => {
            timer = setTimeout(() => reject(new Error('読み込みがタイムアウトしました')), milliseconds);
        });
        try {
            return await Promise.race([operation, expired]);
        } finally {
            clearTimeout(timer);
        }
    }

    async function decode(src) {
        const image = new Image();
        image.decoding = 'async';
        if (image.decode) {
            image.src = src;
            await image.decode();
        } else {
            await new Promise((resolve, reject) => {
                image.onload = resolve;
                image.onerror = reject;
                image.src = src;
            });
        }
        if (!image.naturalWidth) throw new Error('画像を読み込めませんでした');
        return image;
    }

    async function load(entry, restore, priority, signal) {
        // Keep one entry per file. A manual update token changes on every press,
        // whereas the version only changes when a new build has been published.
        const key = new URL(entry.file, document.baseURI).href;
        let blob;
        if (restore) {
            const stored = await cache.match(key);
            if (!stored || stored.headers.get('X-Game-Version') !== version) return;
            blob = await stored.blob();
        } else if (location.protocol !== 'file:') {
            const response = await fetch(gameAssetUrl(entry.file + '?v=' + version), {signal, cache:'reload'});
            if (!response.ok) throw new Error('HTTP ' + response.status);
            blob = await response.blob();
        }
        if (signal.aborted || blob?.size === 0) return;
        const src = blob ? URL.createObjectURL(blob) : entry.src;
        try {
            // Validate each new download before saving it. On subsequent visits
            // only decode the opening sprites up front to limit mobile memory use.
            const hot = priority.has(entry.file);
            const image = !restore || hot ? await decode(src) : null;
            if (signal.aborted) return;
            entry.src = src;
            entry.background = 'url("' + src + '")';
            entry.ready = true;
            if (hot || !blob) entry.image = image;
            if (entry.file === 'arena_atlas.png') {
                document.getElementById('world-map').style.backgroundImage = entry.background;
            } else if (entry.file === 'terrain_marks.webp') {
                document.getElementById('terrain-layer').style.setProperty('--terrain-images', entry.background);
            }
            if (restore) entry.saved = true;
            else if (cache && blob) {
                try {
                    await cache.put(key, new Response(blob, {headers:{'X-Game-Version':version}}));
                    entry.saved = true;
                } catch (_) { /* A full or private browser can still play using the in-page images. */ }
            }
        } finally {
            if (blob && !entry.ready) URL.revokeObjectURL(src);
        }
    }

    async function prepare(restore = false) {
        if (job) return;
        const active = {paused:false, requests:new Set()};
        job = active;
        const priority = new Set([
            HERO_MOTION_FRAMES[gameData.character]?.file, 'arena_atlas.png', 'turn_enemy00.webp',
            'turn_enemy01.webp', 'turn_enemy02.webp', 'terrain_marks.webp', 'hero_effects.png',
            'turn_boss00.webp', 'skill_' + gameData.skills.equipped + '.png'
        ]);
        const order = new Set([...priority, ...entries.keys()]);
        const queue = [...order].map(file => entries.get(file)).filter(entry => entry && !entry.ready);
        if (!restore) {
            display('loading', '画像を読み込み中', '途中でも出撃できます', '');
            showProgress();
        }
        let failed = false;
        async function worker() {
            while (queue.length && !active.paused) {
                const entry = queue.shift();
                const request = new AbortController();
                active.requests.add(request);
                try {
                    await withTimeout(load(entry, restore, priority, request.signal), 30000);
                } catch (_) {
                    request.abort();
                } finally {
                    active.requests.delete(request);
                }
                if (!restore && !entry.ready) failed = true;
                if (!restore) showProgress();
            }
        }
        try {
            await Promise.all([worker(), worker(), worker()]);
        } finally {
            job = null;
            showResult(failed && !active.paused);
        }
    }

    function pause() {
        if (!job || panel.dataset.state !== 'loading') return;
        job.paused = true;
        for (const request of job.requests) request.abort();
    }
    async function init() {
        if (initialized) return;
        initialized = true;
        button.addEventListener('click', () => prepare());
        pauseButton.addEventListener('click', pause);
        display('checking', '保存した画像を確認中', 'このまま出撃できます', '');
        try {
            if (window.isSecureContext && location.protocol !== 'file:' && window.caches) {
                const name = 'jorinbo-battle:' + new URL('.', document.baseURI).href;
                cache = await withTimeout(caches.open(name), 3000);
                if ((await withTimeout(cache.keys(), 3000)).length) {
                    await prepare(true);
                    return;
                }
            }
        } catch (_) { /* The cache is optional. */ }
        showResult(false);
    }
    return {init, pause, get: file => entries.get(file)};
})();
