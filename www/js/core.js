/* Məktəbim AI — nüvə: ad sahəsi, təsadüfi ədədlər, tərcümə, cavab yoxlaması */
(function (g) {
  'use strict';
  const ZY = g.ZY = g.ZY || {};

  /* ---------- Seed-li təsadüfi ədədlər (eyni seed → eyni tapşırıq) ---------- */
  function rng(seed) {
    let a = (seed >>> 0) || 1;
    const next = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const R = {
      f: next,
      i: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
      nz: (lo, hi) => { let v = 0; while (v === 0) v = R.i(lo, hi); return v; },
      pick: arr => arr[Math.floor(next() * arr.length)],
      shuf: arr => { const b = arr.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; },
      chance: p => next() < p
    };
    return R;
  }
  ZY.rng = rng;
  ZY.newSeed = () => (Math.floor(Math.random() * 2147483646) + 1);

  /* ---------- Riyazi köməkçilər ---------- */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
  const frac = (n, d) => { if (d < 0) { n = -n; d = -d; } const k = gcd(n, d); n /= k; d /= k; return d === 1 ? String(n) : n + '/' + d; };
  const fmt = x => { const v = Math.round(x * 10000) / 10000; return String(v).replace('-', '−'); };
  const sgn = x => (x < 0 ? '− ' + Math.abs(x) : '+ ' + x);
  const dn = x => fmt(x).replace('.', ',');
  ZY.m = { gcd, lcm, frac, fmt, sgn, dn };
  /* Cavabı göstərmək üçün: ondalıq nöqtəni vergülə çevir */
  ZY.showAns = a => { const s = String(Array.isArray(a) ? a[0] : a); return /^-?\d+\.\d+$/.test(s) ? s.replace('.', ',').replace('-', '−') : s.replace(/^-(\d)/, '−$1'); };

  /* ---------- Cavab yoxlaması ---------- */
  const lower = s => { try { return s.toLocaleLowerCase('az'); } catch (e) { return s.toLowerCase(); } };
  function norm(s) {
    return lower(String(s)).normalize('NFC').trim()
      .replace(/̇/g, '')
      .replace(/[−–—]/g, '-')
      .replace(/[«»"“”'’]/g, '')
      .replace(/\s+/g, '')
      .replace(/^([a-zα-ω][₀-₉0-9]*|x|y)=/, '')
      .replace(/[₀-₉]/g, c => String(c.charCodeAt(0) - 0x2080))
      .replace(/[.。!]$/, '');
  }
  function num(s) {
    let t = norm(s).replace(/,/g, '.');
    t = t.replace(/(°|%|sm|km|kq|m\/san|m\/s|q|n|v|a|om|vt|c|k|hs|mol)$/i, '');
    let m = t.match(/^(-?)(\d+)\s*\/\s*(\d+)$/);
    if (m) { const d = +m[3]; if (!d) return null; return (m[1] ? -1 : 1) * (+m[2]) / d; }
    m = t.match(/^(-?)(\d+)\.(\d+)\/(\d+)$/); // qarışıq kəsr formatına icazə vermirik
    if (m) return null;
    if (/^-?\d+(\.\d+)?$/.test(t)) return parseFloat(t);
    return null;
  }
  ZY.norm = norm;
  ZY.num = num;
  /** Cavab düzdürmü? accept: düzgün cavab(lar) massivi və ya sətri */
  ZY.check = function (given, accept) {
    const list = Array.isArray(accept) ? accept : [accept];
    if (list.some(a => String(a).trim() === String(given).trim() && String(given).trim())) return true;
    const g1 = norm(given);
    if (!g1) return false;
    for (const a of list) {
      if (norm(a) === g1) return true;
      const x = num(given), y = num(a);
      if (x !== null && y !== null && Math.abs(x - y) < 1e-6 * Math.max(1, Math.abs(y))) return true;
    }
    return false;
  };

  /* ---------- Tərcümə ---------- */
  ZY.lang = 'az';
  ZY.L = (az, ru) => (ZY.lang === 'ru' && ru != null ? ru : az);
  const D = ZY.DICT = {
    home: ['Ana səhifə', 'Главная'], book: ['Dərslik', 'Учебник'], practice: ['Məşq', 'Практика'], exam: ['İmtahan', 'Экзамен'],
    mistakes: ['Səhvlər', 'Ошибки'], board: ['Lövhə', 'Доска'], games: ['Oyunlar', 'Игры'], words: ['Sözlər', 'Слова'],
    parent: ['Valideyn', 'Родитель'], settings: ['Ayarlar', 'Настройки'], more: ['Daha çox', 'Ещё'],
    gm: ['Sabahın xeyir', 'Доброе утро'], ga: ['Günün xeyir', 'Добрый день'], ge: ['Axşamın xeyir', 'Добрый вечер'],
    friend: ['dost', 'друг'], level: ['Səviyyə', 'Уровень'], streak: ['gün ardıcıl', 'дн. подряд'],
    todayPlan: ['Bugünkü plan', 'План на сегодня'], planDone: ['Bugünkü plan tamamdır. Afərin!', 'План на сегодня выполнен. Молодец!'],
    start: ['Başla', 'Начать'], cont: ['Davam et', 'Продолжить'], startLesson: ['Dərsə başla', 'Начать урок'],
    nextLesson: ['Növbəti dərs', 'Следующий урок'], curLesson: ['Hazırkı dərs', 'Текущий урок'],
    review: ['Təkrar', 'Повторение'], newT: ['Yeni', 'Новое'], weak: ['Zəif mövzu', 'Слабая тема'],
    reviewDue: ['tapşırığın təkrar vaxtı çatıb', 'заданий пора повторить'], openNb: ['Səhvlər dəftəri', 'Тетрадь ошибок'],
    knowledge: ['Bilik xəritəsi', 'Карта знаний'], assessing: ['qiymətləndirilir', 'оценивается'],
    subjects: ['Fənlər', 'Предметы'], lessons: ['dərs', 'уроков'], unit: ['Bölmə', 'Раздел'],
    official: ['Rəsmi elektron dərslik', 'Официальный электронный учебник'],
    officialNote: ['Dərsliyin özünü Elm və Təhsil Nazirliyinin portalında oxu. Məktəbim AI eyni mövzuları öz izahları və saysız tapşırıqlarla öyrədir.', 'Сам учебник читай на портале Министерства науки и образования. Məktəbim AI обучает тем же темам своими объяснениями и бесконечными заданиями.'],
    openPortal: ['e-derslik.edu.az-ı aç', 'Открыть e-derslik.edu.az'],
    stIntro: ['Giriş', 'Введение'], stTheory: ['Yeni mövzu', 'Новая тема'], stExample: ['Nümunə', 'Пример'], stPractice: ['Məşq', 'Практика'], stTest: ['Qiymətləndirmə', 'Оценивание'], stEnd: ['Yekun', 'Итог'],
    introQ: ['Bu dərsdə nə öyrənəcəyik?', 'Что мы узнаем на этом уроке?'], warm: ['Fikirləş: bu tapşırığı indi həll edə bilərsənmi?', 'Подумай: сможешь ли ты решить это задание сейчас?'],
    warmNote: ['Bilmirsənsə, narahat olma: dərsin sonunda asanlıqla həll edəcəksən.', 'Если не знаешь, не волнуйся: в конце урока решишь легко.'],
    ruleT: ['Qayda', 'Правило'], solution: ['Həll', 'Решение'], answer: ['Cavab', 'Ответ'], yourAns: ['Cavabın', 'Твой ответ'],
    check: ['Yoxla', 'Проверить'], next: ['Davam', 'Далее'], back: ['Geri', 'Назад'], close: ['Bağla', 'Закрыть'],
    hint: ['İpucu', 'Подсказка'], showSol: ['Həlli göstər', 'Показать решение'], easier: ['Daha asan tapşırıq', 'Задание попроще'], dontKnow: ['Başa düşmədim', 'Не понял(а)'],
    correct: ['Düzdür!', 'Верно!'], wrong: ['Hələ düz deyil.', 'Пока неверно.'], correctIs: ['Düzgün cavab', 'Правильный ответ'],
    tryAgain: ['Bir də cəhd et.', 'Попробуй ещё раз.'], taskN: ['Tapşırıq', 'Задание'], of: ['/', '/'],
    testNote: ['Qiymətləndirmədə ipucu yoxdur. Özünü yoxla!', 'В оценивании подсказок нет. Проверь себя!'],
    score: ['Nəticə', 'Результат'], mark: ['Qiymət', 'Оценка'], passed: ['Dərs mənimsənildi!', 'Урок усвоен!'], notPassed: ['Bu dərsi bir daha keçmək faydalı olar.', 'Этот урок полезно пройти ещё раз.'],
    repeatLesson: ['Dərsi təkrarla', 'Повторить урок'], toBook: ['Dərsliyə qayıt', 'Вернуться к учебнику'],
    done: ['Tamamlandı', 'Выполнено'], notStarted: ['Başlanmayıb', 'Не начат'], started: ['Başlanıb', 'Начат'],
    examTitle: ['İmtahan rejimi', 'Режим экзамена'], examNote: ['Vaxtla test: keçdiyin sinif və əvvəlki siniflərin mövzularından qarışıq suallar. Sonda fənlər üzrə təhlil.', 'Тест на время: смешанные вопросы по темам твоего и предыдущих классов. В конце — разбор по предметам.'],
    examFinal: ['Buraxılış imtahanına hazırlıq üçün məşq (rəsmi DİM testi deyil).', 'Тренировка для подготовки к выпускному экзамену (не официальный тест ГЭЦ).'],
    qCount: ['Sual sayı', 'Число вопросов'], minutes: ['dəqiqə', 'мин'], timeLeft: ['Qalan vaxt', 'Осталось времени'], finish: ['Bitir', 'Завершить'],
    skip: ['Keç', 'Пропустить'], examRes: ['İmtahanın nəticəsi', 'Результат экзамена'], bySubj: ['Fənlər üzrə', 'По предметам'], reviewAns: ['Cavablara bax', 'Разбор ответов'],
    examStart: ['İmtahana başla', 'Начать экзамен'], newExam: ['Yeni imtahan', 'Новый экзамен'], examGrade: ['Sinif', 'Класс'],
    nbTitle: ['Səhvlər dəftəri', 'Тетрадь ошибок'], nbNote: ['Səhv etdiyin tapşırıqlar 1, 3, 7, 14 və 30 gündən sonra təkrar gəlir. Hər düz cavab növbəti mərhələyə keçirir.', 'Задания с ошибками возвращаются через 1, 3, 7, 14 и 30 дней. Каждый верный ответ переводит на следующий этап.'],
    nbEmpty: ['Hələ səhv yoxdur. Səhv etsən, burada görünəcək.', 'Ошибок пока нет. Если ошибёшься, задание появится здесь.'],
    due: ['Təkrar vaxtıdır', 'Пора повторить'], nextRev: ['Növbəti təkrar', 'Следующее повторение'], repeat: ['Təkrar et', 'Повторить'], errCount: ['Səhv sayı', 'Ошибок'],
    stage: ['Mərhələ', 'Этап'],
    prTitle: ['Valideyn paneli', 'Панель родителя'], prNote: ['Məlumat yalnız bu cihazdakı irəliləyişə əsaslanır.', 'Данные основаны только на прогрессе на этом устройстве.'],
    week: ['Son 7 gün', 'Последние 7 дней'], tasksDone: ['həll edilmiş tapşırıq', 'решённых заданий'], totalXp: ['Ümumi XP', 'Всего XP'],
    lessonsDone: ['Mənimsənilmiş dərslər', 'Усвоенные уроки'], accuracy: ['Düzgünlük', 'Точность'], weakList: ['Diqqət tələb edən mövzular', 'Темы, требующие внимания'], noWeak: ['Zəif mövzu aşkarlanmayıb.', 'Слабых тем не выявлено.'],
    avgMark: ['Orta qiymət', 'Средняя оценка'],
    name: ['Adın', 'Твоё имя'], grade: ['Sinif', 'Класс'], language: ['Dil', 'Язык'], theme: ['Görünüş', 'Тема'], auto: ['Avtomatik', 'Авто'], light: ['Açıq', 'Светлая'], dark: ['Tünd', 'Тёмная'],
    daily: ['Gündəlik məşğələ', 'Ежедневные занятия'], save: ['Saxla', 'Сохранить'], pin: ['PIN (4 rəqəm)', 'PIN (4 цифры)'], pinDel: ['PIN-i sil', 'Удалить PIN'], lock: ['Kilidlə', 'Заблокировать'],
    pinSaved: ['PIN saxlanıldı', 'PIN сохранён'], pinBad: ['PIN 4 rəqəm olmalıdır', 'PIN должен состоять из 4 цифр'],
    remind: ['Dərs xatırlatması', 'Напоминание об уроке'], remindOn: ['Hər gün xatırlat', 'Напоминать каждый день'], remindAt: ['Vaxt', 'Время'],
    remindNative: ['Telefonda tətbiq bağlı olsa da bildiriş gələcək.', 'Уведомление придёт, даже если приложение закрыто.'],
    remindWeb: ['Bu görünüşdə xatırlatma yalnız səhifə açıq olanda işləyir. Android tətbiqində tətbiq bağlı olanda da gəlir.', 'Здесь напоминание работает только при открытой странице. В Android-приложении оно приходит и при закрытом приложении.'],
    remindTitle: ['Dərs vaxtıdır!', 'Пора учиться!'], remindBody: ['Bugünkü planın səni gözləyir.', 'Тебя ждёт план на сегодня.'], test: ['Sına', 'Проверить'],
    backup: ['Ehtiyat nüsxə', 'Резервная копия'], backupNote: ['Tətbiqi silsən irəliləyiş itir. Bu mətni kopyala və etibarlı yerdə saxla; yeni telefonda buraya yapışdırıb bərpa et.', 'При удалении приложения прогресс теряется. Скопируй этот текст и сохрани; на новом телефоне вставь сюда для восстановления.'],
    copy: ['Kopyala', 'Скопировать'], restore: ['Bərpa et', 'Восстановить'], copied: ['Kopyalandı', 'Скопировано'], restored: ['Bərpa olundu', 'Восстановлено'], badBackup: ['Mətn tanınmadı', 'Текст не распознан'],
    reset: ['Bu şagirdin irəliləyişini sil', 'Удалить прогресс этого ученика'], sure: ['Əminsən? Yenə bas', 'Уверен(а)? Нажми ещё раз'],
    share: ['Tətbiqi paylaş', 'Поделиться приложением'], shareNote: ['Yükləmə linki:', 'Ссылка для скачивания:'],
    about: ['Tətbiq haqqında', 'О приложении'], aboutText: ['Məktəbim AI 1–11-ci siniflər üçün fərdi təhsil köməkçisidir. Dərslər milli kurikulumun mövzu ardıcıllığı ilə qurulub; izahlar və tapşırıqlar Məktəbim AI-ın öz məzmunudur. Real AI hələ qoşulmayıb. Bütün məlumat yalnız bu cihazda saxlanır.', 'Məktəbim AI — персональный помощник в учёбе для 1–11 классов. Уроки построены в порядке тем национального куррикулума; объяснения и задания — собственный материал Məktəbim AI. Настоящий ИИ пока не подключён. Все данные хранятся только на этом устройстве.'],
    version: ['Versiya', 'Версия'],
    welcome: ['Məktəbim AI-yə xoş gəldin', 'Добро пожаловать в Məktəbim AI'], welcomeNote: ['Ad və sinfini yaz. Dərslər sinfinə uyğun açılacaq.', 'Укажи имя и класс. Уроки откроются для твоего класса.'],
    pinOpt: ['PIN (istəyə görə, 4 rəqəm)', 'PIN (по желанию, 4 цифры)'], localOnly: ['Məlumat yalnız bu cihazda saxlanır, serverə göndərilmir.', 'Данные хранятся только на этом устройстве и не отправляются на сервер.'],
    regErr: ['Adını yaz, sinfini seç; PIN yazırsansa, 4 rəqəm olsun.', 'Введи имя, выбери класс; PIN — 4 цифры.'], enterPin: ['PIN kodunu daxil et', 'Введи PIN-код'], pinWrong: ['PIN yanlışdır', 'Неверный PIN'], login: ['Daxil ol', 'Войти'], hello: ['Salam', 'Привет'],
    gradeN: ['-ci sinif', ' класс'],
    wbTitle: ['Virtual lövhə', 'Виртуальная доска'], wbNote: ['Tənlik: ax + b = r. Addımlar ardıcıl göstərilir.', 'Уравнение: ax + b = r. Шаги показываются по порядку.'], steps: ['Addımları göstər', 'Показать шаги'], nextStep: ['Növbəti addım', 'Следующий шаг'],
    draw: ['Çəkmə lövhəsi', 'Доска для рисования'], undo: ['Geri qaytar', 'Отменить'], clear: ['Təmizlə', 'Очистить'],
    seq: ['Ədədi ardıcıllıq', 'Числовая последовательность'], seqHint: ['Qonşu ədədlər arasındakı fərqə və ya neçə dəfə artdığına bax.', 'Посмотри на разницу между соседними числами или во сколько раз они растут.'],
    memory: ['Yaddaş kartları', 'Карточки памяти'], moves: ['Gediş', 'Ходы'], allFound: ['Əla! Hamısını tapdın.', 'Отлично! Ты нашёл все пары.'], restart: ['Yenidən başla', 'Начать заново'],
    mental: ['Sürətli hesab (60 san)', 'Быстрый счёт (60 сек)'], mentalNote: ['Bir dəqiqədə nə qədər çox misal həll edə bilərsən?', 'Сколько примеров решишь за минуту?'], best: ['Rekord', 'Рекорд'],
    wordsTitle: ['İngilis dili: söz kartları', 'Английский: карточки слов'], learned: ['Öyrənilib', 'Выучено'], showTr: ['Tərcüməni göstər', 'Показать перевод'], knew: ['Bilirdim', 'Знал(а)'], didnt: ['Bilmirdim', 'Не знал(а)'], listen: ['Dinlə', 'Слушать'],
    wordsNote: ['Bilmədiyin sözlər daha tez-tez gəlir.', 'Незнакомые слова встречаются чаще.'],
    ach: ['Nailiyyətlər', 'Достижения'], newVer: ['Yeni versiya var', 'Доступна новая версия'], update: ['Yenilə', 'Обновить'], later: ['Sonra', 'Позже'],
    xpGot: ['XP qazandın', 'XP получено'], breakT: ['Bir az yorulmusan? 2 dəqiqə fasilə ver, sonra davam et.', 'Устал(а)? Сделай перерыв 2 минуты и продолжай.'],
    skipped: ['Sonraya saxlandı', 'Отложено'], sum: ['Cəmi', 'Всего'], search: ['Mövzu axtar', 'Поиск темы'], noRes: ['Heç nə tapılmadı', 'Ничего не найдено'],
    open: ['Aç', 'Открыть'], practiceNote: ['Seçdiyin mövzudan saysız yeni tapşırıq. Hər dəfə ədədlər dəyişir.', 'Бесконечные новые задания по выбранной теме. Числа каждый раз меняются.'],
    pickTopic: ['Mövzu seç', 'Выбери тему'], allSubj: ['Bütün fənlər', 'Все предметы'], solved: ['Həll edildi', 'Решено'], streakT: ['Ardıcıllıq', 'Серия'],
    rootT: ['Çətinliyin kökü əvvəlki mövzuda ola bilər', 'Причина трудности может быть в прошлой теме'], rootNote: ['Bu mövzunu başa düşmək üçün bunları bilmək lazımdır. Qısa təkrar et:', 'Чтобы понять эту тему, нужно знать вот это. Повтори коротко:'],
    otherProf: ['Başqa şagird:', 'Другой ученик:'], beforeYear: ['Dərs ili hələ başlamayıb', 'Учебный год ещё не начался'], yearOver: ['Dərs ili bitib — təkrar vaxtı', 'Учебный год окончен — время повторить'],
    sem1: ['1-ci yarımil', '1-е полугодие'], sem2: ['2-ci yarımil', '2-е полугодие'], weekW: ['həftə', 'неделя'], gapT: ['Boşluq', 'Пробел'],
    diagT: ['Başlanğıc testi', 'Входной тест'], diagNote: ['Əvvəlki siniflərin mövzularından 15 sual. Unudulmuş mövzuları tapıb plana əlavə edəcəyik.', '15 вопросов по темам прошлых классов. Найдём забытые темы и добавим их в план.'], diagStart: ['Testə başla', 'Начать тест'],
    gapsT: ['Əvvəlki siniflərdən boşluqlar', 'Пробелы за прошлые классы'], gapsNote: ['Bu mövzular yeni dərsləri çətinləşdirir. Gündəlik plana avtomatik əlavə olunur.', 'Эти темы мешают новым урокам. Они автоматически добавляются в план.'],
    diagGaps: ['Bu mövzular təkrar tələb edir və plana əlavə olundu:', 'Эти темы нужно повторить, они добавлены в план:'], noGaps: ['Əla! Əvvəlki siniflərdən boşluq tapılmadı.', 'Отлично! Пробелов за прошлые классы не найдено.'],
    bsqSoon: ['Yarımil sonu yaxınlaşır', 'Скоро конец полугодия'], bsqNote: ['Böyük summativ qiymətləndirməyə hazırlaş: bu yarımilin keçilmiş mövzularından vaxtla test.', 'Подготовься к большому суммативному оцениванию: тест на время по пройденным темам полугодия.'],
    bsqT: ['BSQ məşqi', 'Тренировка БСО'], bsqRule: ['Böyük summativ IV, IX, XI siniflərdə bütün fənlərdən, V–VIII və X siniflərdə buraxılış imtahanı fənlərindən keçirilir. Test bu yarımilin mövzularından qurulur.', 'Большое суммативное оценивание проводится в IV, IX, XI классах по всем предметам, в V–VIII и X — по предметам выпускных экзаменов. Тест строится по темам этого полугодия.'],
    bsqNone: ['Bu sinifdə böyük summativ qiymətləndirmə keçirilmir. Kiçik summativlərə hazırlaşa bilərsən.', 'В этом классе большое суммативное оценивание не проводится. Можно готовиться к малым суммативным.'],
    ksqT: ['KSQ məşqi', 'Тренировка МСО'], ksqBtn: ['KSQ məşqi', 'Тренировка МСО'], ksqNote: ['Kiçik summativ adətən bölmə daxilində və ya sonunda olur. Dərslikdə istənilən bölmənin yanında «KSQ məşqi» düyməsi var: 10 sual, vaxtla, 5 ballıq qiymət.', 'Малое суммативное обычно проходит внутри или в конце раздела. В учебнике рядом с каждым разделом есть кнопка «Тренировка МСО»: 10 вопросов, на время, оценка по 5 баллам.'],
    lastT: ['son dəfə', 'последний раз'],
    curNote: ['Yalnız sinifdə keçilmiş mövzular. Hələ keçilməyən mövzunu qabaqcadan da öyrənə bilərsən.', 'Только пройденные в классе темы. Ещё не пройденную тему можно изучить заранее.'], aheadT: ['Sinifdə hələ keçilməyib — qabaqcadan öyrən', 'В классе ещё не проходили — изучи заранее'],
    whereT: ['Sinifdə harada qaldıq?', 'Где мы сейчас в классе?'], whereNote: ['Sinifdə keçilən son mövzunu seç. Plan və testlər yalnız keçilmiş mövzulardan olacaq. Seçməsən, tarixə görə təxmin edilir.', 'Выбери последнюю пройденную в классе тему. План и тесты будут только по пройденным темам. Если не выбрать, оценивается по дате.'],
    whereAuto: ['Avtomatik, tarixə görə', 'Автоматически, по дате'], manualT: ['əl ilə seçilib', 'выбрано вручную'], notYet: ['hələ başlanmayıb', 'ещё не начато'],
    covT: ['sinifdə keçilib', 'пройдено в классе'], notCovT: ['hələ keçilməyib', 'ещё не проходили'],
    reportT: ['Həftəlik hesabat', 'Недельный отчёт'], reportNote: ['Kopyala və ya birbaşa WhatsApp-da göndər.', 'Скопируй или отправь прямо в WhatsApp.'],
    profT: ['Şagirdlər', 'Ученики'], profAdd: ['Şagird əlavə et', 'Добавить ученика'], profNote: ['Bir telefonda qardaş-bacılar üçün ayrıca profillər. Hər birinin öz irəliləyişi və PIN-i olur.', 'Отдельные профили для братьев и сестёр на одном телефоне. У каждого свой прогресс и PIN.'],
    calT: ['Dərs ili', 'Учебный год'], calNote: ['Təxmini təqvim: dərs ili 15 sentyabrda başlayır, ~34 tədris həftəsi, payız tətili 16–20 noyabr. Dəqiq yer üçün dərslikdə «Sinifdə harada qaldıq?» seç.', 'Примерный календарь: год начинается 15 сентября, ~34 учебные недели, осенние каникулы 16–20 ноября. Для точности выбери в учебнике «Где мы сейчас в классе?».'],
    otaReady: ['Yeniləmə yükləndi:', 'Обновление загружено:'], otaNow: ['İndi yenilə', 'Обновить сейчас'],
    apkHow: ['Fayl yüklənəndən sonra bildirişdən onu açın və «Quraşdır» basın.', 'После загрузки откройте файл из уведомления и нажмите «Установить».'],
    min: ['dəq', 'мин']
  };
  ZY.t = k => { const v = D[k]; return v ? ZY.L(v[0], v[1]) : k; };
  ZY.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Azərbaycan dilində sinif adı: 1-ci, 2-ci, 3-cü ... */
  ZY.gradeName = n => ZY.lang === 'ru' ? n + ' класс' : n + '-' + ({ 1: 'ci', 2: 'ci', 3: 'cü', 4: 'cü', 5: 'ci', 6: 'cı', 7: 'ci', 8: 'ci', 9: 'cu', 10: 'cu', 11: 'ci' }[n]) + ' sinif';

  /* Tarixlər Bakı vaxtı ilə */
  ZY.today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Baku' });
  ZY.addDays = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
})(typeof window !== 'undefined' ? window : globalThis);
