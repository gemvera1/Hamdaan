window.WG = window.WG || {};
// Imported and typed curriculum values are plain text, not HTML or script.
const plainWordText=(value,max=5000)=>typeof value==='string'&&value.length<=max&&!/[<>\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value);
const wordIdSafe=value=>typeof value==='string'&&/^[a-z0-9_-]{1,120}$/i.test(value)&&!['__proto__','constructor','prototype'].includes(value);
function validImportedWord(w){
 if(!w||typeof w!=='object'||!wordIdSafe(w.id)||!/^\d{1,2}$/.test(String(w.lessonId)))return false;
 if(!plainWordText(w.target,500)||!w.target.trim()||!plainWordText(w.meaning,1000)||!w.meaning.trim())return false;
 if(['translit','pic','mem','lang'].some(k=>w[k]!=null&&!plainWordText(w[k])))return false;
 if(['stage','streak','freq','missedCount','nextReview','createdAt'].some(k=>w[k]!=null&&(!Number.isFinite(Number(w[k]))||Number(w[k])<0)))return false;
 if(Number(w.stage||0)>3||Number(w.stage||0)%1||Number(w.freq||1)>99)return false;
 return !w.wrongHistory||Array.isArray(w.wrongHistory)&&w.wrongHistory.every(x=>x&&plainWordText(String(x.chose||''),1000)&&plainWordText(String(x.correct||''),1000)&&Number.isFinite(Number(x.at)));
}
function validateBackup(data){
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Invalid backup');
 if(data.words!==undefined&&(!Array.isArray(data.words)||data.words.length>10000||!data.words.every(validImportedWord)))throw Error('Unsafe word data');
 if(data.chapterReadings!==undefined&&(!data.chapterReadings||typeof data.chapterReadings!=='object'||Array.isArray(data.chapterReadings)||!Object.entries(data.chapterReadings).every(([k,lines])=>/^\d{1,2}$/.test(k)&&Array.isArray(lines)&&lines.length<=1000&&lines.every(l=>l&&plainWordText(l.urdu)&&['meaning','translit'].every(k=>l[k]==null||plainWordText(l[k]))))))throw Error('Unsafe reading data');
 if(data.badges!==undefined&&(!Array.isArray(data.badges)||data.badges.some(x=>!plainWordText(x,120))))throw Error('Unsafe badge data');
 if(data.pics!==undefined&&(!data.pics||typeof data.pics!=='object'||Array.isArray(data.pics)||!Object.entries(data.pics).every(([k,v])=>plainWordText(k,1000)&&!['__proto__','constructor','prototype'].includes(k)&&typeof v==='string'&&v.length<=1500000&&/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(v))))throw Error('Unsafe picture data');
 return data;
}

window.handleSaveWord = function (event) {
    event.preventDefault();
    const prof = WG.getActiveProfile();
    const editId = document.getElementById('edit-word-id').value || '';
    const lessonId = document.getElementById('input-lesson').value || '5';
    const target = (document.getElementById('input-target').value || '').trim();
    const pic = (document.getElementById('input-pic').value || '📖').trim();
    const translit = (document.getElementById('input-translit').value || '').trim();
    const freq = parseInt(document.getElementById('input-freq').value || '2', 10);
    const meaning = (document.getElementById('input-meaning').value || '').trim();
    const mem = (document.getElementById('input-mem').value || '').trim();

    if(![target,pic,translit,meaning,mem].every(v=>plainWordText(v))){WG.showToast('Use plain text, not HTML or script, in word fields.','warn');return;}
    if (!target || !meaning) {
        WG.showToast('Please fill in the Urdu word and its meaning', 'warn');
        return;
    }

    if (editId) {
        const existing = prof.words.find(w => w.id === editId);
        if (existing) {
            Object.assign(existing, { lessonId, target, pic, translit, freq, meaning, mem });
            WG.showToast('Word updated ✏️', 'success');
        }
    } else {
        prof.words.push({
            id: `custom-${Date.now()}`, lessonId,
            target, pic, translit, freq, meaning, mem,
            lang: 'ur-PK', stage: 0, streak: 0,
            nextReview: Date.now(), createdAt: Date.now(),
            missedCount: 0, wrongHistory: []
        });
        WG.showToast('New seed planted in your garden 🌱', 'success');
    }

    WG.sanitizeProfile(prof);
    WG.syncCurriculumAcrossProfiles();
    WG.saveState();
    window.resetWordForm();
    window.renderWordLibrary();
    WG.renderLessonPills();
    WG.refreshCurrentView();
};

