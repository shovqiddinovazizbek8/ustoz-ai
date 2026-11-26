import type { AppLanguage, TutorVoiceName } from '../types';

export interface TutorVoiceOption {
  id: TutorVoiceName;
  name: string;
  genderLabel: Record<AppLanguage, string>;
  toneTag: Record<AppLanguage, string>;
  description: Record<AppLanguage, string>;
  samplePhrase: Record<AppLanguage, string>;
}

export interface VoiceSettingsState {
  autoSpeak: boolean;
  voiceName: TutorVoiceName;
}

export const DEFAULT_VOICE_NAME: TutorVoiceName = 'Charon';

export const DEFAULT_VOICE_SETTINGS: VoiceSettingsState = {
  autoSpeak: true,
  voiceName: DEFAULT_VOICE_NAME,
};

export const VOICE_SETTINGS_STORAGE_KEY = 'ustoz_voice_settings_v1';

export const TUTOR_VOICE_OPTIONS: readonly TutorVoiceOption[] = [
  {
    id: 'Charon',
    name: 'Charon',
    genderLabel: {
      en: 'Male · Mentor',
      'uz-latn': 'Erkak · Ustoz',
      'uz-cyrl': 'Эркак · Устоз',
      ru: 'Мужской · Наставник',
    },
    toneTag: {
      en: 'Warm & Calm',
      'uz-latn': 'Bosiq va iliq',
      'uz-cyrl': 'Босиқ ва илиқ',
      ru: 'Спокойный и тёплый',
    },
    description: {
      en: 'Measured, reassuring academic mentor ideal for step-by-step explanations.',
      'uz-latn': 'Bosqichma-bosqich tushuntirishlar uchun bosiq va ishonchli akademik ovoz.',
      'uz-cyrl': 'Босқичма-босқич тушунтиришлар учун босиқ ва ишончли академик овоз.',
      ru: 'Размеренный, уверенный голос наставника для пошаговых объяснений.',
    },
    samplePhrase: {
      en: 'Hello! I am Charon, your Ustoz AI tutor. Let us master this chapter together step by step.',
      'uz-latn': 'Assalomu alaykum! Men Charon, sizning AI ustozingizman. Keling, bu mavzuni birga mukammal o‘rganamiz.',
      'uz-cyrl': 'Ассалому алайкум! Мен Charon, сизнинг AI устозингизман. Келинг, бу мавзуни бирга мукаммал ўрганамиз.',
      ru: 'Здравствуйте! Я Харон, ваш AI-репетитор. Давайте разберём эту тему шаг за шагом.',
    },
  },
  {
    id: 'Kore',
    name: 'Kore',
    genderLabel: {
      en: 'Female · Educator',
      'uz-latn': 'Ayol · O‘qituvchi',
      'uz-cyrl': 'Аёл · Ўқитувчи',
      ru: 'Женский · Педагог',
    },
    toneTag: {
      en: 'Clear & Articulate',
      'uz-latn': 'Aniq va ravon',
      'uz-cyrl': 'Аниқ ва равон',
      ru: 'Чёткий и ясный',
    },
    description: {
      en: 'Crisp, structured diction well suited for definitions, formulas, and exam review.',
      'uz-latn': 'Ta’riflar, formulalar va imtihon takrori uchun aniq va ravon talaffuz.',
      'uz-cyrl': 'Таърифлар, формулалар ва имтиҳон такрори учун аниқ ва равон талаффуз.',
      ru: 'Чёткая дикция, отлично подходящая для определений, формул и подготовки к экзаменам.',
    },
    samplePhrase: {
      en: 'Hello! I am Kore. I will guide you clearly through every definition and formula in your book.',
      'uz-latn': 'Assalomu alaykum! Men Kore. Kitobingizdagi har bir ta’rif va formulani aniq tushuntirib beraman.',
      'uz-cyrl': 'Ассалому алайкум! Мен Kore. Китобингиздаги ҳар бир таъриф ва формулани аниқ тушунтириб бераман.',
      ru: 'Здравствуйте! Я Кора. Я чётко объясню каждое определение и формулу из вашего учебника.',
    },
  },
  {
    id: 'Puck',
    name: 'Puck',
    genderLabel: {
      en: 'Male · Coach',
      'uz-latn': 'Erkak · Murabbiy',
      'uz-cyrl': 'Эркак · Мураббий',
      ru: 'Мужской · Коуч',
    },
    toneTag: {
      en: 'Upbeat & Engaging',
      'uz-latn': 'Faol va quvnoq',
      'uz-cyrl': 'Фаол ва қувноқ',
      ru: 'Живой и энергичный',
    },
    description: {
      en: 'Energetic, motivating study voice that keeps interactive drills brisk and focused.',
      'uz-latn': 'Savol-javob mashqlarini qiziqarli va tetik olib boradigan faol ovoz.',
      'uz-cyrl': 'Савол-жавоб машқларини қизиқарли ва тетик олиб борадиган фаол овоз.',
      ru: 'Энергичный голос, который делает интерактивную практику динамичной и увлекательной.',
    },
    samplePhrase: {
      en: 'Hi there! I am Puck. Ready to tackle today’s exercises and reach 95 percent mastery?',
      'uz-latn': 'Salom! Men Puck. Bugungi mashqlarni bajarib, 95 foiz natijaga erishishga tayyormisiz?',
      'uz-cyrl': 'Салом! Мен Puck. Бугунги машқларни бажариб, 95 фоиз натижага эришишга тайёрмисиз?',
      ru: 'Привет! Я Пак. Готовы решить сегодняшние задания и достичь 95% усвоения?',
    },
  },
  {
    id: 'Fenrir',
    name: 'Fenrir',
    genderLabel: {
      en: 'Male · Lecturer',
      'uz-latn': 'Erkak · Ma’ruzachi',
      'uz-cyrl': 'Эркак · Маърузачи',
      ru: 'Мужской · Лектор',
    },
    toneTag: {
      en: 'Deep & Focused',
      'uz-latn': 'Chuqur va jiddiy',
      'uz-cyrl': 'Чуқур ва жиддий',
      ru: 'Глубокий и строгий',
    },
    description: {
      en: 'Authoritative, grounded voice tailored for rigorous science and university material.',
      'uz-latn': 'Aniq fanlar va universitet darajasidagi murakkab mavzular uchun jiddiy ovoz.',
      'uz-cyrl': 'Аниқ фанлар ва университет даражасидаги мураккаб мавзулар учун жиддий овоз.',
      ru: 'Серьёзный и основательный голос для точных наук и университетского уровня.',
    },
    samplePhrase: {
      en: 'Greetings. I am Fenrir. Let us analyze the core principles and test your reasoning carefully.',
      'uz-latn': 'Salom. Men Fenrir. Asosiy qoidalarni tahlil qilib, bilimingizni sinab ko‘ramiz.',
      'uz-cyrl': 'Салом. Мен Fenrir. Асосий қоидаларни таҳлил қилиб, билимингизни синаб кўрамиз.',
      ru: 'Приветствую. Я Фенрир. Давайте разберём ключевые принципы и проверим ваши рассуждения.',
    },
  },
  {
    id: 'Zephyr',
    name: 'Zephyr',
    genderLabel: {
      en: 'Female · Guide',
      'uz-latn': 'Ayol · Yo‘lboshchi',
      'uz-cyrl': 'Аёл · Йўлбошчи',
      ru: 'Женский · Гид',
    },
    toneTag: {
      en: 'Gentle & Patient',
      'uz-latn': 'Muloyim va sabrli',
      'uz-cyrl': 'Мулойим ва сабрли',
      ru: 'Мягкий и терпеливый',
    },
    description: {
      en: 'Soft, encouraging voice ideal for unhurried reading, languages, and school study.',
      'uz-latn': 'Maktab darslari va tillarni shoshilmasdan o‘rganish uchun muloyim va sabrli ovoz.',
      'uz-cyrl': 'Мактаб дарслари ва тилларни шошилмасдан ўрганиш учун мулойим ва сабрли овоз.',
      ru: 'Мягкий и поддерживающий голос для спокойного чтения, языков и школьных занятий.',
    },
    samplePhrase: {
      en: 'Hello! I am Zephyr. Take your time, and we will work through every question calmly together.',
      'uz-latn': 'Assalomu alaykum! Men Zephyr. Shoshilmasdan har bir savolni birga xotirjam ko‘rib chiqamiz.',
      'uz-cyrl': 'Ассалому алайкум! Мен Zephyr. Шошилмасдан ҳар бир саволни бирга хотиржам кўриб чиқамиз.',
      ru: 'Здравствуйте! Я Зефир. Не торопитесь, мы спокойно разберём каждый вопрос вместе.',
    },
  },
];

