// The renderer and the optional preloader use the same sources. Only battle art
// is cached, scoped to this game's directory even on a shared GitHub Pages host.
const battleImages = (() => {
    const entries = new Map();
    const version = document.querySelector('meta[name="app-version"]').content;
    // This patch ships the original 2.3.4 art. Reuse those cached files, even
    // after a partial download. Later releases use their own revision by default.
    const artVersion = version === '2.3.5' ? '2.3.4' : version;
    const panel = document.getElementById('battle-prep');
    const button = document.getElementById('btn-preload-images');
    const pauseButton = document.getElementById('btn-pause-preload');
    const label = document.getElementById('prep-label');
    const hint = document.getElementById('prep-hint');
    const count = document.getElementById('prep-count');
    const status = document.getElementById('prep-status');
    const progress = document.getElementById('prep-progress');
    const errorDetails = document.getElementById('prep-errors');
    let initialized = false;
    let cache = null;
    let job = null;
    class ImageLoadError extends Error {}

    function add(file, revision) {
        if (entries.has(file)) return;
        const src = gameAssetUrl(revision ? file + '?v=' + revision : file);
        entries.set(file, {file, src, background:'url("' + src + '")', ready:false, saved:false, problem:''});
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
        if (errorDetails) {
            errorDetails.hidden = true;
            errorDetails.open = false;
        }
        status.textContent = title + '。' + description;
    }
    function showProgress() {
        const ready = [...entries.values()].filter(entry => entry.ready).length;
        progress.value = ready;
        count.textContent = Math.floor(ready * 100 / entries.size) + '%';
        hint.textContent = ready + ' / ' + entries.size + ' 枚　出撃OK';
    }
    function showResult(reportErrors) {
        const missing = [...entries.values()].filter(entry => !entry.ready);
        const remaining = missing.length;
        const complete = entries.size - remaining;
        progress.value = complete;
        const detail = complete + ' / ' + entries.size + ' 枚';
        if (!remaining) {
            const saved = [...entries.values()].every(entry => entry.saved);
            display('done', 'バトル画像の準備完了', saved ? 'この端末に保存済み' : 'このページで使用できます', detail);
        } else if (reportErrors && missing.some(entry => entry.problem)) {
            const reasons = missing.filter(entry => entry.problem).map(entry => entry.file + '　' + entry.problem);
            const showList = reasons.length > 1 && errorDetails;
            display('error', '残り' + remaining + '枚を再試行', showList ? '失敗した分だけ読み直します' : reasons[0], detail);
            if (showList) {
                const list = errorDetails.querySelector('ul');
                list.textContent = '';
                for (const reason of reasons) {
                    const item = document.createElement('li');
                    item.textContent = reason;
                    list.appendChild(item);
                }
                errorDetails.hidden = false;
            }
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
            timer = setTimeout(() => reject(new ImageLoadError('読み込みが時間切れになりました')), milliseconds);
        });
        try {
            return await Promise.race([operation, expired]);
        } finally {
            clearTimeout(timer);
        }
    }

    async function decode(src, signal) {
        const image = new Image();
        image.decoding = 'async';
        const invalid = () => new ImageLoadError('画像データを開けません');
        await new Promise((resolve, reject) => {
            function finish(error) {
                image.onload = image.onerror = null;
                signal.removeEventListener('abort', cancel);
                if (error) reject(error);
                else resolve();
            }
            function cancel() {
                finish(new DOMException('Aborted', 'AbortError'));
                image.removeAttribute('src');
            }
            if (signal.aborted) return cancel();
            signal.addEventListener('abort', cancel, {once:true});
            image.onload = () => finish();
            image.onerror = () => finish(invalid());
            image.src = src;
        });
        if (!image.naturalWidth || !image.naturalHeight) throw invalid();
        if (image.decode) {
            try {
                await withTimeout(image.decode(), 4000);
            } catch (_) {
                // A browser may reject decode() after a successful load. Verify
                // the image can actually be painted before accepting it.
                const canvas = document.createElement('canvas');
                canvas.width = canvas.height = 1;
                try { canvas.getContext('2d').drawImage(image, 0, 0, 1, 1); }
                catch (_) { throw invalid(); }
            }
        }
        return image;
    }

    async function load(entry, restore, priority, signal) {
        const key = new URL(entry.file, document.baseURI).href;
        let blob;
        if (restore) {
            const stored = await cache.match(key);
            if (!stored || stored.headers.get('X-Game-Version') !== artVersion) return;
            blob = await stored.blob();
        } else if (location.protocol !== 'file:') {
            const url = new URL(gameAssetUrl(entry.file + '?v=' + artVersion), document.baseURI);
            if (entry.problem) url.searchParams.set('_image_retry', Date.now().toString(36));
            const response = await fetch(url.href, {signal, cache:entry.problem ? 'no-store' : 'reload'});
            if (response.status === 404 || response.status === 410) {
                throw new ImageLoadError('公開先に画像がありません（HTTP ' + response.status + '）');
            }
            if (!response.ok) throw new ImageLoadError('公開先から取得できません（HTTP ' + response.status + '）');
            if (response.headers.get('Content-Type')?.toLowerCase().includes('text/html')) {
                throw new ImageLoadError('画像の代わりにHTMLが届きました');
            }
            blob = await response.blob();
        }
        if (signal.aborted) return;
        if (blob) {
            if (!blob.size) throw new ImageLoadError('画像の中身が空です');
            const type = entry.file.endsWith('.webp') ? 'image/webp' : 'image/png';
            if (blob.type !== type) blob = blob.slice(0, blob.size, type);
        }
        const src = blob ? URL.createObjectURL(blob) : entry.src;
        try {
            // Validate each new download before saving it. On subsequent visits
            // only decode the opening sprites up front to limit mobile memory use.
            const hot = priority.has(entry.file);
            const image = !restore || hot ? await decode(src, signal) : null;
            if (signal.aborted) return;
            entry.src = src;
            entry.background = 'url("' + src + '")';
            entry.ready = true;
            entry.problem = '';
            if (hot || !blob) entry.image = image;
            if (entry.file === 'arena_atlas.png') {
                document.getElementById('world-map').style.backgroundImage = entry.background;
            } else if (entry.file === 'terrain_marks.webp') {
                document.getElementById('terrain-layer').style.setProperty('--terrain-images', entry.background);
            }
            if (restore) entry.saved = true;
            else if (cache && blob) {
                try {
                    await withTimeout(cache.put(key, new Response(blob, {headers:{'X-Game-Version':artVersion}})), 5000);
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
        async function worker() {
            while (queue.length && !active.paused) {
                const entry = queue.shift();
                const request = new AbortController();
                active.requests.add(request);
                try {
                    await withTimeout(load(entry, restore, priority, request.signal), 60000);
                } catch (error) {
                    request.abort();
                    if (!restore && !active.paused && !entry.ready) {
                        entry.problem = error instanceof ImageLoadError ? error.message :
                            (navigator.onLine === false ? 'オフラインです' : '通信が中断されました');
                    }
                } finally {
                    active.requests.delete(request);
                }
                if (!restore) showProgress();
            }
        }
        try {
            await Promise.all([worker(), worker(), worker()]);
        } finally {
            job = null;
            showResult(!restore && !active.paused);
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