window.resetWordForm = function () {
    document.getElementById('word-form').reset();
    document.getElementById('edit-word-id').value = '';
    document.getElementById('form-title').innerHTML = '<span>🌱</span> Add New Urdu Word';
    document.getElementById('save-word-btn').innerHTML = '<span>➕</span> Add Seed to Garden';
    document.getElementById('cancel-edit-btn').classList.add('hidden');
};

window.editWord = function (id) {
    const prof = WG.getActiveProfile();
    const w = prof.words.find(x => x.id === id);
    if (!w) return;
    document.getElementById('edit-word-id').value = w.id;
    document.getElementById('input-lesson').value = w.lessonId || '5';
    document.getElementById('input-target').value = w.target;
    document.getElementById('input-pic').value = w.pic || '📖';
    document.getElementById('input-translit').value = w.translit || '';
    document.getElementById('input-freq').value = w.freq || 2;
    document.getElementById('input-meaning').value = w.meaning;
    document.getElementById('input-mem').value = w.mem || '';
    document.getElementById('form-title').innerHTML = '<span>✏️</span> Edit Urdu Word';
    document.getElementById('save-word-btn').innerHTML = '<span>💾</span> Save Changes';
    document.getElementById('cancel-edit-btn').classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.deleteWord = function (id) {
    const prof = WG.getActiveProfile();
    const w = prof.words.find(x => x.id === id);
    if (!w) return;
    if (!confirm(`Delete "${w.target}" (${w.meaning})?`)) return;
    prof.words = prof.words.filter(x => x.id !== id);
    WG.syncCurriculumAcrossProfiles();
    WG.saveState();
    window.renderWordLibrary();
    WG.refreshCurrentView();
    WG.showToast('Word removed 🗑', 'info');
};

// A parent's own photo for a word. Shrunk before saving so it can sync with his progress.
function shrinkPhoto(file) {
    return new Promise((ok, no) => {
        const img = new Image(), url = URL.createObjectURL(file);
        img.onload = () => {
            const k = Math.min(1, 240 / Math.max(img.width, img.height));
            const c = document.createElement('canvas');
            c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
            const g = c.getContext('2d');
            g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
            g.drawImage(img, 0, 0, c.width, c.height);
            URL.revokeObjectURL(url);
            ok(c.toDataURL('image/jpeg', 0.7));
        };
        img.onerror = () => { URL.revokeObjectURL(url); no(); };
        img.src = url;
    });
}

window.quickChangePic = function (id) {
    const w = WG.getActiveProfile().words.find(x => x.id === id);
    if (!w) return;
    if(!confirm('Ask a grown-up to help choose an illustration or object photo. Avoid personal pictures. A picture stays in this browser unless you export it. Continue?'))return;
    const key = WG.normalizeTargetKey(w.target);
    const done = message => {
        WG.refreshCurrentView();
        WG.showToast(message, 'success');
    };
    const sheet = document.createElement('div');
    sheet.className = 'sheet';
    sheet.innerHTML = `<div class="sheet-box"><b>Picture for <span lang="ur" class="urdu-text">${escapeForAttr(w.target)}</span></b>
        <input type="file" accept="image/*" hidden>
        <button data-a="pick">📷 Choose a picture</button>
        <button data-a="paste">📋 Paste a copied picture</button>
        ${WG.pics[key] ? '<button data-a="remove">Remove my photo</button>' : ''}
        <button data-a="close">Close</button></div>`;
    document.body.appendChild(sheet);
    const input = sheet.querySelector('input');
    sheet.querySelector('[data-a=pick]').onclick = () => input.click();
    const close = () => { document.removeEventListener('paste', onPaste); sheet.remove(); };
    sheet.querySelector('[data-a=close]').onclick = close;
    const remove = sheet.querySelector('[data-a=remove]');
    if (remove) remove.onclick = async () => { await WG.setPic(key, null); close(); done('Photo removed'); };
    const use = async file => {
        if (!file) return;
        let data;
        try { data = await shrinkPhoto(file); }
        catch (e) { return WG.showToast('That file could not be read. Try a JPG or PNG.', 'warn'); }
        let saved;
        try { saved = await WG.setPic(key, data); }
        catch (e) { return WG.showToast('Picture could not be saved on this device.', 'warn'); }
        close();
        done('Picture saved 🖼️');
        // Pictures are local in the current Mission Control integration; no cloud-copy claim.
    };
    input.onchange = () => use(input.files[0]);
    // Ctrl+V while this box is open
    function onPaste(e) {
        const item = [...e.clipboardData.items].find(i => i.type.startsWith('image/'));
        e.preventDefault();
        if (item) use(item.getAsFile());
        else WG.showToast('No picture copied. Use "Copy image", not "Copy link".', 'warn');
    }
    document.addEventListener('paste', onPaste);
    // the button, for phones and tablets with no Ctrl+V
    sheet.querySelector('[data-a=paste]').onclick = async () => {
        try {
            for (const item of await navigator.clipboard.read()) {
                const type = item.types.find(t => t.startsWith('image/'));
                if (type) return use(await item.getType(type));
            }
            WG.showToast('No picture copied. Use "Copy image", not "Copy link".', 'warn');
        } catch (e) { WG.showToast('Could not paste. Allow it when asked, or upload instead.', 'warn'); }
    };
};

window.clearDifficultWord = function (id) {
    const prof = WG.getActiveProfile();
    const w = prof.words.find(x => x.id === id);
    if (!w) return;
    w.missedCount = 0;
    w.difficult = false;
    w.wrongHistory = [];
    WG.syncCurriculumAcrossProfiles();
    WG.saveState();
    window.renderWordLibrary();
    WG.refreshCurrentView();
    WG.showToast('Removed from Difficult list ✅', 'info');
};

window.renderWordLibrary = function () {
    const listEl = document.getElementById('word-library-list');
    const countEl = document.getElementById('library-count');
    if (!listEl) return;
    const prof = WG.getActiveProfile();
    const query = (document.getElementById('library-search').value || '').toLowerCase().trim();
    let words = (prof.words || []).slice().sort((a, b) => (b.freq || 0) - (a.freq || 0));
    if (query) {
        words = words.filter(w =>
            (w.target || '').toLowerCase().includes(query) ||
            (w.translit || '').toLowerCase().includes(query) ||
            (w.meaning || '').toLowerCase().includes(query)
        );
    }
    countEl.textContent = words.length;
    if (words.length === 0) {
        listEl.innerHTML = `<div class="p-6 rounded-2xl bg-cream-50 border border-cream-200 text-center text-sm font-bold text-slate-500">No words match your search.</div>`;
        return;
    }
    const lessonName = (id) => (WG.LESSONS.find(l => l.id === String(id)) || {}).englishTitle || 'Custom';
    listEl.innerHTML = words.map(w => {
        const stage = Math.max(0, Math.min(3, Math.floor(Number(w.stage)||0)));
        const meta = WG.STAGE_META[stage];
        const missed = w.missedCount || 0;
        return `
        <div class="p-3 rounded-2xl border-2 ${missed >= 2 ? 'border-rose-300 bg-rose-50/40' : 'border-cream-200 bg-cream-50/60'} flex items-center gap-3">
            <button onclick="quickChangePic('${escapeForInlineArg(w.id)}')" title="Click to change picture"
                    class="text-2xl shrink-0 p-1 rounded-lg hover:bg-cream-200">${WG.pics[WG.normalizeTargetKey(w.target)] ? WG.picHTML(w, 'small') : escapeForAttr(w.pic || '📖')}</button>
            <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                    <span lang="ur" class="urdu-text text-xl text-slate-800 leading-tight cursor-pointer hover:text-garden-700"
                          onclick="WG.speakWordWithMeaning('${escapeForInlineArg(w.target)}', '${escapeForInlineArg(w.translit || '')}', '${escapeForInlineArg(w.meaning)}')"
                          title="Click to hear word + meaning">${escapeForAttr(w.target)}</span>
                    <span class="text-[10px] px-2 py-0.5 rounded-full border font-display font-extrabold ${meta.badgeClass}">${meta.emoji} ${meta.name}</span>
                    <span class="text-[10px] px-2 py-0.5 rounded-full bg-cream-100 text-slate-500 font-bold">Freq ${escapeForAttr(w.freq || 1)}</span>
                    ${missed >= 2 ? `<span class="text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 font-bold">${escapeForAttr(missed)}x missed</span>` : ''}
                </div>
                <div class="text-xs text-slate-600 mt-0.5"><span class="font-semibold">${escapeForAttr(w.meaning)}</span>${w.translit ? ` • <span class="italic text-slate-400">${escapeForAttr(w.translit)}</span>` : ''}</div>
                <div class="text-[10px] text-slate-400 mt-0.5">${lessonName(w.lessonId)}</div>
            </div>
            <div class="flex flex-col gap-1 shrink-0">
                <button onclick="editWord('${escapeForInlineArg(w.id)}')" class="px-2.5 py-1 rounded-lg bg-skybrand-100 hover:bg-skybrand-200 text-skybrand-600 text-[11px] font-extrabold">✏️ Edit</button>
                ${missed >= 2
                    ? `<button onclick="clearDifficultWord('${escapeForInlineArg(w.id)}')" class="px-2.5 py-1 rounded-lg bg-garden-100 hover:bg-garden-200 text-garden-700 text-[11px] font-extrabold">✅ Clear</button>`
                    : `<button onclick="quickChangePic('${escapeForInlineArg(w.id)}')" class="px-2.5 py-1 rounded-lg bg-sunny-100 hover:bg-sunny-200 text-amber-800 text-[11px] font-extrabold">🖼️ Pic</button>`}
                <button onclick="deleteWord('${escapeForInlineArg(w.id)}')" class="px-2.5 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-600 text-[11px] font-extrabold">🗑 Delete</button>
            </div>
        </div>`;
    }).join('');
};

window.exportWordsJSON = function () {
    const prof = WG.getActiveProfile();
    const data = { exportedAt: new Date().toISOString(), words: prof.words, chapterReadings: prof.chapterReadings, badges: prof.badges || [], pics: WG.pics };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `wordgarden-backup-${Date.now()}.json`; a.click();
    URL.revokeObjectURL(url);
    WG.showToast('JSON backup downloaded ⬇️', 'success');
};

window.importWordsJSON = function (event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if(!confirm("Import only your own trusted backup. This can replace saved vocabulary and reading notes in this browser. Continue with a grown-up?")){event.target.value="";return;}
    if(file.size>30000000){WG.showToast("That backup is too large.","warn");event.target.value="";return;}
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const parsed = validateBackup(JSON.parse(e.target.result));
            const prof = WG.getActiveProfile();
            if (Array.isArray(parsed.words)) {
                prof.words = parsed.words.map(w => ({ ...w, nextReview: w.nextReview || Date.now() }));
            }
            if (parsed.chapterReadings) prof.chapterReadings = parsed.chapterReadings;
            if (Array.isArray(parsed.badges)) prof.badges = parsed.badges;
            WG.adoptPics(parsed.pics);
            WG.sanitizeProfile(prof);
            WG.syncCurriculumAcrossProfiles();
            WG.saveState();
            window.renderWordLibrary();
            WG.renderPoemView();
            WG.refreshCurrentView();
            WG.showToast('Backup imported ✅', 'success');
        } catch (err) {
            WG.showToast('Could not import that backup. Check its plain-text word, reading and picture data.', 'warn');
        }
    };
    reader.readAsText(file);
    event.target.value = '';
};

