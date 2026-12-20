// MURA AI — жәдігерлер мен залдардың жалғыз дерек көзі.
// Ереже: дереккөзі жоқ факт мұнда жазылмайды. Белгісіз нәрсе `gaps` тізіміне кетеді.

export type Lang = 'kk' | 'ru' | 'en'
export type L = Record<Lang, string>

/** verified — ресми музей дерегімен расталды; partial — бір бөлігі расталды; pending — паспорт дайындалуда */
export type Verification = 'verified' | 'partial' | 'pending'

export interface Source { title: string; url: string; checked: string }

export interface Artifact {
  id: string
  hall: 1 | 2 | 3
  title: L
  /** Іздеуге арналған балама жазылулар */
  aliases: string[]
  period: L
  /** Сұрыптау үшін шамамен жыл (б.з.д. — теріс). precision оның дәлдігін көрсетеді. */
  year: number
  precision: 'year' | 'century' | 'unknown'
  material: L
  place: { created?: L; found?: L; kept?: L }
  dims: { label: L; value: string }[]
  short: L
  history: L
  facts: L[]
  /** Келушіні жетелейтін сұрақ (жұмыс дәптері, 7-бет) */
  question: L
  /** Бірінші жақтан айтылатын аудиогид — көркем баяндау, фактілері тексерілген */
  audio?: L
  sources: Source[]
  verification: Verification
  gaps: string[]
}

export interface Hall { id: 1 | 2 | 3; title: L; era: L; intro: L }

export const halls: Hall[] = [
  {
    id: 1,
    title: { kk: 'Дала өркениетінің бастауы', ru: 'Истоки степной цивилизации', en: 'Origins of Steppe Civilization' },
    era: { kk: 'Сақ және ерте көшпелілер дәуірі', ru: 'Эпоха саков и ранних кочевников', en: 'Saka and early nomads' },
    intro: {
      kk: 'Есік, Берел және Шілікті қорғандарынан табылған жәдігерлер. Ғылыми пікір мен расталған дерек бөлек көрсетіледі.',
      ru: 'Находки из курганов Иссык, Берел и Шиликты. Научные гипотезы и подтверждённые факты показаны отдельно.',
      en: 'Finds from the Issyk, Berel and Shilikty kurgans. Scholarly hypotheses are kept apart from confirmed facts.',
    },
  },
  {
    id: 2,
    title: { kk: 'Орта ғасырлар қазынасы', ru: 'Сокровища Средневековья', en: 'Treasures of the Middle Ages' },
    era: { kk: 'XIV ғасыр, Түркістан', ru: 'XIV век, Туркестан', en: '14th century, Turkistan' },
    intro: {
      kk: 'Қожа Ахмет Ясауи кесенесіне арналған төрт бұйым. Барлық дерек «Әзірет Сұлтан» музей-қорығының материалдарынан алынды.',
      ru: 'Четыре предмета мавзолея Ходжи Ахмеда Ясави. Все данные взяты из материалов музея-заповедника «Әзірет Сұлтан».',
      en: 'Four objects made for the Mausoleum of Khoja Ahmed Yasawi. All data comes from the Azret Sultan Museum-Reserve.',
    },
  },
  {
    id: 3,
    title: { kk: 'Қазақ халқының мәдени мұрасы', ru: 'Культурное наследие казахского народа', en: 'Cultural Heritage of the Kazakh People' },
    era: { kk: 'Дәстүрлі мәдениет', ru: 'Традиционная культура', en: 'Traditional culture' },
    intro: {
      kk: 'Музыка, киім және әскери мәдениет. Әр жәдігер нақты музей үлгісі немесе тарихи фото арқылы көрсетіледі.',
      ru: 'Музыка, одежда и военная культура. Каждый экспонат показан по конкретному музейному образцу или историческому фото.',
      en: 'Music, dress and military culture. Each item is shown through a specific museum specimen or a historical photograph.',
    },
  },
]

const AZRET = {
  taykazan: { title: '«Әзірет Сұлтан» музей-қорығы — Тайказан, ХIV в.', url: 'https://azretsultan.kz/rus/tajkazan-hiv-v/', checked: '2026-12-20' },
  shyragdan: { title: '«Әзірет Сұлтан» музей-қорығы — Шырағдандар, ХIV ғ.', url: 'https://azretsultan.kz/shyra-dandar-hiv/', checked: '2026-12-20' },
  doors: { title: '«Әзірет Сұлтан» музей-қорығы — «Қақпа» және «Қапсырма» есіктері', url: 'https://azretsultan.kz/ozha-ahmet-yasaui-kesenesinde-xiv-asyrdan-eki-esik-a-pa-zh-ne-apsyrma-sa-tal-an/', checked: '2026-12-20' },
  laukha: { title: '«Әзірет Сұлтан» музей-қорығы — «Лауха», ХIV в.', url: 'https://azretsultan.kz/rus/lauha-hiv-v/', checked: '2026-12-20' },
}

const KARNAK: L = { kk: 'Қарнақ (Түркістаннан 25 км)', ru: 'Карнак (25 км от Туркестана)', en: 'Karnak (25 km from Turkistan)' }
const AZRET_KEPT: L = {
  kk: '«Әзірет Сұлтан» музей-қорығының коллекциясында көрсетілген',
  ru: 'Представлен в коллекции музея-заповедника «Әзірет Сұлтан»',
  en: 'Listed in the collection of the Azret Sultan Museum-Reserve',
}
const PENDING_PERIOD: L = { kk: 'Тексерілуде', ru: 'Уточняется', en: 'Being verified' }
const EMPTY: L = { kk: '', ru: '', en: '' }

