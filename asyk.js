/**
 * Game logic for "Асық Ату" supporting 2-4 participants across PvE, Mixed, and PvP modes.
 */
(function (global) {
    'use strict';

    const ASYK_TEXT = {
        ru: {
            aiAim: '🤖 ИИ целится...',
            aiDone: '🤖 Броски выполнены',
            waitingEnd: 'Асыки закончились. Ожидание...',
            botShort: '🤖 Бот',
            scoreUnit: 'сбито',
            tiePrefix: 'Ничья: '
        },
        kk: {
            aiAim: '🤖 ЖИ көздеп жатыр...',
            aiDone: '🤖 Ату аяқталды',
            waitingEnd: 'Асық таусылды. Күту...',
            botShort: '🤖 ЖИ',
            scoreUnit: 'құлатылды',
            tiePrefix: 'Тең ойын: '
        },
        en: {
            aiAim: '🤖 AI is aiming...',
            aiDone: '🤖 Throws finished',
            waitingEnd: 'Out of asyks. Waiting...',
            botShort: '🤖 Bot',
            scoreUnit: 'hit',
            tiePrefix: 'Draw: '
        }
    };

    function getLang() {
        const raw = (typeof global.getAppLang === 'function')
            ? global.getAppLang()
            : (localStorage.getItem('siteLanguage') || localStorage.getItem('gameLang') || 'ru');
        if (raw === 'kz') return 'kk';
        return ASYK_TEXT[raw] ? raw : 'ru';
    }

    function getUiDict() {
        const lang = getLang();
        const base = (global.UI && (global.UI[lang] || global.UI.ru)) || {
            p: 'Игрок', bot: '🤖 Бот (ИИ)', win: ' победил(а)!', draw: 'Ничья!', hand: 'В руке: ', hit: 'Сбито: '
        };
        return { lang, base, extra: ASYK_TEXT[lang] || ASYK_TEXT.ru };
    }

    const asykGame = {
        mode: 'pve',
        diff: 'medium',
        timeMs: 5000,
        playerCount: 2,
        players: [],
        active: false,

        start() {
            this.clearAllTimers();
            this.mode = localStorage.getItem('gameMode') || 'pve';
            if (this.mode !== 'pve' && this.mode !== 'mixed' && this.mode !== 'pvp') {
                this.mode = 'pve';
            }
            this.diff = localStorage.getItem('gameDiff') || 'medium';
            const diffDurations = global.diffMap || { easy: 6000, medium: 5000, hard: 4000, impossible: 3000 };
            this.timeMs = diffDurations[this.diff] || 5000;

            const rawCount = parseInt(localStorage.getItem('gamePlayers') || '2', 10);
            this.playerCount = Math.min(4, Math.max(2, Number.isFinite(rawCount) ? rawCount : 2));

            const modal = document.getElementById('modal');
            if (modal) modal.classList.remove('active');
            const statsModal = document.getElementById('as-final-stats');
            if (statsModal) statsModal.innerHTML = '';

            this.players = [];
            const humanCount = this.mode === 'pvp'
                ? this.playerCount
                : (this.mode === 'mixed' ? (this.playerCount === 2 ? 1 : 2) : 1);

            for (let i = 1; i <= this.playerCount; i++) {
                const isBot = i > humanCount;
                this.players.push({
                    id: i,
                    ammo: 10,
                    score: 0,
                    isBot,
                    timerId: null,
                    botTimerId: null
                });
            }

            this.active = true;
            this.renderPanels();

            if (global.Scenes25D && global.Scenes25D.AsykScene) {
                global.Scenes25D.AsykScene.init(document.getElementById('asyk-arena-3d'), this.playerCount);
            }

            this.players.forEach((p) => {
                this.updateStats(p.id);
                if (!p.isBot) {
                    this.nextQ(p.id);
                } else if (this.mode === 'mixed') {
                    this.scheduleMixedBotShot(p.id);
                }
            });
        },

        getPlayerName(p) {
            const { base, extra } = getUiDict();
            if (!p.isBot) return `${base.p} ${p.id}`;
            return this.playerCount === 2 ? base.bot : `${extra.botShort} ${p.id}`;
        },

        renderPanels() {
            const container = document.getElementById('asyk-controls');
            if (!container) return;
            const { extra } = getUiDict();
            container.innerHTML = '';

            this.players.forEach((p) => {
                const zone = document.createElement('div');
                zone.className = `asyk-player-zone p${p.id}-color${p.isBot ? ' is-ai-panel' : ''}`;
                zone.id = `as-zone-${p.id}`;

                const pName = this.getPlayerName(p);
                const headerHtml = `
                    <div class="asyk-header-bar">
                        <h2 id="as-name-${p.id}">${pName}</h2>
                        <div class="asyk-stats">
                            <span id="as-hand-${p.id}"></span>
                            <span id="as-score-${p.id}"></span>
                        </div>
                    </div>
                `;

                if (p.isBot) {
                    zone.innerHTML = `
                        ${headerHtml}
                        <div class="ai-status" id="as-ai-status-${p.id}" style="display:flex;">${extra.aiAim}</div>
                    `;
                } else {
                    const showTimer = (this.mode === 'pve' || this.mode === 'mixed');
                    zone.innerHTML = `
                        ${headerHtml}
                        <div class="asyk-controls">
                            ${showTimer ? `<div class="timer-container" id="as-timer-box-${p.id}" style="display:block;"><div class="timer-bar" id="as-timer-${p.id}"></div></div>` : ''}
                            <div class="asyk-q-box" id="as-q-${p.id}">?</div>
                            <div class="asyk-options" id="as-opt-${p.id}"></div>
                        </div>
                    `;
                }

                container.appendChild(zone);
            });
        },

        clearPlayerTimers(id) {
            const p = this.players[id - 1];
            if (!p) return;
            if (p.timerId) {
                clearTimeout(p.timerId);
                p.timerId = null;
            }
            if (p.botTimerId) {
                clearTimeout(p.botTimerId);
                p.botTimerId = null;
            }
            const bar = document.getElementById(`as-timer-${id}`);
            if (bar) bar.style.animation = 'none';
        },

        clearAllTimers() {
            if (!Array.isArray(this.players)) return;
            this.players.forEach((p) => this.clearPlayerTimers(p.id));
        },

        startPlayerTimer(id) {
            const p = this.players[id - 1];
            if (!p || p.isBot || !this.active) return;
            this.clearPlayerTimers(id);

            const bar = document.getElementById(`as-timer-${id}`);
            const box = document.getElementById(`as-timer-box-${id}`);
            if (box) box.style.display = 'block';
            if (bar) {
                bar.style.animation = 'none';
                void bar.offsetWidth;
                bar.style.animation = `shrink ${this.timeMs}ms linear forwards`;
            }

            p.timerId = setTimeout(() => {
                if (!this.active || p.ammo <= 0) return;
                if (typeof global.playSnd === 'function') global.playSnd('wrong');
                this.handleHumanMissOrTimeout(id);
            }, this.timeMs);
        },

        disablePlayerControls(id) {
            const div = document.getElementById(`as-opt-${id}`);
            if (!div) return;
            div.querySelectorAll('button').forEach((btn) => {
                btn.disabled = true;
                btn.classList.add('is-disabled');
            });
            const bar = document.getElementById(`as-timer-${id}`);
            if (bar) bar.style.animation = 'none';
            const box = document.getElementById(`as-timer-box-${id}`);
            if (box) box.style.display = 'none';
        },

        updateStats(id) {
            const p = this.players[id - 1];
            if (!p) return;
            const { base, extra } = getUiDict();
            p.ammo = Math.max(0, p.ammo);

            const handEl = document.getElementById(`as-hand-${id}`);
            const scoreEl = document.getElementById(`as-score-${id}`);
            if (handEl) handEl.innerText = base.hand + p.ammo;
            if (scoreEl) scoreEl.innerText = base.hit + p.score;

            if (p.ammo <= 0) {
                this.disablePlayerControls(id);
                if (p.isBot) {
                    const aiEl = document.getElementById(`as-ai-status-${id}`);
                    if (aiEl) aiEl.innerText = extra.aiDone;
                }
            }
        },

        nextQ(id) {
            const p = this.players[id - 1];
            if (!this.active || !p || p.isBot) return;
            if (p.ammo <= 0) {
                this.disablePlayerControls(id);
                const qEl = document.getElementById(`as-q-${id}`);
                if (qEl) qEl.innerText = getUiDict().extra.waitingEnd;
                return;
            }

            const data = global.generateQuestionData();
            const qEl = document.getElementById(`as-q-${id}`);
            if (qEl) qEl.innerText = data.text;

            const div = document.getElementById(`as-opt-${id}`);
            if (div) {
                div.innerHTML = '';
                data.options.forEach((opt) => {
                    const b = document.createElement('button');
                    b.type = 'button';
                    b.className = 'asyk-btn';
                    b.innerText = opt;
                    b.onclick = () => this.check(id, opt, data.correct, b);
                    div.appendChild(b);
                });
            }

            if (this.mode === 'pve' || this.mode === 'mixed') {
                this.startPlayerTimer(id);
            }
        },

        getBotHitProbability() {
            if (this.diff === 'easy') return 0.48;
            if (this.diff === 'medium') return 0.68;
            if (this.diff === 'hard') return 0.82;
            return 0.92;
        },

        executeBotThrow(bot) {
            if (!this.active || !bot || bot.ammo <= 0) return;
            const isHit = Math.random() < this.getBotHitProbability();
            const targetIdx = bot.score;
            bot.ammo = Math.max(0, bot.ammo - 1);
            if (isHit) bot.score++;

            if (global.Scenes25D && global.Scenes25D.AsykScene) {
                global.Scenes25D.AsykScene.throwAsyk(bot.id, isHit, targetIdx);
            }
            this.updateStats(bot.id);
        },

        scheduleMixedBotShot(botId) {
            const bot = this.players[botId - 1];
            if (!this.active || !bot || !bot.isBot || bot.ammo <= 0) return;
            const allHumansDone = this.players.filter((pl) => !pl.isBot).every((pl) => pl.ammo <= 0);
            const delay = allHumansDone ? 520 : Math.max(2200, this.timeMs - 500 + (botId % 3) * 280);

            bot.botTimerId = setTimeout(() => {
                if (!this.active || bot.ammo <= 0) return;
                this.executeBotThrow(bot);
                if (bot.ammo > 0) {
                    this.scheduleMixedBotShot(botId);
                }
                this.checkEnd(botId);
            }, delay);
        },

        runPveBotsTurn() {
            const bots = this.players.filter((pl) => pl.isBot && pl.ammo > 0);
            bots.forEach((bot, idx) => {
                setTimeout(() => {
                    if (!this.active || bot.ammo <= 0) return;
                    this.executeBotThrow(bot);
                    this.checkEnd(bot.id);
                }, 140 * (idx + 1));
            });
        },

        handleHumanMissOrTimeout(id) {
            const p = this.players[id - 1];
            if (!this.active || !p || p.ammo <= 0) return;
            this.clearPlayerTimers(id);

            p.ammo = Math.max(0, p.ammo - 1);
            if (global.Scenes25D && global.Scenes25D.AsykScene) {
                global.Scenes25D.AsykScene.throwAsyk(id, false, 0);
            }
            this.updateStats(id);

            if (this.mode === 'pve' && id === 1) {
                this.runPveBotsTurn();
            }
            this.checkEnd(id);
        },

        check(id, val, corr, btn) {
            const p = this.players[id - 1];
            if (!this.active || !p || p.isBot || p.ammo <= 0) return;
            this.clearPlayerTimers(id);

            if (val == corr) {
                if (typeof global.playSnd === 'function') global.playSnd('correct');
                const targetIdx = p.score;
                p.ammo = Math.max(0, p.ammo - 1);
                p.score++;
                if (global.Scenes25D && global.Scenes25D.AsykScene) {
                    global.Scenes25D.AsykScene.throwAsyk(id, true, targetIdx);
                }
                this.updateStats(id);

                if (this.mode === 'pve' && id === 1) {
                    this.runPveBotsTurn();
                }
                this.checkEnd(id);
            } else {
                if (typeof global.playSnd === 'function') global.playSnd('wrong');
                if (btn) {
                    btn.style.background = '#555';
                    setTimeout(() => { btn.style.background = ''; }, 300);
                }
                this.handleHumanMissOrTimeout(id);
            }
        },

        checkEnd(lastId = 1) {
            if (!this.active) return;

            this.players.forEach((p) => {
                if (p.ammo <= 0) this.disablePlayerControls(p.id);
            });

            const allDone = this.players.every((p) => p.ammo <= 0);
            if (allDone) {
                this.active = false;
                this.clearAllTimers();
                this.players.forEach((p) => this.disablePlayerControls(p.id));

                const { base, extra } = getUiDict();
                const maxScore = Math.max(...this.players.map((p) => p.score));
                const leaders = this.players.filter((p) => p.score === maxScore);

                let headline;
                if (leaders.length === 1) {
                    headline = this.getPlayerName(leaders[0]) + base.win;
                } else {
                    headline = extra.tiePrefix + leaders.map((l) => this.getPlayerName(l)).join(', ');
                }

                const statsEl = document.getElementById('as-final-stats');
                if (statsEl) {
                    statsEl.innerHTML = this.players.map((p) => `
                        <div class="sadak-stat-row is-p${p.id}">
                            <div class="sadak-stat-name">${this.getPlayerName(p)}</div>
                            <div class="sadak-stat-metrics">
                                <span><b>${base.hit}</b> ${p.score} / 10</span>
                            </div>
                        </div>
                    `).join('');
                }

                setTimeout(() => {
                    if (typeof global.playSnd === 'function') global.playSnd('win');
                    if (global.app && typeof global.app.showWin === 'function') {
                        global.app.showWin(headline);
                    }
                }, 480);
            } else {
                const lastP = this.players[lastId - 1];
                if (lastP && !lastP.isBot) {
                    this.nextQ(lastId);
                }
                // In mixed mode, if all humans just finished while bots remain, speed up remaining bot throws
                if (this.mode === 'mixed') {
                    const humansRemaining = this.players.some((pl) => !pl.isBot && pl.ammo > 0);
                    if (!humansRemaining) {
                        this.players.forEach((pl) => {
                            if (pl.isBot && pl.ammo > 0 && pl.botTimerId) {
                                clearTimeout(pl.botTimerId);
                                this.scheduleMixedBotShot(pl.id);
                            }
                        });
                    }
                }
            }
        }
    };

    global.asykGame = asykGame;

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('asyk-screen')) {
            asykGame.start();
        }
    });
})(window);
