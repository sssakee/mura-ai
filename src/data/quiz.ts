// MURA AI викторинасы: 30 сұрақ, 3 деңгей. Әр сұрақ museum.ts ішіндегі дереккөзі бар фактіге сүйенеді
// (`artifact` өрісі арқылы дереккөзге сілтейді). Бірінші нұсқа — дұрыс жауап, ойын кезінде араластырылады.
import type { L } from './museum'

export interface Question { id: string; level: 1 | 2 | 3; artifact: string; q: L; options: [L, L, L, L]; explain: L }

const s = (x: string): L => ({ kk: x, ru: x, en: x })
const t = (kk: string, ru: string, en: string): L => ({ kk, ru, en })

export const questions: Question[] = [
  // ── 1-деңгей: жеңіл ──
  { id: 'q01', level: 1, artifact: 'A05', q: t('Тайқазан қай жылы құйылған?', 'В каком году отлит Тайказан?', 'In which year was the Taikazan cast?'),
    options: [s('1399'), s('1397'), s('1405'), s('1370')], explain: t('Музей дерегі бойынша Тайқазан 1399 жылы құйылған.', 'По данным музея, Тайказан отлит в 1399 году.', 'According to the museum, it was cast in 1399.') },
  { id: 'q02', level: 1, artifact: 'A05', q: t('Тайқазан қай кесенеге арналып жасалған?', 'Для какого мавзолея создан Тайказан?', 'Which mausoleum was the Taikazan made for?'),
    options: [t('Қожа Ахмет Ясауи кесенесі', 'Мавзолей Ходжи Ахмеда Ясави', 'Mausoleum of Khoja Ahmed Yasawi'), t('Арыстан баб кесенесі', 'Мавзолей Арыстан-баба', 'Mausoleum of Arystan Bab'), t('Айша бибі кесенесі', 'Мавзолей Айша-биби', 'Mausoleum of Aisha Bibi'), t('Гүр Әмір кесенесі', 'Гур-Эмир', 'Gur-e-Amir')],
    explain: t('Оны Қожа Ахмет Ясауи кесенесіне арнайы құйған.', 'Он отлит специально для мавзолея Ясави.', 'It was cast specially for the Yasawi mausoleum.') },
  { id: 'q03', level: 1, artifact: 'A01', q: t('Алтын адам қай қорғаннан табылды?', 'В каком кургане найден Золотой человек?', 'Which kurgan held the Golden Man?'),
    options: [t('Есік', 'Иссык', 'Issyk'), t('Берел', 'Берел', 'Berel'), t('Шілікті', 'Шиликты', 'Shilikty'), t('Бесшатыр', 'Бесшатыр', 'Besshatyr')],
    explain: t('Алтын адам Алматы облысындағы Есік қорғанынан табылған.', 'Он найден в кургане Иссык Алматинской области.', 'It was found in the Issyk kurgan, Almaty Region.') },
  { id: 'q04', level: 1, artifact: 'A02', q: t('Есік тостағаны неден жасалған?', 'Из чего сделана Иссыкская чаша?', 'What is the Issyk cup made of?'),
    options: [t('Күміс', 'Серебро', 'Silver'), t('Алтын', 'Золото', 'Gold'), t('Қола', 'Бронза', 'Bronze'), t('Саз балшық', 'Глина', 'Clay')],
    explain: t('Бұл — жазуы бар күміс тостаған.', 'Это серебряная чаша с надписью.', 'It is an inscribed silver cup.') },
  { id: 'q05', level: 1, artifact: 'A03', q: t('Берелдің №11 обасынан неше әбзелденген жылқы табылды?', 'Сколько взнузданных коней найдено в кургане №11 Берела?', 'How many harnessed horses were found in Berel kurgan 11?'),
    options: [s('13'), s('7'), s('9'), s('21')], explain: t('Обадан толық әбзелденген 13 жылқы табылған.', 'Найдено 13 полностью взнузданных коней.', '13 fully harnessed horses were found.') },
  { id: 'q06', level: 1, artifact: 'A04', q: t('Шіліктідегі алтынмен безендірілген жерлеу қай жылы табылды?', 'В каком году найдено погребение с золотом в Шиликты?', 'In which year was the gold-adorned Shilikty burial found?'),
    options: [s('2003'), s('1969'), s('1998'), s('2012')], explain: t('ҚазҰУ хабарлауынша, ол 2003 жылғы қазбада табылған.', 'По данным КазНУ, найдено при раскопках 2003 года.', 'According to KazNU, it was found in the 2003 excavation.') },
  { id: 'q07', level: 1, artifact: 'A08', q: t('«Лауха» деген не?', 'Что такое «Лауха»?', 'What is the “Laukha”?'),
    options: [t('Ханака туының қола ұшы', 'Бронзовое навершие знамени ханаки', 'The bronze finial of the khanqah banner'), t('Қола шырағдан', 'Бронзовый светильник', 'A bronze candlestick'), t('Кесене есігі', 'Дверь мавзолея', 'A mausoleum door'), t('Су құятын ыдыс', 'Сосуд для воды', 'A water vessel')],
    explain: t('Лауха — Қожа Ахмет Ясауи ханакасы туының XIV ғасырдағы қола ұшы.', 'Лауха — бронзовое навершие знамени ханаки XIV века.', 'The Laukha is the 14th-century bronze finial of the khanqah banner.') },
  { id: 'q08', level: 1, artifact: 'A05', q: t('Тайқазанға қанша литр су сыяды?', 'Сколько литров воды вмещает Тайказан?', 'How many litres does the Taikazan hold?'),
    options: [s('3 000'), s('1 000'), s('500'), s('10 000')], explain: t('Сыйымдылығы — 3 000 литр.', 'Вместимость — 3 000 литров.', 'Its capacity is 3,000 litres.') },
  { id: 'q09', level: 1, artifact: 'A01', q: t('Есік жерлеуінде шамамен қанша алтын әшекей болған?', 'Сколько золотых украшений было в иссыкском погребении?', 'About how many gold ornaments were in the Issyk burial?'),
    options: [s('≈ 4 000'), s('≈ 400'), s('≈ 40 000'), s('≈ 1 000')], explain: t('Жерлеуден шамамен төрт мың алтын әшекей табылған.', 'Найдено около четырёх тысяч золотых украшений.', 'About four thousand gold ornaments were found.') },
  { id: 'q10', level: 1, artifact: 'A06', q: t('Кесененің қола шырағдандары қай жылы жасалған?', 'В каком году созданы бронзовые светильники мавзолея?', 'In which year were the mausoleum’s bronze candlesticks made?'),
    options: [s('1397'), s('1399'), s('1905'), s('1935')], explain: t('Оларды 1397 жылы 17 маусымда жасаған.', 'Они созданы 17 июня 1397 года.', 'They were made on 17 June 1397.') },

  // ── 2-деңгей: орташа ──
  { id: 'q11', level: 2, artifact: 'A05', q: t('Тайқазан қай елдімекенде құйылған?', 'Где был отлит Тайказан?', 'Where was the Taikazan cast?'),
    options: [t('Қарнақ', 'Карнак', 'Karnak'), t('Отырар', 'Отрар', 'Otrar'), t('Сауран', 'Сауран', 'Sauran'), t('Сайрам', 'Сайрам', 'Sairam')],
    explain: t('Ол Түркістаннан 25 км жердегі Қарнақта құйылған.', 'Он отлит в Карнаке, в 25 км от Туркестана.', 'It was cast in Karnak, 25 km from Turkistan.') },
  { id: 'q12', level: 2, artifact: 'A05', q: t('Тайқазан ернеуінің диаметрі қанша?', 'Каков диаметр венчика Тайказана?', 'What is the rim diameter of the Taikazan?'),
    options: [s('243,3 см'), s('158,3 см'), s('96,7 см'), s('370 см')], explain: t('Ернеуінің диаметрі — 243,3 см.', 'Диаметр венчика — 243,3 см.', 'The rim is 243.3 cm across.') },
  { id: 'q13', level: 2, artifact: 'A05', q: t('Тайқазанның салмағы шамамен қанша?', 'Сколько примерно весит Тайказан?', 'Roughly how much does the Taikazan weigh?'),
    options: [t('2 тонна', '2 тонны', '2 tonnes'), t('5 кг', '5 кг', '5 kg'), t('200 кг', '200 кг', '200 kg'), t('20 тонна', '20 тонн', '20 tonnes')],
    explain: t('Салмағы шамамен 2 тонна.', 'Вес — около 2 тонн.', 'It weighs about 2 tonnes.') },
  { id: 'q14', level: 2, artifact: 'A03', q: t('Берелде ағаш пен тері сияқты заттарды не сақтап қалды?', 'Что сохранило дерево и кожу в Береле?', 'What preserved wood and leather at Berel?'),
    options: [t('Мәңгі тоң', 'Вечная мерзлота', 'Permafrost'), t('Құрғақ құм', 'Сухой песок', 'Dry sand'), t('Тұзды көл', 'Солёное озеро', 'A salt lake'), t('Жанартау күлі', 'Вулканический пепел', 'Volcanic ash')],
    explain: t('Органикалық заттар мәңгі тоңның арқасында сақталған.', 'Органику сохранила вечная мерзлота.', 'Permafrost preserved the organic materials.') },
  { id: 'q15', level: 2, artifact: 'A03', q: t('Берелдің №11 обасын 1998–1999 жылдары қай экспедиция зерттеді?', 'Какая экспедиция исследовала курган №11 в 1998–1999 гг.?', 'Which expedition excavated kurgan 11 in 1998–1999?'),
    options: [t('Қазақстан–Франция', 'Казахстанско-французская', 'Kazakh–French'), t('Қазақстан–Жапония', 'Казахстанско-японская', 'Kazakh–Japanese'), t('Қазақстан–Германия', 'Казахстанско-германская', 'Kazakh–German'), t('Қазақстан–Италия', 'Казахстанско-итальянская', 'Kazakh–Italian')],
    explain: t('Обаны З. Самашев басқарған Қазақстан–Франция экспедициясы зерттеді.', 'Курган исследовала казахстанско-французская экспедиция З. Самашева.', 'A Kazakh–French expedition led by Z. Samashev excavated it.') },
  { id: 'q16', level: 2, artifact: 'A01', q: t('Есік қорғанындағы қазбаны кім басқарды?', 'Кто руководил раскопками кургана Иссык?', 'Who led the Issyk kurgan excavation?'),
    options: [t('К. А. Ақышев', 'К. А. Акишев', 'K. A. Akishev'), t('З. Самашев', 'З. Самашев', 'Z. Samashev'), t('Ә. Төлеубаев', 'А. Толеубаев', 'A. Toleubayev'), t('Ә. Марғұлан', 'А. Маргулан', 'A. Margulan')],
    explain: t('Қазбаны 1969 жылы К. А. Ақышев басқарған археологтар бастады.', 'Раскопки начали археологи под руководством К. А. Акишева.', 'Archaeologists led by K. A. Akishev began the dig.') },
  { id: 'q17', level: 2, artifact: 'A08', q: t('Лауханың биіктігі қанша?', 'Какова высота Лаухи?', 'How tall is the Laukha?'),
    options: [s('96,7 см'), s('158,3 см'), t('3,7 м', '3,7 м', '3.7 m'), s('63 см')], explain: t('Лауханың биіктігі — 96,7 см.', 'Высота Лаухи — 96,7 см.', 'The Laukha is 96.7 cm tall.') },
  { id: 'q18', level: 2, artifact: 'A08', q: t('Лауха сабымен бірге қанша ұзын?', 'Какой длины Лауха вместе с древком?', 'How long is the Laukha with its pole?'),
    options: [t('8 метрден асады', 'Более 8 метров', 'Over 8 metres'), t('Шамамен 2 метр', 'Около 2 метров', 'About 2 metres'), t('Шамамен 4 метр', 'Около 4 метров', 'About 4 metres'), t('1 метрден қысқа', 'Меньше метра', 'Under 1 metre')],
    explain: t('Сабымен бірге ұзындығы 8 метрден асады.', 'С древком — более 8 метров.', 'With the pole it is over 8 metres.') },
  { id: 'q19', level: 2, artifact: 'A07', q: t('«Қақпа» есігінің өлшемі қандай?', 'Каков размер двери «Какпа»?', 'What size is the Qaqpa door?'),
    options: [t('3,7 × 2,1 м', '3,7 × 2,1 м', '3.7 × 2.1 m'), t('2,1 × 1,2 м', '2,1 × 1,2 м', '2.1 × 1.2 m'), t('5 × 3 м', '5 × 3 м', '5 × 3 m'), s('86 × 58 см')],
    explain: t('Негізгі есіктің көлемі — 3,7 × 2,1 метр.', 'Размер главной двери — 3,7 × 2,1 м.', 'The main door measures 3.7 × 2.1 m.') },
  { id: 'q20', level: 2, artifact: 'A06', q: t('Шырағдандарды жасаған шебер қай қаладан шыққан?', 'Из какого города мастер светильников?', 'Which city was the candlesticks’ master from?'),
    options: [t('Исфахан', 'Исфахан', 'Isfahan'), t('Тебриз', 'Тебриз', 'Tabriz'), t('Самарқанд', 'Самарканд', 'Samarkand'), t('Бұхара', 'Бухара', 'Bukhara')],
    explain: t('Шебер — исфахандық Из ад-Дин бин Тадж ад-Дин.', 'Мастер — Изз ад-Дин ибн Тадж ад-Дин из Исфахана.', 'The master was Izz ad-Din ibn Taj ad-Din of Isfahan.') },

  // ── 3-деңгей: күрделі ──
  { id: 'q21', level: 3, artifact: 'A05', q: t('Тайқазанды құйған шебердің есімі кім?', 'Как зовут мастера, отлившего Тайказан?', 'Who was the master who cast the Taikazan?'),
    options: [t('Абд әл-Әзиз ибн Шарафуддин', 'Абд аль-Азиз ибн Шарафуддин', 'Abd al-Aziz ibn Sharafuddin'), t('Из ад-Дин бин Тадж ад-Дин', 'Изз ад-Дин ибн Тадж ад-Дин', 'Izz ad-Din ibn Taj ad-Din'), t('Шараф ад-Дин Әли Йазди', 'Шараф ад-Дин Али Язди', 'Sharaf ad-Din Ali Yazdi'), t('Қожа Хасан Шерази', 'Ходжа Хасан Ширази', 'Khoja Hasan Shirazi')],
    explain: t('Шебері — тебриздік Абд әл-Әзиз ибн Шарафуддин, қолтаңбасы екі картушта.', 'Мастер — Абд аль-Азиз ибн Шарафуддин из Тебриза.', 'The master was Abd al-Aziz ibn Sharafuddin of Tabriz.') },
  { id: 'q22', level: 3, artifact: 'A05', q: t('Тайқазанның биіктігі қанша?', 'Какова высота Тайказана?', 'How tall is the Taikazan?'),
    options: [s('158,3 см'), s('243,3 см'), s('96,7 см'), s('210 см')], explain: t('Биіктігі — 158,3 см.', 'Высота — 158,3 см.', 'It is 158.3 cm tall.') },
  { id: 'q23', level: 3, artifact: 'A02', q: t('2023 жылғы зерттеу Есік жазуын қай жазу үлгісімен байланыстырады?', 'С каким письмом связывает надпись исследование 2023 г.?', 'Which script does the 2023 study relate the Issyk inscription to?'),
    options: [t('Кушан үлгісі', 'Кушанский тип', 'A Kushan-type script'), t('Көне түркі руникасы', 'Древнетюркская руника', 'Old Turkic runes'), t('Арамей жазуы', 'Арамейское письмо', 'Aramaic'), t('Грек жазуы', 'Греческое письмо', 'Greek')],
    explain: t('Бонманн және әріптестері (2023) оны кушан үлгісіндегі жазуға жақын деп ұсынды.', 'Бонманн и соавторы (2023) связывают его с кушанским письмом.', 'Bonmann et al. (2023) relate it to a Kushan-type script.') },
  { id: 'q24', level: 3, artifact: 'A02', q: t('Я. Харматта (1999) жазуды қай тілге жатқызды?', 'К какому языку отнёс надпись Я. Харматта (1999)?', 'Which language did J. Harmatta (1999) propose?'),
    options: [t('Хотан-сақ', 'Хотано-сакский', 'Khotanese Saka'), t('Соғды', 'Согдийский', 'Sogdian'), t('Бактрия', 'Бактрийский', 'Bactrian'), t('Көне парсы', 'Древнеперсидский', 'Old Persian')],
    explain: t('Харматта хотан-сақ тілі деп болжаған; жазу әлі түпкілікті оқылмаған.', 'Харматта предполагал хотано-сакский; надпись не дешифрована окончательно.', 'Harmatta proposed Khotanese Saka; the reading is not settled.') },
  { id: 'q25', level: 3, artifact: 'A03', q: t('Берел обасының мерзімі қай әдіспен анықталды?', 'Каким методом датирован курган Берел?', 'Which method dated the Berel kurgan?'),
    options: [t('Дендрохронология', 'Дендрохронология', 'Dendrochronology'), t('Радиокөміртек', 'Радиоуглеродный', 'Radiocarbon'), t('Термолюминесценция', 'Термолюминесценция', 'Thermoluminescence'), t('Нумизматика', 'Нумизматика', 'Numismatics')],
    explain: t('Дендрохронологиялық талдау обаны б.з.д. IV ғасырға жатқызады.', 'Дендрохронология относит курган к IV в. до н. э.', 'Dendrochronology dates it to the 4th c. BCE.') },
  { id: 'q26', level: 3, artifact: 'A06', q: t('1935 жылы екі шырағдан қай музейге жіберілді?', 'В какой музей отправлены два светильника в 1935 г.?', 'Which museum received two candlesticks in 1935?'),
    options: [t('Эрмитаж', 'Эрмитаж', 'The Hermitage'), t('Лувр', 'Лувр', 'The Louvre'), t('Британ музейі', 'Британский музей', 'The British Museum'), t('Қазақстан Ұлттық музейі', 'Национальный музей Казахстана', 'National Museum of Kazakhstan')],
    explain: t('1935 жылы екі шырағдан мен үшіншісінің төменгі бөлігі Эрмитажға жіберілген; Луврда 1905 жылы ұрланған бөлшектер сақталады.', 'В 1935 г. два светильника отправлены в Эрмитаж; в Лувре — детали, похищенные в 1905 г.', 'In 1935 two went to the Hermitage; the Louvre holds parts stolen in 1905.') },
  { id: 'q27', level: 3, artifact: 'A08', q: t('Лауханың төменгі бөлігінде неше сәндік белдеу бар?', 'Сколько декоративных поясов на нижней части Лаухи?', 'How many decorative bands are on the Laukha’s lower part?'),
    options: [s('9'), s('3'), s('5'), s('12')], explain: t('Конус пішінді төменгі бөлігінде тоғыз белдеу бар.', 'На конической нижней части девять поясов.', 'The conical lower part has nine bands.') },
  { id: 'q28', level: 3, artifact: 'A07', q: t('«Қақпа» есігі қай бөлмеге апарады?', 'В какое помещение ведёт дверь «Какпа»?', 'Which room does the Qaqpa door lead into?'),
    options: [t('Жамағатхана (Қазандық)', 'Джамаатхана (Казандык)', 'The Jamaatkhana (Kazandyk)'), t('Кітапхана', 'Библиотека', 'The library'), t('Құдықхана', 'Кудукхана', 'The well room'), t('Асхана', 'Кухня', 'The kitchen')],
    explain: t('Негізгі есік Жамағатхана (Қазандық) бөлмесіне кіреді.', 'Главная дверь ведёт в Джамаатхану (Казандык).', 'The main door leads into the Jamaatkhana (Kazandyk).') },
  { id: 'q29', level: 3, artifact: 'A05', q: t('Тайқазанның бетінде неше жазу белдеуі бар?', 'Сколько поясов надписей на Тайказане?', 'How many inscription bands does the Taikazan have?'),
    options: [s('3'), s('2'), s('5'), s('10')], explain: t('Қазанның бетінде үш жазу белдеуі бар.', 'На котле три пояса надписей.', 'There are three bands of inscriptions.') },
  { id: 'q30', level: 3, artifact: 'A05', q: t('Тайқазанның ілмектегі үлкен тұтқалары нешеу?', 'Сколько больших ручек у Тайказана?', 'How many large ring handles does the Taikazan have?'),
    options: [s('10'), s('4'), s('6'), s('20')], explain: t('Екінші белдеу он томпақ пен он үлкен тұтқа арқылы жиырма картушқа бөлінген.', 'Второй пояс разделён десятью выступами и десятью ручками на двадцать картушей.', 'Ten knobs and ten large handles divide the second band into twenty cartouches.') },
]

