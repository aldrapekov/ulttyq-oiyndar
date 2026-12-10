const UI = {
    ru: { game1: "Арқан Тартыс", game2: "Бәйге", game3: "Асық Ату", game4: "Случайный ученик", game5: "Қыз қуу", p: "Игрок", bot: "🤖 Бот (ИИ)", win: " победил(а)!", draw: "Ничья!", hand: "В руке: ", hit: "Сбито: ", aiRace: "🤖 ИИ скачет...", kqGap: "Разрыв: ", kqCaught: " (догнал!)", kqEscaped: " (оторвалась!)" },
    kz: { game1: "Арқан Тартыс", game2: "Бәйге", game3: "Асық Ату", game4: "Кездейсоқ оқушы", game5: "Қыз қуу", p: "Ойыншы", bot: "🤖 Бот (ЖИ)", win: " жеңді!", draw: "Тең!", hand: "Қолда: ", hit: "Құлатылды: ", aiRace: "🤖 ЖИ шауып барады...", kqGap: "Арақашықтық: ", kqCaught: " (қуып жетті!)", kqEscaped: " (ұзап кетті!)" },
    kk: { game1: "Арқан Тартыс", game2: "Бәйге", game3: "Асық Ату", game4: "Кездейсоқ оқушы", game5: "Қыз қуу", p: "Ойыншы", bot: "🤖 Бот (ЖИ)", win: " жеңді!", draw: "Тең!", hand: "Қолда: ", hit: "Құлатылды: ", aiRace: "🤖 ЖИ шауып барады...", kqGap: "Арақашықтық: ", kqCaught: " (қуып жетті!)", kqEscaped: " (ұзап кетті!)" },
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
        document.getElementById('modal').classList.remove('active');
        if (window.Scenes25D && Scenes25D.ArkanScene) {
            Scenes25D.ArkanScene.init(document.getElementById('arkan-arena-3d'));
            Scenes25D.ArkanScene.setScore(0);
        }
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
        if (window.Scenes25D && Scenes25D.ArkanScene) {
            Scenes25D.ArkanScene.setScore(this.score);
        }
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
        const trackDiv = document.getElementById('race-track');
        if (window.Scenes25D && Scenes25D.BaigeScene) {
            Scenes25D.BaigeScene.init(trackDiv, count);
        }
        const controlsDiv = document.getElementById('baige-controls'); controlsDiv.innerHTML = '';
        this.players = [];
        const lang = getAppLang();

        for(let i=1; i<=count; i++) {
            this.players.push({ id: i, progress: 92 });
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
        if (window.Scenes25D && Scenes25D.BaigeScene) {
            Scenes25D.BaigeScene.setProgress(id, this.players[pIndex].progress, true);
        }
        const lang = getAppLang();
        if(this.players[pIndex].progress <= 5) {
            this.active = false; stopTimer();
            const pName = (app.mode === 'pve' && id === 2) ? UI[lang].bot : UI[lang].p + ' ' + id;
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
        if (window.Scenes25D && Scenes25D.AsykScene) {
            Scenes25D.AsykScene.init(document.getElementById('asyk-arena-3d'));
        }
        for(let i=1; i<=2; i++) {
            this.updateStats(i);
        }
        this.nextQ(1); if(app.mode === 'pvp') this.nextQ(2);
    },
    disablePlayerControls(id) {
        const div = document.getElementById(`as-opt-${id}`);
        if (!div) return;
        div.querySelectorAll('button').forEach(btn => {
            btn.disabled = true;
            btn.classList.add('is-disabled');
        });
    },
    updateStats(id) {
        const lang = getAppLang();
        const p = id === 1 ? this.p1 : this.p2;
        p.ammo = Math.max(0, p.ammo);
        setTxt(`as-hand-${id}`, UI[lang].hand + p.ammo);
        setTxt(`as-score-${id}`, UI[lang].hit + p.score);
        if (p.ammo <= 0) {
            this.disablePlayerControls(id);
        }
    },
    nextQ(id) {
        if (!this.active) return;
        const p = id===1 ? this.p1 : this.p2;
        if (p.ammo <= 0) {
            this.disablePlayerControls(id);
            return;
        }
        const data = generateQuestionData(); setTxt(`as-q-${id}`, data.text);
        const div = document.getElementById(`as-opt-${id}`);
        if(div) { div.innerHTML = ''; data.options.forEach(opt => { let b = document.createElement('button'); b.className = 'asyk-btn'; b.innerText = opt; b.onclick = () => this.check(id, opt, data.correct, b); div.appendChild(b); }); }
        if(app.mode === 'pve' && id === 1) startPveTimer('as-timer', () => {
            if (!this.active || this.p1.ammo <= 0) return;
            if (window.Scenes25D && Scenes25D.AsykScene) {
                Scenes25D.AsykScene.throwAsyk(2, true, this.p2.score);
            }
            this.applyScore(2); this.checkEnd();
        });
    },
    check(id, val, corr, btn) {
        const p = id === 1 ? this.p1 : this.p2;
        if(!this.active || p.ammo <= 0) return;
        if(val == corr) {
            playSnd('correct');
            const targetIdx = id === 1 ? this.p1.score : this.p2.score;
            if (window.Scenes25D && Scenes25D.AsykScene) {
                Scenes25D.AsykScene.throwAsyk(id, true, targetIdx);
            }
            this.applyScore(id);
        } else {
            playSnd('wrong');
            if (btn) { btn.style.background = '#555'; setTimeout(() => { btn.style.background = ''; }, 300); }
            if (window.Scenes25D && Scenes25D.AsykScene) {
                Scenes25D.AsykScene.throwAsyk(id, false, 0);
            }
            if(app.mode === 'pve' && id === 1) {
                if (window.Scenes25D && Scenes25D.AsykScene) {
                    Scenes25D.AsykScene.throwAsyk(2, true, this.p2.score);
                }
                this.applyScore(2);
            } else {
                p.ammo = Math.max(0, p.ammo - 1);
                this.updateStats(id);
            }
        }
        this.checkEnd(id);
    },
    applyScore(id) {
        const p = id===1 ? this.p1 : this.p2;
        if(app.mode === 'pve' && id === 2) { this.p1.ammo = Math.max(0, this.p1.ammo - 1); } else { p.ammo = Math.max(0, p.ammo - 1); }
        p.score++; this.updateStats(1); this.updateStats(2);
    },
    checkEnd(lastId = 1) {
        if(!this.active) return;
        if (this.p1.ammo <= 0) this.disablePlayerControls(1);
        if (this.p2.ammo <= 0) this.disablePlayerControls(2);
        let isEnd = (app.mode === 'pve' && this.p1.ammo <= 0) || (app.mode === 'pvp' && this.p1.ammo <= 0 && this.p2.ammo <= 0);
        if (isEnd) {
            this.active = false; stopTimer();
            this.disablePlayerControls(1); this.disablePlayerControls(2);
            const lang = getAppLang();
            let text = this.p1.score > this.p2.score ? UI[lang].p + " 1" + UI[lang].win : (this.p2.score > this.p1.score ? (app.mode==='pve'?UI[lang].bot:UI[lang].p + " 2") + UI[lang].win : UI[lang].draw);
            setTimeout(() => app.showWin(text), 450);
        } else {
            if(app.mode === 'pve') this.nextQ(1); else if (lastId === 1 && this.p1.ammo > 0) this.nextQ(1); else if (lastId === 2 && this.p2.ammo > 0) this.nextQ(2);
        }
    }
};

// --- ЛОГИКА ҚЫЗ ҚУУ (Погоня по разрыву на 2.5D-сцене Three.js) ---
const kyzquuGame = {
    gap: 2,
    maxGap: 4,
    active: false,

    start() {
        this.gap = 2;
        this.active = true;
        document.getElementById('modal').classList.remove('active');

        if (window.Scenes25D && Scenes25D.KyzquuScene) {
            Scenes25D.KyzquuScene.init(document.getElementById('kyzquu-canvas-wrap'));
            Scenes25D.KyzquuScene.setState(this.gap, false, false);
        }

        this.updateVisuals();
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
                this.gap = Math.min(this.maxGap, this.gap + 1);
                if (window.Scenes25D && Scenes25D.KyzquuScene) {
                    Scenes25D.KyzquuScene.setState(this.gap, false, true);
                }
                this.updateVisuals();
                if (this.active) this.nextQ('a');
            });
        }
    },

    check(team, val, corr, btn) {
        if (!this.active) return;
        let boyBurst = false;
        let girlBurst = false;
        if (val == corr) {
            playSnd('correct');
            if (team === 'a') {
                this.gap = Math.max(0, this.gap - 1);
                boyBurst = true;
            } else {
                this.gap = Math.min(this.maxGap, this.gap + 1);
                girlBurst = true;
            }
        } else {
            playSnd('wrong');
            btn.style.background = '#555';
            setTimeout(() => { btn.style.background = ''; }, 300);
            if (app.mode === 'pve' && team === 'a') {
                this.gap = Math.min(this.maxGap, this.gap + 1);
                girlBurst = true;
            }
        }
        if (window.Scenes25D && Scenes25D.KyzquuScene) {
            Scenes25D.KyzquuScene.setState(this.gap, boyBurst, girlBurst);
        }
        this.updateVisuals();
        if (this.active) this.nextQ(team);
    },

    updateVisuals() {
        const lang = getAppLang();
        setTxt('kq-gap-badge', `${UI[lang].kqGap}${this.gap}`);

        if (this.gap <= 0) {
            this.active = false;
            stopTimer();
            setTimeout(() => app.showWin(UI[lang].p + " 1 (Жігіт)" + UI[lang].win + UI[lang].kqCaught), 450);
        } else if (this.gap >= this.maxGap) {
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
