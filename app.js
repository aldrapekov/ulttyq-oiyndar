const UI = {
    ru: { game1: "Арқан Тартыс", game2: "Бәйге", game3: "Асық Ату", game4: "Случайный ученик", game5: "Қыз қуу", p: "Игрок", bot: "🤖 Бот (ИИ)", win: " победил(а)!", draw: "Ничья!", hand: "В руке: ", hit: "Сбито: ", aiRace: "🤖 ИИ скачет...", kqGap: "Разрыв: ", kqCaught: " (догнал!)", kqEscaped: " (оторвалась!)" },
    kz: { game1: "Арқан Тартыс", game2: "Бәйге", game3: "Асық Ату", game4: "Кездейсоқ оқушы", game5: "Қыз қуу", p: "Ойыншы", bot: "🤖 Бот (ЖИ)", win: " жеңді!", draw: "Тең!", hand: "Сақа: ", hit: "Кеней: ", aiRace: "🤖 ЖИ шауып барады...", kqGap: "Арақашықтық: ", kqCaught: " (қуып жетті!)", kqEscaped: " (ұзап кетті!)" },
    kk: { game1: "Арқан Тартыс", game2: "Бәйге", game3: "Асық Ату", game4: "Кездейсоқ оқушы", game5: "Қыз қуу", p: "Ойыншы", bot: "🤖 Бот (ЖИ)", win: " жеңді!", draw: "Тең!", hand: "Сақа: ", hit: "Кеней: ", aiRace: "🤖 ЖИ шауып барады...", kqGap: "Арақашықтық: ", kqCaught: " (қуып жетті!)", kqEscaped: " (ұзап кетті!)" },
    en: { game1: "Arkan Tartys", game2: "Baige", game3: "Asyk Atu", game4: "Random Student", game5: "Kyz Quu", p: "Player", bot: "🤖 Bot (AI)", win: " wins!", draw: "Draw!", hand: "In hand: ", hit: "Hit: ", aiRace: "🤖 AI is racing...", kqGap: "Gap: ", kqCaught: " (caught up!)", kqEscaped: " (broke away!)" }
};

function getAppLang() {
    const raw = localStorage.getItem('siteLanguage') || localStorage.getItem('gameLang') || 'ru';
    return UI[raw] ? raw : 'ru';
}

const diffMap = { 'easy': 6000, 'medium': 5000, 'hard': 4000, 'impossible': 3000 };
const sounds = { correct: new Audio('da.mp3'), wrong: new Audio('net.mp3'), win: new Audio('win.mp3') };
function playSnd(name) {
    const s = sounds[name];
    if (s) {
        try {
            s.pause();
            s.currentTime = 0;
            s.volume = 0.2;
            s.play().catch(() => {});
        } catch (e) {}
    }
}

function setTxt(id, txt) { const el = document.getElementById(id); if (el) el.innerText = txt; }
function setDisplay(id, style) { const el = document.getElementById(id); if (el) el.style.display = style; }

// --- ГЕНЕРАЦИЯ ВОПРОСОВ (Пользовательский ИИ с резервной математикой) ---
function generateQuestionData() {
    const savedData = localStorage.getItem('myCustomQuestions') || localStorage.getItem('custom_questions');
    if (savedData) {
        try {
            const customDB = JSON.parse(savedData);
            if (Array.isArray(customDB) && customDB.length > 0) {
                const q = customDB[Math.floor(Math.random() * customDB.length)];
                if (q && q.q && q.correct !== undefined && Array.isArray(q.wrong)) {
                    return { text: q.q, correct: q.correct, options: [q.correct, ...q.wrong].sort(() => Math.random() - 0.5) };
                }
            }
        } catch (e) {
            // Fallback to built-in math questions if stored JSON is invalid
        }
    }

    let a = Math.floor(Math.random() * 20) + 1;
    let b = Math.floor(Math.random() * 20) + 1;
    let correct, text;
    if (Math.random() > 0.5) {
        correct = a + b;
        text = `${a} + ${b}`;
    } else {
        if (a < b) [a, b] = [b, a];
        correct = a - b;
        text = `${a} - ${b}`;
    }
    const opts = new Set([correct]);
    while (opts.size < 4) {
        opts.add(correct + (Math.floor(Math.random() * 10) - 5));
    }
    return { text, correct, options: Array.from(opts).sort(() => Math.random() - 0.5) };
}