export const QUIZ_LEN = 10

export interface Round { q: Question; order: number[] }

/** Ойын: level 0 — аралас, 1–3 — сол деңгейдің он сұрағы. Сұрақ қайталанбайды. */
export function makeGame(level: 0 | 1 | 2 | 3, rnd: () => number = Math.random): Round[] {
  const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
  const pool = level === 0 ? questions : questions.filter(q => q.level === level)
  return shuffle(pool).slice(0, QUIZ_LEN).map(q => ({ q, order: shuffle([0, 1, 2, 3]) }))
}

/** Ұпай: әр дұрыс жауап — 10. answers[i] — таңдалған нұсқаның түпнұсқа индексі (0 — дұрыс). */
export const score = (answers: (number | null)[]) => answers.filter(a => a === 0).length * 10

export function titleFor(points: number): L {
  if (points >= 90) return t('Тарих білгірі', 'Знаток истории', 'History Expert')
  if (points >= 70) return t('Мұра зерттеушісі', 'Исследователь наследия', 'Heritage Explorer')
  if (points >= 50) return t('Жас тарихшы', 'Юный историк', 'Young Historian')
  return t('Жаңадан бастаушы', 'Начинающий', 'Beginner')
}

export const levelName: Record<0 | 1 | 2 | 3, L> = {
  0: t('Аралас', 'Смешанный', 'Mixed'),
  1: t('Жеңіл', 'Лёгкий', 'Easy'),
  2: t('Орташа', 'Средний', 'Medium'),
  3: t('Күрделі', 'Сложный', 'Hard'),
}
