// --- ҚОЙ КӨТЕРУ (koi.js) ---

const KOI_UI = {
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
        player: 'Палуан',
        bot: 'ИИ Палуан',
        phase1: 'Фаза 1: Набор энергии',
        phase2: 'Фаза 2: Приседания',
        phaseDone: 'Ход завершён',
        secSuffix: 'с',
        energyShort: 'Энергия:',
        squatShort: 'Приседы:',
        nextCost: 'След. цена:',
        speedHint: '⚡ Скорость ответа: +15 (≤35%) · +10 (≤70%) · +5 (>70%)',
        aiAnswering: '🤖 ИИ-палуан отвечает на вопросы и копит энергию...',
        squattingQ: '🏋 Фаза 2: палуан выполняет приседания с бараном на плечах!',
        gainFast: '⚡ Быстро! +15 энергии',
        gainMed: '⚡ Средне! +10 энергии',
        gainSlow: '⚡ Верно! +5 энергии',
        gainZero: '0 энергии (без штрафа)',
        squatStepToast: (n, c) => `🏋 Присед #${n} (−${c} ⚡)`,
        exhaustedToast: (n, e) => `Итог: ${n} приседаний (ост. ${e} ⚡)`,
        turnSwitchToast: (name) => `Ход переходит: ${name}`,
        winDefault: 'Победа!',
        winSuffix: ' победил в «Қой көтеру»!',
        draw: 'Ничья!',
        tiePrefix: 'Ничья: ',
        statSquats: 'приседаний',
        statEnergy: 'Энергия'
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
        player: 'Палуан',
        bot: 'ЖИ Палуан',
        phase1: '1-кезең: Қуат жинау',
        phase2: '2-кезең: Отырып-тұру',
        phaseDone: 'Кезек аяқталды',
        secSuffix: 'с',
        energyShort: 'Қуат:',
        squatShort: 'Саны:',
        nextCost: 'Келесі құн:',
        speedHint: '⚡ Жауап жылдамдығы: +15 (≤35%) · +10 (≤70%) · +5 (>70%)',
        aiAnswering: '🤖 ЖИ палуан сұрақтарға жауап беріп, қуат жинауда...',
        squattingQ: '🏋 2-кезең: палуан иығындағы қоймен отырып-тұру жасауда!',
        gainFast: '⚡ Өте жылдам! +15 қуат',
        gainMed: '⚡ Орташа! +10 қуат',
        gainSlow: '⚡ Дұрыс! +5 қуат',
        gainZero: '0 қуат (айыппұлсыз)',
        squatStepToast: (n, c) => `🏋 #${n} рет (−${c} ⚡)`,
        exhaustedToast: (n, e) => `Нәтиже: ${n} рет (қалғаны ${e} ⚡)`,
        turnSwitchToast: (name) => `Кезек келді: ${name}`,
        winDefault: 'Жеңіс!',
        winSuffix: ' «Қой көтеру» сайысында жеңіске жетті!',
        draw: 'Тең ойын!',
        tiePrefix: 'Тең ойын: ',
        statSquats: 'рет',
        statEnergy: 'Қуат'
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
        player: 'Paluan',
        bot: 'AI Paluan',
        phase1: 'Phase 1: Gather Energy',
        phase2: 'Phase 2: Squats',
        phaseDone: 'Turn Finished',
        secSuffix: 's',
        energyShort: 'Energy:',
        squatShort: 'Squats:',
        nextCost: 'Next cost:',
        speedHint: '⚡ Speed bonus: +15 (≤35%) · +10 (≤70%) · +5 (>70%)',
        aiAnswering: '🤖 AI Paluan is answering questions to build energy...',
        squattingQ: '🏋 Phase 2: Paluan is performing squats carrying the sheep!',
        gainFast: '⚡ Fast! +15 energy',
        gainMed: '⚡ Good! +10 energy',
        gainSlow: '⚡ Correct! +5 energy',
        gainZero: '0 energy (no penalty)',
        squatStepToast: (n, c) => `🏋 Squat #${n} (−${c} ⚡)`,
        exhaustedToast: (n, e) => `Result: ${n} squats (${e} ⚡ left)`,
        turnSwitchToast: (name) => `Next turn: ${name}`,
        winDefault: 'Victory!',
        winSuffix: ' wins Qoi Koteru!',
        draw: 'Draw!',
        tiePrefix: 'Draw: ',
        statSquats: 'squats',
        statEnergy: 'Energy'
    }
};

