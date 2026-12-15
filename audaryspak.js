// --- АУДАРЫСПАҚ (audaryspak.js) ---

const AUD_UI = {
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
        p1: 'Всадник 1',
        p2: 'Всадник 2',
        bot: 'ИИ Всадник',
        aiHint: '🤖 При ошибке или окончании времени ИИ давит на вас!',
        balNeutral: '⚖️ Равновесие: 0 / 5',
        balLeadPrefix: '🐎 Лидирует ',
        advantageLabel: 'Перевес:',
        aiPress: '❌ Ошибка! ИИ усиливает натиск!',
        noPenalty: 'Без штрафа! Равновесие сохранено.',
        winDefault: 'Победа!',
        winSuffix: ' выбил соперника из седла и победил!'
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
        p1: 'Шабандоз 1',
        p2: 'Шабандоз 2',
        bot: 'ЖИ Шабандоз',
        aiHint: '🤖 Қате жауап не уақыт бітсе, ЖИ алға басады!',
        balNeutral: '⚖️ Тепе-теңдік: 0 / 5',
        balLeadPrefix: '🐎 Басым түсуде: ',
        advantageLabel: 'Басымдық:',
        aiPress: '❌ Қате! ЖИ басым түсуде!',
        noPenalty: 'Айыппұл жоқ! Тепе-теңдік сақталды.',
        winDefault: 'Жеңіс!',
        winSuffix: ' қарсыласын ерден аударып жеңіске жетті!'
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
        p1: 'Rider 1',
        p2: 'Rider 2',
        bot: 'AI Rider',
        aiHint: '🤖 AI pushes forward on wrong answers or timeout!',
        balNeutral: '⚖️ Balance: 0 / 5',
        balLeadPrefix: '🐎 Leading: ',
        advantageLabel: 'Lead:',
        aiPress: '❌ Wrong! AI presses forward!',
        noPenalty: 'No penalty! Balance stays unchanged.',
        winDefault: 'Victory!',
        winSuffix: ' unseated the opponent and won!'
    }
};

function getAudLang() {
    const lang = localStorage.getItem('siteLanguage') || localStorage.getItem('gameLang') || 'ru';
    return AUD_UI[lang] ? lang : 'ru';
}

function setAudLanguage(lang) {
    const safeLang = AUD_UI[lang] ? lang : 'ru';
    localStorage.setItem('siteLanguage', safeLang);
    localStorage.setItem('gameLang', safeLang);
    const dict = AUD_UI[safeLang];
    document.querySelectorAll('[data-aud-i18n]').forEach(el => {
        const key = el.getAttribute('data-aud-i18n');
        if (dict[key]) el.innerHTML = dict[key];
    });
    if (window.audaryspakGame) {
        audaryspakGame.updateLabels();
        audaryspakGame.updateVisuals();
    }
}
window.setAudLanguage = setAudLanguage;

