import type { AppLanguage } from '../types';

export type VoiceCommandCategory = 'navigation' | 'study' | 'controls';

export type VoiceCommandAction =
  | 'prompt'
  | 'repeat'
  | 'interrupt'
  | 'mute_toggle'
  | 'stop_voice';

export interface VoiceCommandItem {
  id: string;
  category: VoiceCommandCategory;
  action: VoiceCommandAction;
  title: Record<AppLanguage, string>;
  phrases: Record<AppLanguage, string[]>;
  effect: Record<AppLanguage, string>;
  visualCue: 'mic' | 'repeat' | 'sparkles' | 'book' | 'help' | 'pause' | 'stop';
  shortcut?: string;
}

export const VOICE_COMMANDS: VoiceCommandItem[] = [
  {
    id: 'repeat_step',
    category: 'navigation',
    action: 'repeat',
    visualCue: 'repeat',
    shortcut: 'R',
    title: {
      en: 'Repeat last explanation',
      'uz-latn': 'Oxirgi tushuntirishni qaytarish',
      'uz-cyrl': 'Охирги тушунтиришни қайтариш',
      ru: 'Повторить объяснение',
    },
    phrases: {
      en: ['Repeat that please', 'Say that again slowly'],
      'uz-latn': ['Qayta tushuntiring', 'Shuni yana bir bor ayting'],
      'uz-cyrl': ['Қайта тушунтиринг', 'Шуни яна бир бор айтинг'],
      ru: ['Повтори ещё раз', 'Объясни это снова'],
    },
    effect: {
      en: 'Re-explains the previous step clearly using simpler wording.',
      'uz-latn': 'Oldingi qadamni aniqroq va tushunarliroq tilda qayta tushuntiradi.',
      'uz-cyrl': 'Олдинги қадамни аниқроқ ва тушунарлироқ тилда қайта тушунтиради.',
      ru: 'Повторно объясняет предыдущий шаг более понятно и последовательно.',
    },
  },
  {
    id: 'check_answer',
    category: 'navigation',
    action: 'prompt',
    visualCue: 'mic',
    title: {
      en: 'Check my answer',
      'uz-latn': 'Javobimni tekshirish',
      'uz-cyrl': 'Жавобимни текшириш',
      ru: 'Проверить мой ответ',
    },
    phrases: {
      en: ['Check my answer', 'Is my reasoning correct?'],
      'uz-latn': ['Javobimni tekshiring', 'Fikrim to‘g‘rimi?'],
      'uz-cyrl': ['Жавобимни текширинг', 'Фикрим тўғрими?'],
      ru: ['Проверь мой ответ', 'Моё рассуждение верное?'],
    },
    effect: {
      en: 'Evaluates your spoken solution against textbook rules and updates mastery.',
      'uz-latn': 'Javobingizni darslik qoidalari asosida tekshiradi va o‘zlashtirishni yangilaydi.',
      'uz-cyrl': 'Жавобингизни дарслик қоидалари асосида текширади ва ўзлаштиришни янгилайди.',
      ru: 'Проверяет ваш устный ответ по учебнику и обновляет прогресс усвоения.',
    },
  },
  {
    id: 'quiz_me',
    category: 'navigation',
    action: 'prompt',
    visualCue: 'help',
    title: {
      en: 'Ask a practice question',
      'uz-latn': 'Mashq savolini berish',
      'uz-cyrl': 'Машқ саволини бериш',
      ru: 'Задать проверочный вопрос',
    },
    phrases: {
      en: ['Quiz me on this topic', 'Give me a practice problem'],
      'uz-latn': ['Menga mashq savoli bering', 'Bilimimni tekshirib ko‘ring'],
      'uz-cyrl': ['Менга машқ саволи беринг', 'Билимимни текшириб кўринг'],
      ru: ['Задай мне вопрос по теме', 'Дай практическую задачу'],
    },
    effect: {
      en: 'Generates a targeted question to help unlock the 95% mastery gate.',
      'uz-latn': '95% o‘zlashtirish chegarasiga chiqish uchun mos mashq savoli beradi.',
      'uz-cyrl': '95% ўзлаштириш чегарасига чиқиш учун мос машқ саволи беради.',
      ru: 'Задаёт целевой вопрос для достижения порога усвоения 95%.',
    },
  },
  {
    id: 'simpler_explanation',
    category: 'study',
    action: 'prompt',
    visualCue: 'sparkles',
    title: {
      en: 'Explain more simply',
      'uz-latn': 'Oddiyroq tushuntirish',
      'uz-cyrl': 'Оддийроқ тушунтириш',
      ru: 'Объяснить проще',
    },
    phrases: {
      en: ['Explain this step by step', 'Break this down simply'],
      'uz-latn': ['Oddiyroq tushuntiring', 'Bosqichma-bosqich tushuntiring'],
      'uz-cyrl': ['Оддийроқ тушунтиринг', 'Босқичма-босқич тушунтиринг'],
      ru: ['Объясни проще', 'Разбери это по шагам'],
    },
    effect: {
      en: 'Breaks complex definitions into short everyday steps without skipping terms.',
      'uz-latn': 'Murakkab ta’riflarni asosiy atamalarni saqlagan holda sodda qadamlarga bo‘ladi.',
      'uz-cyrl': 'Мураккаб таърифларни асосий атамаларни сақлаган ҳолда содда қадамларга бўлади.',
      ru: 'Разбивает сложные определения на простые шаги с сохранением терминов.',
    },
  },
  {
    id: 'new_example',
    category: 'study',
    action: 'prompt',
    visualCue: 'book',
    title: {
      en: 'Show another example',
      'uz-latn': 'Yangi misol ko‘rsatish',
      'uz-cyrl': 'Янги мисол кўрсатиш',
      ru: 'Показать другой пример',
    },
    phrases: {
      en: ['Give me another example', 'Show how to solve an example'],
      'uz-latn': ['Boshqa misol keltiring', 'Misol yechib ko‘rsating'],
      'uz-cyrl': ['Бошқа мисол келтиринг', 'Мисол ечиб кўрсатинг'],
      ru: ['Приведи другой пример', 'Покажи решение на примере'],
    },
    effect: {
      en: 'Walks through a fresh textbook example or formula substitution aloud.',
      'uz-latn': 'Darslik asosida yangi misol va formula qo‘llanishini ovozda ko‘rsatadi.',
      'uz-cyrl': 'Дарслик асосида янги мисол ва формула қўлланишини овозли кўрсатади.',
      ru: 'Разбирает новый пример из учебника и подстановку в формулу вслух.',
    },
  },
  {
    id: 'key_formula',
    category: 'study',
    action: 'prompt',
    visualCue: 'book',
    title: {
      en: 'Read key formula & rule',
      'uz-latn': 'Asosiy formula va qoida',
      'uz-cyrl': 'Асосий формула ва қоида',
      ru: 'Назвать формулу и правило',
    },
    phrases: {
      en: ['What is the main formula?', 'Summarize the key rule'],
      'uz-latn': ['Asosiy formula qaysi?', 'Muhim qoidani ayting'],
      'uz-cyrl': ['Асосий формула қайси?', 'Муҳим қоидани айтинг'],
      ru: ['Какая главная формула?', 'Назови основное правило'],
    },
    effect: {
      en: 'Recalls the core textbook definition, units, and variables for this topic.',
      'uz-latn': 'Mavzudagi asosiy ta’rif, birliklar va o‘zgaruvchilarni eslatadi.',
      'uz-cyrl': 'Мавзудаги асосий таъриф, бирликлар ва ўзгарувчиларни эслатади.',
      ru: 'Напоминает ключевое определение, единицы измерения и переменные темы.',
    },
  },
  {
    id: 'interrupt_tutor',
    category: 'controls',
    action: 'interrupt',
    visualCue: 'pause',
    title: {
      en: 'Interrupt tutor playback',
      'uz-latn': 'Ustoz nutqini to‘xtatish',
      'uz-cyrl': 'Устоз нутқини тўхтатиш',
      ru: 'Прервать речь учителя',
    },
    phrases: {
      en: ['Wait, pause a second', 'Hold on, I have a question'],
      'uz-latn': ['Bir daqiqa, to‘xtang', 'Menda savol bor'],
      'uz-cyrl': ['Бир дақиқа, тўхтанг', 'Менда савол бор'],
      ru: ['Подожди, остановись', 'У меня есть вопрос'],
    },
    effect: {
      en: 'Speaking over the tutor immediately pauses audio output so you can ask right away.',
      'uz-latn': 'Ustoz gapirayotganda gapirsangiz, ovoz darhol to‘xtab sizni tinglaydi.',
      'uz-cyrl': 'Устоз гапираётганда гапирсангиз, овоз дарҳол тўхтаб сизни тинглайди.',
      ru: 'Начните говорить во время ответа — воспроизведение сразу поставится на паузу.',
    },
  },
  {
    id: 'mute_mic',
    category: 'controls',
    action: 'mute_toggle',
    visualCue: 'mic',
    title: {
      en: 'Mute or unmute microphone',
      'uz-latn': 'Mikrofonni vaqtincha o‘chirish',
      'uz-cyrl': 'Микрофонни вақтинча ўчириш',
      ru: 'Отключить / включить микрофон',
    },
    phrases: {
      en: ['Use the Mute button anytime while thinking'],
      'uz-latn': ['O‘ylash vaqtida «Ovozni o‘chirish» tugmasidan foydalaning'],
      'uz-cyrl': ['Ўйлаш вақтида «Овозни ўчириш» тугмасидан фойдаланинг'],
      ru: ['Нажмите «Выкл. микрофон», пока обдумываете ответ'],
    },
    effect: {
      en: 'Silences your mic input without disconnecting the live tutor session.',
      'uz-latn': 'Jonli darsni uzmasdan mikrofondan kelayotgan ovozni vaqtincha to‘xtatadi.',
      'uz-cyrl': 'Жонли дарсни узмасдан микрофондан келаётган овозни вақтинча тўхтатади.',
      ru: 'Отключает микрофон без разрыва текущей голосовой сессии.',
    },
  },
  {
    id: 'stop_session',
    category: 'controls',
    action: 'stop_voice',
    visualCue: 'stop',
    title: {
      en: 'End voice session',
      'uz-latn': 'Ovozli darsni yakunlash',
      'uz-cyrl': 'Овозли дарсни якунлаш',
      ru: 'Завершить голосовой урок',
    },
    phrases: {
      en: ['Stop voice mode and save transcript'],
      'uz-latn': ['Ovozni to‘xtatish tugmasini bosing va suhbatni saqlang'],
      'uz-cyrl': ['Овозни тўхтатиш тугмасини босинг ва суҳбатни сақланг'],
      ru: ['Нажмите «Остановить голос», чтобы сохранить диалог'],
    },
    effect: {
      en: 'Closes the live audio stream and appends your spoken transcript to lesson chat.',
      'uz-latn': 'Jonli ovoz oqimini yopadi va ovozli suhbat matnini dars tarixiga saqlaydi.',
      'uz-cyrl': 'Жонли овоз оқимини ёпади ва овозли суҳбат матнини дарс тарихига сақлайди.',
      ru: 'Завершает аудиопоток и сохраняет расшифровку диалога в чат урока.',
    },
  },
];

export function filterVoiceCommands(
  category: 'all' | VoiceCommandCategory
): VoiceCommandItem[] {
  if (category === 'all') return VOICE_COMMANDS;
  return VOICE_COMMANDS.filter((item) => item.category === category);
}
