// --- НАУРЫЗ КӨЖЕ ДАЙЫНДАУ (koje.js) ---

const KOJE_STAGES = [
    {
        kk: { name: '1. Су', meaning: 'Таза бұлақ суы тазару мен жаңа жылдағы жаңа өмірдің бастауын білдіреді.' },
        ru: { name: '1. Су (Вода)', meaning: 'Чистая вода символизирует обновление, ясность помыслов и начало новой жизни.' },
        en: { name: '1. Water (Su)', meaning: 'Pure water symbolizes renewal, clarity, and the fresh beginning of spring.' }
    },
    {
        kk: { name: '2. Ет', meaning: 'Сүрленген ет берекелі дастарқан мен қонақжайлылықтың белгісі саналады.' },
        ru: { name: '2. Ет (Мясо)', meaning: 'Вяленое мясо символизирует достаток, сытость и щедрость дастархана.' },
        en: { name: '2. Meat (Et)', meaning: 'Cured meat represents abundance, strength, and generous Kazakh hospitality.' }
    },
    {
        kk: { name: '3. Тұз', meaning: 'Тұз дәм кіргізіп, ел мен отбасы арасындағы берік бірлікті білдіреді.' },
        ru: { name: '3. Тұз (Соль)', meaning: 'Соль придаёт вкус и означает прочность дружбы и семейного согласия.' },
        en: { name: '3. Salt (Tuz)', meaning: 'Salt brings harmony of flavor and stands for lasting unity and trust.' }
    },
    {
        kk: { name: '4. Май', meaning: 'Сары май молшылық пен құт-береке, бақ-дәулет тілегін жеткізеді.' },
        ru: { name: '4. Май (Масло)', meaning: 'Топлёное масло воплощает богатство, благополучие и тёплое изобилие в доме.' },
        en: { name: '4. Butter (Mai)', meaning: 'Golden butter signifies prosperity, warmth, and blessings in the household.' }
    },
    {
        kk: { name: '5. Жарма / Ұн', meaning: 'Бидай мен тары жармасы өсіп-өну, егіннің бітік болуы мен өркендеуді білдіреді.' },
        ru: { name: '5. Жарма / Ұн (Крупа и мука)', meaning: 'Зёрна пшеницы и пшена символизируют рост, плодородие и процветание рода.' },
        en: { name: '5. Grain / Flour (Zharma)', meaning: 'Wheat and millet grains represent growth, fertile harvests, and continuity.' }
    },
    {
        kk: { name: '6. Құрт', meaning: 'Құрт төзімділік пен денсаулықты, дала дәстүрінің сақталуын білдіреді.' },
        ru: { name: '6. Құрт (Курт)', meaning: 'Сушёный курт олицетворяет стойкость духа, здоровье и верность степным традициям.' },
        en: { name: '6. Qurt', meaning: 'Dried qurt symbolizes resilience, vitality, and enduring steppe heritage.' }
    },
    {
        kk: { name: '7. Айран / Қатық', meaning: 'Ақ — көңілдің пәктігі мен бейбітшілік, берекелі көктемнің ақ тілегі.' },
        ru: { name: '7. Айран / Қатық', meaning: 'Белый молочный напиток венчает көже символом чистоты, мира и добрых пожеланий.' },
        en: { name: '7. Ayran / Qatyq', meaning: 'White dairy crowns the dish as a wish for peace, purity, and harmony.' }
    }
];