export const artifacts: Artifact[] = [
  // ───────────── I ЗАЛ ─────────────
  {
    id: 'A01', hall: 1,
    title: { kk: 'Алтын адам', ru: 'Золотой человек', en: 'The Golden Man' },
    aliases: ['алтын адам', 'золотой человек', 'golden man', 'есік', 'иссык', 'issyk', 'сақ', 'сак', 'saka'],
    period: { kk: 'б.з.д. IV–III ғғ. (ғылыми баға)', ru: 'IV–III вв. до н. э. (научная оценка)', en: '4th–3rd c. BCE (scholarly estimate)' },
    year: -350, precision: 'century',
    material: { kk: 'Алтын әшекейлер', ru: 'Золотые украшения', en: 'Gold ornaments' },
    place: {
      found: { kk: 'Есік қорғаны, Алматы облысы', ru: 'Курган Иссык, Алматинская область', en: 'Issyk kurgan, Almaty Region' },
      kept: { kk: 'Астана (дереккөз бойынша; музей атауы тексерілуде)', ru: 'Астана (музей уточняется)', en: 'Astana (museum being verified)' },
    },
    dims: [{ label: { kk: 'Алтын әшекейлер', ru: 'Золотых украшений', en: 'Gold ornaments' }, value: '≈ 4 000' }],
    short: {
      kk: 'Есік қорғанынан табылған, киімі мыңдаған алтын әшекеймен көмкерілген жерлеу. Қазақстан археологиясының ең танымал табылымы.',
      ru: 'Погребение из кургана Иссык, одежда которого украшена тысячами золотых бляшек.',
      en: 'A burial from the Issyk kurgan whose clothing was covered with thousands of gold ornaments.',
    },
    history: {
      kk: 'Есік қорғанындағы қазба жұмыстарын К. А. Ақышев басқарған археологтар 1969 жылдың күзінде бастады. Жұмыс келесі жылы жалғасты, сондықтан кей дереккөздер табылған жылды 1970 деп көрсетеді. Қорғанның орталық бөлігі тоналған болып шықты, бірақ бүйір жерлеуден адам сүйегі, қару-жарақ және шамамен төрт мың алтын әшекей табылды. Басының жанында жазуы бар күміс тостаған жатқан. Жерленген адамның жынысы туралы ғалымдар арасында пікірталас бар.',
      ru: 'Раскопки кургана Иссык начали археологи под руководством К. А. Акишева осенью 1969 года и продолжили в следующем году, поэтому ряд источников называет 1970 год. Центральная часть кургана была разграблена, но в боковом погребении нашли останки, вооружение и около четырёх тысяч золотых украшений. Пол погребённого обсуждается учёными.',
      en: 'Archaeologists led by K. A. Akishev began excavating the Issyk kurgan in autumn 1969 and continued the next year, which is why some sources give 1970. The central burial had been robbed, but a side burial held remains, weapons and about four thousand gold ornaments. The sex of the buried person is debated.',
    },
    facts: [
      { kk: 'Қазба 1969 жылы басталып, 1970 жылы жалғасты.', ru: 'Раскопки начаты в 1969 г. и продолжены в 1970 г.', en: 'Excavation began in 1969 and continued in 1970.' },
      { kk: 'Жерлеуде шамамен 4 000 алтын әшекей болған.', ru: 'В погребении было около 4 000 золотых украшений.', en: 'The burial held about 4,000 gold ornaments.' },
      { kk: 'Жанынан жазуы бар күміс тостаған табылды (A02).', ru: 'Рядом найдена серебряная чаша с надписью (A02).', en: 'An inscribed silver cup was found beside it (A02).' },
    ],
    question: { kk: 'Киімдегі белгілерден не білуге болады?', ru: 'Что можно узнать по знакам на одежде?', en: 'What can the signs on the clothing tell us?' },
    audio: {
      kk: 'Мені Есік қорғанынан тапты. Археологтар жерді 1969 жылдың күзінде аша бастады. Киімімде шамамен төрт мың алтын әшекей болды. Басымның жанында жазуы бар күміс тостаған жатты. Мен кім болғанмын? Ғалымдар бұл сұраққа әлі бірауыздан жауап берген жоқ. Соны есте сақтап, мені жақыннан қарап көр.',
      ru: 'Меня нашли в кургане Иссык. Раскопки начались осенью 1969 года. Мою одежду украшали около четырёх тысяч золотых бляшек. Рядом с головой лежала серебряная чаша с надписью. Кем я был? Учёные до сих пор спорят.',
      en: 'I was found in the Issyk kurgan; digging began in autumn 1969. About four thousand gold ornaments covered my clothes, and an inscribed silver cup lay by my head. Who was I? Scholars still debate it.',
    },
    sources: [
      { title: 'Wikipedia — Issyk kurgan', url: 'https://en.wikipedia.org/wiki/Issyk_kurgan', checked: '2026-12-20' },
      { title: 'Kazinform — Золотой человек: тайны главной археологической находки', url: 'https://www.inform.kz/ru/zolotoy-chelovek-tayni-glavnoy-arheologicheskoy-nahodki-kazahstana-f88fa2', checked: '2026-12-20' },
      { title: 'gov.kz — The Golden Warrior of the Kazakh Steppe', url: 'https://www.gov.kz/memleket/entities/mfa-washington/press/article/details/202222', checked: '2026-12-20' },
    ],
    verification: 'partial',
    gaps: ['Қазіргі сақталған музейдің ресми атауы', 'Мерзімі: б.з.д. IV–III ғғ. (Wikipedia) — музей дерегімен салыстыру керек'],
  },
  {
    id: 'A02', hall: 1,
    title: { kk: 'Есік күміс тостағаны', ru: 'Иссыкская серебряная чаша', en: 'Issyk Silver Cup' },
    aliases: ['тостаған', 'чаша', 'cup', 'есік', 'иссык', 'issyk', 'жазу', 'надпись', 'inscription', 'сақ', 'сак'],
    period: { kk: 'б.з.д. IV ғ. шамасы (пікір әртүрлі)', ru: 'ок. IV в. до н. э. (мнения расходятся)', en: 'c. 4th c. BCE (opinions differ)' },
    year: -350, precision: 'century',
    material: { kk: 'Күміс', ru: 'Серебро', en: 'Silver' },
    place: { found: { kk: 'Есік қорғаны, Алматы облысы', ru: 'Курган Иссык, Алматинская область', en: 'Issyk kurgan, Almaty Region' } },
    dims: [],
    short: {
      kk: 'Алтын адамның басының жанынан табылған жазуы бар күміс тостаған. Жазуы әлі түпкілікті оқылмаған.',
      ru: 'Серебряная чаша с надписью, найденная у головы Золотого человека. Надпись окончательно не прочитана.',
      en: 'An inscribed silver cup found by the head of the Golden Man. The inscription is not yet conclusively read.',
    },
    history: {
      kk: 'Тостаған Есік қорғанындағы жерлеуден, жерленген адамның басының жанынан табылды. Оның бетіндегі жазу — Қазақстан аумағындағы ең ерте жазба ескерткіштердің бірі ретінде талқыланады. Ғалымдар оны әртүрлі оқиды: Я. Харматта (1999) хотан-сақ тілі деп болжаған, ал Бонманн және әріптестері (2023) жазуды кушан үлгісіндегі жазуға жақын деп ұсынды. Жазудың мерзімі де дереккөздерде әртүрлі көрсетіледі.',
      ru: 'Чаша найдена в погребении кургана Иссык у головы погребённого. Надпись на ней обсуждается как один из древнейших письменных памятников на территории Казахстана. Я. Харматта (1999) предполагал хотано-сакский язык, а Бонманн и соавторы (2023) связывают письмо с кушанским типом.',
      en: 'The cup lay by the head of the person buried in the Issyk kurgan. Its inscription is discussed as one of the earliest written records in Kazakhstan. Harmatta (1999) tentatively read it as Khotanese Saka; Bonmann et al. (2023) relate the script to a Kushan type.',
    },
    facts: [
      { kk: 'Жазу әлі түпкілікті оқылмаған.', ru: 'Надпись окончательно не дешифрована.', en: 'The inscription is not conclusively deciphered.' },
      { kk: '2023 жылғы зерттеу оны кушан үлгісіндегі жазумен байланыстырады.', ru: 'Исследование 2023 г. связывает её с кушанским письмом.', en: 'A 2023 study links it to a Kushan-type script.' },
    ],
    question: { kk: 'Жазудың қай бөлігі әлі талқыланады?', ru: 'Какая часть надписи ещё обсуждается?', en: 'Which part of the inscription is still debated?' },
    audio: {
      kk: 'Мені Есік қорғанынан, жерленген адамның басының жанынан тапты. Мен — күміс тостағанмын, бетімде жазу бар. Оны Қазақстан жеріндегі ең ерте жазбалардың бірі деп атайды. Бірақ ғалымдар әлі бір шешімге келген жоқ: біреуі хотан-сақ тілі десе, енді біреуі кушан жазуына жақын дейді. Таңбаларыма сен де зер салып көр.',
      ru: 'Меня нашли в Иссыкском кургане, рядом с головой погребённого. Я — серебряная чаша, и на мне есть надпись. Её называют одной из древнейших надписей на земле Казахстана. Но учёные до сих пор спорят: одни видят в ней хотано-сакский язык, другие — письмо, близкое кушанскому. Присмотрись к моим знакам и ты.',
      en: 'I was found in the Issyk kurgan, beside the head of the buried person. I am a silver bowl, and I carry an inscription. It is called one of the earliest inscriptions in Kazakhstan, yet scholars still disagree: some read Khotanese Saka, others see a script close to Kushan writing. Take a close look at my signs yourself.',
    },
    sources: [
      { title: 'Wikipedia — Issyk inscription', url: 'https://en.wikipedia.org/wiki/Issyk_inscription', checked: '2026-12-20' },
      { title: 'Wikipedia — Issyk kurgan', url: 'https://en.wikipedia.org/wiki/Issyk_kurgan', checked: '2026-12-20' },
    ],
    verification: 'partial',
    gaps: ['Өлшемдері', 'Таңбалар саны — дереккөзбен расталмады', 'Музей каталогы сілтемесі'],
  },
  {
    id: 'A03', hall: 1,
    title: { kk: 'Берел қорымы жәдігерлері', ru: 'Находки Берельского могильника', en: 'Finds from the Berel Burial Ground' },
    aliases: ['берел', 'берель', 'berel', 'ат', 'жылқы', 'конь', 'horse', 'алтай', 'altai', 'байрақ', 'штандарт', 'standard', 'қалқан', 'щит', 'shield', 'әбзел'],
    period: { kk: 'б.з.д. IV ғ. (дендрохронология)', ru: 'IV в. до н. э. (дендрохронология)', en: '4th c. BCE (dendrochronology)' },
    year: -350, precision: 'century',
    material: { kk: 'Ағаш, тері, металл (нақтыланады)', ru: 'Дерево, кожа, металл (уточняется)', en: 'Wood, leather, metal (to be confirmed)' },
    place: { found: { kk: 'Берел некрополі, Катонқарағай ауданы, Шығыс Қазақстан', ru: 'Некрополь Берел, Катон-Карагайский район', en: 'Berel necropolis, Katon-Karagay District, East Kazakhstan' } },
    dims: [{ label: { kk: 'Әбзелденген жылқы (№11 оба)', ru: 'Взнузданных коней (курган №11)', en: 'Harnessed horses (kurgan 11)' }, value: '13' }],
    short: {
      kk: 'Мәңгі тоң Берел қорымындағы ағаш пен тері бұйымдарды сақтап қалды. №11 «патшалық» обадан толық әбзелденген 13 жылқы табылды.',
      ru: 'Вечная мерзлота сохранила в Береле изделия из дерева и кожи. В «царском» кургане №11 найдены 13 полностью взнузданных коней.',
      en: 'Permafrost at Berel preserved objects of wood and leather. The “royal” kurgan 11 held 13 fully harnessed horses.',
    },
    history: {
      kk: 'Берел некрополі Шығыс Қазақстан облысы Катонқарағай ауданындағы Берел ауылынан 7 шақырым жерде орналасқан және 70-тен астам құрылыстан тұрады. 1998–1999 жылдары З. Самашев басқарған Қазақстан–Франция экспедициясы №11 обаны зерттеді. Мәңгі тоңның арқасында ағаш, тері сияқты органикалық заттар жақсы сақталған. Обадан толық әбзелденген 13 жылқы табылды. Дендрохронологиялық талдау обаны б.з.д. IV ғасырға жатқызады. Қазақстан Республикасы Ұлттық музейінде Берел қорымынан табылған ағаш байрақ пен ағаш қалқан көрсетіледі; олардың сипаттамасында мерзімі б.з.д. IV–III ғасырлар деп берілген.',
      ru: 'Некрополь Берел находится в 7 км от села Берель Катон-Карагайского района и насчитывает более 70 сооружений. В 1998–1999 гг. казахстанско-французская экспедиция под руководством З. Самашева исследовала курган №11, где благодаря мерзлоте сохранились органические материалы и 13 взнузданных коней. Дендрохронология относит курган к IV в. до н. э. В Национальном музее Республики Казахстан экспонируются деревянный штандарт и деревянный щит из Берельского могильника; в их описании указаны IV–III вв. до н. э.',
      en: 'The Berel necropolis lies 7 km from Berel village in Katon-Karagay District and has more than 70 structures. In 1998–1999 a Kazakh–French expedition led by Z. Samashev excavated kurgan 11, where permafrost preserved organic materials and 13 harnessed horses. Dendrochronology dates it to the 4th c. BCE. The National Museum of the Republic of Kazakhstan displays a wooden standard and a wooden shield from the Berel burial ground, described as 4th–3rd c. BCE.',
    },
    facts: [
      { kk: '№11 обадан 13 әбзелденген жылқы табылды.', ru: 'В кургане №11 найдено 13 взнузданных коней.', en: '13 harnessed horses were found in kurgan 11.' },
      { kk: 'Некропольде 70-тен астам құрылыс бар.', ru: 'В некрополе более 70 сооружений.', en: 'The necropolis has over 70 structures.' },
      { kk: 'Органикалық заттарды мәңгі тоң сақтап қалған.', ru: 'Органику сохранила вечная мерзлота.', en: 'Permafrost preserved the organic materials.' },
      { kk: 'Ұлттық музейде Берелден табылған ағаш байрақ пен қалқан тұр.', ru: 'В Национальном музее хранятся деревянные штандарт и щит из Берела.', en: 'The National Museum shows a wooden standard and shield from Berel.' },
    ],
    question: { kk: 'Жылқы қалай безендірілген?', ru: 'Как был украшен конь?', en: 'How was the horse decorated?' },
    audio: {
      kk: 'Мен — Берел қорымымын. Мұнда жер мәңгі тоңнан жібімейді, сондықтан ағаш пен тері екі мың жылдан астам уақыт сақталды. №11 обадан толық әбзелденген он үш жылқы табылды. Ал Ұлттық музейде менің ағаш байрағым мен қалқаным тұр. Жылқылар қалай безендірілгенін ойлап көр.',
      ru: 'Я — Берельский могильник. Здесь земля скована вечной мерзлотой, поэтому дерево и кожа сохранились больше двух тысяч лет. В кургане №11 нашли тринадцать полностью взнузданных коней. А в Национальном музее стоят мой деревянный штандарт и щит. Подумай, как были украшены кони.',
      en: 'I am the Berel burial ground. Here the ground stays frozen, so wood and leather survived for more than two thousand years. Kurgan 11 held thirteen fully harnessed horses, and the National Museum now shows my wooden standard and shield. Think about how those horses were decorated.',
    },
    sources: [
      { title: 'Qazaq Culture — Berel. Unique necropolis of nomads', url: 'https://qazaqculture.com/en/cultural-objects/8f5b80e7-f902-4890-873b-4ab7ea0c73a9', checked: '2026-12-20' },
      { title: 'КазНУ Хабаршысы — ер-тоқым генезисі (Берел №11 оба)', url: 'https://bulletin-history.kaznu.kz/index.php/1-history/article/download/200/208/411', checked: '2026-12-20' },
      { title: 'Wikimedia Commons — «Байрақ. Ж.с.д. IV–III ғғ.», ҚР Ұлттық музейі', url: 'https://commons.wikimedia.org/wiki/File:%D0%91%D0%B0%D0%B9%D1%80%D0%B0%D2%9B._%D0%96.%D1%81.%D0%B4._IV-III_%D2%93%D2%93.jpg', checked: '2026-12-20' },
    ],
    verification: 'partial',
    gaps: ['Ат әбзелінің ашық лицензиялы фотосы (қазіргі фото — сол қорымның байрағы мен қалқаны)', 'Байрақ пен қалқанның қор нөмірі', 'Материал тізімі'],
  },
  {
    id: 'A04', hall: 1,
    title: { kk: 'Шілікті алтын әшекейлері', ru: 'Золотые украшения Шиликты', en: 'Shilikty Gold Ornaments' },
    aliases: ['шілікті', 'шиликты', 'shilikty', 'тарбағатай', 'тарбагатай', 'алтын', 'золото', 'gold', 'әшекей', 'украшения'],
    period: PENDING_PERIOD,
    year: -700, precision: 'unknown',
    material: { kk: 'Алтын', ru: 'Золото', en: 'Gold' },
    place: { found: { kk: 'Шілікті жазығы, Тарбағатай, Шығыс Қазақстан', ru: 'Шиликтинская долина, Тарбагатай', en: 'Shilikty valley, Tarbagatai, East Kazakhstan' } },
    dims: [],
    short: {
      kk: 'Ә. Төлеубаев басқарған археологтар 2003 жылы Шілікті жазығынан киімі алтынмен безендірілген жерлеу тапты.',
      ru: 'В 2003 году археологи под руководством А. Толеубаева нашли в Шиликтинской долине погребение в одежде с золотом.',
      en: 'In 2003 archaeologists led by A. Toleubayev found a burial with gold-decorated clothing in the Shilikty valley.',
    },
    history: {
      kk: 'Әл-Фараби атындағы ҚазҰУ хабарлауынша, профессор Ә. Төлеубаев басқарған археологтар 2003 жылғы қазба кезінде Шілікті жазығынан киімі алтынмен безендірілген жерлеу тапты. Оны жоғары мәртебелі адамға тиесілі деп санайды. Табылымның мерзімі әртүрлі дереккөздерде әртүрлі көрсетілген, сондықтан ол ғылыми басылыммен салыстырылғанша тексерілуде деп белгіленді.',
      ru: 'По данным КазНУ им. аль-Фараби, в 2003 году археологи под руководством профессора А. Толеубаева нашли в Шиликтинской долине погребение с золотым убранством. Датировка в источниках расходится и уточняется.',
      en: 'According to al-Farabi Kazakh National University, in 2003 archaeologists led by Prof. A. Toleubayev found a gold-adorned burial in the Shilikty valley. Sources disagree on the date, so it is marked as being verified.',
    },
    facts: [
      { kk: 'Табылған жылы — 2003.', ru: 'Год находки — 2003.', en: 'Found in 2003.' },
    ],
    question: { kk: 'Шебер ұсақ пішінді қалай жасаған?', ru: 'Как мастер создавал мелкие формы?', en: 'How did the master make such tiny forms?' },
    audio: {
      kk: 'Мені 2003 жылы Шілікті жазығынан тапты. Профессор Ә. Төлеубаев басқарған археологтар киімі алтынмен безендірілген жерлеуді ашты. Ғалымдар оны жоғары мәртебелі адамға тиесілі деп санайды. Ал менің жасым әлі нақтыланып жатыр: дереккөздер әртүрлі мерзім айтады. Бұл сұрақ әзірге ашық.',
      ru: 'Меня нашли в 2003 году в Шиликтинской долине. Археологи под руководством профессора А. Толеубаева открыли погребение, одежда в котором была украшена золотом. Учёные считают, что оно принадлежало человеку высокого статуса. А мой возраст ещё уточняется: источники называют разные даты. Этот вопрос пока открыт.',
      en: 'I was found in 2003 in the Shilikty valley. Archaeologists led by Professor A. Toleubayev uncovered a burial whose clothing was decorated with gold. Scholars believe it belonged to a person of high status. My age is still being checked, because sources give different dates. That question is still open.',
    },
    sources: [
      { title: 'КазНУ — The Museum of KazNU has a “Golden Man”', url: 'https://farabi.university/news/81841?lang=en', checked: '2026-12-20' },
    ],
    verification: 'partial',
    gaps: ['Мерзімі (дереккөздер қайшы)', 'Әшекей саны', 'Сақталған орны', 'Фотодағы мерзім (VII–VI ғғ.) расталмаған'],
  },

  // ───────────── II ЗАЛ ─────────────
  {
    id: 'A05', hall: 2,
    title: { kk: 'Тайқазан', ru: 'Тайказан', en: 'Taikazan' },
    aliases: ['тайқазан', 'тайказан', 'taikazan', 'taykazan', 'казан', 'қазан', 'cauldron', 'котел', 'котёл', 'түркістан', 'туркестан', 'turkistan', 'қарнақ', 'карнак', 'ясауи', 'ясави', 'yasawi', 'темір', 'тимур', 'timur'],
    period: { kk: '1399 жыл', ru: '1399 год', en: '1399' },
    year: 1399, precision: 'year',
    material: { kk: 'Жеті металдың қорытпасы', ru: 'Сплав семи металлов', en: 'Alloy of seven metals' },
    place: { created: KARNAK, kept: AZRET_KEPT },
    dims: [
      { label: { kk: 'Биіктігі', ru: 'Высота', en: 'Height' }, value: '158,3 см' },
      { label: { kk: 'Ернеу диаметрі', ru: 'Диаметр по венчику', en: 'Rim diameter' }, value: '243,3 см' },
      { label: { kk: 'Салмағы', ru: 'Вес', en: 'Weight' }, value: '≈ 2 т' },
      { label: { kk: 'Сыйымдылығы', ru: 'Вместимость', en: 'Capacity' }, value: '3 000 л' },
    ],
    short: {
      kk: 'Тайқазан 1399 жылы Қарнақта Қожа Ахмет Ясауи кесенесіне арналып құйылған. Ернеуінің диаметрі екі метрден асады, ішіне үш мың литр су сыяды.',
      ru: 'Тайказан отлит в 1399 году в Карнаке для мавзолея Ходжи Ахмеда Ясави. Диаметр венчика больше двух метров, вмещал 3000 литров воды.',
      en: 'The Taikazan was cast in 1399 in Karnak for the Mausoleum of Khoja Ahmed Yasawi. Its rim is over two metres across and it held 3,000 litres of water.',
    },
    history: {
      kk: 'Тайқазан Әмір Темірдің 1399 жылғы 25 маусымдағы бұйрығымен, Түркістаннан 25 шақырым жердегі Қарнақ елдімекенінде жеті металдың қорытпасынан құйылған. Оны Қожа Ахмет Ясауи кесенесіне арнайы жасаған. Шебері — Тебризден шыққан Абд әл-Әзиз ибн Шарафуддин; оның қолтаңбасы қатар тұрған екі картушта сақталған. Қазанның бетінде үш жазу белдеуі бар. Жоғарғы белдеуде Құранның 9-сүресінен үзінді, хадис, билеушінің есімі мен жасалған күні жазылған. Екінші белдеу он томпақ пен ілмектегі он үлкен тұтқа арқылы жиырма картушқа бөлінген. Үшінші белдеуде Алланың құдіреті туралы араб жазуы 22 рет қайталанады. Бір кезде қазанға тәтті су құйылып, жұма намазынан кейін жамағатқа таратылған.',
      ru: 'Тайказан отлит по приказу Тимура от 25 июня 1399 года в селении Карнак, в 25 км от Туркестана, из сплава семи металлов, специально для мавзолея Ходжи Ахмеда Ясави. Мастер — Абд аль-Азиз ибн Шарафуддин из Тебриза; его подпись находится в двух соседних картушах. На котле три пояса надписей: в верхнем — отрывок из 9-й суры Корана, хадис, имя правителя и дата; второй разделён десятью выступами и десятью большими ручками на двадцать картушей; в третьем 22 раза повторена арабская надпись о могуществе Бога. Когда-то в котёл наливали подслащённую воду и раздавали её после пятничной молитвы.',
      en: 'The Taikazan was cast by order of Timur dated 25 June 1399 in the village of Karnak, 25 km from Turkistan, from an alloy of seven metals, specifically for the Mausoleum of Khoja Ahmed Yasawi. The master was Abd al-Aziz ibn Sharafuddin of Tabriz, whose signature sits in two adjacent cartouches. Three bands of inscriptions run around it: the upper one holds a passage from Sura 9 of the Quran, a hadith, the ruler’s name and the date; the second is divided into twenty cartouches by ten knobs and ten large handles; the third repeats an Arabic inscription on the power of God 22 times. Sweetened water was once poured into it and shared out after Friday prayer.',
    },
    facts: [
      { kk: 'Шебері — Тебриздік Абд әл-Әзиз ибн Шарафуддин.', ru: 'Мастер — Абд аль-Азиз ибн Шарафуддин из Тебриза.', en: 'Master: Abd al-Aziz ibn Sharafuddin of Tabriz.' },
      { kk: 'Бетінде үш жазу белдеуі бар; бір жазу 22 рет қайталанады.', ru: 'Три пояса надписей; одна повторена 22 раза.', en: 'Three inscription bands; one phrase repeats 22 times.' },
      { kk: 'Жұма намазынан кейін одан тәтті су таратылған.', ru: 'После пятничной молитвы из него раздавали сладкую воду.', en: 'Sweetened water from it was shared after Friday prayer.' },
    ],
    question: { kk: 'Үлкен қазан не үшін қажет болған?', ru: 'Зачем был нужен такой большой котёл?', en: 'Why was such a large cauldron needed?' },
    audio: {
      kk: 'Мен — Тайқазанмын. Мені 1399 жылы Қарнақта құйды. Әмір Темір мені Қожа Ахмет Ясауи кесенесіне арнап жасатты. Кең ернеуіме назар аударшы: оның диаметрі екі метрден асады. Салмағым шамамен екі тонна, ішіме үш мың литр су сыяды. Бір кезде жұма намазынан кейін жамағатқа мендегі тәтті судан таратқан. Ал енді бетімдегі үш жазу белдеуін жақыннан қарап көр.',
      ru: 'Я — Тайказан. Меня отлили в 1399 году в Карнаке по приказу Тимура для мавзолея Ходжи Ахмеда Ясави. Мой венчик больше двух метров в диаметре, вешу я около двух тонн и вмещаю три тысячи литров воды. Когда-то после пятничной молитвы из меня раздавали сладкую воду. Посмотри на три пояса надписей на мне.',
      en: 'I am the Taikazan. I was cast in 1399 in Karnak by order of Timur for the Mausoleum of Khoja Ahmed Yasawi. My rim is over two metres across, I weigh about two tonnes and hold three thousand litres. Sweetened water was once shared from me after Friday prayer. Look closely at my three bands of inscriptions.',
    },
    sources: [AZRET.taykazan],
    verification: 'verified',
    gaps: ['Аудио жазба (HUMAN_INPUT)'],
  },
  {
    id: 'A06', hall: 2,
    title: { kk: 'Шырағдандар', ru: 'Светильники (шырагданы)', en: 'Bronze Candlesticks' },
    aliases: ['шырағдан', 'шыраган', 'светильник', 'подсвечник', 'candlestick', 'қола', 'бронза', 'bronze', 'исфахан', 'isfahan', 'түркістан', 'туркестан', 'ясауи', 'ясави'],
    period: { kk: '1397 жыл', ru: '1397 год', en: '1397' },
    year: 1397, precision: 'year',
    material: { kk: 'Қола; алтын-күміс жалатылған жазулар', ru: 'Бронза; надписи с золотой и серебряной инкрустацией', en: 'Bronze; gold- and silver-inlaid inscriptions' },
    place: {
      created: { kk: 'Исфахандық шебердің туындысы', ru: 'Работа мастера из Исфахана', en: 'Work of a master from Isfahan' },
      kept: { kk: 'Екеуі және үшіншісінің төменгі бөлігі 1935 ж. Эрмитажға жіберілген; 1905 ж. ұрланған бөлшектер — Луврда', ru: 'Два и нижняя часть третьего отправлены в Эрмитаж (1935); похищенные в 1905 г. детали — в Лувре', en: 'Two and the base of a third sent to the Hermitage (1935); parts stolen in 1905 are in the Louvre' },
    },
    dims: [
      { label: { kk: 'Жалпақ тұғырлы шырағдан', ru: 'Светильник на широком основании', en: 'Flat-base candlestick' }, value: '86 × 58 см' },
      { label: { kk: 'Қола шырағдан', ru: 'Бронзовый светильник', en: 'Bronze candlestick' }, value: '76 × 52 см' },
      { label: { kk: 'Қола шырағдан', ru: 'Бронзовый светильник', en: 'Bronze candlestick' }, value: '63 × 52 см' },
      { label: { kk: 'Цилиндр пішінді', ru: 'Цилиндрический', en: 'Cylindrical' }, value: '68 × 21 см' },
    ],
    short: {
      kk: 'Әмір Темірдің тапсырысымен 1397 жылы 17 маусымда исфахандық шебер Из ад-Дин бин Тадж ад-Дин жасаған қола шырағдандар.',
      ru: 'Бронзовые светильники, созданные 17 июня 1397 года по заказу Тимура мастером Изз ад-Дином ибн Тадж ад-Дином из Исфахана.',
      en: 'Bronze candlesticks made on 17 June 1397 for Timur by Izz ad-Din ibn Taj ad-Din, a master from Isfahan.',
    },
    history: {
      kk: 'Қожа Ахмет Ясауи кесенесіне сыйға тартылған қола шырағдандар — XIV ғасырдан сақталған құнды жәдігерлер. XX ғасырдың басында кесенеде алты шырағдан сақталған. Оларды Әмір Темірдің тапсырысымен 1397 жылы 17 маусымда исфахандық шебер Из ад-Дин бин Тадж ад-Дин жасаған. Бетіндегі алтын-күміс жалатылған жазулар мен нәзік өсімдік өрнектері шебердің жоғары шеберлігін көрсетеді. 1905 жылы кесене ішінен бір шырағданның бөлшектері ұрланып, қазір Париждегі Лувр музейінде сақтаулы. 1935 жылы екі шырағдан мен үшіншісінің төменгі бөлігі Ленинградтағы Мемлекеттік Эрмитажға жіберілген.',
      ru: 'Бронзовые светильники, подаренные мавзолею Ходжи Ахмеда Ясави, — ценные реликвии XIV века. В начале XX века в мавзолее хранилось шесть светильников, созданных по заказу Тимура 17 июня 1397 года исфаханским мастером Изз ад-Дином ибн Тадж ад-Дином. Надписи покрыты золотом и серебром, поверхность украшена растительным орнаментом. В 1905 году детали одного светильника были похищены и сейчас хранятся в Лувре. В 1935 году два светильника и нижняя часть третьего отправлены в Эрмитаж.',
      en: 'The bronze candlesticks donated to the Mausoleum of Khoja Ahmed Yasawi are treasured 14th-century relics. In the early 20th century six were kept there, made for Timur on 17 June 1397 by Izz ad-Din ibn Taj ad-Din of Isfahan. Their inscriptions are inlaid with gold and silver amid fine plant ornament. In 1905 parts of one were stolen and are now in the Louvre, Paris. In 1935 two candlesticks and the base of a third were sent to the State Hermitage in Leningrad.',
    },
    facts: [
      { kk: 'XX ғасыр басында кесенеде 6 шырағдан болған.', ru: 'В начале XX века в мавзолее было 6 светильников.', en: 'Six candlesticks were in the mausoleum in the early 20th century.' },
      { kk: '1905 жылы ұрланған бөлшектер қазір Луврда.', ru: 'Похищенные в 1905 г. детали сейчас в Лувре.', en: 'Parts stolen in 1905 are now in the Louvre.' },
      { kk: '1935 жылы екеуі Эрмитажға жіберілген.', ru: 'В 1935 г. два отправлены в Эрмитаж.', en: 'Two were sent to the Hermitage in 1935.' },
    ],
    question: { kk: 'Жарық көзі қалай көркемделген?', ru: 'Как был украшен источник света?', en: 'How was the light source decorated?' },
    audio: {
      kk: 'Біз — қола шырағдандармыз. Бізді 1397 жылы 17 маусымда исфахандық шебер Из ад-Дин бин Тадж ад-Дин Әмір Темірдің тапсырысымен жасады. Бетімізге қара: жазулар алтын мен күміспен жалатылған, айналасын нәзік өсімдік өрнегі көмкерген. Бір кезде кесенеде алтауымыз тұрдық. Бір бауырымыздың бөлшектері бүгін Париждегі Луврда, екеуіміз Эрмитажға жол тарттық.',
      ru: 'Мы — бронзовые светильники. Нас создал 17 июня 1397 года мастер Изз ад-Дин ибн Тадж ад-Дин из Исфахана по заказу Тимура. Наши надписи покрыты золотом и серебром. Когда-то нас было шестеро; детали одного сейчас в Лувре, двое уехали в Эрмитаж.',
      en: 'We are the bronze candlesticks, made on 17 June 1397 by Izz ad-Din ibn Taj ad-Din of Isfahan for Timur. Our inscriptions are inlaid with gold and silver. Once six of us stood here; parts of one are now in the Louvre, and two went to the Hermitage.',
    },
    sources: [AZRET.shyragdan],
    verification: 'verified',
    gaps: ['Қалған шырағдандардың қазір қай жерде сақталатыны (дереккөзде жоқ)', 'Төрт өлшемнің алты шырағданмен байланысы'],
  },
  {
    id: 'A07', hall: 2,
    title: { kk: 'Қақпа және Қапсырма есіктері', ru: 'Двери «Какпа» и «Капсырма»', en: 'The Qaqpa and Qapsyrma Doors' },
    aliases: ['қақпа', 'какпа', 'qaqpa', 'қапсырма', 'капсырма', 'qapsyrma', 'есік', 'дверь', 'door', 'ясауи', 'ясави', 'түркістан', 'туркестан'],
    period: { kk: 'XIV ғасыр', ru: 'XIV век', en: '14th century' },
    year: 1390, precision: 'century',
    material: { kk: 'Қола алқалар мен тақташалар (есіктің негізгі материалы дереккөзде көрсетілмеген)', ru: 'Бронзовые накладки и пластины (основной материал двери в источнике не указан)', en: 'Bronze plaques and plates (the door’s main material is not stated in the source)' },
    place: { kept: { kk: 'Қожа Ахмет Ясауи кесенесі, Жамағатхана (Қазандық) кіреберісі', ru: 'Мавзолей Ходжи Ахмеда Ясави, вход в Джамаатхану (Казандык)', en: 'Mausoleum of Khoja Ahmed Yasawi, entrance to the Jamaatkhana (Kazandyk)' } },
    dims: [{ label: { kk: '«Қақпа» есігі', ru: 'Дверь «Какпа»', en: '“Qaqpa” door' }, value: '3,7 × 2,1 м' }],
    short: {
      kk: 'Кесенеде XIV ғасырдан екі есік сақталған. Негізгі «Қақпа» есігі Жамағатханаға (Қазандыққа) апарады.',
      ru: 'В мавзолее сохранились две двери XIV века. Главная — «Какпа» — ведёт в Джамаатхану (Казандык).',
      en: 'Two 14th-century doors survive in the mausoleum. The main “Qaqpa” door leads into the Jamaatkhana (Kazandyk).',
    },
    history: {
      kk: 'Қожа Ахмет Ясауи кесенесінде XIV ғасырдан «Қақпа» және «Қапсырма» деп аталатын екі есік сақталған. Көлемі 3,7 × 2,1 метр болатын негізгі есік Жамағатхана (Қазандық) бөлмесіне кіреді. Есіктің сыртқы беті бедерлі белдеумен үш бөлікке бөлінген. Екі қола алқа мен тік төртбұрышты тақташаларда хадис, Сағдидің «Гүлстан» дастанынан үзінді және шебердің есімі жазылған. Есіктің ортасына қағуға арналған балғаша бекітілген. «Қапсырма» есігі туралы толық мәлімет музей материалында берілмеген.',
      ru: 'В мавзолее Ходжи Ахмеда Ясави сохранились две двери XIV века — «Какпа» и «Капсырма». Главная дверь размером 3,7 × 2,1 м ведёт в Джамаатхану (Казандык). Её поверхность разделена рельефным поясом на три части. На двух бронзовых накладках и пластинах — хадис, отрывок из «Гулистана» Саади и имя мастера. В центре закреплён молоточек для стука.',
      en: 'Two 14th-century doors, “Qaqpa” and “Qapsyrma”, survive in the Mausoleum of Khoja Ahmed Yasawi. The main door, 3.7 × 2.1 m, leads into the Jamaatkhana (Kazandyk). A raised band divides its surface into three parts. Two bronze plaques and plates bear a hadith, a passage from Saadi’s Gulistan and the master’s name. A knocker is fixed at the centre.',
    },
    facts: [
      { kk: 'Негізгі есіктің көлемі — 3,7 × 2,1 метр.', ru: 'Размер главной двери — 3,7 × 2,1 м.', en: 'The main door measures 3.7 × 2.1 m.' },
      { kk: 'Тақташаларда Сағдидің «Гүлстанынан» үзінді бар.', ru: 'На пластинах — отрывок из «Гулистана» Саади.', en: 'The plates carry a passage from Saadi’s Gulistan.' },
      { kk: 'Есіктің ортасында қағуға арналған балғаша бар.', ru: 'В центре двери — молоточек для стука.', en: 'A knocker hangs at the centre of the door.' },
    ],
    question: { kk: 'Есік бетіндегі жазулар қалай орналасқан?', ru: 'Как расположены надписи на двери?', en: 'How are the inscriptions arranged on the door?' },
    audio: {
      kk: 'Мен — кесененің «Қақпа» есігімін. Биіктігім 3,7 метр, енім 2,1 метр. Мен Жамағатхана бөлмесіне апарамын. Бетімді бедерлі белдеу үш бөлікке бөледі. Қола тақташаларымда хадис, Сағдидің «Гүлстанынан» үзінді және мені жасаған шебердің есімі жазылған. Ортамдағы балғашаны көрдің бе? Ол — есік қағуға арналған.',
      ru: 'Я — дверь «Какпа». Моя высота 3,7 метра, ширина 2,1 метра, я веду в Джамаатхану. На моих бронзовых пластинах — хадис, строки из «Гулистана» Саади и имя мастера. Видишь молоточек в центре? Им стучали в дверь.',
      en: 'I am the Qaqpa door: 3.7 metres high and 2.1 wide, leading into the Jamaatkhana. My bronze plates carry a hadith, lines from Saadi’s Gulistan and my maker’s name. See the knocker in my centre?',
    },
    sources: [AZRET.doors],
    verification: 'partial',
    gaps: ['«Қапсырма» есігінің өлшемі мен сипаттамасы', 'Есіктің негізгі материалы', 'Шебердің есімі (дереккөзде аталмаған)', '1871–1872 жылғы фотодағы есік «Қақпа» ма — тексерілуде'],
  },
  {
    id: 'A08', hall: 2,
    title: { kk: 'Лауха', ru: 'Лауха', en: 'Laukha' },
    aliases: ['лауха', 'laukha', 'lauha', 'ту', 'туы', 'знамя', 'banner', 'қола', 'бронза', 'bronze', 'ясауи', 'ясави', 'темір', 'тимур'],
    period: { kk: 'XIV ғасыр', ru: 'XIV век', en: '14th century' },
    year: 1395, precision: 'century',
    material: { kk: 'Қола', ru: 'Бронза', en: 'Bronze' },
    place: { kept: AZRET_KEPT },
    dims: [
      { label: { kk: 'Биіктігі', ru: 'Высота', en: 'Height' }, value: '96,7 см' },
      { label: { kk: 'Салмағы', ru: 'Вес', en: 'Weight' }, value: '5 кг' },
      { label: { kk: 'Сабымен бірге ұзындығы', ru: 'Длина с древком', en: 'Length with pole' }, value: '> 8 м' },
    ],
    short: {
      kk: 'Қожа Ахмет Ясауи ханакасы туының қола ұшы. Кесененің құнды жәдігерлерінің бірі.',
      ru: 'Бронзовое навершие знамени ханаки Ходжи Ахмеда Ясави — одна из ценных реликвий мавзолея.',
      en: 'The bronze finial of the banner of Khoja Ahmed Yasawi’s khanqah, one of the mausoleum’s treasured relics.',
    },
    history: {
      kk: '«Лауха» — Қожа Ахмет Ясауи ханакасы туының XIV ғасырдағы қола ұшы. Биіктігі 96,7 см, салмағы 5 кг, ал сабымен бірге ұзындығы 8 метрден асады. Ол екі бөліктен тұрады. Жоғарғы бөлігі жалпақ, жапырақ пішінді, оған ойылып және өрнектеліп жазулар түсірілген. Төменгі бөлігі конус пішінді: онда екі шар тәрізді томпақ пен тоғыз сәндік белдеу бар, белдеудің біреуінде жазу бар. Тұғырындағы жазуда Әмір Темір Көрегеннің есімі аталады.',
      ru: '«Лауха» — бронзовое навершие знамени ханаки Ходжи Ахмеда Ясави XIV века высотой 96,7 см и весом 5 кг; вместе с древком длина более 8 м. Верхняя часть — плоская, в форме листа, с резными и гравированными надписями. Нижняя — коническая, с двумя шаровидными выступами и девятью поясами, на одном из которых надпись. В надписи у основания названо имя Амира Тимура Курагана.',
      en: 'The “Laukha” is the 14th-century bronze finial of the banner of Khoja Ahmed Yasawi’s khanqah: 96.7 cm high, 5 kg, and over 8 m long with its pole. The flat, leaf-shaped upper part bears carved and engraved inscriptions; the conical lower part has two spherical knobs and nine decorative bands, one inscribed. The inscription at the base names Amir Timur Kuragan.',
    },
    facts: [
      { kk: 'Сабымен бірге ұзындығы 8 метрден асады.', ru: 'С древком — длиннее 8 метров.', en: 'With its pole it is over 8 metres long.' },
      { kk: 'Төменгі бөлігінде тоғыз сәндік белдеу бар.', ru: 'На нижней части девять декоративных поясов.', en: 'The lower part has nine decorative bands.' },
      { kk: 'Тұғыр жазуында Әмір Темір Көрегеннің есімі бар.', ru: 'В надписи у основания — имя Амира Тимура Курагана.', en: 'The base inscription names Amir Timur Kuragan.' },
    ],
    question: { kk: 'Ту ұшының пішіні нені еске салады?', ru: 'Что напоминает форма навершия?', en: 'What does the finial’s shape remind you of?' },
    audio: {
      kk: 'Мен — Лауха, ханака туының қола ұшымын. Биіктігім 96,7 сантиметр, салмағым бес келі. Сабыммен бірге ұзындығым сегіз метрден асады. Жоғарғы бөлігім жапырақ пішінді, бетіне жазулар ойылған. Төменгі бөлігімде тоғыз белдеу бар. Тұғырымдағы жазудан Әмір Темірдің есімін оқуға болады.',
      ru: 'Я — Лауха, бронзовое навершие знамени ханаки. Моя высота 96,7 сантиметра, вес пять килограммов, а с древком я длиннее восьми метров. Верх у меня в форме листа, внизу девять поясов, а у основания — имя Амира Тимура.',
      en: 'I am the Laukha, the bronze top of the khanqah banner: 96.7 cm high, five kilograms, over eight metres with my pole. My upper part is leaf-shaped; my base bears the name of Amir Timur.',
    },
    sources: [AZRET.laukha],
    verification: 'verified',
    gaps: ['Жасалған орны мен шебері (дереккөзде жоқ)', 'Түпнұсқаның өз фотосы (қазіргісі — көрмедегі көшірмесі; сипаттамада материалы «латунь»)'],
  },

  // ───────────── III ЗАЛ ─────────────
  {
    id: 'A09', hall: 3,
    title: { kk: 'Домбыра', ru: 'Домбра', en: 'Dombyra' },
    aliases: ['домбыра', 'домбра', 'dombyra', 'dombra', 'музыка', 'music', 'аспап', 'инструмент', 'instrument', 'стокгольм', 'stockholm'],
    period: { kk: 'Жасалған уақыты көрсетілмеген', ru: 'Время создания не указано', en: 'Date not recorded' },
    year: 1900, precision: 'unknown',
    material: EMPTY,
    place: { kept: { kk: 'Швеция сахна өнері музейі (Scenkonstmuseet), Стокгольм', ru: 'Шведский музей исполнительских искусств (Scenkonstmuseet), Стокгольм', en: 'Swedish Museum of Performing Arts (Scenkonstmuseet), Stockholm' } },
    dims: [{ label: { kk: 'Қор нөмірі', ru: 'Инвентарный номер', en: 'Inventory number' }, value: 'M1724' }],
    short: {
      kk: 'Швеция сахна өнері музейінің қорындағы M1724 нөмірлі домбыра. Музей деректері бойынша жасаушысы белгісіз.',
      ru: 'Домбра из собрания Шведского музея исполнительских искусств, инв. № M1724. Мастер, по данным музея, неизвестен.',
      en: 'A dombyra in the Swedish Museum of Performing Arts, inventory no. M1724. According to the museum, its maker is unknown.',
    },
    history: {
      kk: 'Бұл — нақты музей үлгісі: Швеция сахна өнері музейі (Scenkonstmuseet) қорында M1724 нөмірімен тіркелген домбыра. Суретін музей Wikimedia Sverige жобасы арқылы ашық лицензиямен жариялаған. Музей жазбасында жасаушысы «белгісіз» деп көрсетілген, ал жасалған уақыты мен жері жазылмаған. Сондықтан ол мәліметтер «тексерілуде» бөлімінде тұр.',
      ru: 'Это конкретный музейный образец: домбра из собрания Шведского музея исполнительских искусств под номером M1724. Фото опубликовано музеем под открытой лицензией в проекте Wikimedia Sverige. Мастер указан как неизвестный, время и место создания не записаны.',
      en: 'This is a specific museum specimen: a dombyra registered as M1724 in the Swedish Museum of Performing Arts. The museum released the photo under an open licence through Wikimedia Sverige. Its maker is recorded as unknown; the date and place of making are not recorded.',
    },
    facts: [
      { kk: 'Музей қорындағы нөмірі — M1724.', ru: 'Инвентарный номер — M1724.', en: 'Inventory number M1724.' },
      { kk: 'Музей деректері бойынша жасаушысы белгісіз.', ru: 'Мастер, по данным музея, неизвестен.', en: 'The museum records its maker as unknown.' },
    ],
    question: { kk: 'Бұл үлгінің құрылысы қандай?', ru: 'Как устроен этот образец?', en: 'How is this instrument built?' },
    audio: {
      kk: 'Мен — домбырамын. Швеция сахна өнері музейінің қорында M1724 нөмірімен тұрмын. Мені кім жасағанын музей де білмейді: жазбада «белгісіз» деп тұр. Қашан және қайда жасалғаным да жазылмаған. Бірақ суретім ашық лицензиямен жарияланған, сондықтан мені кез келген адам көре алады.',
      ru: 'Я — домбра. Я хранюсь в Шведском музее исполнительских искусств под номером M1724. Кто меня сделал, музей не знает: в записи сказано «неизвестен». Когда и где я появилась, тоже не записано. Но мой снимок опубликован под открытой лицензией, и увидеть меня может каждый.',
      en: 'I am a dombyra, kept in the Swedish Museum of Performing Arts as number M1724. Even the museum does not know who made me: the record says “unknown”. When and where I was made is not recorded either. But my photograph is published under an open licence, so anyone can see me.',
    },
    sources: [{ title: 'Wikimedia Commons — Dombra, Scenkonstmuseet M1724', url: 'https://commons.wikimedia.org/wiki/File:Dombra_-_SMV_-_M1724_01_02.tif', checked: '2026-12-20' }],
    verification: 'partial',
    gaps: ['Жасалған уақыты мен жері', 'Материалы мен өлшемі'],
  },
  {
    id: 'A10', hall: 3,
    title: { kk: 'Қобыз', ru: 'Кобыз', en: 'Kobyz' },
    aliases: ['қобыз', 'кобыз', 'kobyz', 'qobyz', 'музыка', 'music', 'аспап', 'инструмент', 'instrument', 'гиме', 'guimet', 'париж', 'алматы', 'almaty'],
    period: { kk: '1980 жыл', ru: '1980 год', en: '1980' },
    year: 1980, precision: 'year',
    material: { kk: 'Ағаш, сүйек, металл', ru: 'Дерево, кость, металл', en: 'Wood, bone, metal' },
    place: {
      created: { kk: 'Алматы (музей этикеткасы бойынша)', ru: 'Алматы (по этикетке музея)', en: 'Almaty (per the museum label)' },
      kept: { kk: 'Гиме музейі (Musée Guimet), Париж', ru: 'Музей Гиме (Musée Guimet), Париж', en: 'Musée Guimet, Paris' },
    },
    dims: [],
    short: {
      kk: 'Париждегі Гиме музейінде көрсетілген қобыз. Этикеткасы бойынша оны 1980 жылы Алматыда шебер Louldavaev жасаған.',
      ru: 'Кобыз из экспозиции парижского музея Гиме. По этикетке, его сделал мастер Louldavaev в Алматы в 1980 году.',
      en: 'A kobyz on display at the Musée Guimet in Paris. According to its label, master Louldavaev made it in Almaty in 1980.',
    },
    history: {
      kk: 'Бұл — нақты музей үлгісі. Париждегі Гиме музейінің этикеткасында қобызды 1980 жылы Алматыда шебер Louldavaev жасағаны, ал материалы ағаш, сүйек және металл екені жазылған. Шебердің есімі этикеткада латын әрпімен берілген, оның қазақша жазылуы әлі нақтыланбаған.',
      ru: 'Это конкретный музейный образец. На этикетке музея Гиме указано, что кобыз сделан мастером Louldavaev в Алматы в 1980 году из дерева, кости и металла. Написание имени мастера на казахском уточняется.',
      en: 'This is a specific museum specimen. The Musée Guimet label states that master Louldavaev made the kobyz in Almaty in 1980 from wood, bone and metal. The Kazakh spelling of the maker’s name is still being checked.',
    },
    facts: [
      { kk: 'Этикетка бойынша жасалған жылы — 1980.', ru: 'Год изготовления по этикетке — 1980.', en: 'Made in 1980, according to the label.' },
      { kk: 'Материалы — ағаш, сүйек және металл.', ru: 'Материалы — дерево, кость и металл.', en: 'Materials: wood, bone and metal.' },
    ],
    question: { kk: 'Қай бөлігі дыбысқа әсер етеді?', ru: 'Какая часть влияет на звук?', en: 'Which part shapes the sound?' },
    audio: {
      kk: 'Мен — қобызбын. Мені 1980 жылы Алматыда шебер жасады, этикеткада оның есімі латын әрпімен жазылған. Мен ағаштан, сүйектен және металдан жасалғанмын. Қазір Париждегі Гиме музейінде тұрмын. Қай бөлігім дыбысқа әсер ететінін ойлап көр.',
      ru: 'Я — кобыз. Меня сделал мастер в Алматы в 1980 году; на этикетке его имя написано латиницей. Я сделан из дерева, кости и металла. Сейчас я нахожусь в музее Гиме в Париже. Подумай, какая моя часть влияет на звук.',
      en: 'I am a kobyz. A master made me in Almaty in 1980; the label gives his name in Latin letters. I am made of wood, bone and metal, and today I stand in the Musée Guimet in Paris. Think about which part of me shapes the sound.',
    },
    sources: [{ title: 'Wikimedia Commons — Kobyz (musée Guimet), фото: J.-P. Dalbéra', url: 'https://commons.wikimedia.org/wiki/File:Kobyz_(mus%C3%A9e_Guimet)_(5365308326).jpg', checked: '2026-12-20' }],
    verification: 'partial',
    gaps: ['Шебер есімінің қазақша жазылуы', 'Өлшемдері'],
  },
  {
    id: 'A11', hall: 3,
    title: { kk: 'Сәукеле', ru: 'Саукеле', en: 'Saukele' },
    aliases: ['сәукеле', 'саукеле', 'saukele', 'киім', 'одежда', 'clothing', 'әшекей', 'қалыңдық', 'невеста', 'bride', 'той', 'свадьба', 'wedding'],
    period: { kk: '1870–1886 жылдардағы фото', ru: 'Фото 1870–1886 гг.', en: 'Photograph, 1870–1886' },
    year: 1878, precision: 'century',
    material: EMPTY,
    place: { kept: { kk: 'АҚШ Конгресс кітапханасы (фото)', ru: 'Библиотека Конгресса США (фото)', en: 'Library of Congress, USA (photograph)' } },
    dims: [],
    short: {
      kk: 'Сол жақтағы қалыңдықтың басында — сәукеле. Бұл фото 1870–1886 жылдары түсірілген, АҚШ Конгресс кітапханасында сақтаулы.',
      ru: 'На невесте слева — саукеле. Снимок сделан в 1870–1886 гг. и хранится в Библиотеке Конгресса США.',
      en: 'The bride on the left wears a saukele. The photograph dates from 1870–1886 and is held by the Library of Congress.',
    },
    history: {
      kk: 'Фото АҚШ Конгресс кітапханасының баспа және фото бөлімінде ppmsc 01427 нөмірімен сақталған. Каталог жазбасында суретте екі қазақ әйелі бейнеленгені, ал сол жақтағы қалыңдықтың басында сәукеле бар екені көрсетілген. Түсірілген уақыты 1870–1886 жылдар аралығы деп берілген, фотографы белгісіз. Сәукеленің нақты музей үлгісі, материалы мен өлшемі әлі іріктелуде.',
      ru: 'Снимок хранится в отделе эстампов и фотографий Библиотеки Конгресса США под номером ppmsc 01427. В каталожной записи указано, что на фото две казахские женщины, а на невесте слева — саукеле. Датировка — между 1870 и 1886 гг., фотограф неизвестен. Конкретный музейный образец саукеле, его материалы и размеры ещё подбираются.',
      en: 'The photograph is held by the Library of Congress Prints and Photographs Division as ppmsc 01427. Its catalogue record says it shows two Kazakh women, the bride on the left wearing a saukele. It is dated between 1870 and 1886; the photographer is unknown. A specific museum specimen of a saukele, with its materials and dimensions, is still being selected.',
    },
    facts: [
      { kk: 'Каталогтағы нөмірі — ppmsc 01427.', ru: 'Номер в каталоге — ppmsc 01427.', en: 'Catalogue number: ppmsc 01427.' },
      { kk: 'Сәукеле киген — сол жақтағы қалыңдық.', ru: 'Саукеле надето на невесте слева.', en: 'The bride on the left wears the saukele.' },
      { kk: 'Фотографы белгісіз.', ru: 'Фотограф неизвестен.', en: 'The photographer is unknown.' },
    ],
    question: { kk: 'Материал мен өрнектен не байқаймыз?', ru: 'Что видно в материале и орнаменте?', en: 'What do material and ornament reveal?' },
    audio: {
      kk: 'Мен — сәукелемін. Сол жақта отырған қалыңдықтың басындамын. Бұл фотоны 1870 бен 1886 жылдар аралығында түсірген, бірақ фотографтың аты белгісіз. Қазір сурет АҚШ Конгресс кітапханасында сақтаулы. Мені жақыннан қарап, биіктігім мен өрнегіме назар аудар.',
      ru: 'Я — саукеле. Я на голове невесты, которая сидит слева. Снимок сделан между 1870 и 1886 годами, имя фотографа неизвестно. Сейчас он хранится в Библиотеке Конгресса США. Рассмотри меня поближе: обрати внимание на мою высоту и орнамент.',
      en: 'I am a saukele, on the head of the bride sitting on the left. This photograph was taken between 1870 and 1886; the photographer’s name is unknown. Today it is kept at the Library of Congress. Look closely at my height and my ornament.',
    },
    sources: [
      { title: 'Library of Congress — Two Kazakh women; the bride is wearing a saukele hat (ppmsc 01427)', url: 'https://www.loc.gov/pictures/resource/ppmsc.01427/', checked: '2026-12-20' },
      { title: 'Wikimedia Commons — Two Kazakh women - the bride is wearing a saukele hat', url: 'https://commons.wikimedia.org/wiki/File:Two_Kazakh_women_-_the_bride_is_wearing_a_saukele_hat.tif', checked: '2026-12-20' },
    ],
    verification: 'partial',
    gaps: ['Сәукеленің нақты музей үлгісі және қор нөмірі', 'Материалы мен өлшемі', 'Күнін Конгресс кітапханасы бетімен тікелей салыстыру'],
  },
  {
    id: 'A12', hall: 3,
    title: { kk: 'Сауыт-сайман', ru: 'Доспехи', en: 'Armour' },
    aliases: ['сауыт', 'сайман', 'доспех', 'armour', 'armor', 'әскер', 'военный', 'бек сауыт', 'кольчуга', 'chain mail', 'дулыға', 'дуылға', 'шлем', 'helmet'],
    period: { kk: 'XVII–XVIII ғасырлар', ru: 'XVII–XVIII века', en: '17th–18th centuries' },
    year: 1650, precision: 'century',
    material: { kk: 'Болат (бек сауыт)', ru: 'Сталь (кольчуга)', en: 'Steel (mail armour)' },
    place: {
      created: { kk: 'Оңтүстік Қазақстан (бек сауыт)', ru: 'Южный Казахстан (кольчуга)', en: 'Southern Kazakhstan (mail armour)' },
      kept: { kk: 'Қазақстан Республикасы Ұлттық музейі, Астана', ru: 'Национальный музей Республики Казахстан, Астана', en: 'National Museum of the Republic of Kazakhstan, Astana' },
    },
    dims: [],
    short: {
      kk: 'Қазақстан Республикасы Ұлттық музейіндегі XVII ғасырдың бек сауыты мен XVIII ғасырдың дулығасы.',
      ru: 'Кольчуга XVII века и шлем XVIII века из Национального музея Республики Казахстан.',
      en: 'A 17th-century mail armour and an 18th-century helmet in the National Museum of the Republic of Kazakhstan.',
    },
    history: {
      kk: 'Екі бұйым да Қазақстан Республикасы Ұлттық музейінің экспозициясында тұр. Сипаттамасы бойынша бек сауыт XVII ғасырда Оңтүстік Қазақстанда болаттан жасалған; оны жасауда құю, соғу және дәнекерлеу тәсілдері қолданылған. Дулыға XVIII ғасырға жатады. Екі фотоны да 2012 жылы Muzaffar Turgunov түсіріп, CC0 лицензиясымен жариялаған.',
      ru: 'Оба предмета экспонируются в Национальном музее Республики Казахстан. Согласно описанию, кольчуга изготовлена из стали в XVII веке в Южном Казахстане с применением литья, ковки и пайки. Шлем относится к XVIII веку. Оба снимка сделал в 2012 году Muzaffar Turgunov и опубликовал под лицензией CC0.',
      en: 'Both pieces are on display in the National Museum of the Republic of Kazakhstan. According to the description, the mail armour was made of steel in the 17th century in Southern Kazakhstan, using casting, forging and soldering. The helmet dates to the 18th century. Both photographs were taken in 2012 by Muzaffar Turgunov and released under CC0.',
    },
    facts: [
      { kk: 'Бек сауыт — XVII ғасыр, болат.', ru: 'Кольчуга — XVII век, сталь.', en: 'Mail armour: 17th century, steel.' },
      { kk: 'Жасау тәсілі: құю, соғу және дәнекерлеу.', ru: 'Техника: литьё, ковка и пайка.', en: 'Technique: casting, forging and soldering.' },
      { kk: 'Дулыға — XVIII ғасыр.', ru: 'Шлем — XVIII век.', en: 'Helmet: 18th century.' },
    ],
    question: { kk: 'Қорғаныш бөлшектері қалай бекіген?', ru: 'Как скреплены части доспеха?', en: 'How are the armour parts joined?' },
    audio: {
      kk: 'Мен — бек сауытпын. Мені XVII ғасырда Оңтүстік Қазақстанда болаттан жасады. Шебер мені құйды, соқты және дәнекерледі. Жанымда XVIII ғасырдың дулығасы тұр. Екеуміз де Қазақстан Республикасы Ұлттық музейіндеміз. Бөлшектеріміздің бір-біріне қалай бекігенін байқап көр.',
      ru: 'Я — кольчуга. Меня сделали из стали в XVII веке в Южном Казахстане: мастер лил, ковал и паял. Рядом со мной стоит шлем XVIII века. Мы оба находимся в Национальном музее Республики Казахстан. Посмотри, как скреплены наши части.',
      en: 'I am a mail armour, made of steel in the 17th century in Southern Kazakhstan: the master cast, forged and soldered me. Beside me stands an 18th-century helmet. We are both in the National Museum of the Republic of Kazakhstan. Look at how our parts are joined.',
    },
    sources: [
      { title: 'Wikimedia Commons — «Бек сауыт. XVII ғ.», ҚР Ұлттық музейі', url: 'https://commons.wikimedia.org/wiki/File:%D0%91%D0%B5%D0%BA_%D1%81%D0%B0%D1%83%D1%8B%D1%82._XVII_%D2%93.jpg', checked: '2026-12-20' },
      { title: 'Wikimedia Commons — «Дуылға XVIII ғ.», ҚР Ұлттық музейі', url: 'https://commons.wikimedia.org/wiki/File:%D0%94%D1%83%D1%8B%D0%BB%D2%93%D0%B0_XVIII_%D2%93.jpg', checked: '2026-12-20' },
    ],
    verification: 'partial',
    gaps: ['Музей каталогындағы қор нөмірі', 'Өлшемдері', 'Дулығаның материалы мен жасалған жері'],
  },
]