window.downloadGoogleSheetCSV = function () {
    const prof = WG.getActiveProfile();
    const rows = [['id', 'lessonId', 'urdu', 'translit', 'meaning', 'freq', 'picture', 'memoryTip', 'stage', 'missedCount']];
    prof.words.forEach(w => rows.push([
        w.id, w.lessonId, w.target, w.translit || '', w.meaning,
        w.freq || 1, w.pic || '', w.mem || '', w.stage || 0, w.missedCount || 0
    ]));
    const sheetText=v=>{const s=String(v);return /^\s*[=+@-]/.test(s)?"'"+s:s;};
    const csv = rows.map(r => r.map(v => `"${sheetText(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `wordgarden-words-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
    WG.showToast('CSV exported for Google Drive 📊', 'success');
};

window.connectAndSyncGoogleSheet = async function () {
    const urlInput = document.getElementById('drive-csv-url');
    const statusEl = document.getElementById('drive-sync-status');
    const url = (urlInput.value || '').trim();
    if (!url) { WG.showToast('Paste your published Google Sheet CSV link first', 'warn'); return; }
    let parsedUrl;try{parsedUrl=new URL(url)}catch{}
    if(!parsedUrl||parsedUrl.protocol!=='https:'||parsedUrl.hostname!=='docs.google.com'||!parsedUrl.pathname.startsWith('/spreadsheets/')||parsedUrl.username||parsedUrl.password){WG.showToast('Use an HTTPS published Google Sheets CSV link from docs.google.com.','warn');return;}
    if(!confirm('Ask a grown-up to check that this public Google Sheet contains learning words, not private information. Connecting sends a request to Google. Continue?'))return;
    WG.appState.driveCsvUrl = url;
    WG.saveState();
    statusEl.textContent = 'Syncing…';
    try {
        const res = await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer'});
        if (!res.ok) throw new Error('Network error');
        const text = await res.text();
        const lines = text.split(/\r?\n/).filter(Boolean);
        if (lines.length < 2) throw new Error('Empty sheet');
        const header = lines[0].split(',').map(h => h.replace(/^"|"$/g, '').trim().toLowerCase());
        const prof = WG.getActiveProfile();
        let added = 0;const additions=[];
        lines.slice(1).forEach(line => {
            const cols = []; let cur = '', inQuote = false;
            for (let i = 0; i < line.length; i++) {
                const ch = line[i];
                if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
                else if (ch === '"') inQuote = !inQuote;
                else if (ch === ',' && !inQuote) { cols.push(cur.trim()); cur = ''; }
                else cur += ch;
            }
            cols.push(cur.trim());
            const row = Object.create(null); header.forEach((h, i) => row[h] = cols[i] || '');
            const urdu = row.urdu || row.target;
            const meaning = row.meaning || row.english;
            if (!urdu || !meaning) return;
            if (prof.words.some(w => WG.normalizeTargetKey(w.target) === WG.normalizeTargetKey(urdu))) return;
            const candidate={
                id: row.id || `sheet-${Date.now()}-${added}`,
                lessonId: row.lessonid || row.lesson || '5',
                target: urdu, translit: row.translit || '',
                meaning, freq: parseInt(row.freq || '2', 10) || 2,
                pic: row.picture || row.pic || '📖',
                mem: row.memorytip || row.mem || '',
                lang: 'ur-PK', stage: 0, streak: 0,
                nextReview: Date.now(), createdAt: Date.now(),
                missedCount: 0, wrongHistory: []
            };if(!validImportedWord(candidate))throw Error("Unsafe sheet word data");additions.push(candidate);
            added++;
        });
        prof.words.push(...additions);
        WG.sanitizeProfile(prof);
        WG.syncCurriculumAcrossProfiles();
        WG.saveState();
        window.renderWordLibrary();
        WG.refreshCurrentView();
        statusEl.textContent = `✅ Synced (${added} new words)`;
        WG.showToast(`Synced ${added} new words from Google Drive ☁️`, 'success');
    } catch (err) {
        statusEl.textContent = '❌ Sync failed';
        WG.showToast('Could not sync — check that the link is published to the web as CSV', 'warn');
    }
};

window.restoreDefaultLessons = function () {
    if (!confirm('Restore all built-in lessons cleanly? Custom words in Lesson 5 will be kept.')) return;
    const prof = WG.getActiveProfile();

    // Keep custom words (Lesson 5 or user-added)
    const customWords = (prof.words || []).filter(w =>
        String(w.lessonId) === '5' ||
        String(w.id || '').startsWith('custom-') ||
        String(w.id || '').startsWith('sheet-')
    );

    // Clean rebuild from curriculum + custom (deduped by normalized target)
    prof.words = WG.buildCleanWordList(customWords);
    prof.chapterReadings = WG.cloneDefaultReadings();

    WG.sanitizeProfile(prof);
    WG.syncCurriculumAcrossProfiles();
    WG.saveState();
    window.renderWordLibrary();
    WG.renderPoemView();
    WG.renderLessonPills();
    WG.refreshCurrentView();
    WG.showToast('Default lessons restored cleanly 🔄', 'success');
};

window.copyBakedHtmlForGoogleSites = function () {
    const prof = WG.getActiveProfile();
    const payload = {
        words: prof.words.map(w => ({ ...w })),
        chapterReadings: prof.chapterReadings,
        driveUrl: WG.appState.driveCsvUrl || ''
    };
    const snippet = '<script>\nwindow.__BAKED_CURRICULUM__ = ' + JSON.stringify(payload, null, 2) + ';\nwindow.__BAKED_DRIVE_URL__ = ' + JSON.stringify(payload.driveUrl) + ';\n<\/script>';
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(snippet).then(() => {
            WG.showToast('Baked HTML copied — paste into Google Sites embed 📋', 'success');
        }).catch(() => {
            WG.showToast('Could not copy — check browser permissions', 'warn');
        });
    } else {
        const ta = document.createElement('textarea');
        ta.value = snippet; document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); document.body.removeChild(ta);
        WG.showToast('Baked HTML copied 📋', 'success');
    }
};

function escapeForAttr(str) {
    return String(str ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function escapeForInlineArg(str){
    return escapeForAttr(String(str ?? '').replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/\r/g,'\\r').replace(/\n/g,'\\n').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029'));
}
window.escapeForAttr=escapeForAttr;window.escapeForInlineArg=escapeForInlineArg;
