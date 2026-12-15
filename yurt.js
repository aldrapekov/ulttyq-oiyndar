/**
 * Logic, Stage Bank, and Question Parser/Validator for the "Киіз үй" (Yurt Assembly) Mode.
 */
(function (global) {
    'use strict';

    const YURT_STAGES = [
        {
            key: 'kerege',
            ru: {
                title: '1. Кереге жаю',
                desc: 'Складные деревянные решётки раскрываются по кругу и образуют прочную основу стен юрты.'
            },
            kk: {
                title: '1. Кереге жаю',
                desc: 'Жиналмалы ағаш керегелер шеңбер бойымен жазылып, киіз үй қабырғасының берік негізін құрайды.'
            },
            en: {
                title: '1. Kerege Zhaiu',
                desc: 'Folding wooden lattice panels unfold in a circle to form the sturdy wall frame of the yurt.'
            }
        },
        {
            key: 'sykyrlauyk',
            keyLabel: 'Сықырлауық орнату',
            ru: {
                title: '2. Сықырлауық орнату',
                desc: 'Резная деревянная дверь устанавливается в проём и защищает вход в жилище от ветра и холода.'
            },
            kk: {
                title: '2. Сықырлауық орнату',
                desc: 'Оюлы ағаш есік босағаға орнатылып, үй ішін жел мен суықтан қорғайды.'
            },
            en: {
                title: '2. Sykyrlauyk Ornatu',
                desc: 'The carved wooden door is fitted into the frame to shelter the entrance from wind and cold.'
            }
        },
        {
            key: 'shanyrak',
            ru: {
                title: '3. Шаңырақ көтеру',
                desc: 'Деревянный купольный круг поднимается ввысь, символизируя единство семьи, очаг и свет неба.'
            },
            kk: {
                title: '3. Шаңырақ көтеру',
                desc: 'Киелі шаңырақ бақанмен биікке көтеріліп, отбасы бірлігі мен аспан нұрын бейнелейді.'
            },
            en: {
                title: '3. Shanyrak Koteru',
                desc: 'The circular wooden crown is raised high, symbolizing family unity, the hearth, and sky light.'
            }
        },
        {
            key: 'uyk',
            ru: {
                title: '4. Уық шаншу',
                desc: 'Изогнутые жерди соединяют решётчатые стены кереге с шаңырақом, формируя прочный свод купола.'
            },
            kk: {
                title: '4. Уық шаншу',
                desc: 'Иілген уықтар кереге басын шаңырақпен жалғап, киіз үйдің күмбезді шатырын құрайды.'
            },
            en: {
                title: '4. Uyk Shanshu',
                desc: 'Curved roof poles connect the kerege walls to the shanyrak crown to shape the dome.'
            }
        },
        {
            key: 'kiiz',
            ru: {
                title: '5. Киіз жабу',
                desc: 'Войлочные кошмы укрывают деревянный остов, сохраняя тепло зимой и прохладу в летний зной.'
            },
            kk: {
                title: '5. Киіз жабу',
                desc: 'Ақ киіздер ағаш қаңқаны жауып, қыста жылуды, ал жазда қоңыр салқынды сақтайды.'
            },
            en: {
                title: '5. Kiiz Zhabu',
                desc: 'Thick felt coverings wrap the wooden frame to keep warmth in winter and coolness in summer.'
            }
        },
        {
            key: 'beldeu',
            ru: {
                title: '6. Белдеу тарту',
                desc: 'Узорные пояса и ленты плотно стягивают войлочный покров, придавая юрте устойчивость на ветру.'
            },
            kk: {
                title: '6. Белдеу тарту',
                desc: 'Өрнекті белдеулер мен баулар киіз жабындыны бекітіп, дала желіне төзімді етеді.'
            },
            en: {
                title: '6. Beldeu Tartu',
                desc: 'Patterned belts and cords tightly bind the felt cover so the yurt stands firm against steppe winds.'
            }
        },
        {
            key: 'oshak',
            ru: {
                title: '7. Ошақ жағу',
                desc: 'В центре юрты разжигается очаг с казаном, а тёплый дым устремляется вверх через шаңырақ.'
            },
            kk: {
                title: '7. Ошақ жағу',
                desc: 'Үй ортасындағы ошаққа қазан асылып, жылы түтін шаңырақтан көкке көтеріледі.'
            },
            en: {
                title: '7. Oshak Zhagu',
                desc: 'The hearth fire is lit beneath the cauldron at the center as warm smoke rises through the shanyrak.'
            }
        }
    ];

    const YURT_UI = {
        ru: {
            navTitle: 'Úly Dala Oiyndary',
            menuHome: '🏠 Басты бет / Главная',
            labelBgmKui: 'ФОНОВЫЙ КЮЙ',
            kuiDefault: 'Стандартная мелодия',
            kuiNone: 'Без музыки',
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

            step1Html: '<b>Шаг 1:</b> Скопируйте задание и отправьте его в ChatGPT, Яндекс Алису или Gemini вместе с материалом урока (ориентир — 7 вопросов под 7 этапов).',
            promptText: 'Ты профессиональный учитель. Составь 7 тестовых вопросов по моему тексту для интерактивной игры по сборке юрты (7 этапов). Формат ответа — СТРОГО валидный JSON-массив без маркдауна и лишних слов. Структура каждого объекта: {"q": "Вопрос", "correct": "Правильный ответ", "wrong": ["Неверный 1", "Неверный 2", "Неверный 3"]}. Текст урока: [ВСТАВЬТЕ ТЕКСТ]',
            copyBtn: 'Скопировать задание для ИИ',
            copiedBtn: '✓ Скопировано!',
            step2Html: '<b>Шаг 2:</b> Скопируйте ответ от ИИ, вставьте сюда и загрузите в игру.',
            pastePlaceholder: 'Пример JSON:\n[\n  {"q": "Сколько струн у домбры?", "correct": "2", "wrong": ["3", "4", "6"]}\n]\n\nИли текстом:\n1. Сколько струн у домбры?\nA) 2 *\nB) 3\nC) 4\nD) 6',
            startBtn: 'Сохранить и перейти в игру',

            valEmpty: 'Вставьте хотя бы 1 вопрос в формате JSON или текстом с вариантами ответа.',
            valOk: (n) => `✓ Готово к запуску: найдено ${n} ${n === 1 ? 'вопрос' : n < 5 ? 'вопроса' : 'вопросов'}${n < 7 ? ' (будут повторяться по кругу на 7 этапах)' : ''}.`,
            valJsonErr: 'Ошибка формата JSON. Проверьте скобки/кавычки или вставьте вопросы простым текстом.',
            valNoQuestions: 'Не удалось распознать вопросы. Добавьте вопрос и 2–4 варианта ответа.',
            valBadQuestion: (idx, reason) => `Вопрос №${idx}: ${reason}`,
            valReasonText: 'отсутствует текст вопроса.',
            valReasonOpts: 'нужно от 2 до 4 разных вариантов ответа.',
            valReasonCorrect: 'не указан правильный ответ (добавьте "correct" в JSON или "Ответ: ..." / "*" в тексте).',

            stageInitialTitle: 'Сборка юрты «Киіз үй»',
            stageInitialDesc: 'Ответьте правильно на 7 вопросов, чтобы шаг за шагом собрать юрту и разжечь очаг.',
            stageWrongTitle: '👴 Напутствие ақсақала:',
            stageWrongDesc: 'Не спеши, балам — крепкая юрта строится терпением и знанием!',
            adviceSpeaker: '👴 Ақсақал:',
            advices: [
                'Не спеши, балам — крепкая юрта строится терпением и знанием!',
                'Мудрый джигит всегда обдумает шаг — дерзай дальше, сынок!',
                'Смелее, молодой мастер, светлая мысль приведёт к успеху!'
            ],
            progressLabel: 'Сборка:',
            restartBtn: '↻ Рестарт',
            editTestBtn: '📝 Тест',
            winTitle: 'Керемет! Киіз үй тігілді! ⛺',
            winDesc: 'Все 7 этапов пройдены: юрта собрана, казан на очаге, и дым поднимается из шаңырақа!',
            winRestartBtn: 'Собрать заново',
            winEditBtn: 'Загрузить другой тест',
            winMenuBtn: 'Главное меню'
        },
        kk: {
            navTitle: 'Úly Dala Oiyndary',
            menuHome: '🏠 Басты бет',
            labelBgmKui: 'ФОНДЫҚ КҮЙ',
            kuiDefault: 'Әдепкі әуен',
            kuiNone: 'Музыкасыз',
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

            step1Html: '<b>1-қадам:</b> Тапсырманы көшіріп, оны сабақ материалымен бірге ChatGPT, Яндекс Алиса немесе Gemini-ге жіберіңіз (бағдар — 7 кезеңге 7 сұрақ).',
            promptText: 'Сен кәсіби мұғалімсің. Киіз үй құрастыру ойынына (7 кезең) арнап менің мәтінім бойынша 7 тест сұрағын құрастыр. Жауап форматы — ҚАТАҢ түрде валидті JSON массиві, маркдаунсыз және артық сөзсіз. Құрылымы: {"q": "Сұрақ", "correct": "Дұрыс жауап", "wrong": ["Қате 1", "Қате 2", "Қате 3"]}. Сабақ мәтіні: [МӘТІНДІ ЕНГІЗІҢІЗ]',
            copyBtn: 'ЖИ үшін тапсырманы көшіру',
            copiedBtn: '✓ Көшірілді!',
            step2Html: '<b>2-қадам:</b> ЖИ жауабын көшіріп, осында енгізіңіз және ойынға жүктеңіз.',
            pastePlaceholder: 'JSON үлгісі:\n[\n  {"q": "Домбырада неше ішек бар?", "correct": "2", "wrong": ["3", "4", "6"]}\n]\n\nНемесе мәтін:\n1. Домбырада неше ішек бар?\nA) 2 *\nB) 3\nC) 4\nD) 6',
            startBtn: 'Сақтау және ойынға өту',

            valEmpty: 'JSON немесе мәтін түрінде кемінде 1 дұрыс сұрақ енгізіңіз.',
            valOk: (n) => `✓ Дайын: ${n} сұрақ табылды${n < 7 ? ' (7 кезеңде айналыммен қайталанады)' : ''}.`,
            valJsonErr: 'JSON форматында қате бар. Жақшалар мен тырнақшаларды тексеріңіз.',
            valNoQuestions: 'Сұрақтар танылмады. Сұрақ пен 2–4 жауап нұсқасын енгізіңіз.',
            valBadQuestion: (idx, reason) => `№${idx} сұрақ: ${reason}`,
            valReasonText: 'сұрақ мәтіні бос.',
            valReasonOpts: '2-ден 4-ке дейін әртүрлі жауап нұсқасы болуы керек.',
            valReasonCorrect: 'дұрыс жауап көрсетілмеген ("correct" немесе "*" / "Жауабы: ...").',

            stageInitialTitle: '«Киіз үй» құрастыру',
            stageInitialDesc: 'Киіз үйді кезең-кезеңмен құрастырып, ошақ жағу үшін 7 сұраққа дұрыс жауап беріңіз.',
            stageWrongTitle: '👴 Ақсақалдың батасы:',
            stageWrongDesc: 'Балам, асықпа — берік киіз үй сабыр мен білімнен құралады!',
            adviceSpeaker: '👴 Ақсақал:',
            advices: [
                'Балам, асықпа — берік киіз үй сабыр мен білімнен құралады!',
                'Ер жігіт ойланып қадам басады — қайта байқап көр, балам!',
                'Ақ бата мен еңбек жолыңды ашады, жас шебер, алға!'
            ],
            progressLabel: 'Барысы:',
            restartBtn: '↻ Қайта бастау',
            editTestBtn: '📝 Тест',
            winTitle: 'Керемет! Киіз үй тігілді! ⛺',
            winDesc: 'Барлық 7 кезең орындалды: киіз үй құрылды, ошақта от жанып, шаңырақтан түтін шықты!',
            winRestartBtn: 'Қайта құрастыру',
            winEditBtn: 'Басқа тест жүктеу',
            winMenuBtn: 'Басты мәзір'
        },
        en: {
            navTitle: 'Úly Dala Oiyndary',
            menuHome: '🏠 Home',
            labelBgmKui: 'BACKGROUND KUI',
            kuiDefault: 'Default melody',
            kuiNone: 'No music',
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

            step1Html: '<b>Step 1:</b> Copy the prompt and send it to ChatGPT, Yandex Alice, or Gemini along with your lesson material (target 7 questions for 7 stages).',
            promptText: 'You are a professional teacher. Create 7 multiple-choice questions based on my lesson text for a 7-stage yurt-building game. Output STRICTLY a valid JSON array without markdown or extra text. Each item structure: {"q": "Question", "correct": "Correct answer", "wrong": ["Wrong 1", "Wrong 2", "Wrong 3"]}. Lesson text: [INSERT TEXT]',
            copyBtn: 'Copy AI prompt',
            copiedBtn: '✓ Copied!',
            step2Html: '<b>Step 2:</b> Copy the AI\'s response, paste it here, and load it into the game.',
            pastePlaceholder: 'JSON example:\n[\n  {"q": "How many strings does a dombra have?", "correct": "2", "wrong": ["3", "4", "6"]}\n]\n\nOr plain text:\n1. How many strings does a dombra have?\nA) 2 *\nB) 3\nC) 4\nD) 6',
            startBtn: 'Save and start game',

            valEmpty: 'Paste at least 1 valid question in JSON or plain-text format.',
            valOk: (n) => `✓ Ready: ${n} valid question${n === 1 ? '' : 's'} found${n < 7 ? ' (will cycle across the 7 stages)' : ''}.`,
            valJsonErr: 'Invalid JSON syntax. Check brackets and quotes or paste plain text.',
            valNoQuestions: 'Could not recognize any questions. Include question text and 2–4 options.',
            valBadQuestion: (idx, reason) => `Question #${idx}: ${reason}`,
            valReasonText: 'question text is missing.',
            valReasonOpts: 'must have 2 to 4 distinct answer options.',
            valReasonCorrect: 'correct answer not specified (use "correct" in JSON or "*" / "Answer:" in text).',

            stageInitialTitle: 'Kiiz Ui Yurt Assembly',
            stageInitialDesc: 'Answer 7 questions correctly to assemble the traditional yurt step by step and light the hearth.',
            stageWrongTitle: '👴 Elder Aksakal\'s blessing:',
            stageWrongDesc: 'Take your time, my son — a sturdy yurt is raised with wisdom and patience!',
            adviceSpeaker: '👴 Aksakal:',
            advices: [
                'Take your time, my son — a sturdy yurt is raised with wisdom and patience!',
                'A true builder reflects before each step — try the next question!',
                'Keep your spirit high, young craftsman, knowledge lights the way!'
            ],
            progressLabel: 'Progress:',
            restartBtn: '↻ Restart',
            editTestBtn: '📝 Quiz',
            winTitle: 'Wonderful! The Yurt Is Built! ⛺',
            winDesc: 'All 7 stages completed: the yurt stands complete with a warm hearth and smoke rising through the shanyrak!',
            winRestartBtn: 'Build Again',
            winEditBtn: 'Load Another Quiz',
            winMenuBtn: 'Main Menu'
        }
    };

    function getLang() {
        const raw = localStorage.getItem('siteLanguage') || localStorage.getItem('gameLang') || 'ru';
        return YURT_UI[raw] ? raw : 'ru';
    }

    function normalizeOption(val) {
        return String(val === undefined || val === null ? '' : val).trim();
    }

    function shuffleArray(arr) {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = copy[i];
            copy[i] = copy[j];
            copy[j] = tmp;
        }
        return copy;
    }

    /**
     * Parses and validates teacher-provided questions in JSON or plain-text format.
     * Allows any count >= 1 (does not block if fewer than 7).
     */
    function parseAndValidateYurtQuestions(rawText, lang) {
        const t = YURT_UI[lang || getLang()];
        const trimmed = (rawText || '').trim();
        if (!trimmed) {
            return { valid: false, questions: [], error: t.valEmpty };
        }

        const cleaned = trimmed
            .replace(/^```(?:json|txt|text)?\s*/i, '')
            .replace(/```\s*$/i, '')
            .trim();

        // 1) Try JSON format if input looks like JSON
        if (cleaned.startsWith('[') || cleaned.startsWith('{')) {
            let parsed;
            try {
                parsed = JSON.parse(cleaned);
            } catch (e) {
                return { valid: false, questions: [], error: t.valJsonErr };
            }
            const items = Array.isArray(parsed) ? parsed : [parsed];
            if (items.length === 0) {
                return { valid: false, questions: [], error: t.valNoQuestions };
            }
            const normalized = [];
            for (let i = 0; i < items.length; i++) {
                const item = items[i];
                if (!item || typeof item !== 'object') {
                    return { valid: false, questions: [], error: t.valBadQuestion(i + 1, t.valReasonText) };
                }
                const qText = normalizeOption(item.q || item.question || item.text);
                if (!qText) {
                    return { valid: false, questions: [], error: t.valBadQuestion(i + 1, t.valReasonText) };
                }

                let rawOpts = [];
                let correctStr = '';
                if (Array.isArray(item.options)) {
                    rawOpts = item.options.map(normalizeOption).filter(Boolean);
                    if (typeof item.correct === 'number' && rawOpts[item.correct] !== undefined) {
                        correctStr = rawOpts[item.correct];
                    } else {
                        correctStr = normalizeOption(item.correct);
                    }
                } else {
                    correctStr = normalizeOption(item.correct);
                    const wrongs = Array.isArray(item.wrong) ? item.wrong.map(normalizeOption).filter(Boolean) : [];
                    if (correctStr) rawOpts.push(correctStr);
                    wrongs.forEach((w) => rawOpts.push(w));
                }

                // Deduplicate options preserving order
                const uniqueOpts = [];
                rawOpts.forEach((o) => {
                    if (o && uniqueOpts.indexOf(o) === -1) uniqueOpts.push(o);
                });

                if (uniqueOpts.length < 2 || uniqueOpts.length > 4) {
                    return { valid: false, questions: [], error: t.valBadQuestion(i + 1, t.valReasonOpts) };
                }
                if (!correctStr || uniqueOpts.indexOf(correctStr) === -1) {
                    return { valid: false, questions: [], error: t.valBadQuestion(i + 1, t.valReasonCorrect) };
                }

                const shuffled = shuffleArray(uniqueOpts);
                normalized.push({
                    q: qText,
                    options: shuffled,
                    correct: shuffled.indexOf(correctStr)
                });
            }
            return { valid: true, questions: normalized, error: '' };
        }

        // 2) Try plain-text block format
        const blocks = cleaned.split(/\r?\n\s*\r?\n+/).map((b) => b.trim()).filter(Boolean);
        if (blocks.length === 0) {
            return { valid: false, questions: [], error: t.valNoQuestions };
        }

        const textQuestions = [];
        for (let b = 0; b < blocks.length; b++) {
            const lines = blocks[b].split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
            if (lines.length < 3) {
                return { valid: false, questions: [], error: t.valBadQuestion(b + 1, t.valReasonOpts) };
            }

            let qText = lines[0].replace(/^\d+[.)]\s*/, '').trim();
            if (!qText) {
                return { valid: false, questions: [], error: t.valBadQuestion(b + 1, t.valReasonText) };
            }

            const opts = [];
            const labels = [];
            let starIdx = -1;
            let explicitAnswer = '';

            for (let li = 1; li < lines.length; li++) {
                const line = lines[li];
                const ansMatch = line.match(/^(?:ответ|жауабы|жауап|answer|correct)\s*[:\-]\s*(.+)$/i);
                if (ansMatch) {
                    explicitAnswer = ansMatch[1].trim();
                    continue;
                }

                const optMatch = line.match(/^([A-Da-dА-Да-д1-4])[).:\]]\s*(.+)$/) || line.match(/^[-•*]\s*(.+)$/);
                if (optMatch) {
                    const label = optMatch.length === 3 ? optMatch[1].toUpperCase() : '';
                    let body = (optMatch.length === 3 ? optMatch[2] : optMatch[1]).trim();
                    const isMarked = /\*$/.test(body) || /^\*/.test(body) || /\(верно\)|\(дұрыс\)|\(correct\)/i.test(body);
                    body = body.replace(/^\*|\*$/g, '').replace(/\((?:верно|дұрыс|correct)\)/gi, '').trim();
                    if (body && opts.indexOf(body) === -1) {
                        if (isMarked && starIdx === -1) starIdx = opts.length;
                        opts.push(body);
                        labels.push(label);
                    }
                }
            }

            if (opts.length < 2 || opts.length > 4) {
                return { valid: false, questions: [], error: t.valBadQuestion(b + 1, t.valReasonOpts) };
            }

            let correctIdx = starIdx;
            if (correctIdx === -1 && explicitAnswer) {
                const normAns = explicitAnswer.replace(/[).:\]]$/, '').trim().toUpperCase();
                const byLabel = labels.indexOf(normAns);
                if (byLabel !== -1) {
                    correctIdx = byLabel;
                } else {
                    // Support Cyrillic/Latin A/B/C/D mapping or exact option text
                    const letterMap = { 'A': 0, 'А': 0, '1': 0, 'B': 1, 'Б': 1, 'В': 1, '2': 1, 'C': 2, 'С': 2, '3': 2, 'D': 3, 'Д': 3, '4': 3 };
                    if (letterMap[normAns] !== undefined && opts[letterMap[normAns]] !== undefined) {
                        correctIdx = letterMap[normAns];
                    } else {
                        const exactIdx = opts.findIndex((o) => o.toLowerCase() === explicitAnswer.toLowerCase());
                        if (exactIdx !== -1) correctIdx = exactIdx;
                    }
                }
            }

            if (correctIdx < 0 || correctIdx >= opts.length) {
                return { valid: false, questions: [], error: t.valBadQuestion(b + 1, t.valReasonCorrect) };
            }

            const correctText = opts[correctIdx];
            const shuffled = shuffleArray(opts);
            textQuestions.push({
                q: qText,
                options: shuffled,
                correct: shuffled.indexOf(correctText)
            });
        }

        return { valid: true, questions: textQuestions, error: '' };
    }

    const sounds = {
        correct: new Audio('da.mp3'),
        wrong: new Audio('net.mp3'),
        win: new Audio('win.mp3')
    };

    function playSound(name) {
        const s = sounds[name];
        if (!s) return;
        try {
            s.pause();
            s.currentTime = 0;
            s.volume = 0.28;
            s.play().catch(() => {});
        } catch (e) {}
    }

    const BGM_VOLUME = 0.16;
    let bgmUnlockBound = false;
    let bgmUnloadBound = false;

    function getBgmElement() {
        return document.getElementById('bgm');
    }

    function detachBgmUnlock() {
        if (!bgmUnlockBound) return;
        bgmUnlockBound = false;
        ['pointerdown', 'keydown', 'click'].forEach((evt) => {
            document.removeEventListener(evt, handleBgmUnlock, true);
        });
    }

    function handleBgmUnlock() {
        startBgm();
    }

    const VALID_BGM_KUIS = ['bgm.mp3', 'adai.mp3', 'balbyrauyn.mp3', 'erke.mp3', 'saryarka.mp3', 'none'];
    function getSelectedBgmKui() {
        const saved = localStorage.getItem('bgm_kui') || 'bgm.mp3';
        return VALID_BGM_KUIS.includes(saved) ? saved : 'bgm.mp3';
    }

    function startBgm() {
        const bgm = getBgmElement();
        if (!bgm) return;
        const selected = getSelectedBgmKui();
        if (selected === 'none') {
            stopBgm();
            return;
        }
        if (bgm.getAttribute('src') !== selected) {
            bgm.setAttribute('src', selected);
        }
        bgm.loop = true;
        bgm.volume = BGM_VOLUME;
        if (!bgm.paused) {
            detachBgmUnlock();
            return;
        }
        try {
            const playPromise = bgm.play();
            if (playPromise && typeof playPromise.then === 'function') {
                playPromise.then(() => {
                    detachBgmUnlock();
                }).catch(() => {});
            } else {
                detachBgmUnlock();
            }
        } catch (e) {}
    }

    function stopBgm() {
        detachBgmUnlock();
        const bgm = getBgmElement();
        if (!bgm) return;
        try {
            bgm.pause();
            bgm.currentTime = 0;
        } catch (e) {}
    }

    function bindBgmLifecycle() {
        if (!bgmUnlockBound) {
            bgmUnlockBound = true;
            ['pointerdown', 'keydown', 'click'].forEach((evt) => {
                document.addEventListener(evt, handleBgmUnlock, { capture: true, passive: true });
            });
        }
        if (!bgmUnloadBound) {
            bgmUnloadBound = true;
            global.addEventListener('pagehide', stopBgm);
            global.addEventListener('beforeunload', stopBgm);
        }
    }

    const yurtGame = {
        questions: [],
        stage: 0,
        totalStages: 7,
        currentQIndex: 0,
        locked: false,
        started: false,
        bannerState: 'initial', // 'initial' | 'stage' | 'wrong'
        adviceIdx: 0,
        adviceTimer: null,

        init() {
            const bgmSel = document.getElementById('yurt-bgm-kui');
            if (bgmSel) {
                bgmSel.value = getSelectedBgmKui();
                bgmSel.addEventListener('change', () => {
                    localStorage.setItem('bgm_kui', bgmSel.value || 'bgm.mp3');
                    startBgm();
                });
            }
            this.applyLanguage();
            bindBgmLifecycle();
            startBgm();
            if (global.Scenes25D && global.Scenes25D.YurtScene) {
                global.Scenes25D.YurtScene.init(document.getElementById('yurt-scene-3d'));
            }

            const textarea = document.getElementById('yurt-quiz-input');
            if (textarea) {
                textarea.value = '';
                textarea.addEventListener('input', () => this.validateSetupInput());
            }

            this.validateSetupInput();
            this.openSetupModal();
        },

        applyLanguage() {
            const lang = getLang();
            const t = YURT_UI[lang];

            document.querySelectorAll('[data-yurt-i18n]').forEach((el) => {
                const key = el.getAttribute('data-yurt-i18n');
                if (t[key] !== undefined && typeof t[key] === 'string') {
                    el.innerText = t[key];
                }
            });
            document.querySelectorAll('[data-yurt-i18n-html]').forEach((el) => {
                const key = el.getAttribute('data-yurt-i18n-html');
                if (t[key] !== undefined && typeof t[key] === 'string') {
                    el.innerHTML = t[key];
                }
            });

            const promptEl = document.getElementById('yurt-prompt-text');
            if (promptEl) promptEl.value = t.promptText;

            const inputEl = document.getElementById('yurt-quiz-input');
            if (inputEl) inputEl.placeholder = t.pastePlaceholder;

            this.updateStageBanner();
            this.updateProgressUI();
            this.validateSetupInput();
        },

        setLanguage(lang) {
            localStorage.setItem('siteLanguage', lang);
            localStorage.setItem('gameLang', lang);
            this.applyLanguage();
        },

        openSetupModal() {
            const modal = document.getElementById('yurt-setup-modal');
            if (modal) modal.classList.add('active');
            this.validateSetupInput();
        },

        closeSetupModal() {
            const modal = document.getElementById('yurt-setup-modal');
            if (modal) modal.classList.remove('active');
        },

        copyPrompt() {
            const promptEl = document.getElementById('yurt-prompt-text');
            const btn = document.getElementById('yurt-copy-btn');
            const t = YURT_UI[getLang()];
            if (!promptEl) return;

            const showCopied = () => {
                if (!btn) return;
                btn.innerText = t.copiedBtn;
                btn.classList.add('is-copied');
                clearTimeout(btn._copyTimer);
                btn._copyTimer = setTimeout(() => {
                    btn.innerText = YURT_UI[getLang()].copyBtn;
                    btn.classList.remove('is-copied');
                }, 1800);
            };

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(promptEl.value).then(showCopied).catch(() => {
                    promptEl.select();
                    document.execCommand('copy');
                    showCopied();
                });
            } else {
                promptEl.select();
                document.execCommand('copy');
                showCopied();
            }
        },

        validateSetupInput() {
            const inputEl = document.getElementById('yurt-quiz-input');
            const statusEl = document.getElementById('yurt-validation-msg');
            const startBtn = document.getElementById('yurt-start-btn');
            if (!inputEl || !statusEl || !startBtn) return null;

            const lang = getLang();
            const t = YURT_UI[lang];
            const res = parseAndValidateYurtQuestions(inputEl.value, lang);

            if (res.valid) {
                statusEl.innerText = t.valOk(res.questions.length);
                statusEl.className = 'yurt-validation-msg is-valid';
                startBtn.disabled = false;
            } else {
                statusEl.innerText = res.error;
                statusEl.className = inputEl.value.trim() ? 'yurt-validation-msg is-error' : 'yurt-validation-msg';
                startBtn.disabled = true;
            }
            return res;
        },

        saveAndStart() {
            const res = this.validateSetupInput();
            if (!res || !res.valid) return;
            this.questions = res.questions;
            this.started = true;
            startBgm();
            this.closeSetupModal();
            this.startRound();
        },

        startRound() {
            if (!this.questions || this.questions.length === 0) return;
            startBgm();
            this.stage = 0;
            this.currentQIndex = 0;
            this.locked = false;
            this.bannerState = 'initial';
            this.adviceIdx = 0;
            this.hideAdviceBubble();

            const winModal = document.getElementById('yurt-win-modal');
            if (winModal) winModal.classList.remove('active');

            if (global.Scenes25D && global.Scenes25D.YurtScene) {
                global.Scenes25D.YurtScene.setStage(0, false);
            }

            this.updateProgressUI();
            this.updateStageBanner();
            this.loadQuestion();
        },

        updateProgressUI() {
            const textEl = document.getElementById('yurt-progress-text');
            const barEl = document.getElementById('yurt-progress-bar');
            const t = YURT_UI[getLang()];
            if (textEl) {
                textEl.innerText = `${t.progressLabel} ${this.stage}/${this.totalStages}`;
            }
            if (barEl) {
                barEl.style.width = `${(this.stage / this.totalStages) * 100}%`;
            }
        },

        updateStageBanner() {
            const titleEl = document.getElementById('yurt-stage-title');
            const descEl = document.getElementById('yurt-stage-desc');
            const bannerEl = document.getElementById('yurt-stage-banner');
            if (!titleEl || !descEl) return;

            const lang = getLang();
            const t = YURT_UI[lang];

            if (bannerEl) bannerEl.classList.remove('is-wrong', 'is-complete');

            if (this.bannerState === 'wrong') {
                const adviceList = t.advices || [t.stageWrongDesc];
                titleEl.innerText = t.stageWrongTitle;
                descEl.innerText = adviceList[this.adviceIdx % adviceList.length];
                if (bannerEl) bannerEl.classList.add('is-wrong');
            } else if (this.stage > 0 && this.stage <= YURT_STAGES.length) {
                const st = YURT_STAGES[this.stage - 1][lang] || YURT_STAGES[this.stage - 1].ru;
                titleEl.innerText = st.title;
                descEl.innerText = st.desc;
                if (bannerEl && this.stage >= this.totalStages) bannerEl.classList.add('is-complete');
            } else {
                titleEl.innerText = t.stageInitialTitle;
                descEl.innerText = t.stageInitialDesc;
            }
        },

        showAdviceBubble() {
            const bubble = document.getElementById('yurt-advice-bubble');
            if (!bubble) return;
            const t = YURT_UI[getLang()];
            const list = t.advices || [t.stageWrongDesc];
            const msg = list[this.adviceIdx % list.length];
            bubble.innerHTML = `<span class="scene-advice-speaker">${t.adviceSpeaker}</span><span>${msg}</span>`;
            bubble.classList.add('active');
            if (this.adviceTimer) clearTimeout(this.adviceTimer);
            this.adviceTimer = setTimeout(() => this.hideAdviceBubble(), 2550);
        },

        hideAdviceBubble() {
            if (this.adviceTimer) {
                clearTimeout(this.adviceTimer);
                this.adviceTimer = null;
            }
            const bubble = document.getElementById('yurt-advice-bubble');
            if (bubble) bubble.classList.remove('active');
        },

        loadQuestion() {
            if (!this.questions || this.questions.length === 0) return;
            const qData = this.questions[this.currentQIndex % this.questions.length];
            const qBox = document.getElementById('yurt-q');
            const optBox = document.getElementById('yurt-opt');
            if (qBox) qBox.innerText = qData.q;
            if (!optBox) return;

            optBox.innerHTML = '';
            qData.options.forEach((optText, idx) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'baige-btn';
                btn.innerText = optText;
                btn.onclick = () => this.checkAnswer(idx === qData.correct, btn);
                optBox.appendChild(btn);
            });
        },

        checkAnswer(isCorrect, btn) {
            if (this.locked || this.stage >= this.totalStages) return;

            if (isCorrect) {
                playSound('correct');
                this.stage = Math.min(this.totalStages, this.stage + 1);
                this.bannerState = 'stage';
                this.hideAdviceBubble();

                if (global.Scenes25D && global.Scenes25D.YurtScene) {
                    global.Scenes25D.YurtScene.setStage(this.stage, true);
                }

                this.updateProgressUI();
                this.updateStageBanner();

                if (this.stage >= this.totalStages) {
                    this.locked = true;
                    const optBox = document.getElementById('yurt-opt');
                    if (optBox) {
                        optBox.querySelectorAll('button').forEach((b) => { b.disabled = true; });
                    }
                    setTimeout(() => {
                        playSound('win');
                        const winModal = document.getElementById('yurt-win-modal');
                        if (winModal) winModal.classList.add('active');
                    }, 950);
                    return;
                }
            } else {
                playSound('wrong');
                this.bannerState = 'wrong';
                this.adviceIdx = (this.adviceIdx + 1) % 3;
                this.updateStageBanner();
                this.showAdviceBubble();

                if (global.Scenes25D && global.Scenes25D.YurtScene) {
                    global.Scenes25D.YurtScene.triggerThink();
                }

                if (btn) {
                    btn.style.background = '#555';
                    setTimeout(() => { btn.style.background = ''; }, 300);
                }
                const panel = document.getElementById('yurt-controls-panel');
                if (panel) {
                    panel.classList.remove('is-error-shake');
                    void panel.offsetWidth;
                    panel.classList.add('is-error-shake');
                }
            }

            this.currentQIndex++;
            this.loadQuestion();
        }
    };

    global.parseAndValidateYurtQuestions = parseAndValidateYurtQuestions;
    global.YURT_STAGES = YURT_STAGES;
    global.yurtGame = yurtGame;

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('yurt-screen')) {
            yurtGame.init();
        }
    });
})(window);