export const byId = (id: string) => artifacts.find(a => a.id === id)
export const hallOf = (a: Artifact) => halls.find(h => h.id === a.hall)!

// ───────────── Суреттер ─────────────
// Барлығы Wikimedia Commons-тан, лицензиясы API арқылы тексерілді (research/licenses/images.md).
// `cut` — фоны алынған нұсқа (туынды жұмыс, түпнұсқа лицензиясымен таралады).
export interface Img {
  src: string; w: number; h: number
  cut?: { src: string; w: number; h: number }
  alt: L
  caption?: L
  author: string; license: string; licenseUrl: string; page: string
}

const LIC: Record<string, string> = {
  'CC0': 'https://creativecommons.org/publicdomain/zero/1.0/',
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
  'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  'Public domain': 'https://commons.wikimedia.org/wiki/Commons:Public_domain',
}
const C = 'https://commons.wikimedia.org/wiki/File:'
const img = (src: string, w: number, h: number, license: string, author: string, file: string, alt: L, cut?: Img['cut'], caption?: L): Img =>
  ({ src: `images/artifacts/${src}`, w, h, cut: cut && { ...cut, src: `images/artifacts/${cut.src}` }, alt, caption, author, license, licenseUrl: LIC[license], page: C + encodeURI(file) })
const TURKESTAN_ALBUM: L = { kk: '«Түркістан альбомы», 1871–1872 жж. фотосы', ru: 'Фото из «Туркестанского альбома», 1871–1872', en: 'Photo from the Turkestan Album, 1871–1872' }