const VALID_VOICES = new Set<TutorVoiceName>(TUTOR_VOICE_OPTIONS.map((v) => v.id));

export function sanitizeVoiceName(input: unknown): TutorVoiceName {
  if (typeof input === 'string' && VALID_VOICES.has(input as TutorVoiceName)) {
    return input as TutorVoiceName;
  }
  return DEFAULT_VOICE_NAME;
}

export function getVoiceOption(voiceName: TutorVoiceName): TutorVoiceOption {
  return (
    TUTOR_VOICE_OPTIONS.find((v) => v.id === voiceName) || TUTOR_VOICE_OPTIONS[0]
  );
}

export function parseVoiceSettings(raw: string | null | undefined): VoiceSettingsState {
  if (!raw) return { ...DEFAULT_VOICE_SETTINGS };
  try {
    const parsed = JSON.parse(raw) as Partial<VoiceSettingsState>;
    return {
      autoSpeak:
        typeof parsed.autoSpeak === 'boolean'
          ? parsed.autoSpeak
          : DEFAULT_VOICE_SETTINGS.autoSpeak,
      voiceName: sanitizeVoiceName(parsed.voiceName),
    };
  } catch {
    return { ...DEFAULT_VOICE_SETTINGS };
  }
}

export function loadVoiceSettings(): VoiceSettingsState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ...DEFAULT_VOICE_SETTINGS };
  }
  try {
    return parseVoiceSettings(window.localStorage.getItem(VOICE_SETTINGS_STORAGE_KEY));
  } catch {
    return { ...DEFAULT_VOICE_SETTINGS };
  }
}

export function saveVoiceSettings(settings: VoiceSettingsState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const clean: VoiceSettingsState = {
      autoSpeak: Boolean(settings.autoSpeak),
      voiceName: sanitizeVoiceName(settings.voiceName),
    };
    window.localStorage.setItem(VOICE_SETTINGS_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // ignore storage quota / privacy mode errors
  }
}
