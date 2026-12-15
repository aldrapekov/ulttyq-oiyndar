// --- БАҒАНАҒА ӨРМЕЛЕУ (bagana.js) ---

const BAG_UI = {
    ru: {
        menuHome: '🏠 Главная',
        catSolo: '👤 На одного',
        catDuo: '👥 На двоих',
        catQuad: '🏆 До 4 игроков',
        gameDombra: '🪕 Домбырашы',
        gameYurt: '⛺ Киіз үй (Сборка юрты)',
        gameKoje: '🍲 Наурыз көже',
        gameAudaryspak: '🐎 Аударыспақ',
        gameKyzquu: '🏇 Қыз қуу',
        gameArkan: '➰ Арқан тартыс',
        gameBaige: '🐎 Бәйге',
        gameSadak: '🏹 Садақ ату',
        gameAsyk: '🦴 Асық ату',
        gameBagana: '🪜 Бағанаға өрмелеу',
        gameKoi: '🐑 Қой көтеру',
        catTools: '🛠 Инструменты',
        toolRandom: '📷 Случайный ученик',
        toolTraining: '🎯 Тренинг',
        btnRestart: '↻ Рестарт',
        btnReplay: 'Сыграть заново',
        btnMainMenu: 'Меню',
        topBadge: '🪜 Цель: вершина (100%) — отвечай быстрее!',
        playerPrefix: 'Игрок',
        aiPrefix: 'ИИ',
        heightLabel: 'Высота:',
        aiClimbing: '🤖 ИИ уверенно поднимается по столбу...',
        climbFast: '⚡ Молниеносно! +25% вверх',
        climbMed: '👍 Хороший темп! +18% вверх',
        climbSlow: '🧗 Подъём! +12% вверх',
        missStay: 'Без отката! Высота сохранена.',
        winDefault: 'Победа!',
        winSuffix: ' первым добрался до приза на вершине!'
    },
    kk: {
        menuHome: '🏠 Басты бет',
        catSolo: '👤 Бір ойыншыға',
        catDuo: '👥 Екі ойыншыға',
        catQuad: '🏆 4 ойыншыға дейін',
        gameDombra: '🪕 Домбырашы',
        gameYurt: '⛺ Киіз үй (Құрастыру)',
        gameKoje: '🍲 Наурыз көже',
        gameAudaryspak: '🐎 Аударыспақ',
        gameKyzquu: '🏇 Қыз қуу',
        gameArkan: '➰ Арқан тартыс',
        gameBaige: '🐎 Бәйге',
        gameSadak: '🏹 Садақ ату',
        gameAsyk: '🦴 Асық ату',
        gameBagana: '🪜 Бағанаға өрмелеу',
        gameKoi: '🐑 Қой көтеру',
        catTools: '🛠 Құралдар',
        toolRandom: '📷 Кездейсоқ оқушы',
        toolTraining: '🎯 Тренинг',
        btnRestart: '↻ Қайта бастау',
        btnReplay: 'Қайта ойнау',
        btnMainMenu: 'Мәзір',
        topBadge: '🪜 Мақсат: бағана басы (100%) — жылдам жауап бер!',
        playerPrefix: 'Ойыншы',
        aiPrefix: 'ЖИ',
        heightLabel: 'Биіктік:',
        aiClimbing: '🤖 ЖИ бағанамен жоғары өрмелеуде...',
        climbFast: '⚡ Өте жылдам! +25% жоғары',
        climbMed: '👍 Жақсы қарқын! +18% жоғары',
        climbSlow: '🧗 Өрлеу! +12% жоғары',
        missStay: 'Артқа шегіну жоқ! Биіктігі сақталды.',
        winDefault: 'Жеңіс!',
        winSuffix: ' бағана басындағы жүлдеге бірінші жетті!'
    },
    en: {
        menuHome: '🏠 Home',
        catSolo: '👤 Solo',
        catDuo: '👥 2 Players',
        catQuad: '🏆 Up to 4',
        gameDombra: '🪕 Dómbyrashy',
        gameYurt: '⛺ Kiiz Ui (Yurt)',
        gameKoje: '🍲 Nauryz Koje',
        gameAudaryspak: '🐎 Audaryspak',
        gameKyzquu: '🏇 Kyz Quu',
        gameArkan: '➰ Arkan Tartys',
        gameBaige: '🐎 Baige',
        gameSadak: '🏹 Sadak Atu',
        gameAsyk: '🦴 Asyk Atu',
        gameBagana: '🪜 Pole Climb',
        gameKoi: '🐑 Qoi Koteru',
        catTools: '🛠 Tools',
        toolRandom: '📷 Random Student',
        toolTraining: '🎯 Training',
        btnRestart: '↻ Restart',
        btnReplay: 'Play Again',
        btnMainMenu: 'Menu',
        topBadge: '🪜 Goal: top prize (100%) — faster answers climb higher!',
        playerPrefix: 'Player',
        aiPrefix: 'AI',
        heightLabel: 'Height:',
        aiClimbing: '🤖 AI is climbing steadily up the pole...',
        climbFast: '⚡ Lightning fast! +25% up',
        climbMed: '👍 Good pace! +18% up',
        climbSlow: '🧗 Climbing! +12% up',
        missStay: 'No rollback! Height stayed the same.',
        winDefault: 'Victory!',
        winSuffix: ' reached the top prize first!'
    }
};

