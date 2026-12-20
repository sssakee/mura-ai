# MURA AI — Виртуалды музей

**Өткенді таны. Тарихты сез.**
Қазақстанның тарихи жәдігерлерінің интерактивті виртуалды музейі.
Абай атындағы ҚазҰПУ, «Жасанды интеллект негіздері», №9 AI Museum, 2026–2027.

**Сайт:** https://mura-ai-hazel.vercel.app · **Код:** https://github.com/sssakee/mura-ai · **QR:** `public/brand/qr-mura-ai.svg` / `.png`

`main` тармағына push жасалса, Vercel сайтты автоматты түрде қайта жариялайды (Hobby тарифі, 0 ₸).

## Іске қосу
Қажет: Node.js 20+ (тексерілді: 26.5.0).

```bash
npm install
npm run dev       # http://localhost:5173
npm run check     # типтер + тесттер + жинақ
npm run build && npm run preview   # дайын жинақты интернетсіз көру (http://localhost:4173)
node scripts/e2e.mjs [URL]         # барлық функцияның тесті (headless Chrome); әдепкі URL — localhost:4173
```

## Интернетсіз көрсету (қорғау күні)
`delivery/website.zip` — дайын сайт. Ашу:
```bash
cd delivery && unzip -o website.zip && cd website   # алдымен архивті ашу
python3 -m http.server 8000                         # Node қажет емес; http://localhost:8000
```
`index.html`-ді екі рет басып ашпаңыз: браузер `file://` арқылы модульдерді жүктемейді, сондықтан жергілікті сервер керек.
Сыртқы сұрау жоқ: шрифт, сурет, карта, 3D — бәрі жинақ ішінде. Тек дереккөз сілтемелері интернетті қажет етеді.

## Жоба құжаттары
- `PROJECT_PLAN.md` — мақсат, 100 балдық матрица, кезеңдер, архитектура, тәуекелдер, HUMAN_INPUT
- `TASKS.md` — барлық тапсырма (ID, тәуелділік, қабылдау шарты, күй)
- `PROGRESS.md` — не жасалды, немен тексерілді
- `DECISIONS.md` — техникалық шешімдер
- `QUALITY_CHECKLIST.md` — сапа тексерісі
- `research/` — сауалнама, факт тексеру кестесі

## Деректер және лицензия
Тарихи деректер әр жәдігер бетінде дереккөзімен көрсетілген (`src/data/museum.ts`).
Суреттер: Wikimedia Commons-тағы ашық лицензиялы фотолар; әр файлдың авторы мен лицензиясы — `research/licenses/images.md` және сайттағы сурет астында.
Шрифттер: Noto Serif, Noto Sans — SIL Open Font License 1.1. 3D: three.js — MIT. Карта: Natural Earth (PD), Wikidata (CC0).
Эмблема мен сахна сызбалары — жобаның өз жұмысы.