// --- ТАЙМЕРЫ ---
let timerId = null;
function startPveTimer(barElementId, onTimeoutCallback) {
    clearTimeout(timerId);
    const bar = document.getElementById(barElementId);
    if(!bar) return;
    
    const diff = localStorage.getItem('gameDiff') || 'medium';
    const timeMs = diffMap[diff];

    bar.style.animation = 'none';
    void bar.offsetWidth; 
    bar.style.animation = `shrink ${timeMs}ms linear forwards`;
    
    const box = document.getElementById(barElementId.replace('timer', 'timer-box'));
    if(box) box.style.display = 'block';

    timerId = setTimeout(() => {
        playSnd('wrong');
        onTimeoutCallback(); 
    }, timeMs);
}
function stopTimer() {
    clearTimeout(timerId);
    document.querySelectorAll('.timer-bar').forEach(b => b.style.animation = 'none');
    document.querySelectorAll('.timer-container').forEach(c => c.style.display = 'none');
}

// --- ОСНОВНОЙ APP (Управление состояниями) ---
const app = {
    mode: 'pve',

    _getSelects() {
        return {
            modeEl: document.getElementById('select-param-1') || document.getElementById('mode-select'),
            playersEl: document.getElementById('select-param-2') || document.getElementById('players-select'),
            diffEl: document.getElementById('select-param-3') || document.getElementById('difficulty-select'),
            playersWrap: document.getElementById('group-param-2') || document.getElementById('wrap-players'),
            diffWrap: document.getElementById('group-param-3') || document.getElementById('wrap-difficulty'),
            langEl: document.getElementById('lang-select')
        };
    },

    initSettings() {
        const { modeEl, playersEl, diffEl } = this._getSelects();
        if (modeEl && modeEl.id === 'select-param-1') {
            modeEl.innerHTML = `
                <option value="pve" data-i18n="optPve">игрок vs ИИ</option>
                <option value="pvp" data-i18n="optPvp">игрок vs игрок</option>
            `;
        }
        if (playersEl && playersEl.id === 'select-param-2') {
            playersEl.innerHTML = `
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
            `;
        }
        [modeEl, playersEl, diffEl].forEach(el => {
            if (el && !el.dataset.boundChange) {
                el.addEventListener('change', () => this.saveSettings());
                el.dataset.boundChange = '1';
            }
        });
        if (typeof window.setLanguage === 'function') {
            window.setLanguage(localStorage.getItem('siteLanguage') || 'ru');
        }
        this.updateInterface();
    },

    saveSettings() {
        const { modeEl, playersEl, diffEl, langEl } = this._getSelects();
        if (modeEl) {
            localStorage.setItem('gameMode', modeEl.value);
            if (langEl) localStorage.setItem('gameLang', langEl.value);
            if (diffEl) localStorage.setItem('gameDiff', diffEl.value);
            if (playersEl) localStorage.setItem('gamePlayers', playersEl.value);
            this.updateInterface();
        }
    },

    loadSettings() {
        this.mode = localStorage.getItem('gameMode') || 'pve';
        const { modeEl, playersEl, diffEl, langEl } = this._getSelects();
        if (modeEl) {
            modeEl.value = this.mode;
            if (langEl) langEl.value = getAppLang();
            if (diffEl) diffEl.value = localStorage.getItem('gameDiff') || 'medium';
            if (playersEl) playersEl.value = localStorage.getItem('gamePlayers') || '2';
        }
    },

    updateInterface() {
        this.loadSettings();
        const lang = getAppLang();
        const t = UI[lang];
        const isPve = this.mode === 'pve';

        const urlParams = new URLSearchParams(window.location.search);
        const gameType = urlParams.get('game') || 'arkan';

        const navTitleEl = document.getElementById('top-nav-title');
        if (navTitleEl) {
            const topTitles = { 'arkan': 'ARQAN TARTYS', 'baige': 'BÁIGE', 'asyk': 'ASYQ ATU', 'kyzquu': 'QYZ QUU' };
            navTitleEl.innerText = topTitles[gameType] || 'ÚLY DALA OIYNDARY';
        }

        const bgVideo = document.getElementById('menu-bg-video');
        if (bgVideo) {
            const videos = {
                'arkan': 'arkan_bg.mp4',
                'baige': 'baige_bg.mp4',
                'asyk': 'asyk_bg.mp4',
                'kyzquu': 'kyzquu_bg.mp4'
            };
            const targetVideo = videos[gameType];
            if (targetVideo && !bgVideo.src.includes(targetVideo)) {
                bgVideo.src = targetVideo;
            }
        }

        const { playersWrap, diffWrap } = this._getSelects();
        if (diffWrap && gameType !== 'dombra') {
            diffWrap.style.display = isPve ? 'flex' : 'none';
        }
        if (playersWrap && gameType !== 'dombra') {
            playersWrap.style.display = (isPve || gameType !== 'baige') ? 'none' : 'flex';
        }

        let p2Name = isPve ? t.bot : t.p + ' 2';
        setTxt('at-team-a', t.p + ' 1'); setTxt('at-team-b', p2Name);
        setTxt('as-name-1', t.p + ' 1'); setTxt('as-name-2', p2Name);
        let p2NameKq = isPve ? t.bot : t.p + ' 2 (Қыз)';
        setTxt('kq-team-a', t.p + ' 1 (Жігіт)'); setTxt('kq-team-b', p2NameKq);

        setDisplay('at-ai-status', isPve ? 'flex' : 'none'); setDisplay('at-p2-controls', isPve ? 'none' : 'flex');
        setDisplay('as-ai-status', isPve ? 'flex' : 'none'); setDisplay('as-p2-controls', isPve ? 'none' : 'block');
        setDisplay('kq-ai-status', isPve ? 'flex' : 'none'); setDisplay('kq-p2-controls', isPve ? 'none' : 'flex');
    },

    startGame(type) {
        const urlParams = new URLSearchParams(window.location.search);
        const gameType = type || urlParams.get('game') || 'arkan';
        window.location.href = `${gameType}.html`;
    },

    goHome() {
        stopTimer();
        window.location.href = 'index.html'; // Возврат на главный экран с видео
    },

    showWin(text) {
        stopTimer();
        setTxt('winner-text', text);
        document.getElementById('modal').classList.add('active');
    },

    restartCurrentGame() {
        location.reload();
    }
};
window.app = app;