const audaryspakGame = {
    score: 0, // -5 (Player 1 wins) .. +5 (Player 2 / AI wins)
    maxScore: 5,
    active: false,
    mode: 'pve',
    bannerTimer: null,

    start() {
        if (typeof stopTimer === 'function') stopTimer();
        const rawMode = localStorage.getItem('gameMode') || 'pve';
        this.mode = (rawMode === 'pvp') ? 'pvp' : 'pve';
        if (window.app) app.mode = this.mode;
        this.score = 0;
        this.active = true;

        const modal = document.getElementById('modal');
        if (modal) modal.classList.remove('active');
        this.hideBanner();

        const container = document.getElementById('audaryspak-scene-3d');
        if (container && window.Scenes25D && Scenes25D.AudaryspakScene) {
            Scenes25D.AudaryspakScene.init(container);
            Scenes25D.AudaryspakScene.setBalance(0);
        }

        const aiBox = document.getElementById('aud-ai-status');
        const p2Box = document.getElementById('aud-p2-controls');
        if (aiBox) {
            aiBox.style.display = (this.mode === 'pve') ? 'flex' : 'none';
            const zone = aiBox.closest('.sadak-player-zone');
            if (zone) zone.classList.toggle('is-ai-panel', this.mode === 'pve');
        }
        if (p2Box) p2Box.style.display = (this.mode === 'pve') ? 'none' : 'flex';

        setAudLanguage(getAudLang());
        this.updateLabels();
        this.updateVisuals();

        this.nextQ('a');
        if (this.mode === 'pvp') {
            this.nextQ('b');
        }
    },

    restart() {
        this.start();
    },

    updateLabels() {
        const dict = AUD_UI[getAudLang()];
        const n1 = document.getElementById('aud-name-a');
        const n2 = document.getElementById('aud-name-b');
        if (n1) n1.innerText = dict.p1;
        if (n2) n2.innerText = (this.mode === 'pve') ? dict.bot : dict.p2;
    },

    showBanner(text) {
        const el = document.getElementById('aud-feedback-banner');
        if (!el) return;
        el.innerText = text;
        el.classList.add('active');
        if (this.bannerTimer) clearTimeout(this.bannerTimer);
        this.bannerTimer = setTimeout(() => this.hideBanner(), 1400);
    },

    hideBanner() {
        const el = document.getElementById('aud-feedback-banner');
        if (el) el.classList.remove('active');
    },

    nextQ(team) {
        if (!this.active || typeof generateQuestionData !== 'function') return;
        const data = generateQuestionData();
        const qEl = document.getElementById(`aud-q-${team}`);
        const div = document.getElementById(`aud-opt-${team}`);
        if (qEl) qEl.innerText = data.text;
        if (div) {
            div.innerHTML = '';
            data.options.forEach(opt => {
                const btn = document.createElement('button');
                btn.className = 'sadak-btn';
                btn.innerText = opt;
                btn.onclick = () => this.check(team, opt, data.correct, btn);
                div.appendChild(btn);
            });
        }
        if (this.mode === 'pve' && team === 'a' && typeof startPveTimer === 'function') {
            startPveTimer('aud-timer', () => {
                if (!this.active) return;
                this.score = Math.min(this.maxScore, this.score + 1);
                this.updateVisuals();
                if (this.active) this.nextQ('a');
            });
        }
    },

    check(team, val, corr, btn) {
        if (!this.active) return;
        const dict = AUD_UI[getAudLang()];

        if (val == corr) {
            if (typeof playSnd === 'function') playSnd('correct');
            if (team === 'a') {
                this.score = Math.max(-this.maxScore, this.score - 1);
            } else {
                this.score = Math.min(this.maxScore, this.score + 1);
            }
            this.updateVisuals();
        } else {
            if (typeof playSnd === 'function') playSnd('wrong');
            if (btn) {
                btn.style.background = '#555';
                setTimeout(() => { btn.style.background = ''; }, 300);
            }
            if (this.mode === 'pve' && team === 'a') {
                // В режиме Игрок vs ИИ ошибка игрока даёт очко натиска боту
                this.score = Math.min(this.maxScore, this.score + 1);
                this.showBanner(dict.aiPress);
                this.updateVisuals();
            } else {
                // В PvP ошибка не даёт очко сопернику (без штрафа)
                this.showBanner(dict.noPenalty);
            }
        }

        if (this.active) {
            this.nextQ(team);
        }
    },

    updateVisuals() {
        const dict = AUD_UI[getAudLang()];
        const badge = document.getElementById('aud-balance-badge');
        const p2Label = (this.mode === 'pve') ? dict.bot : dict.p2;
        if (badge) {
            if (this.score === 0) {
                badge.innerText = dict.balNeutral;
            } else if (this.score < 0) {
                badge.innerText = `${dict.balLeadPrefix}${dict.p1} (${Math.abs(this.score)} / ${this.maxScore})`;
            } else {
                badge.innerText = `${dict.balLeadPrefix}${p2Label} (${this.score} / ${this.maxScore})`;
            }
        }

        const s1 = document.getElementById('aud-stat-a');
        const s2 = document.getElementById('aud-stat-b');
        const p1Adv = this.score < 0 ? Math.abs(this.score) : 0;
        const p2Adv = this.score > 0 ? this.score : 0;
        if (s1) s1.innerText = `${dict.advantageLabel} ${p1Adv} / ${this.maxScore}`;
        if (s2) s2.innerText = `${dict.advantageLabel} ${p2Adv} / ${this.maxScore}`;

        const marker = document.getElementById('aud-scale-marker');
        const fillLeft = document.getElementById('aud-scale-left');
        const fillRight = document.getElementById('aud-scale-right');
        // Player 1 (left) pushes RIGHTWARD (+X) on correct answers -> markerPct moves 50% -> 96%
        // Player 2 / AI (right) pushes LEFTWARD (-X) -> markerPct moves 50% -> 4%
        const pushPct = (-this.score / this.maxScore); // -1 (P2/AI) .. +1 (P1)
        const markerPct = 50 + pushPct * 46;
        if (marker) {
            marker.style.left = `${markerPct}%`;
        }
        if (fillLeft) {
            fillLeft.style.width = `${markerPct}%`;
        }
        if (fillRight) {
            fillRight.style.width = `${100 - markerPct}%`;
        }

        if (window.Scenes25D && Scenes25D.AudaryspakScene) {
            Scenes25D.AudaryspakScene.setBalance(this.score);
        }

        if (this.score <= -this.maxScore) {
            this.active = false;
            if (typeof stopTimer === 'function') stopTimer();
            setTimeout(() => {
                if (typeof playSnd === 'function') playSnd('win');
                const winEl = document.getElementById('winner-text');
                if (winEl) winEl.innerText = `🏆 ${dict.p1}${dict.winSuffix}`;
                const modal = document.getElementById('modal');
                if (modal) modal.classList.add('active');
            }, 850);
        } else if (this.score >= this.maxScore) {
            this.active = false;
            if (typeof stopTimer === 'function') stopTimer();
            setTimeout(() => {
                if (typeof playSnd === 'function') playSnd('win');
                const winEl = document.getElementById('winner-text');
                if (winEl) winEl.innerText = `🏆 ${p2Label}${dict.winSuffix}`;
                const modal = document.getElementById('modal');
                if (modal) modal.classList.add('active');
            }, 850);
        }
    }
};
window.audaryspakGame = audaryspakGame;

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('audaryspak-screen')) {
        audaryspakGame.start();
    }
});