const KOJE_UI = {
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
        progressLabel: 'Этапы:',
        btnRestart: '↻ Рестарт',
        btnReplay: 'Сыграть заново',
        btnMainMenu: 'Меню',
        readyTitle: 'Наурыз көже дайындау',
        readyDesc: 'Ответьте правильно на 7 вопросов, чтобы пошагово добавить все 7 ингредиентов в казан.',
        addedPrefix: 'Добавлено: ',
        wrongTitle: '👵 Напутствие бабушки (әже):',
        wrongDesc: 'Ингредиент пока не добавлен — послушаем совет бабушки и пойдём дальше!',
        adviceSpeaker: '👵 Әже:',
        advices: [
            'Не огорчайся, қызым — вкусный көже любит тепло, заботу и внимание!',
            'Не торопись, милая, вспомни традиции дастархана и попробуй следующий вопрос!',
            'С добрым сердцем и старанием всё получится, внученька!'
        ],
        winTitle: '🎉 Наурыз көже дайын!',
        winDesc: 'Все 7 священных ингредиентов добавлены в казан: Наурыз көже готов к дастархану!'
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
        progressLabel: 'Кезеңдер:',
        btnRestart: '↻ Қайта бастау',
        btnReplay: 'Қайта ойнау',
        btnMainMenu: 'Мәзір',
        readyTitle: 'Наурыз көже дайындау',
        readyDesc: 'Қазанға 7 қасиетті дәмді ретімен қосу үшін 7 сұраққа дұрыс жауап беріңіз.',
        addedPrefix: 'Қосылды: ',
        wrongTitle: '👵 Әженің ақыл-кеңесі:',
        wrongDesc: 'Қоспа әзірге салынбады — әжеміздің ақылын тыңдап, келесі сұраққа өтейік!',
        adviceSpeaker: '👵 Әже:',
        advices: [
            'Қызым, мұңайма — дәмді көже ықылас пен сабырдан піседі!',
            'Асықпа, ботам, жеті дәмнің сырын ойланып, келесі сұрақты көрші!',
            'Жылы жүрек пен ұқыптылық бәрін жеңеді, алға, қызым!'
        ],
        winTitle: '🎉 Наурыз көже дайын!',
        winDesc: 'Жеті дәм қазанға салынды: мерекелік Наурыз көже дастарқанға дайын!'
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
        progressLabel: 'Stages:',
        btnRestart: '↻ Restart',
        btnReplay: 'Play Again',
        btnMainMenu: 'Menu',
        readyTitle: 'Cooking Nauryz Koje',
        readyDesc: 'Answer 7 questions correctly to add all 7 traditional ingredients step by step.',
        addedPrefix: 'Added: ',
        wrongTitle: '👵 Grandmother\'s kind words:',
        wrongDesc: 'No ingredient added yet — listen to grandmother and try the next question!',
        adviceSpeaker: '👵 Grandma:',
        advices: [
            'Do not worry, dear — rich Nauryz Koje is cooked with patience and care!',
            'Take a breath, sweet girl, recall the traditions and try the next question!',
            'Warm heart and gentle hands will guide you — keep going!'
        ],
        winTitle: '🎉 Nauryz Koje is Ready!',
        winDesc: 'All 7 sacred ingredients are in the cauldron for the festive dastarkhan!'
    }
};

const DEFAULT_KOJE_QUESTIONS = [
    { q: 'Сколько обязательных ингредиентов традиционно входит в Наурыз көже?', correct: '7', wrong: ['5', '9', '12'] },
    { q: 'Какой главный праздник весны отмечают 21–22 марта в Казахстане?', correct: 'Наурыз мейрамы', wrong: ['Құрбан айт', 'Сабантуй', 'Ораза айт'] },
    { q: 'В какой посуде традиционно варят Наурыз көже на очаге?', correct: 'Қазан (казан)', wrong: ['Самовар', 'Пиала', 'Торсық'] },
    { q: 'Что символизирует белый молочный компонент (айран/қатық) в Наурыз көже?', correct: 'Чистоту, мир и добрые пожелания', wrong: ['Быструю езду', 'Зимний холод', 'Дальнюю дорогу'] },
    { q: 'Какое число считается священным и приносящим благополучие в культуре тюркских народов?', correct: '7 (Жеті)', wrong: ['4', '6', '13'] },
    { q: 'Какой продукт из молока добавляют в Наурыз көже для сытости и долгого хранения?', correct: 'Құрт', wrong: ['Мёд', 'Картофель', 'Перец'] },
    { q: 'Что символизирует вода (су) как первый ингредиент Наурыз көже?', correct: 'Обновление и источник жизни', wrong: ['Охотничью удачу', 'Песчаную степь', 'Скорую зиму'] }
];