// --- ФУНКЦИИ ГЕНЕРАТОРА (КОПИРОВАНИЕ И ЗАПУСК) ---
function copyPrompt() {
    const promptText = document.getElementById('prompt-to-copy');
    if (promptText) {
        promptText.select();
        document.execCommand('copy');
        alert("Задание скопировано! Вставьте его в любой ИИ вместе с вашим текстом.");
    }
}

function launchSelectedGame() {
    let rawText = document.getElementById('ai-json-result').value.trim();
    if (!rawText) { alert("Вставьте результат от ИИ!"); return; }
    
    try {
        rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
        let questions = JSON.parse(rawText);
        
        localStorage.setItem('myCustomQuestions', JSON.stringify(questions));
        app.saveSettings();
        
        // Берем название игры из URL и переходим на ее страницу
        const urlParams = new URLSearchParams(window.location.search);
        const gameType = urlParams.get('game') || 'arkan';
        window.location.href = `${gameType}.html`;
    } catch (error) {
        alert("Ошибка чтения JSON! Убедитесь, что скопировали код без лишнего текста.");
    }
}

// --- ЛОГИКА АРКАН ТАРТЫС ---
const arkanGame = {
    score: 0, active: false,
    start() {
        this.score = 0; this.active = true;
        document.getElementById('rope-marker').style.left = '50%';
        document.getElementById('modal').classList.remove('active');
        this.nextQ('a');
        if(app.mode === 'pvp') this.nextQ('b');
    },
    nextQ(team) {
        if (!this.active) return;
        const data = generateQuestionData();
        setTxt(`at-q-${team}`, data.text);
        const div = document.getElementById(`at-opt-${team}`);
        if(div) {
            div.innerHTML = '';
            data.options.forEach(opt => {
                let b = document.createElement('button');
                b.className = 'arkan-btn'; b.innerText = opt;
                b.onclick = () => this.check(team, opt, data.correct, b);
                div.appendChild(b);
            });
        }
        if(app.mode === 'pve' && team === 'a') {
            startPveTimer('at-timer', () => { this.score++; this.updateVisuals(); if(this.active) this.nextQ('a'); });
        }
    },
    check(team, val, corr, btn) {
        if(!this.active) return;
        if(val == corr) { playSnd('correct'); this.score += (team === 'a' ? -1 : 1); } 
        else { playSnd('wrong'); btn.style.background = '#555'; setTimeout(()=> btn.style.background='', 300); this.score += (team === 'a' ? 1 : -1); }
        this.updateVisuals(); if(this.active) this.nextQ(team);
    },
    updateVisuals() {
        const lang = getAppLang();
        let visualScore = Math.max(-5, Math.min(5, this.score));
        document.getElementById('rope-marker').style.left = (50 + (visualScore * 8)) + '%';
        if(this.score <= -5) { this.active = false; stopTimer(); setTimeout(() => app.showWin(UI[lang].p + " 1" + UI[lang].win), 800); } 
        else if(this.score >= 5) { this.active = false; stopTimer(); setTimeout(() => app.showWin((app.mode==='pve' ? UI[lang].bot : UI[lang].p + " 2") + UI[lang].win), 800); }
    }
};

