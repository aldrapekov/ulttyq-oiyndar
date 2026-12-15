/**
 * Game logic for "Садақ ату" (Traditional Kazakh Archery) supporting 2-4 participants
 * across PvE, Mixed, and PvP modes with custom keyboard round timers and 3 / 2 / 1 / 0 scoring.
 */
(function (global) {
    'use strict';

    const SADAK_UI = {
        ru: {
            menuHome: '🏠 Главная',
            catSolo: '👤 На одного',
            catDuo: '👥 На двоих',
            catQuad: '🏆 До 4 игроков',
            catTools: '🛠 Инструменты',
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
            toolRandom: '📷 Случайный ученик',
            toolTraining: '🎯 Тренинг',
            scaleLegend: 'Алтын: +3 · Среднее: +2 · Внешнее: +1 · Промах: 0',
            player: 'Игрок',
            bot: '🤖 Бот (ИИ)',
            botShort: '🤖 Бот',
            shots: 'Стрел: ',
            score: 'Очки: ',
            accuracyShort: 'Точность: ',
            aiAim: '🤖 ИИ натягивает тетиву...',
            aiDone: '🤖 Выстрелы завершены',
            secSuffix: 'с',
            pop3: '+3 · Алтын!',
            pop2: '+2 · Точно!',
            pop1: '+1 · Попадание',
            pop0: '0 · Промах',
            popTimeout: '0 · Время вышло!',
            winSuffix: ' победил(а)!',
            draw: 'Ничья!',
            tiePrefix: 'Ничья: ',
            statScore: 'Очки',
            statAccuracy: 'Точность',
            statGold: 'Алтын (+3)',
            waitingEnd: 'Все стрелы выпущены. Ожидание...',
            btnReplay: 'Сыграть заново',
            btnMenu: 'Меню'
        },
        kk: {
            menuHome: '🏠 Басты бет',
            catSolo: '👤 Бір ойыншыға',
            catDuo: '👥 Екі ойыншыға',
            catQuad: '🏆 4 ойыншыға дейін',
            catTools: '🛠 Құралдар',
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
            toolRandom: '📷 Кездейсоқ оқушы',
            toolTraining: '🎯 Тренинг',
            scaleLegend: 'Алтын: +3 · Орташа: +2 · Сыртқы: +1 · Мүлт: 0',
            player: 'Ойыншы',
            bot: '🤖 Бот (ЖИ)',
            botShort: '🤖 ЖИ',
            shots: 'Жебе: ',
            score: 'Ұпай: ',
            accuracyShort: 'Дәлдік: ',
            aiAim: '🤖 ЖИ садақ тартуда...',
            aiDone: '🤖 Ату аяқталды',
            secSuffix: 'с',
            pop3: '+3 · Алтын!',
            pop2: '+2 · Дәл!',
            pop1: '+1 · Тиді',
            pop0: '0 · Мүлт кетті',
            popTimeout: '0 · Уақыт бітті!',
            winSuffix: ' жеңді!',
            draw: 'Тең ойын!',
            tiePrefix: 'Тең ойын: ',
            statScore: 'Ұпай',
            statAccuracy: 'Дәлдік',
            statGold: 'Алтын (+3)',
            waitingEnd: 'Барлық жебе атылды. Күту...',
            btnReplay: 'Қайта ойнау',
            btnMenu: 'Мәзір'
        },
        en: {
            menuHome: '🏠 Home',
            catSolo: '👤 Solo',
            catDuo: '👥 2 Players',
            catQuad: '🏆 Up to 4',
            catTools: '🛠 Tools',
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
            toolRandom: '📷 Random Student',
            toolTraining: '🎯 Training',
            scaleLegend: 'Center: +3 · Middle: +2 · Outer: +1 · Miss: 0',
            player: 'Player',
            bot: '🤖 Bot (AI)',
            botShort: '🤖 Bot',
            shots: 'Arrows: ',
            score: 'Score: ',
            accuracyShort: 'Accuracy: ',
            aiAim: '🤖 AI is aiming...',
            aiDone: '🤖 Shots complete',
            secSuffix: 's',
            pop3: '+3 · Bullseye!',
            pop2: '+2 · Nice shot!',
            pop1: '+1 · Hit',
            pop0: '0 · Miss',
            popTimeout: '0 · Time up!',
            winSuffix: ' wins!',
            draw: 'Draw!',
            tiePrefix: 'Draw: ',
            statScore: 'Score',
            statAccuracy: 'Accuracy',
            statGold: 'Bullseyes (+3)',
            waitingEnd: 'All arrows shot. Waiting...',
            btnReplay: 'Play Again',
            btnMenu: 'Menu'
        }
    };

    function getLang() {
        const raw = localStorage.getItem('siteLanguage') || localStorage.getItem('gameLang') || 'ru';
        if (raw === 'kz') return 'kk';
        return SADAK_UI[raw] ? raw : 'ru';
    }

    function sanitizeSeconds(rawVal) {
        const parsed = parseInt(String(rawVal === undefined || rawVal === null ? '' : rawVal).trim(), 10);
        if (!Number.isFinite(parsed) || parsed < 5 || parsed > 120) {
            return 15;
        }
        return parsed;
    }

    function makePlayerState(id, totalShots, isBot) {
        return {
            id,
            shotsLeft: totalShots,
            shotsUsed: 0,
            score: 0,
            hits: 0,
            goldHits: 0,
            isBot,
            qStartTime: 0,
            timerId: null,
            botTimerId: null,
            rafId: 0
        };
    }

    const sadakGame = {
        mode: 'pve',
        diff: 'medium',
        timeSec: 15,
        timeMs: 15000,
        totalShots: 7,
        playerCount: 2,
        active: false,
        players: [],

        start() {
            this.clearAllTimers();
            this.mode = localStorage.getItem('gameMode') || 'pve';
            if (this.mode !== 'pve' && this.mode !== 'mixed' && this.mode !== 'pvp') {
                this.mode = 'pve';
            }
            this.diff = localStorage.getItem('gameDiff') || 'medium';
            this.timeSec = sanitizeSeconds(localStorage.getItem('sadak_seconds'));
            this.timeMs = this.timeSec * 1000;
            this.totalShots = parseInt(localStorage.getItem('sadak_shots') || '7', 10) || 7;

            const rawCount = parseInt(localStorage.getItem('gamePlayers') || '2', 10);
            this.playerCount = Math.min(4, Math.max(2, Number.isFinite(rawCount) ? rawCount : 2));

            const humanCount = this.mode === 'pvp'
                ? this.playerCount
                : (this.mode === 'mixed' ? (this.playerCount === 2 ? 1 : 2) : 1);

            this.players = [];
            for (let i = 1; i <= this.playerCount; i++) {
                this.players.push(makePlayerState(i, this.totalShots, i > humanCount));
            }
            this.active = true;

            const modal = document.getElementById('modal');
            if (modal) modal.classList.remove('active');
            const statsModal = document.getElementById('sd-final-stats');
            if (statsModal) statsModal.innerHTML = '';

            this.renderArenaPopups();
            this.renderPanels();

            if (global.Scenes25D && global.Scenes25D.SadakScene) {
                global.Scenes25D.SadakScene.init(document.getElementById('sadak-arena-3d'), this.playerCount);
            }

            this.applyLanguage();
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
            const t = SADAK_UI[getLang()];
            if (!p.isBot) return `${t.player} ${p.id}`;
            return this.playerCount === 2 ? t.bot : `${t.botShort} ${p.id}`;
        },

        renderArenaPopups() {
            const layer = document.getElementById('sd-pop-layer');
            if (!layer) return;
            layer.innerHTML = '';
            this.players.forEach((p, idx) => {
                const pop = document.createElement('div');
                pop.className = 'sadak-score-pop';
                pop.id = `sd-pop-${p.id}`;
                const leftPct = ((idx + 0.5) / this.playerCount) * 100;
                pop.style.left = `${leftPct}%`;
                layer.appendChild(pop);
            });
        },

        renderPanels() {
            const container = document.getElementById('sadak-controls');
            if (!container) return;
            const t = SADAK_UI[getLang()];
            container.innerHTML = '';

            this.players.forEach((p) => {
                const zone = document.createElement('div');
                zone.className = `sadak-player-zone p${p.id}-color is-active-turn${p.isBot ? ' is-ai-panel' : ''}`;
                zone.id = `sd-zone-${p.id}`;

                const statsHtml = `
                    <div class="sadak-header-bar">
                        <h2 id="sd-name-${p.id}">${this.getPlayerName(p)}</h2>
                        <div class="sadak-stats">
                            <span id="sd-shots-${p.id}"></span>
                            <span id="sd-score-${p.id}"></span>
                            <span id="sd-acc-${p.id}"></span>
                        </div>
                    </div>
                `;

                if (p.isBot) {
                    zone.innerHTML = `
                        ${statsHtml}
                        <div class="ai-status" id="sd-ai-status-${p.id}" style="display:flex;">${t.aiAim}</div>
                    `;
                } else {
                    zone.innerHTML = `
                        ${statsHtml}
                        <div class="sadak-controls">
                            <div class="sadak-timer-row" id="sd-timer-row-${p.id}">
                                <div class="sadak-timer-track">
                                    <div class="sadak-timer-fill" id="sd-timer-${p.id}"></div>
                                </div>
                                <span class="sadak-time-pill" id="sd-time-text-${p.id}">${this.timeSec.toFixed(1)} ${t.secSuffix} · +3</span>
                            </div>
                            <div class="sadak-q-box" id="sd-q-${p.id}">?</div>
                            <div class="sadak-options" id="sd-opt-${p.id}"></div>
                        </div>
                    `;
                }

                container.appendChild(zone);
            });
        },

        applyLanguage() {
            const t = SADAK_UI[getLang()];
            document.querySelectorAll('[data-sd-i18n]').forEach((el) => {
                const key = el.getAttribute('data-sd-i18n');
                if (t[key] !== undefined) el.innerText = t[key];
            });

            this.players.forEach((p) => {
                const nameEl = document.getElementById(`sd-name-${p.id}`);
                if (nameEl) nameEl.innerText = this.getPlayerName(p);
                if (p.isBot) {
                    const aiEl = document.getElementById(`sd-ai-status-${p.id}`);
                    if (aiEl) aiEl.innerText = p.shotsLeft <= 0 ? t.aiDone : t.aiAim;
                }
                this.updateStats(p.id);
            });
        },

        setLanguage(lang) {
            localStorage.setItem('siteLanguage', lang);
            localStorage.setItem('gameLang', lang);
            this.applyLanguage();
        },

        clearPlayerTimer(id) {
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
            if (p.rafId) {
                cancelAnimationFrame(p.rafId);
                p.rafId = 0;
            }
        },

        clearAllTimers() {
            if (!Array.isArray(this.players)) return;
            this.players.forEach((p) => this.clearPlayerTimer(p.id));
        },

        pulseTurnZone(id) {
            const zone = document.getElementById(`sd-zone-${id}`);
            if (!zone) return;
            zone.classList.remove('is-shooting');
            void zone.offsetWidth;
            zone.classList.add('is-shooting');
        },

        disablePlayerControls(id) {
            const div = document.getElementById(`sd-opt-${id}`);
            if (div) {
                div.querySelectorAll('button').forEach((b) => {
                    b.disabled = true;
                    b.classList.add('is-disabled');
                });
            }
            const zone = document.getElementById(`sd-zone-${id}`);
            if (zone) {
                zone.classList.remove('is-active-turn');
                zone.classList.add('is-finished-turn');
            }
        },

        updateStats(id) {
            const p = this.players[id - 1];
            if (!p) return;
            const t = SADAK_UI[getLang()];
            p.shotsLeft = Math.max(0, p.shotsLeft);

            const acc = p.shotsUsed > 0 ? Math.round((p.hits / p.shotsUsed) * 100) : 0;
            const shEl = document.getElementById(`sd-shots-${id}`);
            const scEl = document.getElementById(`sd-score-${id}`);
            const acEl = document.getElementById(`sd-acc-${id}`);
            if (shEl) shEl.innerText = `${t.shots}${p.shotsLeft}`;
            if (scEl) scEl.innerText = `${t.score}${p.score}`;
            if (acEl) acEl.innerText = `${t.accuracyShort}${acc}%`;

            if (p.shotsLeft <= 0) {
                this.disablePlayerControls(id);
                if (p.isBot) {
                    const aiEl = document.getElementById(`sd-ai-status-${id}`);
                    if (aiEl) aiEl.innerText = t.aiDone;
                }
            }
        },

        startQuestionTimer(id) {
            const p = this.players[id - 1];
            if (!p || p.isBot) return;
            this.clearPlayerTimer(id);

            const bar = document.getElementById(`sd-timer-${id}`);
            const pill = document.getElementById(`sd-time-text-${id}`);
            const t = SADAK_UI[getLang()];
            const totalMs = this.timeMs;

            p.qStartTime = performance.now();

            const updateTick = () => {
                if (!this.active || p.shotsLeft <= 0) return;
                const elapsed = performance.now() - p.qStartTime;
                const ratio = Math.min(1, Math.max(0, elapsed / totalMs));
                const remSec = Math.max(0, (totalMs - elapsed) / 1000);
                const potentialPts = ratio <= 0.35 ? 3 : (ratio <= 0.70 ? 2 : 1);

                if (bar) {
                    bar.style.width = `${(1 - ratio) * 100}%`;
                    if (ratio <= 0.35) bar.style.background = '#16a34a';
                    else if (ratio <= 0.70) bar.style.background = '#eab308';
                    else bar.style.background = '#dc2626';
                }
                if (pill) {
                    pill.innerText = `${remSec.toFixed(1)} ${t.secSuffix} · +${potentialPts}`;
                    pill.className = `sadak-time-pill tier-${potentialPts}`;
                }

                if (elapsed < totalMs) {
                    p.rafId = requestAnimationFrame(updateTick);
                }
            };
            p.rafId = requestAnimationFrame(updateTick);

            p.timerId = setTimeout(() => this.handleTimeout(id), totalMs);
        },

        showPopup(id, points, isTimeout) {
            const pop = document.getElementById(`sd-pop-${id}`);
            if (!pop) return;
            const t = SADAK_UI[getLang()];
            let label = t.pop0;
            if (points === 3) label = t.pop3;
            else if (points === 2) label = t.pop2;
            else if (points === 1) label = t.pop1;
            else if (isTimeout) label = t.popTimeout;

            pop.innerText = label;
            pop.className = `sadak-score-pop tier-${points}`;
            pop.classList.remove('is-visible');
            void pop.offsetWidth;
            pop.classList.add('is-visible');
        },

        nextQ(id) {
            const p = this.players[id - 1];
            if (!this.active || !p || p.isBot) return;
            if (p.shotsLeft <= 0) {
                this.clearPlayerTimer(id);
                this.disablePlayerControls(id);
                const qBox = document.getElementById(`sd-q-${id}`);
                if (qBox) qBox.innerText = SADAK_UI[getLang()].waitingEnd;
                return;
            }

            const data = global.generateQuestionData();
            const qBox = document.getElementById(`sd-q-${id}`);
            if (qBox) qBox.innerText = data.text;

            const div = document.getElementById(`sd-opt-${id}`);
            if (div) {
                div.innerHTML = '';
                data.options.forEach((opt) => {
                    const b = document.createElement('button');
                    b.type = 'button';
                    b.className = 'sadak-btn';
                    b.innerText = opt;
                    b.onclick = () => this.check(id, opt, data.correct, b);
                    div.appendChild(b);
                });
            }

            this.startQuestionTimer(id);
        },

        computePoints(elapsedMs) {
            const ratio = elapsedMs / this.timeMs;
            if (ratio <= 0.35) return 3;
            if (ratio <= 0.70) return 2;
            return 1;
        },

        rollBotPoints() {
            const roll = Math.random();
            if (this.diff === 'easy') {
                return roll < 0.12 ? 3 : (roll < 0.30 ? 2 : (roll < 0.50 ? 1 : 0));
            }
            if (this.diff === 'hard') {
                return roll < 0.38 ? 3 : (roll < 0.68 ? 2 : (roll < 0.85 ? 1 : 0));
            }
            if (this.diff === 'impossible') {
                return roll < 0.58 ? 3 : (roll < 0.84 ? 2 : (roll < 0.94 ? 1 : 0));
            }
            return roll < 0.22 ? 3 : (roll < 0.50 ? 2 : (roll < 0.72 ? 1 : 0));
        },

        executeBotShot(bot) {
            if (!this.active || !bot || !bot.isBot || bot.shotsLeft <= 0) return;
            const pts = this.rollBotPoints();

            bot.shotsLeft = Math.max(0, bot.shotsLeft - 1);
            bot.shotsUsed++;
            if (pts > 0) {
                bot.score += pts;
                bot.hits++;
                if (pts === 3) bot.goldHits++;
            }

            this.pulseTurnZone(bot.id);
            if (global.Scenes25D && global.Scenes25D.SadakScene) {
                global.Scenes25D.SadakScene.shootArrow(bot.id, pts);
            }
            this.updateStats(bot.id);
            this.showPopup(bot.id, pts, false);
        },

        scheduleMixedBotShot(botId) {
            const bot = this.players[botId - 1];
            if (!this.active || !bot || !bot.isBot || bot.shotsLeft <= 0) return;
            const allHumansDone = this.players.filter((pl) => !pl.isBot).every((pl) => pl.shotsLeft <= 0);
            const baseWait = Math.min(this.timeMs, 5500);
            const delay = allHumansDone ? 550 : Math.max(2200, Math.round(baseWait * 0.65) + (botId % 3) * 320);

            bot.botTimerId = setTimeout(() => {
                if (!this.active || bot.shotsLeft <= 0) return;
                this.executeBotShot(bot);
                if (bot.shotsLeft > 0) {
                    this.scheduleMixedBotShot(botId);
                }
                this.checkEnd(botId);
            }, delay);
        },

        runPveBotsTurn() {
            const bots = this.players.filter((pl) => pl.isBot && pl.shotsLeft > 0);
            bots.forEach((bot, idx) => {
                setTimeout(() => {
                    if (!this.active || bot.shotsLeft <= 0) return;
                    this.executeBotShot(bot);
                    this.checkEnd(bot.id);
                }, 220 * (idx + 1));
            });
        },

        check(id, val, corr, btn) {
            const p = this.players[id - 1];
            if (!this.active || !p || p.isBot || p.shotsLeft <= 0) return;

            this.clearPlayerTimer(id);
            const elapsedMs = Math.max(0, performance.now() - p.qStartTime);

            let pts = 0;
            if (val == corr) {
                pts = this.computePoints(elapsedMs);
                p.score += pts;
                p.hits++;
                if (pts === 3) p.goldHits++;
                if (typeof global.playSnd === 'function') global.playSnd('correct');
            } else {
                pts = 0;
                if (typeof global.playSnd === 'function') global.playSnd('wrong');
                if (btn) {
                    btn.style.background = '#555';
                    setTimeout(() => { btn.style.background = ''; }, 300);
                }
            }

            p.shotsLeft = Math.max(0, p.shotsLeft - 1);
            p.shotsUsed++;
            this.updateStats(id);
            this.pulseTurnZone(id);

            if (global.Scenes25D && global.Scenes25D.SadakScene) {
                global.Scenes25D.SadakScene.shootArrow(id, pts);
            }
            this.showPopup(id, pts, false);

            if (this.mode === 'pve' && id === 1) {
                this.runPveBotsTurn();
            }

            this.checkEnd(id);
        },

        handleTimeout(id) {
            const p = this.players[id - 1];
            if (!this.active || !p || p.isBot || p.shotsLeft <= 0) return;

            this.clearPlayerTimer(id);
            p.shotsLeft = Math.max(0, p.shotsLeft - 1);
            p.shotsUsed++;
            this.updateStats(id);
            this.pulseTurnZone(id);

            if (typeof global.playSnd === 'function') global.playSnd('wrong');
            if (global.Scenes25D && global.Scenes25D.SadakScene) {
                global.Scenes25D.SadakScene.shootArrow(id, 0);
            }
            this.showPopup(id, 0, true);

            if (this.mode === 'pve' && id === 1) {
                this.runPveBotsTurn();
            }

            this.checkEnd(id);
        },

        checkEnd(lastId) {
            if (!this.active) return;

            this.players.forEach((p) => {
                if (p.shotsLeft <= 0) this.disablePlayerControls(p.id);
            });

            const allDone = this.players.every((p) => p.shotsLeft <= 0);
            if (allDone) {
                this.active = false;
                this.clearAllTimers();
                this.players.forEach((p) => this.disablePlayerControls(p.id));

                setTimeout(() => {
                    this.showResults();
                }, 850);
            } else {
                const lastP = this.players[lastId - 1];
                if (lastP && !lastP.isBot) {
                    this.nextQ(lastId);
                }
                if (this.mode === 'mixed') {
                    const humansRemaining = this.players.some((pl) => !pl.isBot && pl.shotsLeft > 0);
                    if (!humansRemaining) {
                        this.players.forEach((pl) => {
                            if (pl.isBot && pl.shotsLeft > 0 && pl.botTimerId) {
                                clearTimeout(pl.botTimerId);
                                this.scheduleMixedBotShot(pl.id);
                            }
                        });
                    }
                }
            }
        },

        showResults() {
            const t = SADAK_UI[getLang()];
            const maxPossible = this.totalShots * 3;

            const maxScore = Math.max(...this.players.map((p) => p.score));
            const topByScore = this.players.filter((p) => p.score === maxScore);
            let leaders = topByScore;
            if (topByScore.length > 1) {
                const maxHits = Math.max(...topByScore.map((p) => p.hits));
                leaders = topByScore.filter((p) => p.hits === maxHits);
            }

            let headline;
            if (leaders.length === 1) {
                headline = this.getPlayerName(leaders[0]) + t.winSuffix;
            } else {
                headline = t.tiePrefix + leaders.map((l) => this.getPlayerName(l)).join(', ');
            }

            const statsEl = document.getElementById('sd-final-stats');
            if (statsEl) {
                statsEl.innerHTML = this.players.map((p) => {
                    const acc = p.shotsUsed > 0 ? Math.round((p.hits / p.shotsUsed) * 100) : 0;
                    const isWinner = leaders.some((l) => l.id === p.id);
                    return `
                        <div class="sadak-stat-row is-p${p.id}${isWinner ? ' is-winner' : ''}">
                            <div class="sadak-stat-name">${isWinner ? '🏆 ' : ''}${this.getPlayerName(p)}</div>
                            <div class="sadak-stat-metrics">
                                <span><b>${t.statScore}:</b> ${p.score} / ${maxPossible}</span>
                                <span><b>${t.statAccuracy}:</b> ${p.hits}/${p.shotsUsed} (${acc}%)</span>
                                <span><b>${t.statGold}:</b> ${p.goldHits}</span>
                            </div>
                        </div>
                    `;
                }).join('');
            }

            if (typeof global.playSnd === 'function') global.playSnd('win');
            if (global.app && typeof global.app.showWin === 'function') {
                global.app.showWin(headline);
            }
        }
    };

    global.sadakGame = sadakGame;

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('sadak-screen')) {
            sadakGame.start();
        }
    });
})(window);