function getKojeLang() {
    const lang = localStorage.getItem('siteLanguage') || localStorage.getItem('gameLang') || 'ru';
    return KOJE_UI[lang] ? lang : 'ru';
}

function setKojeLanguage(lang) {
    const safeLang = KOJE_UI[lang] ? lang : 'ru';
    localStorage.setItem('siteLanguage', safeLang);
    localStorage.setItem('gameLang', safeLang);
    const dict = KOJE_UI[safeLang];
    document.querySelectorAll('[data-koje-i18n]').forEach(el => {
        const key = el.getAttribute('data-koje-i18n');
        if (dict[key]) el.innerHTML = dict[key];
    });
    if (window.kojeGame) {
        kojeGame.updateHud();
    }
}
window.setKojeLanguage = setKojeLanguage;

const kojeGame = {
    stage: 0,
    maxStages: 7,
    active: false,
    locked: false,
    lastWasWrong: false,
    adviceIdx: 0,
    adviceTimer: null,
    questions: [],
    qIndex: 0,

    loadQuestions() {
        const raw = localStorage.getItem('custom_questions') || localStorage.getItem('myCustomQuestions');
        if (raw) {
            try {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    const valid = parsed.filter(item => item && item.q && item.correct && Array.isArray(item.wrong) && item.wrong.length >= 1);
                    if (valid.length > 0) {
                        this.questions = valid.map(item => ({
                            q: String(item.q),
                            correct: String(item.correct),
                            wrong: item.wrong.slice(0, 3).map(String)
                        }));
                        return;
                    }
                }
            } catch (e) {
                // fallback to defaults
            }
        }
        this.questions = DEFAULT_KOJE_QUESTIONS.slice();
    },

    start() {
        this.stage = 0;
        this.active = true;
        this.locked = false;
        this.lastWasWrong = false;
        this.adviceIdx = 0;
        this.hideAdviceBubble();
        this.qIndex = 0;
        this.loadQuestions();

        const modal = document.getElementById('modal');
        if (modal) modal.classList.remove('active');

        const container = document.getElementById('koje-scene-3d');
        if (container && window.Scenes25D && Scenes25D.KojeScene) {
            Scenes25D.KojeScene.init(container);
            Scenes25D.KojeScene.setStage(0, false);
        }

        setKojeLanguage(getKojeLang());
        this.updateHud();
        this.renderQuestion();
    },

    restart() {
        this.start();
    },

    updateHud() {
        const lang = getKojeLang();
        const dict = KOJE_UI[lang];

        const progressText = document.getElementById('koje-progress-text');
        if (progressText) progressText.innerText = `${dict.progressLabel} ${this.stage} / ${this.maxStages}`;

        const progressBar = document.getElementById('koje-progress-bar');
        if (progressBar) progressBar.style.width = `${Math.round((this.stage / this.maxStages) * 100)}%`;

        const banner = document.getElementById('koje-stage-banner');
        const titleEl = document.getElementById('koje-stage-title');
        const descEl = document.getElementById('koje-stage-desc');
        if (banner) {
            banner.classList.toggle('is-wrong', this.lastWasWrong);
            banner.classList.toggle('is-complete', !this.lastWasWrong && this.stage >= this.maxStages);
        }

        if (this.lastWasWrong) {
            const adviceList = dict.advices || [dict.wrongDesc];
            const msg = adviceList[this.adviceIdx % adviceList.length];
            if (titleEl) titleEl.innerText = dict.wrongTitle;
            if (descEl) descEl.innerText = msg;
        } else if (this.stage === 0) {
            if (titleEl) titleEl.innerText = dict.readyTitle;
            if (descEl) descEl.innerText = dict.readyDesc;
        } else {
            const st = KOJE_STAGES[this.stage - 1][lang];
            if (titleEl) titleEl.innerText = `${dict.addedPrefix}${st.name}`;
            if (descEl) descEl.innerText = st.meaning;
        }
    },

    showAdviceBubble() {
        const bubble = document.getElementById('koje-advice-bubble');
        if (!bubble) return;
        const dict = KOJE_UI[getKojeLang()];
        const list = dict.advices || [dict.wrongDesc];
        const msg = list[this.adviceIdx % list.length];
        bubble.innerHTML = `<span class="scene-advice-speaker">${dict.adviceSpeaker}</span><span>${msg}</span>`;
        bubble.classList.add('active');
        if (this.adviceTimer) clearTimeout(this.adviceTimer);
        this.adviceTimer = setTimeout(() => this.hideAdviceBubble(), 2550);
    },

    hideAdviceBubble() {
        if (this.adviceTimer) {
            clearTimeout(this.adviceTimer);
            this.adviceTimer = null;
        }
        const bubble = document.getElementById('koje-advice-bubble');
        if (bubble) bubble.classList.remove('active');
    },

    buildQuestion() {
        const item = this.questions[this.qIndex % this.questions.length];
        this.qIndex++;
        const opts = [item.correct, ...item.wrong];
        while (opts.length < 4) opts.push('—');
        opts.length = 4;
        opts.sort(() => Math.random() - 0.5);
        return { text: item.q, correct: item.correct, options: opts };
    },

    renderQuestion() {
        if (!this.active) return;
        const qData = this.buildQuestion();
        const qEl = document.getElementById('koje-q');
        const grid = document.getElementById('koje-opt');
        if (qEl) qEl.innerText = qData.text;
        if (!grid) return;

        grid.innerHTML = '';
        qData.options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'baige-btn';
            btn.innerText = opt;
            btn.onclick = () => this.answer(btn, opt === qData.correct);
            grid.appendChild(btn);
        });
    },

    answer(btn, isCorrect) {
        if (!this.active || this.locked) return;
        this.locked = true;
        const lang = getKojeLang();
        const dict = KOJE_UI[lang];

        if (isCorrect) {
            if (typeof playSnd === 'function') playSnd('correct');
            this.lastWasWrong = false;
            this.hideAdviceBubble();
            btn.style.background = '#157347';
            btn.style.borderColor = '#bbf7d0';
            this.stage = Math.min(this.maxStages, this.stage + 1);

            if (window.Scenes25D && Scenes25D.KojeScene) {
                Scenes25D.KojeScene.setStage(this.stage, true);
            }
            this.updateHud();

            setTimeout(() => {
                if (this.stage >= this.maxStages) {
                    this.active = false;
                    if (typeof playSnd === 'function') playSnd('win');
                    const winTextEl = document.getElementById('winner-text');
                    if (winTextEl) winTextEl.innerText = dict.winTitle;
                    const modal = document.getElementById('modal');
                    if (modal) modal.classList.add('active');
                } else {
                    this.locked = false;
                    this.renderQuestion();
                }
            }, 900);
        } else {
            if (typeof playSnd === 'function') playSnd('wrong');
            this.lastWasWrong = true;
            this.adviceIdx = (this.adviceIdx + 1) % 3;
            btn.style.background = '#9b0512';
            btn.style.borderColor = '#fecdd3';
            const panel = document.getElementById('koje-controls-panel');
            if (panel) {
                panel.classList.add('is-error-shake');
                setTimeout(() => panel.classList.remove('is-error-shake'), 320);
            }
            if (window.Scenes25D && Scenes25D.KojeScene) {
                Scenes25D.KojeScene.triggerThink();
            }
            this.showAdviceBubble();
            this.updateHud();

            setTimeout(() => {
                this.locked = false;
                this.renderQuestion();
            }, 900);
        }
    }
};
window.kojeGame = kojeGame;

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('koje-screen')) {
        kojeGame.start();
    }
});