// --- ЛОГИКА БӘЙГЕ ---
const baigeGame = {
    players: [], active: false,
    start() {
        this.active = true; document.getElementById('modal').classList.remove('active');
        const count = app.mode === 'pve' ? 2 : parseInt(localStorage.getItem('gamePlayers') || '2');
        const trackDiv = document.getElementById('race-track'); trackDiv.innerHTML = '<div class="finish-line"></div>';
        const controlsDiv = document.getElementById('baige-controls'); controlsDiv.innerHTML = '';
        this.players = [];
        const lang = getAppLang();
        const laneHeightPercent = (100 / count).toFixed(2) + '%';
        let horseTop = count === 2 ? '10px' : (count === 3 ? '0px' : '-5px'); 
        let horseSize = count === 2 ? '100px' : (count === 3 ? '80px' : '60px');

        for(let i=1; i<=count; i++) {
            this.players.push({ id: i, progress: 92 });
            const lane = document.createElement('div');
            lane.className = 'track-lane'; lane.style.height = laneHeightPercent;
            lane.innerHTML = `<img src="horse.gif" class="horse" id="horse-${i}" style="left: 92%; top: ${horseTop}; height: ${horseSize};">`;
            trackDiv.appendChild(lane);
            
            const pName = (app.mode === 'pve' && i === 2) ? UI[lang].bot : UI[lang].p + ' ' + i;
            const panel = document.createElement('div'); panel.className = `player-panel p${i}-color`;
            if (app.mode === 'pve' && i === 2) {
                panel.innerHTML = `<div class="player-header">${pName}</div><div class="ai-status" style="display:flex; flex:1; font-size:1.1rem;">${UI[lang].aiRace}</div>`;
            } else {
                panel.innerHTML = `<div class="player-header">${pName}</div>
                                   ${i===1 && app.mode==='pve' ? '<div class="timer-container" id="bg-timer-box"><div class="timer-bar" id="bg-timer"></div></div>' : ''}
                                   <div class="baige-q-box" id="bq-${i}">...</div><div class="baige-options" id="bopt-${i}"></div>`;
            }
            controlsDiv.appendChild(panel); this.nextQ(i);
        }
    },
    nextQ(id) {
        if (!this.active || (app.mode === 'pve' && id === 2)) return; 
        const data = generateQuestionData(); setTxt(`bq-${id}`, data.text);
        const div = document.getElementById(`bopt-${id}`);
        if(div) {
            div.innerHTML = '';
            data.options.forEach(opt => {
                let b = document.createElement('button'); b.className = 'baige-btn'; b.innerText = opt;
                b.onclick = () => this.check(id, opt, data.correct, b); div.appendChild(b);
            });
        }
        if(app.mode === 'pve' && id === 1) startPveTimer('bg-timer', () => { this.applyMove(2); this.nextQ(1); }); 
    },
    check(id, val, corr, btn) {
        if(!this.active) return;
        if(val == corr) { playSnd('correct'); this.applyMove(id); if(this.active) this.nextQ(id); } 
        else { playSnd('wrong'); btn.style.background = '#555'; setTimeout(()=> btn.style.background='', 300); if(app.mode === 'pve' && id === 1) { this.applyMove(2); if(this.active) this.nextQ(1); } }
    },
    applyMove(id) {
        const pIndex = id - 1; this.players[pIndex].progress -= 10;
        if(this.players[pIndex].progress < 5) this.players[pIndex].progress = 5;
        document.getElementById(`horse-${id}`).style.left = this.players[pIndex].progress + '%';
        const lang = getAppLang();
        if(this.players[pIndex].progress <= 5) {
            this.active = false; const pName = (app.mode === 'pve' && id === 2) ? UI[lang].bot : UI[lang].p + ' ' + id;
            app.showWin(pName + UI[lang].win);
        }
    }
};