function getBagLang() {
    const lang = localStorage.getItem('siteLanguage') || localStorage.getItem('gameLang') || 'ru';
    return BAG_UI[lang] ? lang : 'ru';
}

function setBagLanguage(lang) {
    const safeLang = BAG_UI[lang] ? lang : 'ru';
    localStorage.setItem('siteLanguage', safeLang);
    localStorage.setItem('gameLang', safeLang);
    const dict = BAG_UI[safeLang];
    document.querySelectorAll('[data-bag-i18n]').forEach(el => {
        const key = el.getAttribute('data-bag-i18n');
        if (dict[key]) el.innerHTML = dict[key];
    });
    if (window.baganaGame) {
        baganaGame.refreshPlayerHeaders();
    }
}
window.setBagLanguage = setBagLanguage;

const baganaGame = {
    players: [],
    active: false,
    botTimers: [],
    toastTimer: null,

    getBotStepMs() {
        const diff = localStorage.getItem('gameDiff') || 'medium';
        if (typeof diffMap !== 'undefined' && diffMap[diff]) {
            return diffMap[diff];
        }
        return 5000;
    },

    buildParticipantConfigs(count, mode) {
        const list = [];
        const humanCount = (mode === 'pvp')
            ? count
            : (mode === 'mixed' ? Math.max(1, Math.ceil(count / 2)) : 1);
        for (let i = 1; i <= count; i++) {
            const isAI = i > humanCount;
            list.push({
                id: i,
                isAI,
                progress: 0,
                correctCount: 0,
                qStartedAt: performance.now()
            });
        }
        return list;
    },

    getPlayerLabel(p) {
        const dict = BAG_UI[getBagLang()];
        return p.isAI ? `${dict.aiPrefix} ${p.id}` : `${dict.playerPrefix} ${p.id}`;
    },

    start() {
        this.clearTimers();
        const mode = localStorage.getItem('gameMode') || 'pve';
        const rawCount = parseInt(localStorage.getItem('gamePlayers') || '2', 10);
        const count = Math.max(2, Math.min(4, Number.isFinite(rawCount) ? rawCount : 2));

        this.active = true;
        this.players = this.buildParticipantConfigs(count, mode);

        const modal = document.getElementById('modal');
        if (modal) modal.classList.remove('active');
        this.hideToast();

        const sceneWrap = document.getElementById('bagana-scene-3d');
        if (sceneWrap && window.Scenes25D && Scenes25D.BaganaScene) {
            Scenes25D.BaganaScene.init(sceneWrap, count);
            for (let i = 1; i <= count; i++) {
                Scenes25D.BaganaScene.setProgress(i, 0);
            }
        }

        const controlsDiv = document.getElementById('bagana-controls');
        if (controlsDiv) {
            controlsDiv.innerHTML = '';
            const dict = BAG_UI[getBagLang()];

            this.players.forEach(p => {
                const panel = document.createElement('div');
                panel.className = `sadak-player-zone p${p.id}-color${p.isAI ? ' is-ai-panel' : ''}`;

                if (p.isAI) {
                    panel.innerHTML = `
                        <div class="sadak-header-bar">
                            <h2 id="bag-name-${p.id}">${this.getPlayerLabel(p)}</h2>
                            <div class="sadak-stats"><span id="bag-pct-${p.id}">${dict.heightLabel} 0%</span></div>
                        </div>
                        <div class="ai-status" style="display:flex; flex-direction:column; gap:12px;">
                            <span id="bag-ai-msg-${p.id}">${dict.aiClimbing}</span>
                            <div class="yurt-progress-track" style="width: 85%;">
                                <div class="yurt-progress-bar" id="bag-fill-${p.id}" style="width:0%"></div>
                            </div>
                        </div>
                    `;
                } else {
                    panel.innerHTML = `
                        <div class="sadak-header-bar">
                            <h2 id="bag-name-${p.id}">${this.getPlayerLabel(p)}</h2>
                            <div class="sadak-stats"><span id="bag-pct-${p.id}">${dict.heightLabel} 0%</span></div>
                        </div>
                        <div class="sadak-q-box" id="bag-q-${p.id}">...</div>
                        <div class="sadak-options" id="bag-opt-${p.id}"></div>
                    `;
                }
                controlsDiv.appendChild(panel);
            });
        }

        setBagLanguage(getBagLang());

        this.players.forEach(p => {
            if (p.isAI) {
                this.scheduleBotClimb(p);
            } else {
                this.nextQ(p.id);
            }
        });
    },

    restart() {
        this.start();
    },

    clearTimers() {
        this.botTimers.forEach(t => clearTimeout(t));
        this.botTimers = [];
        if (this.toastTimer) {
            clearTimeout(this.toastTimer);
            this.toastTimer = null;
        }
    },

    refreshPlayerHeaders() {
        const dict = BAG_UI[getBagLang()];
        this.players.forEach(p => {
            const nameEl = document.getElementById(`bag-name-${p.id}`);
            if (nameEl) nameEl.innerText = this.getPlayerLabel(p);
            const pctEl = document.getElementById(`bag-pct-${p.id}`);
            if (pctEl) pctEl.innerText = `${dict.heightLabel} ${p.progress}%`;
            const aiMsg = document.getElementById(`bag-ai-msg-${p.id}`);
            if (aiMsg) aiMsg.innerText = dict.aiClimbing;
        });
    },

    showToast(text, isError) {
        const el = document.getElementById('bagana-toast');
        if (!el) return;
        el.innerText = text;
        el.className = 'arena-toast active ' + (isError ? 'is-error' : 'is-success');
        if (this.toastTimer) clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => this.hideToast(), 1500);
    },

    hideToast() {
        const el = document.getElementById('bagana-toast');
        if (el) el.className = 'arena-toast';
    },

    scheduleBotClimb(p) {
        if (!this.active) return;
        const baseMs = this.getBotStepMs();
        const jitter = Math.round((Math.random() - 0.35) * 900);
        const waitMs = Math.max(2100, baseMs + jitter);
        const timerId = setTimeout(() => {
            if (!this.active) return;
            const gain = 14 + Math.floor(Math.random() * 5);
            this.advancePlayer(p, gain);
            if (this.active) {
                this.scheduleBotClimb(p);
            }
        }, waitMs);
        this.botTimers.push(timerId);
    },

    nextQ(id) {
        if (!this.active || typeof generateQuestionData !== 'function') return;
        const p = this.players.find(item => item.id === id);
        if (!p || p.isAI) return;

        const data = generateQuestionData();
        p.qStartedAt = performance.now();

        const qEl = document.getElementById(`bag-q-${id}`);
        const optWrap = document.getElementById(`bag-opt-${id}`);
        if (qEl) qEl.innerText = data.text;
        if (!optWrap) return;

        optWrap.innerHTML = '';
        data.options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'sadak-btn';
            btn.innerText = opt;
            btn.onclick = () => this.check(id, opt, data.correct, btn);
            optWrap.appendChild(btn);
        });
    },

    check(id, val, corr, btn) {
        if (!this.active) return;
        const p = this.players.find(item => item.id === id);
        if (!p) return;

        const dict = BAG_UI[getBagLang()];

        if (val == corr) {
            if (typeof playSnd === 'function') playSnd('correct');
            const elapsedMs = performance.now() - (p.qStartedAt || performance.now());
            const refMs = Math.max(3500, this.getBotStepMs() * 1.3);
            const ratio = elapsedMs / refMs;

            let gain = 12;
            let toastMsg = dict.climbSlow;
            if (ratio <= 0.35) {
                gain = 25;
                toastMsg = dict.climbFast;
            } else if (ratio <= 0.7) {
                gain = 18;
                toastMsg = dict.climbMed;
            }
            p.correctCount++;
            this.showToast(`${this.getPlayerLabel(p)}: ${toastMsg}`, false);
            this.advancePlayer(p, gain);
        } else {
            // При ошибке высота не уменьшается (без отката)
            if (typeof playSnd === 'function') playSnd('wrong');
            if (btn) {
                btn.style.background = '#555';
                setTimeout(() => { btn.style.background = ''; }, 280);
            }
            this.showToast(`${this.getPlayerLabel(p)}: ${dict.missStay}`, true);
        }

        if (this.active) {
            this.nextQ(id);
        }
    },

    advancePlayer(p, gain) {
        const dict = BAG_UI[getBagLang()];
        p.progress = Math.min(100, p.progress + gain);

        const pctEl = document.getElementById(`bag-pct-${p.id}`);
        if (pctEl) pctEl.innerText = `${dict.heightLabel} ${p.progress}%`;

        const fillEl = document.getElementById(`bag-fill-${p.id}`);
        if (fillEl) fillEl.style.width = `${p.progress}%`;

        if (window.Scenes25D && Scenes25D.BaganaScene) {
            Scenes25D.BaganaScene.setProgress(p.id, p.progress);
        }

        if (p.progress >= 100) {
            this.finishGame(p);
        }
    },

    finishGame(winner) {
        this.active = false;
        this.clearTimers();
        const dict = BAG_UI[getBagLang()];

        const sorted = [...this.players].sort((a, b) => b.progress - a.progress);
        const standingsEl = document.getElementById('bagana-standings');
        if (standingsEl) {
            standingsEl.innerHTML = sorted.map((p, idx) => {
                const medal = idx === 0 ? '🥇' : (idx === 1 ? '🥈' : (idx === 2 ? '🥉' : '🪜'));
                return `<div class="sadak-stat-row"><span>${medal} ${this.getPlayerLabel(p)}</span><strong>${p.progress}%</strong></div>`;
            }).join('');
        }

        setTimeout(() => {
            if (typeof playSnd === 'function') playSnd('win');
            const winEl = document.getElementById('winner-text');
            if (winEl) winEl.innerText = `🏆 ${this.getPlayerLabel(winner)}${dict.winSuffix}`;
            const modal = document.getElementById('modal');
            if (modal) modal.classList.add('active');
        }, 550);
    }
};
window.baganaGame = baganaGame;

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('bagana-screen')) {
        baganaGame.start();
    }
});