export const images: Record<string, Img[]> = {
  A01: [img('A01.webp', 502, 1200, 'CC BY-SA 2.0', 'eggry', 'Golden_Man_(Issyk_kurgan).jpg',
    { kk: 'Алтын адамның алтын әшекейлі киімі музей экспозициясында', ru: 'Золотой человек в музейной экспозиции', en: 'The Golden Man in a museum display' },
    { src: 'A01-cut.webp', w: 344, h: 1100 })],
  A02: [img('A02.webp', 1200, 800, 'CC BY-SA 2.0', 'eggry', 'Issyk_kurgan_bowl_with_inscription.jpg',
    { kk: 'Есік тостағаны витринада, жазуы үлкейткіш әйнек арқылы көрінеді', ru: 'Иссыкская чаша в витрине, надпись видна через лупу', en: 'The Issyk cup in its case, the inscription seen through a magnifier' })],
  A04: [img('A04.webp', 1200, 900, 'CC BY-SA 3.0', 'Derzsi Elekes Andor', '26._Flying_deer_Chilikti_(VII._-_VI._B._C.)_Kazakhstan.JPG',
    { kk: 'Шіліктіден табылған бұғы бейнелі алтын әшекей', ru: 'Золотое украшение в виде оленя из Шиликты', en: 'Gold deer ornament from Shilikty' },
    { src: 'A04-cut.webp', w: 1100, h: 814 },
    { kk: '2012 жылғы Будапешт көрмесінде түсірілген. Сурет атауындағы мерзім расталмаған.', ru: 'Снято на выставке в Будапеште, 2012. Дата в названии файла не подтверждена.', en: 'Photographed at a 2012 Budapest exhibition. The date in the file name is unverified.' })],
  A05: [
    img('A05b.webp', 900, 1200, 'CC0', 'TheNomadEditor', 'Тайқазан_Түркістан1.jpg',
      { kk: 'Тайқазан Қожа Ахмет Ясауи кесенесінде: үш жазу белдеуі мен ілмекті тұтқалары', ru: 'Тайказан в мавзолее Ходжи Ахмеда Ясави: пояса надписей и ручки', en: 'The Taikazan in the Yasawi mausoleum: inscription bands and ring handles' },
      { src: 'A05-cut.webp', w: 1400, h: 1083 }),
    img('A05c.webp', 1200, 712, 'CC BY-SA 3.0', 'Yuriy75', 'Комплекс_Ахмеда_Ясави;_казан.jpg',
      { kk: 'Тайқазан кесене залында, айналасы қоршалған', ru: 'Тайказан в зале мавзолея за ограждением', en: 'The Taikazan in the mausoleum hall behind its railing' }),
  ],
  A06: [
    img('A06b.webp', 900, 1200, 'Public domain', 'Tangopaso', 'Lampe_à_huile_au_nom_de_Timour_(Louvre,_OA_7080).jpg',
      { kk: 'Лувр қорындағы Тимур есімі жазылған қола шырағдан бөлігі', ru: 'Бронзовый светильник с именем Тимура в Лувре', en: 'Bronze lamp bearing Timur’s name in the Louvre' },
      { src: 'A06b-cut.webp', w: 583, h: 1100 },
      { kk: 'Лувр, OA 7080. Commons сипаттамасы: Тимур есімі бар қола шам, 1396–1397, Қожа Ахмет Ясауи кесенесінен.', ru: 'Лувр, OA 7080. Описание Commons: бронзовый светильник с именем Тимура, 1396–1397, из мавзолея Ясави.', en: 'Louvre, OA 7080. Commons description: bronze lamp with Timur’s name, 1396–1397, from the Yasawi mausoleum.' }),
    img('A06.webp', 896, 1200, 'Public domain', 'Н. В. Богаевский', 'Syr-Darya_Oblast._City_of_Turkestan._Mosque_of_Saint_Sultan_Akhmed_Iassavi._Candlestick_Donated_by_Emir_Timur_Kuragan_WDL3878.png',
      { kk: 'Әмір Темір сыйлаған шырағдан, XIX ғасырдағы фото', ru: 'Светильник, подаренный Тимуром, фото XIX века', en: 'Candlestick donated by Timur, 19th-century photo' },
      { src: 'A06-cut.webp', w: 489, h: 1100 }, TURKESTAN_ALBUM),
  ],
  A07: [img('A07.webp', 964, 1200, 'Public domain', 'Н. В. Богаевский', 'Syr-Darya_Oblast._City_of_Turkestan._External_Door_Leading_to_the_Mausoleum_of_Saint_Sultan_Akhmed_Iassavi_WDL3599.png',
    { kk: 'Қожа Ахмет Ясауи кесенесіне апаратын сыртқы есік, XIX ғасырдағы фото', ru: 'Внешняя дверь мавзолея Ясави, фото XIX века', en: 'Outer door of the Yasawi mausoleum, 19th-century photo' }, undefined,
    { kk: '«Түркістан альбомы», 1871–1872. Суреттегі есік «Қақпа» екені тексерілуде.', ru: '«Туркестанский альбом», 1871–1872. Что это дверь «Какпа» — уточняется.', en: 'Turkestan Album, 1871–1872. Whether this is the Qaqpa door is being verified.' })],
  A09: [img('A09.webp', 746, 1200, 'CC BY-SA 4.0', 'Hans Skoglund / Scenkonstmuseet', 'Dombra_-_SMV_-_M1724_01_02.tif',
    { kk: 'Домбыра, Швеция сахна өнері музейі, M1724', ru: 'Домбра, Шведский музей исполнительских искусств, M1724', en: 'Dombyra, Swedish Museum of Performing Arts, M1724' },
    { src: 'A09-cut.webp', w: 565, h: 1100 })],
  A10: [img('A10.webp', 800, 1200, 'CC BY 2.0', 'Jean-Pierre Dalbéra', 'Kobyz_(musée_Guimet)_(5365308326).jpg',
    { kk: 'Қобыз, Гиме музейі, Париж', ru: 'Кобыз, музей Гиме, Париж', en: 'Kobyz, Musée Guimet, Paris' },
    { src: 'A10-cut.webp', w: 349, h: 1100 })],
  A03: [
    img('A03.webp', 800, 1200, 'CC0', 'Muzaffar Turgunov', 'Байрақ._Ж.с.д._IV-III_ғғ.jpg',
      { kk: 'Берел қорымынан табылған ағаш байрақ, ҚР Ұлттық музейі', ru: 'Деревянный штандарт из Берельского могильника, Национальный музей РК', en: 'Wooden standard from the Berel burial ground, National Museum of Kazakhstan' },
      { src: 'A03-cut.webp', w: 961, h: 1100 },
      { kk: 'Байрақ. Б.з.д. IV–III ғғ. Берел қорымы', ru: 'Штандарт. IV–III вв. до н. э. Берельский могильник', en: 'Standard. 4th–3rd c. BCE. Berel burial ground' }),
    img('A03b.webp', 1200, 800, 'CC0', 'Muzaffar Turgunov', 'Қалқан._Ағаш._Ж.с.д_IV-III_ғғ._Берел_қорымы,_Шығыс_Қазақстан.jpg',
      { kk: 'Берел қорымынан табылған ағаш қалқан', ru: 'Деревянный щит из Берельского могильника', en: 'Wooden shield from the Berel burial ground' },
      undefined,
      { kk: 'Қалқан. Ағаш. Б.з.д. IV–III ғғ.', ru: 'Щит. Дерево. IV–III вв. до н. э.', en: 'Shield. Wood. 4th–3rd c. BCE' }),
  ],
  // Музейдегі түпнұсқаның көшірмесі (Қазан, 2024 жылғы көрме). Сипаттамада материалы — латунь.
  A08: [
    img('A08.webp', 900, 1200, 'CC BY-SA 4.0', 'Vyacheslav Kirillin', 'Lauha_copy_(2024-04-02)_02.jpg',
      { kk: 'Лауханың көшірмесі: жапырақ пішінді ою-өрнекті ұшы мен белдеулі тұғыры', ru: 'Копия лаухи: лиственное ажурное навершие и поясная втулка', en: 'Copy of the laukha: openwork leaf-shaped blade on a banded socket' },
      { src: 'A08-cut.webp', w: 410, h: 1100 },
      { kk: 'Көшірме. Түпнұсқасы — «Әзірет Сұлтан» музей-қорығы. Қазан, 2024 жылғы көрме', ru: 'Копия. Оригинал — музей-заповедник «Азрет-Султан». Казань, выставка 2024 г.', en: 'Copy. Original: Azret Sultan Museum-Reserve. Kazan, 2024 exhibition' }),
    img('A08b.webp', 900, 1200, 'CC BY-SA 4.0', 'Vyacheslav Kirillin', 'Lauha_copy_(2024-04-02)_03.jpg',
      { kk: 'Лауханың жапырақ пішінді жоғарғы бөлігі, жақыннан', ru: 'Лиственная верхняя часть лаухи крупным планом', en: 'Close-up of the leaf-shaped upper part' },
      undefined,
      { kk: 'Көшірме. Жоғарғы бөлігі', ru: 'Копия. Верхняя часть', en: 'Copy. Upper part' }),
    img('A08c.webp', 900, 1200, 'CC BY-SA 4.0', 'Vyacheslav Kirillin', 'Lauha_copy_(2024-04-02)_04.jpg',
      { kk: 'Лауханың шар тәрізді томпақтары мен белдеулері бар төменгі бөлігі', ru: 'Нижняя часть лаухи с шаровидными выступами и поясами', en: 'Lower part with spherical knobs and bands' },
      undefined,
      { kk: 'Көшірме. Төменгі бөлігі', ru: 'Копия. Нижняя часть', en: 'Copy. Lower part' }),
  ],
  A11: [img('A11.webp', 778, 1200, 'Public domain', 'Белгісіз фотограф / Library of Congress', 'Two_Kazakh_women_-_the_bride_is_wearing_a_saukele_hat.tif',
    { kk: 'Екі қазақ әйелі; сол жақтағы қалыңдық сәукеле киген', ru: 'Две казахские женщины; невеста слева в саукеле', en: 'Two Kazakh women; the bride on the left wears a saukele' },
    undefined,
    { kk: 'Фото, 1870–1886 жж. АҚШ Конгресс кітапханасы, ppmsc 01427', ru: 'Фото, 1870–1886. Библиотека Конгресса США, ppmsc 01427', en: 'Photograph, 1870–1886. Library of Congress, ppmsc 01427' })],
  A12: [
    img('A12.webp', 800, 1200, 'CC0', 'Muzaffar Turgunov', 'Бек_сауыт._XVII_ғ.jpg',
      { kk: 'Бек сауыт, XVII ғасыр, ҚР Ұлттық музейі', ru: 'Кольчуга, XVII век, Национальный музей РК', en: 'Mail armour, 17th century, National Museum of Kazakhstan' },
      { src: 'A12-cut.webp', w: 512, h: 1100 }),
    img('A12b.webp', 800, 1200, 'CC0', 'Muzaffar Turgunov', 'Дуылға_XVIII_ғ.jpg',
      { kk: 'Дулыға, XVIII ғасыр, ҚР Ұлттық музейі', ru: 'Шлем, XVIII век, Национальный музей РК', en: 'Helmet, 18th century, National Museum of Kazakhstan' },
      { src: 'A12b-cut.webp', w: 377, h: 1100 }),
  ],
}
export const imagesOf = (id: string) => images[id] ?? []