// --- ЛОГИКА АСЫҚ АТУ ---
const asykGame = {
    p1: { ammo: 10, score: 0 }, p2: { ammo: 10, score: 0 }, active: false,
    start() {
        this.active = true; document.getElementById('modal').classList.remove('active');
        this.p1 = { ammo: 10, score: 0 }; this.p2 = { ammo: 10, score: 0 };
        for(let i=1; i<=2; i++) {
            this.updateStats(i); const field = document.getElementById(`as-field-${i}`);
            if(field) {
                field.innerHTML = '';
                for(let k=0; k<10; k++) { let a = document.createElement('div'); a.className = 'asyk-target'; a.innerHTML = '<img src="asyq.png" alt="Асық">'; a.id = `as-target-${i}-${k}`; field.appendChild(a); }
            }
        }
        this.nextQ(1); if(app.mode === 'pvp') this.nextQ(2);
    },
    updateStats(id) {
        const lang = getAppLang();
        setTxt(`as-hand-${id}`, UI[lang].hand + (id===1?this.p1.ammo:this.p2.ammo)); setTxt(`as-score-${id}`, UI[lang].hit + (id===1?this.p1.score:this.p2.score));
    },
    nextQ(id) {
        if (!this.active) return;
        const p = id===1 ? this.p1 : this.p2; if (p.ammo <= 0) return;
        const data = generateQuestionData(); setTxt(`as-q-${id}`, data.text);
        const div = document.getElementById(`as-opt-${id}`);
        if(div) { div.innerHTML = ''; data.options.forEach(opt => { let b = document.createElement('button'); b.className = 'asyk-btn'; b.innerText = opt; b.onclick = () => this.check(id, opt, data.correct, b); div.appendChild(b); }); }
        if(app.mode === 'pve' && id === 1) startPveTimer('as-timer', () => { this.applyScore(2); this.checkEnd(); });
    },
    check(id, val, corr, btn) {
        if(!this.active) return;
        if(val == corr) { playSnd('correct'); this.applyScore(id); } 
        else { playSnd('wrong'); if(app.mode === 'pve' && id === 1) this.applyScore(2); else { (id===1?this.p1:this.p2).ammo--; this.updateStats(id); } }
        this.checkEnd(id);
    },
    applyScore(id) {
        const p = id===1 ? this.p1 : this.p2;
        if(app.mode === 'pve' && id === 2) { this.p1.ammo--; } else { p.ammo--; }
        const target = document.getElementById(`as-target-${id}-${p.score}`); if(target) target.classList.add('hit');
        p.score++; this.updateStats(1); this.updateStats(2);
    },
    checkEnd(lastId = 1) {
        if(!this.active) return;
        let isEnd = (app.mode === 'pve' && this.p1.ammo <= 0) || (app.mode === 'pvp' && this.p1.ammo <= 0 && this.p2.ammo <= 0);
        if (isEnd) {
            this.active = false; stopTimer(); const lang = getAppLang();
            let text = this.p1.score > this.p2.score ? UI[lang].p + " 1" + UI[lang].win : (this.p2.score > this.p1.score ? (app.mode==='pve'?UI[lang].bot:UI[lang].p + " 2") + UI[lang].win : UI[lang].draw);
            app.showWin(text);
        } else {
            if(app.mode === 'pve') this.nextQ(1); else if (lastId === 1 && this.p1.ammo > 0) this.nextQ(1); else if (lastId === 2 && this.p2.ammo > 0) this.nextQ(2);
        }
    }
};

