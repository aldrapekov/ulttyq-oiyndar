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
            kuiEl: document.getElementById('select-bgm-kui'),
            playersWrap: document.getElementById('group-param-2') || document.getElementById('wrap-players'),
            diffWrap: document.getElementById('group-param-3') || document.getElementById('wrap-difficulty'),
            langEl: document.getElementById('lang-select')
        };
    },

    initSettings() {
        const { modeEl, playersEl, diffEl, kuiEl } = this._getSelects();
        const urlParams = new URLSearchParams(window.location.search);
        const gameType = urlParams.get('game') || 'arkan';
        const supportsFour = (gameType === 'baige' || gameType === 'asyk' || gameType === 'sadak' || gameType === 'bagana' || gameType === 'koi');
        if (modeEl && modeEl.id === 'select-param-1') {
            modeEl.innerHTML = `
                <option value="pve" data-i18n="optPve">1 игрок vs ИИ</option>
                ${supportsFour ? '<option value="mixed" data-i18n="optMixed">смешанный (игроки + ИИ)</option>' : ''}
                <option value="pvp" data-i18n="optPvp">игрок vs игрок</option>
            `;
        }
        if (playersEl && playersEl.id === 'select-param-2') {
            playersEl.innerHTML = `
                <option value="2" data-i18n="opt2Players">2 участника</option>
                <option value="3" data-i18n="opt3Players">3 участника</option>
                <option value="4" data-i18n="opt4Players">4 участника</option>
            `;
        }
        if (kuiEl) {
            const savedKui = localStorage.getItem('bgm_kui') || 'bgm.mp3';
            if (kuiEl.querySelector(`option[value="${savedKui}"]`)) {
                kuiEl.value = savedKui;
            }
        }
        [modeEl, playersEl, diffEl, kuiEl].forEach(el => {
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
        const { modeEl, playersEl, diffEl, langEl, kuiEl } = this._getSelects();
        if (kuiEl) {
            localStorage.setItem('bgm_kui', kuiEl.value || 'bgm.mp3');
        }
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
        const { modeEl, playersEl, diffEl, langEl, kuiEl } = this._getSelects();
        if (kuiEl) {
            const savedKui = localStorage.getItem('bgm_kui') || 'bgm.mp3';
            kuiEl.value = kuiEl.querySelector(`option[value="${savedKui}"]`) ? savedKui : 'bgm.mp3';
        }
        if (modeEl) {
            if (!modeEl.querySelector(`option[value="${this.mode}"]`)) {
                this.mode = 'pve';
            }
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
            const topTitles = {
                'arkan': 'ARQAN TARTYS',
                'baige': 'BÁIGE',
                'asyk': 'ASYQ ATU',
                'kyzquu': 'QYZ QUU',
                'sadak': 'SADAQ ATU',
                'koje': 'NAURYZ KÓJE',
                'audaryspak': 'AUDARYSPAQ',
                'bagana': 'BAǴANAǴA ÓRMELEU',
                'koi': 'QOÍ KÓTERÝ'
            };
            navTitleEl.innerText = topTitles[gameType] || 'ÚLY DALA OIYNDARY';
        }

        const { playersWrap, diffWrap } = this._getSelects();
        const supportsFour = (gameType === 'baige' || gameType === 'asyk' || gameType === 'sadak' || gameType === 'bagana' || gameType === 'koi');
        if (diffWrap && gameType !== 'dombra' && gameType !== 'koje') {
            diffWrap.style.display = (isPve || (supportsFour && this.mode === 'mixed') || gameType === 'sadak' || gameType === 'koi') ? 'flex' : 'none';
        }
        if (playersWrap && gameType !== 'dombra' && gameType !== 'koje') {
            playersWrap.style.display = supportsFour ? 'flex' : 'none';
        }

        let p2Name = isPve ? t.bot : t.p + ' 2';
        setTxt('at-team-a', t.p + ' 1'); setTxt('at-team-b', p2Name);
        setTxt('as-name-1', t.p + ' 1'); setTxt('as-name-2', p2Name);
        let p2NameKq = isPve ? t.bot : t.p + ' 2 (Қыз)';
        setTxt('kq-team-a', t.p + ' 1 (Жігіт)'); setTxt('kq-team-b', p2NameKq);

        setDisplay('at-ai-status', isPve ? 'flex' : 'none'); setDisplay('at-p2-controls', isPve ? 'none' : 'flex');
        setDisplay('as-ai-status', isPve ? 'flex' : 'none'); setDisplay('as-p2-controls', isPve ? 'none' : 'block');
        setDisplay('kq-ai-status', isPve ? 'flex' : 'none'); setDisplay('kq-p2-controls', isPve ? 'none' : 'flex');

        ['at-ai-status', 'kq-ai-status'].forEach((aiId) => {
            const aiEl = document.getElementById(aiId);
            const zone = aiEl ? aiEl.closest('.arkan-zone') : null;
            if (zone) zone.classList.toggle('is-ai-panel', isPve);
        });
    },

    startGame(type) {
        const urlParams = new URLSearchParams(window.location.search);
        const gameType = type || urlParams.get('game') || 'arkan';
        window.location.href = `${gameType}.html`;
    },

    goHome() {
        stopTimer();
        if (typeof baigeGame !== 'undefined' && baigeGame.clearBotTimers) baigeGame.clearBotTimers();
        window.location.href = 'index.html'; // Возврат на главный экран с видео
    },

    showWin(text) {
        stopTimer();
        if (typeof baigeGame !== 'undefined' && baigeGame.clearBotTimers) baigeGame.clearBotTimers();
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
        if(val == corr) {
            playSnd('correct');
            this.score += (team === 'a' ? -1 : 1);
            this.updateVisuals();
        } else {
            // При ошибке оставляем текущую позицию каната без штрафного сдвига в пользу соперников
            playSnd('wrong');
            if (btn) {
                btn.style.background = '#555';
                setTimeout(() => btn.style.background = '', 300);
            }
        }
        if(this.active) this.nextQ(team);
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

// --- ЛОГИКА БӘЙГЕ (2–4 участника, режимы PvE / Mixed / PvP) ---
const baigeGame = {
    players: [],
    active: false,
    botTimers: [],
    clearBotTimers() {
        this.botTimers.forEach(id => clearInterval(id));
        this.botTimers = [];
    },
    start() {
        this.clearBotTimers();
        this.active = true;
        document.getElementById('modal').classList.remove('active');
        const mode = (app.mode === 'mixed' || app.mode === 'pvp') ? app.mode : 'pve';
        const rawCount = parseInt(localStorage.getItem('gamePlayers') || '2', 10);
        const count = Math.max(2, Math.min(4, Number.isFinite(rawCount) ? rawCount : 2));
        const humanCount = mode === 'pvp' ? count : (mode === 'mixed' ? (count === 2 ? 1 : 2) : 1);
        const isPure1v1Pve = (mode === 'pve' && count === 2);

        const trackDiv = document.getElementById('race-track');
        if (window.Scenes25D && Scenes25D.BaigeScene) {
            Scenes25D.BaigeScene.init(trackDiv, count);
        }
        const controlsDiv = document.getElementById('baige-controls'); controlsDiv.innerHTML = '';
        this.players = [];
        const lang = getAppLang();
        const diff = localStorage.getItem('gameDiff') || 'medium';
        const botStepMs = diffMap[diff] || 5000;

        for (let i = 1; i <= count; i++) {
            const isBot = i > humanCount;
            this.players.push({ id: i, progress: 92, isBot });
            const pName = isBot ? `${UI[lang].bot} ${count > 2 ? i : ''}`.trim() : UI[lang].p + ' ' + i;
            const panel = document.createElement('div');
            panel.className = `player-panel p${i}-color${isBot ? ' is-ai-panel' : ''}`;
            if (isBot) {
                panel.innerHTML = `<div class="player-header">${pName}</div><div class="ai-status" style="display:flex; flex:1; font-size:1.1rem;">${UI[lang].aiRace}</div>`;
            } else {
                panel.innerHTML = `<div class="player-header">${pName}</div>
                                   ${i === 1 && isPure1v1Pve ? '<div class="timer-container" id="bg-timer-box"><div class="timer-bar" id="bg-timer"></div></div>' : ''}
                                   <div class="baige-q-box" id="bq-${i}">...</div><div class="baige-options" id="bopt-${i}"></div>`;
            }
            controlsDiv.appendChild(panel);
            if (!isBot) {
                this.nextQ(i, isPure1v1Pve);
            } else if (!isPure1v1Pve) {
                const tid = setInterval(() => {
                    if (!this.active) return;
                    this.applyMove(i);
                }, botStepMs);
                this.botTimers.push(tid);
            }
        }
    },
    nextQ(id, isPure1v1Pve) {
        const pObj = this.players[id - 1];
        if (!this.active || !pObj || pObj.isBot) return;
        const data = generateQuestionData(); setTxt(`bq-${id}`, data.text);
        const div = document.getElementById(`bopt-${id}`);
        if (div) {
            div.innerHTML = '';
            data.options.forEach(opt => {
                let b = document.createElement('button'); b.className = 'baige-btn'; b.innerText = opt;
                b.onclick = () => this.check(id, opt, data.correct, b, isPure1v1Pve); div.appendChild(b);
            });
        }
        if (isPure1v1Pve && id === 1) startPveTimer('bg-timer', () => { this.applyMove(2); this.nextQ(1, true); });
    },
    check(id, val, corr, btn, isPure1v1Pve) {
        if (!this.active) return;
        if (val == corr) { playSnd('correct'); this.applyMove(id); if (this.active) this.nextQ(id, isPure1v1Pve); }
        else { playSnd('wrong'); btn.style.background = '#555'; setTimeout(() => btn.style.background = '', 300); if (isPure1v1Pve && id === 1) { this.applyMove(2); if (this.active) this.nextQ(1, true); } }
    },
    applyMove(id) {
        const pIndex = id - 1;
        if (!this.players[pIndex] || !this.active) return;
        this.players[pIndex].progress -= 10;
        if (this.players[pIndex].progress < 5) this.players[pIndex].progress = 5;
        if (window.Scenes25D && Scenes25D.BaigeScene) {
            Scenes25D.BaigeScene.setProgress(id, this.players[pIndex].progress, true);
        }
        const lang = getAppLang();
        if (this.players[pIndex].progress <= 5) {
            this.active = false;
            this.clearBotTimers();
            stopTimer();
            const isBot = this.players[pIndex].isBot;
            const pName = isBot ? `${UI[lang].bot} ${this.players.length > 2 ? id : ''}`.trim() : UI[lang].p + ' ' + id;
            app.showWin(pName + UI[lang].win);
        }
    }
};

// Логика «Асық Ату» вынесена в asyk.js (поддержка 2–4 игроков)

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

// --- ФОНОВЫЙ КЮЙ И ЕДИНЫЙ АВТОЗАПУСК ---
const VALID_BGM_KUIS = ['bgm.mp3', 'adai.mp3', 'balbyrauyn.mp3', 'erke.mp3', 'saryarka.mp3', 'none'];
function initPlatformBgm() {
    const bgm = document.getElementById('bgm');
    if (!bgm) return;
    let selectedKui = localStorage.getItem('bgm_kui') || 'bgm.mp3';
    if (!VALID_BGM_KUIS.includes(selectedKui)) selectedKui = 'bgm.mp3';

    if (selectedKui === 'none') {
        try { bgm.pause(); } catch (e) {}
        return;
    }
    if (bgm.getAttribute('src') !== selectedKui) {
        bgm.setAttribute('src', selectedKui);
    }
    bgm.loop = true;
    bgm.volume = 0.25;

    const unlockEvts = ['pointerdown', 'touchstart', 'click', 'keydown'];
    const detach = () => unlockEvts.forEach(ev => document.removeEventListener(ev, tryStart, true));
    const tryStart = () => {
        if (!bgm.paused) { detach(); return; }
        const p = bgm.play();
        if (p && typeof p.then === 'function') {
            p.then(detach).catch(() => {});
        } else {
            detach();
        }
    };
    unlockEvts.forEach(ev => document.addEventListener(ev, tryStart, { capture: true, passive: true }));
    window.addEventListener('pagehide', () => {
        detach();
        try { bgm.pause(); bgm.currentTime = 0; } catch (e) {}
    });
    tryStart();
}

document.addEventListener('DOMContentLoaded', () => {
    app.updateInterface();
    if (document.getElementById('arkan-screen')) arkanGame.start();
    if (document.getElementById('baige-screen')) baigeGame.start();
    if (document.getElementById('kyzquu-screen')) kyzquuGame.start();
    initPlatformBgm();
});