function getKoiLang() {
    const raw = localStorage.getItem('siteLanguage') || localStorage.getItem('gameLang') || 'ru';
    return KOI_UI[raw] ? raw : 'ru';
}

function setKoiLanguage(lang) {
    const safeLang = KOI_UI[lang] ? lang : 'ru';
    localStorage.setItem('siteLanguage', safeLang);
    localStorage.setItem('gameLang', safeLang);
    const dict = KOI_UI[safeLang];
    document.querySelectorAll('[data-koi-i18n]').forEach((el) => {
        const key = el.getAttribute('data-koi-i18n');
        if (dict[key]) el.innerHTML = dict[key];
    });
    if (window.koiGame) {
        koiGame.renderPlayersStrip();
        koiGame.updateHud();
        koiGame.refreshActiveCardText();
    }
}
window.setKoiLanguage = setKoiLanguage;

function sanitizeKoiSeconds(rawVal) {
    const parsed = parseInt(String(rawVal === undefined || rawVal === null ? '' : rawVal).trim(), 10);
    if (!Number.isFinite(parsed) || parsed < 10 || parsed > 120) {
        return 30;
    }
    return parsed;
}

const koiGame = {
    mode: 'pve',
    playerCount: 2,
    phaseSec: 30,
    phaseMs: 30000,
    players: [],
    turnIndex: 0,
    phase: 1, // 1 = questions, 2 = squats, 3 = finished
    active: false,
    phaseEndAt: 0,
    qShownAt: 0,
    qRefMs: 8000,
    rafId: 0,
    botTimeout: null,
    squatTimeout: null,
    nextTurnTimeout: null,
    toastTimer: null,

    getPlayerLabel(p) {
        const dict = KOI_UI[getKoiLang()];
        return p.isAI ? `${dict.bot} ${p.id}` : `${dict.player} ${p.id}`;
    },

    start() {
        this.clearAllTimers();
        const rawMode = localStorage.getItem('gameMode') || 'pve';
        this.mode = (rawMode === 'mixed' || rawMode === 'pvp') ? rawMode : 'pve';
        const rawCount = parseInt(localStorage.getItem('gamePlayers') || '2', 10);
        this.playerCount = Math.max(2, Math.min(4, Number.isFinite(rawCount) ? rawCount : 2));
        this.phaseSec = sanitizeKoiSeconds(localStorage.getItem('koi_seconds'));
        this.phaseMs = this.phaseSec * 1000;
        this.qRefMs = Math.min(10000, Math.max(4500, this.phaseSec * 340));

        const humanCount = this.mode === 'pvp'
            ? this.playerCount
            : (this.mode === 'mixed' ? Math.max(1, Math.ceil(this.playerCount / 2)) : 1);

        this.players = [];
        for (let i = 1; i <= this.playerCount; i++) {
            this.players.push({
                id: i,
                isAI: i > humanCount,
                energy: 0,
                earnedEnergy: 0,
                squats: 0,
                done: false
            });
        }

        this.turnIndex = 0;
        this.active = true;

        const modal = document.getElementById('modal');
        if (modal) modal.classList.remove('active');
        const finalStats = document.getElementById('koi-final-stats');
        if (finalStats) finalStats.innerHTML = '';
        this.hideToast();

        const sceneWrap = document.getElementById('koi-scene-3d');
        if (sceneWrap && window.Scenes25D && Scenes25D.KoiScene) {
            Scenes25D.KoiScene.init(sceneWrap);
        }

        setKoiLanguage(getKoiLang());
        this.startTurn(0);
    },

    restart() {
        this.start();
    },

    clearAllTimers() {
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = 0;
        }
        if (this.botTimeout) {
            clearTimeout(this.botTimeout);
            this.botTimeout = null;
        }
        if (this.squatTimeout) {
            clearTimeout(this.squatTimeout);
            this.squatTimeout = null;
        }
        if (this.nextTurnTimeout) {
            clearTimeout(this.nextTurnTimeout);
            this.nextTurnTimeout = null;
        }
        if (this.toastTimer) {
            clearTimeout(this.toastTimer);
            this.toastTimer = null;
        }
    },

    getCurrentPlayer() {
        return this.players[this.turnIndex] || null;
    },

    showToast(text, tone) {
        const el = document.getElementById('koi-toast');
        if (!el) return;
        el.innerText = text;
        el.className = 'arena-toast active' + (tone ? ` ${tone}` : '');
        if (this.toastTimer) clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => this.hideToast(), 1500);
    },

    hideToast() {
        const el = document.getElementById('koi-toast');
        if (el) el.className = 'arena-toast';
    },

    renderPlayersStrip() {
        const strip = document.getElementById('koi-players-strip');
        if (!strip) return;
        const dict = KOI_UI[getKoiLang()];
        strip.innerHTML = '';
        this.players.forEach((p, idx) => {
            const chip = document.createElement('div');
            const isCurrent = this.active && idx === this.turnIndex;
            chip.className = `koi-player-chip p${p.id}-color${isCurrent ? ' is-current' : ''}${p.done ? ' is-done' : ''}`;
            chip.innerHTML = `
                <span class="koi-chip-name">${this.getPlayerLabel(p)}</span>
                <span class="koi-chip-metrics">⚡ ${p.energy} · 🏋 ${p.squats} ${dict.statSquats}</span>
            `;
            strip.appendChild(chip);
        });
    },

    updateHud(remainingSec) {
        const p = this.getCurrentPlayer();
        const dict = KOI_UI[getKoiLang()];
        if (!p) return;

        const turnTag = document.getElementById('koi-turn-tag');
        if (turnTag) turnTag.innerText = this.getPlayerLabel(p);

        const phaseTag = document.getElementById('koi-phase-tag');
        if (phaseTag) {
            phaseTag.innerText = this.phase === 1 ? dict.phase1 : (this.phase === 2 ? dict.phase2 : dict.phaseDone);
        }

        const timerPill = document.getElementById('koi-timer-pill');
        if (timerPill) {
            const secVal = remainingSec !== undefined ? remainingSec : (this.phase === 1 ? this.phaseSec : 0);
            timerPill.innerText = `⏱ ${Math.max(0, secVal).toFixed(1)}${dict.secSuffix}`;
        }

        const energyPill = document.getElementById('koi-energy-pill');
        if (energyPill) energyPill.innerText = `⚡ ${dict.energyShort} ${p.energy}`;

        const squatPill = document.getElementById('koi-squat-pill');
        if (squatPill) {
            const nextCost = p.squats + 1;
            squatPill.innerText = `🏋 ${dict.squatShort} ${p.squats} · ${dict.nextCost} ${nextCost}`;
        }

        const panel = document.getElementById('koi-controls-panel');
        if (panel) {
            panel.className = `yurt-bottom-zone p${p.id}-color koi-bottom-zone`;
        }
    },

    refreshActiveCardText() {
        const p = this.getCurrentPlayer();
        const dict = KOI_UI[getKoiLang()];
        const speedLbl = document.getElementById('koi-speed-label');
        if (speedLbl) speedLbl.innerText = dict.speedHint;
        if (!p) return;
        const qEl = document.getElementById('koi-q');
        if (this.phase === 2 && qEl) {
            qEl.innerText = dict.squattingQ;
        } else if (this.phase === 1 && p.isAI && qEl) {
            qEl.innerText = dict.aiAnswering;
        }
    },

    startTurn(idx) {
        if (!this.active) return;
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = 0;
        }
        if (this.botTimeout) {
            clearTimeout(this.botTimeout);
            this.botTimeout = null;
        }

        this.turnIndex = idx;
        this.phase = 1;
        const p = this.getCurrentPlayer();
        if (!p) return;

        if (window.Scenes25D && Scenes25D.KoiScene) {
            Scenes25D.KoiScene.setPlayer(p.id);
        }

        this.phaseEndAt = performance.now() + this.phaseMs;
        this.renderPlayersStrip();
        this.updateHud(this.phaseSec);
        this.refreshActiveCardText();

        if (p.isAI) {
            this.renderBotPlaceholder();
            this.scheduleBotAnswer();
        } else {
            this.renderNextQuestion();
        }

        const tick = (now) => {
            if (!this.active || this.phase !== 1) return;
            const remMs = Math.max(0, this.phaseEndAt - now);
            this.updateHud(remMs / 1000);

            if (!p.isAI) {
                const elapsedQ = Math.max(0, now - this.qShownAt);
                const qPct = Math.max(0, 100 - (elapsedQ / this.qRefMs) * 100);
                const fill = document.getElementById('koi-speed-fill');
                if (fill) {
                    fill.style.width = `${qPct.toFixed(1)}%`;
                    const ratio = elapsedQ / this.qRefMs;
                    fill.style.background = ratio <= 0.35 ? '#157347' : (ratio <= 0.7 ? '#d97706' : '#c1121f');
                }
            }

            if (remMs <= 0) {
                this.beginPhase2Squats();
                return;
            }
            this.rafId = requestAnimationFrame(tick);
        };
        this.rafId = requestAnimationFrame(tick);
    },

    renderBotPlaceholder() {
        const dict = KOI_UI[getKoiLang()];
        const qEl = document.getElementById('koi-q');
        const optWrap = document.getElementById('koi-opt');
        const fill = document.getElementById('koi-speed-fill');
        if (fill) fill.style.width = '100%';
        if (qEl) qEl.innerText = dict.aiAnswering;
        if (optWrap) optWrap.innerHTML = '';
    },

    scheduleBotAnswer() {
        if (!this.active || this.phase !== 1) return;
        const p = this.getCurrentPlayer();
        if (!p || !p.isAI) return;

        const waitMs = 2100 + Math.floor(Math.random() * 1400);
        this.botTimeout = setTimeout(() => {
            if (!this.active || this.phase !== 1) return;
            const roll = Math.random();
            let gain = 0;
            const dict = KOI_UI[getKoiLang()];
            let toastMsg = dict.gainZero;
            let tone = 'is-error';

            if (roll < 0.32) {
                gain = 15;
                toastMsg = dict.gainFast;
                tone = 'is-success';
            } else if (roll < 0.68) {
                gain = 10;
                toastMsg = dict.gainMed;
                tone = 'is-success';
            } else if (roll < 0.85) {
                gain = 5;
                toastMsg = dict.gainSlow;
                tone = 'is-success';
            }

            if (gain > 0) {
                p.energy += gain;
                p.earnedEnergy += gain;
                if (typeof playSnd === 'function') playSnd('correct');
                if (window.Scenes25D && Scenes25D.KoiScene) Scenes25D.KoiScene.pulseEnergy();
            } else {
                if (typeof playSnd === 'function') playSnd('wrong');
            }

            this.showToast(`${this.getPlayerLabel(p)}: ${toastMsg}`, tone);
            this.renderPlayersStrip();
            this.updateHud(Math.max(0, (this.phaseEndAt - performance.now()) / 1000));
            this.scheduleBotAnswer();
        }, waitMs);
    },

    renderNextQuestion() {
        if (!this.active || this.phase !== 1 || typeof generateQuestionData !== 'function') return;
        const data = generateQuestionData();
        this.qShownAt = performance.now();

        const qEl = document.getElementById('koi-q');
        const optWrap = document.getElementById('koi-opt');
        if (qEl) qEl.innerText = data.text;
        if (!optWrap) return;

        optWrap.innerHTML = '';
        data.options.forEach((opt) => {
            const btn = document.createElement('button');
            btn.className = 'sadak-btn';
            btn.innerText = opt;
            btn.onclick = () => this.answerQuestion(opt, data.correct, btn);
            optWrap.appendChild(btn);
        });
    },

    answerQuestion(val, corr, btn) {
        if (!this.active || this.phase !== 1) return;
        const p = this.getCurrentPlayer();
        if (!p || p.isAI) return;
        const dict = KOI_UI[getKoiLang()];

        if (val == corr) {
            if (typeof playSnd === 'function') playSnd('correct');
            const elapsed = Math.max(0, performance.now() - this.qShownAt);
            const ratio = elapsed / this.qRefMs;

            let gain = 5;
            let toastMsg = dict.gainSlow;
            if (ratio <= 0.35) {
                gain = 15;
                toastMsg = dict.gainFast;
            } else if (ratio <= 0.70) {
                gain = 10;
                toastMsg = dict.gainMed;
            }

            p.energy += gain;
            p.earnedEnergy += gain;
            if (btn) {
                btn.style.background = '#157347';
                btn.style.borderColor = '#bbf7d0';
            }
            if (window.Scenes25D && Scenes25D.KoiScene) {
                Scenes25D.KoiScene.pulseEnergy();
            }
            this.showToast(toastMsg, 'is-success');
        } else {
            if (typeof playSnd === 'function') playSnd('wrong');
            if (btn) {
                btn.style.background = '#555';
            }
            this.showToast(dict.gainZero, 'is-error');
        }

        this.renderPlayersStrip();
        this.updateHud(Math.max(0, (this.phaseEndAt - performance.now()) / 1000));
        this.renderNextQuestion();
    },

    beginPhase2Squats() {
        if (!this.active || this.phase === 2) return;
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = 0;
        }
        if (this.botTimeout) {
            clearTimeout(this.botTimeout);
            this.botTimeout = null;
        }

        this.phase = 2;
        const dict = KOI_UI[getKoiLang()];
        const qEl = document.getElementById('koi-q');
        const optWrap = document.getElementById('koi-opt');
        const fill = document.getElementById('koi-speed-fill');
        if (fill) fill.style.width = '0%';
        if (qEl) qEl.innerText = dict.squattingQ;
        if (optWrap) {
            optWrap.querySelectorAll('button').forEach((b) => {
                b.disabled = true;
                b.classList.add('is-disabled');
            });
        }

        this.updateHud(0);
        this.squatTimeout = setTimeout(() => this.runNextSquatStep(), 550);
    },

    runNextSquatStep() {
        if (!this.active || this.phase !== 2) return;
        const p = this.getCurrentPlayer();
        if (!p) return;
        const dict = KOI_UI[getKoiLang()];
        const nextCost = p.squats + 1;

        if (p.energy >= nextCost) {
            p.energy -= nextCost;
            p.squats += 1;

            if (typeof playSnd === 'function') playSnd('correct');
            if (window.Scenes25D && Scenes25D.KoiScene) {
                Scenes25D.KoiScene.performSquat(p.squats);
            }

            this.showToast(dict.squatStepToast(p.squats, nextCost), 'is-success');
            this.renderPlayersStrip();
            this.updateHud(0);

            this.squatTimeout = setTimeout(() => this.runNextSquatStep(), 780);
        } else {
            p.done = true;
            if (window.Scenes25D && Scenes25D.KoiScene) {
                Scenes25D.KoiScene.setExhausted(true);
            }
            this.showToast(dict.exhaustedToast(p.squats, p.energy), 'is-error');
            this.renderPlayersStrip();
            this.updateHud(0);

            this.nextTurnTimeout = setTimeout(() => {
                if (!this.active) return;
                if (this.turnIndex + 1 < this.players.length) {
                    const nextP = this.players[this.turnIndex + 1];
                    this.showToast(dict.turnSwitchToast(this.getPlayerLabel(nextP)), '');
                    this.startTurn(this.turnIndex + 1);
                } else {
                    this.finishRound();
                }
            }, 1350);
        }
    },

    finishRound() {
        this.active = false;
        this.phase = 3;
        this.clearAllTimers();
        const dict = KOI_UI[getKoiLang()];

        const sorted = [...this.players].sort((a, b) => {
            if (b.squats !== a.squats) return b.squats - a.squats;
            if (b.earnedEnergy !== a.earnedEnergy) return b.earnedEnergy - a.earnedEnergy;
            return b.energy - a.energy;
        });

        const top = sorted[0];
        const tied = sorted.filter((p) => p.squats === top.squats && p.earnedEnergy === top.earnedEnergy);

        const winEl = document.getElementById('winner-text');
        if (winEl) {
            if (tied.length > 1) {
                winEl.innerText = `🤝 ${dict.tiePrefix}${tied.map((x) => this.getPlayerLabel(x)).join(', ')}`;
            } else {
                winEl.innerText = `🏆 ${this.getPlayerLabel(top)}${dict.winSuffix}`;
            }
        }

        const statsEl = document.getElementById('koi-final-stats');
        if (statsEl) {
            statsEl.innerHTML = sorted.map((p, idx) => {
                const medal = idx === 0 ? '🥇' : (idx === 1 ? '🥈' : (idx === 2 ? '🥉' : '🐑'));
                return `<div class="sadak-stat-row"><span>${medal} ${this.getPlayerLabel(p)}</span><strong>${p.squats} ${dict.statSquats} (⚡ ${p.earnedEnergy})</strong></div>`;
            }).join('');
        }

        if (typeof playSnd === 'function') playSnd('win');
        const modal = document.getElementById('modal');
        if (modal) modal.classList.add('active');
    }
};
window.koiGame = koiGame;

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('koi-screen')) {
        koiGame.start();
    }
});