// --- ЛОГИКА ҚЫЗ ҚУУ (Погоня по разрыву с плавной интерполяцией и границами) ---
const kyzquuGame = {
    gap: 1,
    maxGap: 2,
    active: false,
    boyX: null,
    girlX: null,
    boyDash: 0,
    girlDash: 0,
    rafId: null,
    lastFrameTs: 0,

    _clamp(val, min, max) {
        return Math.max(min, Math.min(max, val));
    },

    _getLayoutMetrics() {
        const arena = document.getElementById('kyzquu-arena') || document.querySelector('.kyzquu-arena');
        const boyEl = document.getElementById('kq-boy');
        const girlEl = document.getElementById('kq-girl');
        if (!arena || !boyEl || !girlEl) return null;

        const pad = 12;
        const arenaW = arena.clientWidth || 400;
        const arenaH = arena.clientHeight || 300;
        const boyW = boyEl.offsetWidth || 110;
        const boyH = boyEl.offsetHeight || 85;
        const girlW = girlEl.offsetWidth || 98;
        const girlH = girlEl.offsetHeight || 75;

        const boyMinX = pad;
        const boyMaxX = Math.max(pad, arenaW - boyW - pad);
        const girlMinX = pad;
        const girlMaxX = Math.max(pad, arenaW - girlW - pad);

        const boyY = this._clamp(arenaH * 0.72, pad, Math.max(pad, arenaH - boyH - pad));
        const girlY = this._clamp(arenaH * 0.56, pad, Math.max(pad, arenaH - girlH - pad));

        const t = this._clamp(this.gap / (this.maxGap + 1), 0, 1);
        const boyRatio = 0.52 * (1 - t) + 0.04 * t;
        const girlRatio = 0.56 * (1 - t) + 0.96 * t;

        const maxDashPx = Math.min(28, arenaW * 0.06);
        const boyDashPx = Math.sin(this.boyDash * Math.PI) * maxDashPx;
        const girlDashPx = Math.sin(this.girlDash * Math.PI) * maxDashPx;

        const boyTargetX = this._clamp(boyMinX + (boyMaxX - boyMinX) * boyRatio + boyDashPx, boyMinX, boyMaxX);
        const girlTargetX = this._clamp(girlMinX + (girlMaxX - girlMinX) * girlRatio + girlDashPx, girlMinX, girlMaxX);

        return {
            boyEl, girlEl,
            boyMinX, boyMaxX, boyY, boyTargetX,
            girlMinX, girlMaxX, girlY, girlTargetX
        };
    },

    _applyTransforms(m) {
        const bx = this._clamp(this.boyX, m.boyMinX, m.boyMaxX);
        const gx = this._clamp(this.girlX, m.girlMinX, m.girlMaxX);
        this.boyX = bx;
        this.girlX = gx;
        m.boyEl.style.transform = `translate3d(${bx.toFixed(2)}px, ${m.boyY.toFixed(2)}px, 0)`;
        m.girlEl.style.transform = `translate3d(${gx.toFixed(2)}px, ${m.girlY.toFixed(2)}px, 0)`;
    },

    _startLoop() {
        if (this.rafId) cancelAnimationFrame(this.rafId);
        this.lastFrameTs = performance.now();
        const step = (now) => {
            const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTs) / 1000));
            this.lastFrameTs = now;

            if (this.boyDash > 0.005) this.boyDash *= Math.pow(0.015, dt);
            else this.boyDash = 0;

            if (this.girlDash > 0.005) this.girlDash *= Math.pow(0.015, dt);
            else this.girlDash = 0;

            const m = this._getLayoutMetrics();
            if (m) {
                if (this.boyX === null) this.boyX = m.boyTargetX;
                if (this.girlX === null) this.girlX = m.girlTargetX;

                const alpha = 1 - Math.pow(0.0012, dt);
                this.boyX += (m.boyTargetX - this.boyX) * alpha;
                this.girlX += (m.girlTargetX - this.girlX) * alpha;
                this._applyTransforms(m);
            }

            const settled = m &&
                Math.abs(this.boyX - m.boyTargetX) < 0.25 &&
                Math.abs(this.girlX - m.girlTargetX) < 0.25 &&
                this.boyDash === 0 &&
                this.girlDash === 0;

            if (this.active || !settled) {
                this.rafId = requestAnimationFrame(step);
            } else {
                this.rafId = null;
            }
        };
        this.rafId = requestAnimationFrame(step);
    },

    start() {
        this.gap = 1;
        this.active = true;
        this.boyDash = 0;
        this.girlDash = 0;
        this.boyX = null;
        this.girlX = null;
        document.getElementById('modal').classList.remove('active');

        const m = this._getLayoutMetrics();
        if (m) {
            this.boyX = m.boyTargetX;
            this.girlX = m.girlTargetX;
            this._applyTransforms(m);
        }

        if (!this._boundResize) {
            this._boundResize = true;
            const clampNow = () => {
                const metrics = this._getLayoutMetrics();
                if (metrics) {
                    if (this.boyX === null) this.boyX = metrics.boyTargetX;
                    if (this.girlX === null) this.girlX = metrics.girlTargetX;
                    this._applyTransforms(metrics);
                }
            };
            window.addEventListener('resize', clampNow);
            ['kq-boy', 'kq-girl'].forEach(id => {
                const img = document.getElementById(id);
                if (img) img.addEventListener('load', clampNow);
            });
        }

        this.updateVisuals();
        this._startLoop();
        this.nextQ('a');
        if (app.mode === 'pvp') this.nextQ('b');
    },

    nextQ(team) {
        if (!this.active) return;
        const data = generateQuestionData();
        setTxt(`kq-q-${team}`, data.text);
        const div = document.getElementById(`kq-opt-${team}`);
        if (div) {
            div.innerHTML = '';
            data.options.forEach(opt => {
                const b = document.createElement('button');
                b.className = 'arkan-btn';
                b.innerText = opt;
                b.onclick = () => this.check(team, opt, data.correct, b);
                div.appendChild(b);
            });
        }
        if (app.mode === 'pve' && team === 'a') {
            startPveTimer('kq-timer', () => {
                if (!this.active) return;
                this.gap += 1;
                this.girlDash = 1;
                this.updateVisuals();
                if (this.active) this.nextQ('a');
            });
        }
    },

    check(team, val, corr, btn) {
        if (!this.active) return;
        if (val == corr) {
            playSnd('correct');
            if (team === 'a') {
                this.gap = Math.max(0, this.gap - 1);
                this.boyDash = 1;
            } else {
                this.gap += 1;
                this.girlDash = 1;
            }
        } else {
            playSnd('wrong');
            btn.style.background = '#555';
            setTimeout(() => { btn.style.background = ''; }, 300);
            if (app.mode === 'pve' && team === 'a') {
                this.gap += 1;
                this.girlDash = 1;
            }
        }
        this.updateVisuals();
        if (this.active) this.nextQ(team);
    },

    updateVisuals() {
        const lang = getAppLang();
        setTxt('kq-gap-badge', `${UI[lang].kqGap}${this.gap}`);
        if (!this.rafId) this._startLoop();

        if (this.gap <= 0) {
            this.active = false;
            stopTimer();
            setTimeout(() => app.showWin(UI[lang].p + " 1 (Жігіт)" + UI[lang].win + UI[lang].kqCaught), 450);
        } else if (this.gap > this.maxGap) {
            this.active = false;
            stopTimer();
            const pName = app.mode === 'pve' ? UI[lang].bot : UI[lang].p + " 2 (Қыз)";
            setTimeout(() => app.showWin(pName + UI[lang].win + UI[lang].kqEscaped), 450);
        }
    }
};

// --- ЕДИНСТВЕННЫЙ АВТОЗАПУСК ---
document.addEventListener('DOMContentLoaded', () => {
    app.updateInterface(); 
    if (document.getElementById('arkan-screen')) arkanGame.start();
    if (document.getElementById('baige-screen')) baigeGame.start();
    if (document.getElementById('asyk-screen')) asykGame.start();
    if (document.getElementById('kyzquu-screen')) kyzquuGame.start();
    const bgm = document.getElementById('bgm'); if (bgm && bgm.paused) { bgm.volume = 0.3; bgm.play().catch(()=>{}); }
});