/** Ғасыр белгісі: 1399 → «XIV ғасыр», −350 → «б.з.д. IV ғасыр». Нақты мерзімі белгісіз болса — null. */
const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI']
export const centuryOf = (a: Artifact) => a.precision === 'unknown' ? null : (a.year < 0 ? -Math.ceil(-a.year / 100) : Math.ceil(a.year / 100))
export function centuryLabel(c: number, lang: Lang): string {
  const n = Math.abs(c), r = ROM[n]
  if (lang === 'kk') return c < 0 ? `б.з.д. ${r} ғасыр` : `${r} ғасыр`
  if (lang === 'ru') return c < 0 ? `${r} век до н. э.` : `${r} век`
  const sfx = n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'
  return c < 0 ? `${n}${sfx} century BCE` : `${n}${sfx} century`
}
/** Залдың қысқа атауы — нан қиыршықтары мен басқару тақтасы үшін */
export const hallShort: Record<1 | 2 | 3, L> = {
  1: { kk: 'Дала өркениеті', ru: 'Степная цивилизация', en: 'Steppe civilization' },
  2: { kk: 'Орта ғасырлар', ru: 'Средневековье', en: 'Middle Ages' },
  3: { kk: 'Мәдени мұра', ru: 'Культурное наследие', en: 'Cultural heritage' },
}

/** Қысқа экскурсия: 3 жәдігер (бөлек модульдегі беттер мен main.tsx ортақ қолданады) */
export const SHORT_TOUR = ['A01', 'A05', 'A06']
