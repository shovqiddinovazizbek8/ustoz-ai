export interface CompactTopicSpec {
  title: string;
  summary: string;
  excerpt: string;
  keyTerms: string[];
  formulas?: string[];
  examples?: string[];
}

export interface CompactChapterSpec {
  title: string;
  topics: CompactTopicSpec[];
}

export interface BookExtraCurriculum {
  ch1ExtraTopics: CompactTopicSpec[];
  chapters: CompactChapterSpec[];
}

function t(
  title: string,
  summary: string,
  excerpt: string,
  keyTerms: string[],
  formulas: string[] = [],
  examples: string[] = []
): CompactTopicSpec {
  return { title, summary, excerpt, keyTerms, formulas, examples };
}

export const SCHOOL_EXTRA_CURRICULUM: Record<string, BookExtraCurriculum> = {
  // 1-sinf
  '1_alifbe': {
    ch1ExtraTopics: [
      t('1.2 Undosh tovushlar va bo‘g‘inlab o‘qish', 'Jarangli va jarangsiz undoshlar ishtirokida bo‘g‘in tuzish.', 'Undosh tovushlar unli tovush yordamida bo‘g‘in hosil qiladi: b+o=bo, l+a=la, bo-la.', ['Undosh tovush', 'Bo‘g‘in'], [], ['Lo-la, Bo-bur, va-tan']),
    ],
    chapters: [
      {
        title: '2-bob. Harflar birikmasi va to‘g‘ri talaffuz',
        topics: [
          t('2.1 O‘, G‘, Sh, Ch, Ng harflari', 'Maxsus o‘zbek harflari va tovush birikmalarini yozish.', 'O‘zbek alifbosida o‘, g‘ harflari hamda sh, ch, ng harf birikmalari alohida tovushlarni bildiradi.', ['O‘ va G‘', 'Sh, Ch, Ng'], [], ['O‘qituvchi, tog‘, shahar, choy, tong']),
          t('2.2 Tutuq belgisi (’) va talaffuz', 'Ma’no va a’lo kabi so‘zlarda tutuq belgisining vazifasi.', 'Tutuq belgisi unlidan keyin kelib uni cho‘zadi (a’lo) yoki undoshdan keyin ajratib o‘qitadi (san’at).', ['Tutuq belgisi', 'Cho‘ziq unli'], [], ['Ma’no, ra’no, san’at']),
        ],
      },
      {
        title: '3-bob. Husnixat va ilk matnlar',
        topics: [
          t('3.1 So‘z va kichik gaplarni ko‘chirib yozish', 'Bosh harf bilan yozish va nuqta qo‘yish qoidalari.', 'Kishilarning ismi va gapning birinchi so‘zi bosh harf bilan yoziladi.', ['Bosh harf', 'Husnixat'], [], ['Anvar maktabga keldi.']),
          t('3.2 Qisqa hikoyalarni ifodali o‘qish', 'Matn mazmuni bo‘yicha savollarga javob berish.', 'O‘qilgan matnning asosiy qahramonlari va voqealarini og‘zaki bayon qilish.', ['Ifodali o‘qish', 'Savol-javob'], [], ['"Zumrad va Qimmat" ertagidan parcha']),
        ],
      },
    ],
  },
  '1_ona_tili': {
    ch1ExtraTopics: [
      t('1.2 So‘zlarni bo‘g‘inga bo‘lish va ko‘chirish', 'Satrdan satrga bo‘g‘inlab ko‘chirish qoidalari.', 'So‘z satrga sig‘maganda bo‘g‘in chegarasidan ko‘chiriladi; bir harfli bo‘g‘in ajratilmaydi.', ['Satrga ko‘chirish', 'Bo‘g‘in'], [], ['Ki-tob, mak-tab']),
    ],
    chapters: [
      {
        title: '2-bob. Tovushlar va imlo savodxonligi',
        topics: [
          t('2.1 Kim? Nima? Qanday? so‘roqlari', 'Shaxs, narsa va belgi bildiruvchi so‘zlarni ajratish.', 'Kishilarga kim?, narsalarga nima?, belgisiga qanday? so‘roqlari beriladi.', ['Kim?', 'Nima?', 'Qanday?'], [], ['O‘quvchi (kim?), daftar (nima?), toza (qanday?)']),
          t('2.2 Harakat bildiruvchi so‘zlar', 'Nima qildi? Nima qilyapti? so‘roqlariga javob beruvchi so‘zlar.', 'Harakat bildiruvchi so‘zlar gapda ish-harakatni ifodalaydi: o‘qidi, yozdi, chizdi.', ['Harakat', 'Gap bo‘lagi'], [], ['Dilnoza rasm chizdi.']),
        ],
      },
      {
        title: '3-bob. Nutq o‘stirish va bog‘lanishli matn',
        topics: [
          t('3.1 Rasm asosida hikoya tuzish', 'Mavzuga oid 3–4 ta bog‘langan gap yozish.', 'Rasmdagi voqealarni ketma-ketlikda tasvirlab kichik hikoya tuziladi.', ['Matn', 'Sarlavha'], [], ['Bahor keldi. Daraxtlar gulladi.']),
          t('3.2 Salomlashish va xushmuomalalik so‘zlari', 'Kundalik muloqotda odob iboralarini qo‘llash.', 'Assalomu alaykum, rahmat, marhamat, kechirasiz so‘zlari nutq madaniyatini bezaydi.', ['Nutq madaniyati', 'Muloqot'], [], ['Kattalarga salom berish odobi.']),
        ],
      },
    ],
  },
  '1_matematika': {
    ch1ExtraTopics: [
      t('1.2 Taqqoslash va tenglik belgilari (<, >, =)', '20 ichida sonlarni solishtirish va son nurida tasvirlash.', 'Son nurida o‘ngda joylashgan son chapdagidan katta bo‘ladi: 14 > 9, 7 < 12.', ['Katta (>)', 'Kichik (<)', 'Teng (=)'], ['a > b', 'a < b', 'a = b'], ['15 > 11', '8 < 13']),
    ],
    chapters: [
      {
        title: '2-bob. 100 ichida o‘nliklar va hisoblash',
        topics: [
          t('2.1 O‘nliklar va birliklar (ikki xonali sonlar)', 'Sonning o‘nlik va birlik xonasini ajratish.', 'Har bir ikki xonali son o‘nlik va birliklardan tuziladi: 47 = 40 + 7.', ['O‘nlik', 'Birlik', 'Ikki xonali son'], ['ab = 10a + b'], ['35 = 3 o‘nlik 5 birlik']),
          t('2.2 100 ichida qo‘shish va ayirish', 'O‘nlikdan o‘tmasdan va o‘nliklar ustida amallar.', 'O‘nliklarni o‘nliklarga, birliklarni birliklarga qo‘shamiz: 32 + 24 = 56.', ['Yig‘indi', 'Ayirma'], ['(30+2)+(20+4)=56'], ['58 − 23 = 35']),
        ],
      },
      {
        title: '3-bob. O‘lchovlar va geometrik shakllar',
        topics: [
          t('3.1 Uzunlik, massa va vaqt (sm, dm, kg, soat)', 'Santimetr, detsimetr, kilogramm va soatni o‘qish.', '1 dm = 10 sm. Massa kilogrammda (kg), hajm litrda (l) o‘lchanadi.', ['Santimetr', 'Detsimetr', 'Kilogramm'], ['1 dm = 10 sm'], ['15 sm = 1 dm 5 sm']),
          t('3.2 Nuqta, kesma, uchburchak va kvadrat', 'Chizg‘ich bilan kesma chizish va shakllarni farqlash.', 'Uchburchakda 3 ta tomon va 3 ta burchak, kvadratda 4 ta teng tomon bor.', ['Kesma', 'Uchburchak', 'Kvadrat'], [], ['4 sm uzunlikdagi kesma chizish.']),
        ],
      },
    ],
  },
  '1_tabiiy': {
    ch1ExtraTopics: [
      t('1.2 Yil fasllari va ob-havo', 'Bahor, yoz, kuz va qish fasllaridagi o‘zgarishlar.', 'Har bir faslda quyosh balandligi, harorat va o‘simliklar holati o‘zgaradi.', ['Fasllar', 'Ob-havo'], [], ['Kuzda barglar sarg‘ayadi, qishda qor yog‘adi.']),
    ],
    chapters: [
      {
        title: '2-bob. O‘simliklar va hayvonot olami',
        topics: [
          t('2.1 O‘simlikning qismlari', 'Ildiz, poya, barg, gul va meva vazifalari.', 'Ildiz tuproqdan suv shimadi, barg quyosh nuri yordamida oziq hosil qiladi.', ['Ildiz', 'Poya', 'Barg', 'Gul'], [], ['Olma daraxtining gullashi va meva tugishi.']),
          t('2.2 Uy va yovvoyi hayvonlar', 'Hayvonlarning yashash muhiti va inson uchun foydasi.', 'Uy hayvonlarini inson parvarishlaydi (sigir, qo‘y), yovvoyi hayvonlar tabiatda yashaydi.', ['Uy hayvoni', 'Yovvoyi hayvon'], [], ['Qushlar bog‘ni zararkunandalardan himoya qiladi.']),
        ],
      },
      {
        title: '3-bob. Inson salomatligi va atrof-muhit',
        topics: [
          t('3.1 Sezgi a’zolari va shaxsiy gigiyena', 'Ko‘z, quloq, burun, til va terining vazifasi.', 'Toza qo‘llar, to‘g‘ri ovqatlanish va jismoniy tarbiya salomatlik garovidir.', ['Sezgi a’zolari', 'Gigiyena'], [], ['Ovqatdan oldin qo‘l yuvish.']),
          t('3.2 Suv va tabiatni asrash', 'Ichimlik suvini tejash va chiqindilarni saralash.', 'Suvsiz hayot bo‘lmaydi; jo‘mrakni bekorga ochiq qoldirmaslik kerak.', ['Tabiat', 'Ekologiya'], [], ['Maktab bog‘iga ko‘chat ekish.']),
        ],
      },
    ],
  },
  '1_ingliz': {
    ch1ExtraTopics: [
      t('1.2 School Objects & Classroom Commands', 'Pen, book, bag, desk va Stand up / Sit down.', 'Classroom instructions help us follow lessons in English: Open your book, listen carefully.', ['Classroom', 'Commands'], [], ['This is my blue pen.']),
    ],
    chapters: [
      {
        title: '2-bob. Family, Toys & Pets',
        topics: [
          t('2.1 My Family (Mother, Father, Sister, Brother)', 'Introducing family members using This is my...', 'Use "This is my mother/father" to introduce family members clearly.', ['Family', 'This is'], [], ['This is my brother. He is seven.']),
          t('2.2 Toys and Pets (Dog, Cat, Ball, Kite)', 'Asking "What is it?" and answering "It is a..."', 'Practice singular nouns with a/an: It is a cat. It is an apple.', ['Toys', 'Pets', 'a / an'], ['It is a + noun'], ['What is it? It is a red kite.']),
        ],
      },
      {
        title: '3-bob. Body Parts, Food & Actions',
        topics: [
          t('3.1 Parts of the Body & I Have Got', 'Head, eyes, ears, hands and expressing possession.', 'Say "I have got two eyes" and "Touch your nose" in games.', ['Body parts', 'Have got'], [], ['I have got ten fingers.']),
          t('3.2 Food, Fruit & I Like / I Don’t Like', 'Apple, banana, milk, bread va yoqtirishni aytish.', 'Use "I like apples" and "I don’t like lemons" to talk about preferences.', ['Food', 'I like'], [], ['Do you like milk? Yes, I do.']),
        ],
      },
    ],
  },
  '1_tarbiya': {
    ch1ExtraTopics: [
      t('1.2 Maktab qoidalari va do‘stlik', 'Sinfda tartib saqlash va do‘stlarga yordam berish.', 'Chin do‘st qiyinchilikda bilinadi; sinfdoshlarga mehribon bo‘lish kerak.', ['Do‘stlik', 'Tartib'], [], ['O‘rtoqning kitobini avaylab qaytarish.']),
    ],
    chapters: [
      {
        title: '2-bob. Oilaviy qadriyatlar va mehnat',
        topics: [
          t('2.1 Ota-onaga hurmat va yordam', 'Uyda kattalarning mehnatini qadrlash.', 'Ota-ona va bobo-buvilarga shirin so‘z aytish, uy ishlarida ko‘maklashish burchimizdir.', ['Oila', 'Hurmat'], [], ['O‘z xonasini tartibli saqlash.']),
          t('2.2 Halollik va rostgo‘ylik', 'Har qanday vaziyatda to‘g‘ri so‘z bo‘lish.', 'Rostgo‘y inson el orasida hurmat topadi; yolg‘on ishonchni yo‘qotadi.', ['Halollik', 'Rostgo‘ylik'], [], ['Birovning buyumini ruxsatsiz olmaslik.']),
        ],
      },
      {
        title: '3-bob. Vatan va tabiatga mehr',
        topics: [
          t('3.1 Vatan ramzlari: Bayroq, Gerb, Madhiya', 'O‘zbekiston Respublikasi davlat ramzlarini bilish.', 'Davlat bayrog‘i, gerbi va madhiyasiga hurmat bilan munosabatda bo‘lish shart.', ['Bayroq', 'Gerb', 'Madhiya'], [], ['Madhiya yangraganda tik turish.']),
          t('3.2 Pokizalik va sog‘lom odatlar', 'Tozalik, sport va nonni qadrlash.', 'Non — aziz ne’mat, uni uvol qilmaslik va tabiatni toza saqlash lozim.', ['Tozalik', 'Shukronalik'], [], ['Dasturxon odobi qoidalari.']),
        ],
      },
    ],
  },
};

const SUBJECT_CURRICULUM_TEMPLATES: Record<string, (grade: number) => BookExtraCurriculum> = {
  ona_tili: (grade) => ({
    ch1ExtraTopics: [
      t(
        '1.2 Imlo qoidalari va lug‘at boyligi',
        `${grade}-sinf darajasida so‘z imlosi, urg‘u va lug‘aviy ma’nolarni qo‘llash.`,
        'To‘g‘ri yozuv qoidalariga rioya qilish nutqning aniqligi va savodxonlikni ta’minlaydi. So‘zlarning o‘z va ko‘chma ma’nolarini farqlash muhimdir.',
        ['Imlo', 'Urg‘u', 'Ko‘chma ma’no'],
        [],
        ['Tosh yurak (ko‘chma), tosh yo‘l (o‘z ma’no).']
      ),
    ],
    chapters: [
      {
        title: '2-bob. Grammatika va so‘z qurilishi',
        topics: [
          t(
            '2.1 So‘z turkumlari va grammatik shakllar',
            `${grade}-sinf dasturi bo‘yicha mustaqil va yordamchi so‘z turkumlarini tahlil qilish.`,
            'So‘zlar ma’no, morfologik belgi va sintaktik vazifasiga ko‘ra turkumlarga bo‘linadi. Qo‘shimchalar so‘zlarni o‘zaro bog‘laydi.',
            ['Morfologiya', 'Qo‘shimcha', 'So‘z turkumi'],
            [],
            ['Kitobxon (yasama so‘z), kitobni (kelishik shakli).']
          ),
          t(
            '2.2 So‘z yasalishi va uslubiy qo‘llanish',
            'Yangi so‘z hosil qilish usullari va nutqda o‘rinli ishlatish.',
            'Affiksatsiya va kompozitsiya usullari bilan yangi so‘zlar yasaladi. Matnda takrorlardan qochish uslubni ravon qiladi.',
            ['So‘z yasalishi', 'Sinonimik qator'],
            [],
            ['Bilim + li = bilimli; mehnat + sevar = mehnatsevar.']
          ),
        ],
      },
      {
        title: '3-bob. Sintaksis va tinish belgilari',
        topics: [
          t(
            '3.1 Gap bo‘laklari va so‘z birikmalari',
            'Tobe va hokim qism, bosh hamda ikkinchi darajali bo‘laklar.',
            'So‘z birikmasida ergash so‘z bosh so‘zni izohlab keladi. Gapda ega va kesim asosiy predikativ markazdir.',
            ['Sintaksis', 'Ega va kesim', 'Aniqlovchi'],
            [],
            ['Istedodli o‘quvchilar olimpiadada g‘olib bo‘ldilar.']
          ),
          t(
            '3.2 Punktuatsiya: vergul, tire va ikki nuqta',
            'Uyushiq bo‘laklar, undalma va qo‘shma gaplarda tinish belgilari.',
            'Tinish belgilari fikrni to‘g‘ri anglash va ohangni ko‘rsatishga xizmat qiladi.',
            ['Punktuatsiya', 'Undalma', 'Kirish so‘z'],
            [],
            ['Aziz do‘stlar, ilm olishdan aslo to‘xtamang!']
          ),
        ],
      },
      {
        title: '4-bob. Matn tahriri va yozma nutq',
        topics: [
          t(
            '4.1 Matn tuzish, reja va xulosa chiqarish',
            'Kirish, asosiy qism va xulosadan iborat bog‘lanishli matn yaratish.',
            'Har bir yozma ish mantiqiy reja asosida yoziladi: tezis ilgari suriladi va dalillar bilan asoslanadi.',
            ['Tezis', 'Dalil', 'Xulosa'],
            [],
            ['Insho va bayon yozishda xatboshi qoidalari.']
          ),
          t(
            '4.2 Akademik tahrir va nutq madaniyati',
            'Leksik hamda grammatik xatolarni aniqlab tuzatish.',
            'Matnni tahrirlashda so‘zlarning muvofiqligi, mantiqiy izchillik va imlo tekshiriladi.',
            ['Tahrir', 'Uslubiyat', 'Nutq madaniyati'],
            [],
            ['Ortiqcha pleonazmlarni olib tashlash.']
          ),
        ],
      },
    ],
  }),

  adabiyot: (grade) => ({
    ch1ExtraTopics: [
      t(
        '1.2 Badiiy til va she’riy san’atlar',
        `${grade}-sinf asarlari misolida tashbeh, mubolag‘a, tazod va istiora.`,
        'Badiiy san’atlar asarning ta’sirchanligini oshirib, obrazli tafakkurni shakllantiradi.',
        ['Tashbeh', 'Tazod', 'Mubolag‘a'],
        [],
        ['"Gulday chehra" — tashbeh san’ati.']
      ),
    ],
    chapters: [
      {
        title: '2-bob. O‘zbek mumtoz adabiyoti durdonalari',
        topics: [
          t(
            '2.1 Alisher Navoiy va Bobur merosi',
            'Ruboiy, tuyuq va g‘azallarning g‘oyaviy-badiiy tahlili.',
            'Mumtoz adabiyotda komil inson, ilm-ma’rifat, adolat va vatanparvarlik bosh mavzulardir.',
            ['G‘azal', 'Ruboiy', 'Komil inson'],
            [],
            ['Navoiy hikmatlarida ilm va odob ulug‘lanishi.']
          ),
          t(
            '2.2 XVIII–XIX asr adabiyoti namunalari',
            'Mashrab, Nodira, Ogahiy, Muqimiy va Furqat ijodi.',
            'Ma’rifatparvarlik va ijtimoiy adolat g‘oyalari she’riyatda yorqin aks etgan.',
            ['Ma’rifatparvarlik', 'Hajviya', 'Lirika'],
            [],
            ['Furqatning "Ilm xosiyati" she’ri tahlili.']
          ),
        ],
      },
      {
        title: '3-bob. XX asr va zamonaviy o‘zbek adabiyoti',
        topics: [
          t(
            '3.1 Qodiriy, Cho‘lpon, Oybek va Qahhor nasri',
            'Hikoya, qissa va romanlarda qahramon ruhiyatining ochilishi.',
            'Realistik nasrda inson xarakteri tarixiy va ijtimoiy sharoit bilan uyg‘un tasvirlanadi.',
            ['Realizm', 'Xarakter', 'Psixologizm'],
            [],
            ['Abdulla Qahhor hikoyalarida ixchamlik san’ati.']
          ),
          t(
            '3.2 Abdulla Oripov, Erkin Vohidov va O‘tkir Hoshimov',
            'Zamonaviy she’riyat va nasrda falsafiy mushohada.',
            'Vatan, ona, vijdon va insoniylik qadriyatlari zamonaviy asarlarning asosini tashkil etadi.',
            ['Falsafiy lirika', 'Vijdon', 'Badiiy detal'],
            [],
            ['Erkin Vohidovning "O‘zbegim" qasidasi.']
          ),
        ],
      },
      {
        title: '4-bob. Jahon adabiyoti va qiyosiy tahlil',
        topics: [
          t(
            '4.1 Jahon klassik adabiyoti namunalari',
            'Umuminsoniy qadriyatlar va jahon adiblarining mashhur asarlari.',
            'Jahon adabiyoti turli xalqlar madaniyati va insoniy kechinmalarini umumlashtiradi.',
            ['Jahon adabiyoti', 'Syujet', 'Konflikt'],
            [],
            ['Chingiz Aytmatov, Jyul Vern yoki Shekspir asarlari tahlili.']
          ),
          t(
            '4.2 Adabiy esse va asar tahlili yozish',
            'Asar g‘oyasi, obrazlar tizimi va shaxsiy munosabatni asoslash.',
            'Adabiy esseda matndan iqtiboslar keltirib, fikr mantiqan isbotlanadi.',
            ['Iqtibos', 'Tahlil', 'Esse'],
            [],
            ['Qahramon tanlovini dalillar bilan baholash.']
          ),
        ],
      },
    ],
  }),

  matematika: (grade) => ({
    ch1ExtraTopics: [
      t(
        '1.2 Sonlar ustida arifmetik amallar va xossalar',
        `${grade}-sinfda qo‘shish, ayirish, ko‘paytirish va bo‘lish qonuniyatlari.`,
        'O‘rin almashtirish, guruhlash va taqsimot qonunlari hisoblashlarni soddalashtiradi.',
        ['Taqsimot qonuni', 'Amallar tartibi'],
        ['a·(b + c) = a·b + a·c'],
        ['25 · (4 + 2) = 100 + 50 = 150']
      ),
    ],
    chapters: [
      {
        title: '2-bob. Tenglamalar va matnli masalalar',
        topics: [
          t(
            '2.1 Noma’lumli ifodalar va tenglama yechish',
            'Tenglamalarni yechish algoritmi va tekshirish.',
            'Tenglikning ikkala tomoniga bir xil amal qo‘llab noma’lum qiymat topiladi.',
            ['Tenglama', 'Noma’lum', 'Ildiz'],
            ['x + a = b ⇒ x = b − a', 'k·x = b ⇒ x = b / k'],
            ['3x + 5 = 20 ⇒ 3x = 15 ⇒ x = 5']
          ),
          t(
            '2.2 Harakat, ish va narxga doir masalalar',
            'Masalani model (tenglama) tuzib yechish usullari.',
            'Shartdagi kattaliklar orasidagi bog‘lanish formula yordamida tenglamaga keltiriladi.',
            ['Model', 'Tezlik', 'Unumdorlik'],
            ['s = v · t'],
            ['Ikki poyezdning uchrashish vaqtini topish.']
          ),
        ],
      },
      {
        title: '3-bob. Kasrlar, foizlar va o‘lchov birliklari',
        topics: [
          t(
            '3.1 Kasr va o‘nli kasrlar ustida amallar',
            'Kasrlarni taqqoslash, qo‘shish, ayirish va qisqartirish.',
            'Bir xil maxrajli kasrlarni qo‘shishda suratlar qo‘shilib maxraj o‘zgarishsiz qoladi.',
            ['Surat', 'Maxraj', 'O‘nli kasr'],
            ['a/c + b/c = (a+b)/c'],
            ['3/8 + 1/8 = 4/8 = 1/2 = 0.5']
          ),
          t(
            '3.2 Foiz, nisbat va amaliy hisoblar',
            'Chegirma, bank foizi va qismlarni topish masalalari.',
            'Sonning p foizini topish uchun sonni p/100 ga ko‘paytiramiz.',
            ['Foiz', 'Nisbat', 'Proporsiya'],
            ['p% of N = N · p / 100'],
            ['120 000 so‘mning 25% chegirmasi = 30 000 so‘m.']
          ),
        ],
      },
      {
        title: '4-bob. Geometriya va ma’lumotlar tahlili',
        topics: [
          t(
            '4.1 Perimetr, yuza va hajm formulalari',
            'To‘g‘ri to‘rtburchak, uchburchak va parallelepiped o‘lchovlari.',
            'To‘g‘ri burchakli parallelepiped hajmi uch o‘lchov ko‘paytmasiga teng: V = a · b · c.',
            ['Perimetr', 'Yuza', 'Hajm'],
            ['P = 2(a+b)', 'S = a·b', 'V = a·b·c'],
            ['a=5, b=4, c=3 ⇒ V = 60 sm³']
          ),
          t(
            '4.2 Jadval, diagramma va o‘rta arifmetik',
            'Ma’lumotlarni ustunli/doiraviy diagrammada tasvirlash.',
            'Bir nechta sonning o‘rta arifmetigi ularning yig‘indisini sonlar miqdoriga bo‘lish bilan topiladi.',
            ['Diagramma', 'O‘rta arifmetik'],
            ['x̄ = (x₁ + x₂ + ... + xₙ) / n'],
            ['(8 + 9 + 10) / 3 = 9']
          ),
        ],
      },
    ],
  }),

  algebra: (grade) => ({
    ch1ExtraTopics: [
      t(
        '1.2 Algebraik shakl almashtirishlar va ayniyatlar',
        `${grade}-sinf algebraik ifodalarini soddalashtirish va isbotlash.`,
        'Ayniy shakl almashtirishlar murakkab ifodalarni ixcham ko‘rinishga keltiradi va tenglamalar yechishni osonlashtiradi.',
        ['Ayniyat', 'Shakl almashtirish'],
        ['(a−b)(a²+ab+b²) = a³−b³'],
        ['(x² − 9) / (x − 3) = x + 3 (x ≠ 3)']
      ),
    ],
    chapters: [
      {
        title: '2-bob. Tenglamalar, tengsizliklar va sistemalar',
        topics: [
          t(
            '2.1 Tenglamalar sistemasi va yechish usullari',
            'O‘rniga qo‘yish, qo‘shish va grafik usullar bilan sistema yechish.',
            'Ikki noma’lumli tenglamalar sistemasini yechishda bitta o‘zgaruvchi yo‘qotiladi.',
            ['Sistema', 'O‘rniga qo‘yish usuli'],
            ['x + y = S, x − y = D ⇒ x = (S+D)/2'],
            ['x + y = 10, x − y = 2 ⇒ x = 6, y = 4']
          ),
          t(
            '2.2 Tengsizliklar va intervallar usuli',
            'Chiziqli, kvadratik va ratsional tengsizliklarni yechish.',
            'Manfiy songa ko‘paytirilganda yoki bo‘linganda tengsizlik ishorasi qarama-qarshisiga o‘zgaradi.',
            ['Tengsizlik', 'Intervallar usuli'],
            ['−ax > b ⇒ x < −b/a (a > 0)'],
            ['(x − 2)(x + 3) > 0 ⇒ x ∈ (−∞; −3) ∪ (2; +∞)']
          ),
        ],
      },
      {
        title: '3-bob. Funksiyalar va ularning grafiklari',
        topics: [
          t(
            '3.1 Funksiyaning aniqlanish sohasi va qiymatlari',
            'Chiziqli, kvadratik, darajali va trigonometrik funksiyalar xossalari.',
            'Funksiyaning o‘sish, kamayish oraliqlari, juft-toqligi va nollarini aniqlash.',
            ['Aniqlanish sohasi D(f)', 'Qiymatlar sohasi E(f)'],
            ['y = ax² + bx + c, x₀ = −b / (2a)'],
            ['y = 1 / (x − 4) da D(f): x ≠ 4']
          ),
          t(
            '3.2 Grafik siljitish va ekstremumlar',
            'Grafiklar yordamida tenglamalar ildizlari sonini topish.',
            'f(x − a) + b grafigi f(x) grafigini o‘ngga a, yuqoriga b birlik siljitish bilan hosil bo‘ladi.',
            ['Parabola', 'Asimptota', 'Ekstremum'],
            ['y = f(x − a) + b'],
            ['y = (x − 2)² + 1 parabolaning uchi (2; 1) da']
          ),
        ],
      },
      {
        title: '4-bob. Kombinatorika, ehtimollar va analiz elementlari',
        topics: [
          t(
            '4.1 Kombinatorika: o‘rinlashtirish va guruhlash',
            'Faktorial n!, Pₙ, Aₙᵏ va Cₙᵏ formulalari.',
            'Tanlash tartibi muhim bo‘lsa o‘rinlashtirish (A), muhim bo‘lmasa guruhlash (C) ishlatiladi.',
            ['Faktorial', 'Guruhlash Cₙᵏ'],
            ['Cₙᵏ = n! / (k!(n−k)!)'],
            ['5 kishidan 2 kishilik jamoa: C₅² = 10 usul']
          ),
          t(
            '4.2 Ehtimollar nazariyasi va statistika',
            'Klassik ehtimollik P(A) = m/n, moda, mediana va o‘rtacha.',
            'Hodisaning ro‘y berish ehtimoli 0 dan 1 gacha bo‘lib, qulay imkoniyatlar sonining barcha imkoniyatlarga nisbatidir.',
            ['Ehtimollik', 'Mediana', 'Dispersiya'],
            ['P(A) = m / n'],
            ['Kubik tashlanganda juft son tushish ehtimoli 3/6 = 0.5']
          ),
        ],
      },
    ],
  }),

  geometriya: (grade) => ({
    ch1ExtraTopics: [
      t(
        '1.2 Geometrik tushunchalar va isbotlash usullari',
        `${grade}-sinf aksiomalar, teoremalar va teskari faraz usuli.`,
        'Har bir teorema shart va xulosadan iborat bo‘lib, avvalgi aksioma va teoremalar asosida isbotlanadi.',
        ['Aksioma', 'Teorema', 'Isbot'],
        [],
        ['Teskari faraz bilan parallellikni isbotlash.']
      ),
    ],
    chapters: [
      {
        title: '2-bob. Uchburchaklar va ko‘pburchaklar',
        topics: [
          t(
            '2.1 Ko‘pburchaklarning burchaklari va xossalari',
            'Parallelogramm, romb, trapetsiya va muntazam ko‘pburchaklar.',
            'n-burchak ichki burchaklari yig‘indisi 180°·(n − 2) ga teng.',
            ['Parallelogramm', 'Trapetsiya', 'Romb'],
            ['Σ = 180°·(n − 2)'],
            ['Oltiburchak burchaklari yig‘indisi = 720°.']
          ),
          t(
            '2.2 Yuzalar va o‘xshashlik teoremalari',
            'Uchburchak va to‘rtburchaklar yuzasi, Fales teoremasi.',
            'O‘xshash figuralar yuzalari nisbati o‘xshashlik koeffitsiyentining kvadratiga teng: S₁/S₂ = k².',
            ['Yuza', 'Fales teoremasi', 'O‘xshashlik (k)'],
            ['S_Δ = ½·a·h', 'S₁/S₂ = k²'],
            ['Tomonlari 2 marta oshsa yuza 4 marta ortadi.']
          ),
        ],
      },
      {
        title: '3-bob. Aylana, urinma va burchaklar',
        topics: [
          t(
            '3.1 Markaziy va ichki chizilgan burchaklar',
            'Vatarlar xossasi, urinma va kesuvchilar.',
            'Ichki chizilgan burchak o‘zi tiralgan yoyning yarmiga teng; urinma radiusga perpendikulyar.',
            ['Vatar', 'Urinma', 'Yoy'],
            ['∠ichki = ½ · ∠markaziy'],
            ['Diametrga tiralgan ichki burchak 90°.']
          ),
          t(
            '3.2 Ichki va tashqi chizilgan aylanalar',
            'Uchburchak atrofida va ichiga chizilgan aylana radiuslari.',
            'S = p·r (ichki radius r), R = abc / (4S) (tashqi radius R).',
            ['Ichki aylana (r)', 'Tashqi aylana (R)'],
            ['S = p·r', 'R = abc/(4S)'],
            ['3-4-5 to‘g‘ri burchakli uchburchakda r = 1, R = 2.5']
          ),
        ],
      },
      {
        title: '4-bob. Koordinatalar, vektorlar va fazoviy jismlar',
        topics: [
          t(
            '4.1 Vektorlar va skalyar ko‘paytma',
            'Tekislik va fazoda vektorlarni qo‘shish hamda burchak topish.',
            'Ikki vektor perpendikulyar bo‘lishi uchun ularning skalyar ko‘paytmasi nolga teng bo‘lishi shart.',
            ['Vektor', 'Skalyar ko‘paytma'],
            ['a⃗ · b⃗ = |a⃗||b⃗|cos α = x₁x₂ + y₁y₂'],
            ['a⃗(3, 4) vektor uzunligi = 5']
          ),
          t(
            '4.2 Geometrik masalalarni amaliyotga tatbiq etish',
            'Masofa, balandlik va hajmlarni aniqlash.',
            'Trigonometrik va geometrik formulalar me’morchilik va muhandislikda qo‘llanadi.',
            ['Amaliy geometriya', 'Masofa formulasi'],
            ['d = √((x₂−x₁)² + (y₂−y₁)²)'],
            ['A(1,2) va B(4,6) orasidagi masofa = 5.']
          ),
        ],
      },
    ],
  }),

  fizika: (grade) => ({
    ch1ExtraTopics: [
      t(
        '1.2 Fizik kattaliklar, o‘lchov xatoliklari va vektorlar',
        `${grade}-sinfda SI birliklar sistemasi va tajriba o‘lchovlari.`,
        'Xalqaro SI sistemasida asosiy birliklar: metr (m), kilogramm (kg), sekund (s), amper (A), kelvin (K).',
        ['SI sistemasi', 'Skalyar', 'Vektor'],
        ['1 km/soat ≈ 0.278 m/s'],
        ['72 km/soat = 20 m/s']
      ),
    ],
    chapters: [
      {
        title: '2-bob. Saqlanish qonunlari va energiya',
        topics: [
          t(
            '2.1 Impuls va energiyaning saqlanish qonuni',
            'Kinetik va potensial energiya, yopiq sistemada impuls saqlanishi.',
            'Yopiq sistemadagi jismlar impulslarining vektor yig‘indisi o‘zgarmas qoladi.',
            ['Impuls (p)', 'Kinetik energiya', 'Potensial energiya'],
            ['p = m·v', 'E_k = mv²/2', 'E_p = mgh'],
            ['2 kg jism 5 m/s tezlikda E_k = 25 J']
          ),
          t(
            '2.2 Foydali ish koeffitsiyenti (FIK) va quvvat',
            'Mexanik ish A = F·s·cos α, quvvat N = A/t va FIK η.',
            'Hech bir mexanizm energiyadan ortiq ish bajara olmaydi; FIK doimo 100% dan kichik.',
            ['Ish (J)', 'Quvvat (W)', 'FIK (η)'],
            ['A = F·s·cos α', 'P = A / t', 'η = (A_f / A_u)·100%'],
            ['10 s da 500 J ish bajargan dvigatel quvvati 50 W.']
          ),
        ],
      },
      {
        title: '3-bob. Molekulyar, elektr va magnit hodisalar',
        topics: [
          t(
            '3.1 Issiqlik jarayonlari va elektr maydon',
            'Issiqlik miqdori Q = cmΔT va Kulon qonuni.',
            'Jismlar qizdirilganda yoki sovitilganda yutiladigan/ajraladigan issiqlik solishtirma issiqlik sig‘imiga bog‘liq.',
            ['Issiqlik miqdori', 'Elektr maydon', 'Kulon qonuni'],
            ['Q = c·m·ΔT', 'F = k·|q₁q₂|/r²'],
            ['1 kg suvni 10 °C isitish uchun 42 kJ kerak.']
          ),
          t(
            '3.2 Magnit maydon va elektromagnit induksiya',
            'Amper kuchi, Lorens kuchi va Faradey induksiya qonuni.',
            'O‘zgaruvchan magnit oqimi o‘tkazgichda induksion elektr yurituvchi kuch hosil qiladi.',
            ['Magnit induksiya (T)', 'Induksiya EYuK'],
            ['F_A = B·I·l·sin α', 'ε = −ΔΦ / Δt'],
            ['Generatorlarda mexanik energiya elektrga aylanadi.']
          ),
        ],
      },
      {
        title: '4-bob. Optika, kvant va zamonaviy fizika',
        topics: [
          t(
            '4.1 Yorug‘likning qaytishi va sinishi (Snellius qonuni)',
            'Ko‘zgu, linzalar va to‘la ichki qaytish hodisasi.',
            'Yorug‘lik bir muhitdan ikkinchisiga o‘tganda tezligi o‘zgarishi sababli sinadi.',
            ['Sinish ko‘rsatkichi (n)', 'Fokus masofasi'],
            ['n₁·sin α = n₂·sin β'],
            ['Optik tolali aloqa to‘la ichki qaytishga asoslanadi.']
          ),
          t(
            '4.2 Atom va yadro fizikasi asoslari',
            'Radioaktiv yemirilish, yarim yemirilish davri va bog‘lanish energiyasi.',
            'Atom yadrosi proton va neytronlardan iborat; massa defekti ulkan yadro energiyasini beradi.',
            ['Izotop', 'Proton / Neytron', 'Yadro energiyasi'],
            ['N = N₀ · 2^(−t/T)', 'E = Δm·c²'],
            ['Yarim yemirilish davri T=2 kunda 6 kundan so‘ng 1/8 qismi qoladi.']
          ),
        ],
      },
    ],
  }),

  kimyo: (grade) => ({
    ch1ExtraTopics: [
      t(
        '1.2 Modda miqdori (mol) va Avogadro qonuni',
        `${grade}-sinf kimyoviy hisoblar: molyar massa, molyar hajm (22.4 l/mol).`,
        '1 mol har qanday moddada 6.02·10²³ ta zarracha bor; normal sharoitda 1 mol gaz 22.4 litr hajm egallaydi.',
        ['Mol', 'Avogadro soni', 'Molyar hajm'],
        ['n = m/M = V/22.4 = N/N_A'],
        ['44 g CO₂ (M=44 g/mol) = 1 mol = 22.4 l (n.sh.)']
      ),
    ],
    chapters: [
      {
        title: '2-bob. Atom tuzilishi va kimyoviy bog‘lanish',
        topics: [
          t(
            '2.1 Davriy jadval va elektron konfiguratsiya',
            's, p, d orbitallar, davr va guruh bo‘yicha xossalar o‘zgarishi.',
            'Elementning kimyoviy xossalari tashqi energetik qavatdagi valent elektronlar soniga bog‘liq.',
            ['Orbital', 'Valent elektron', 'Elektromanfiylik'],
            ['N_max = 2n²'],
            ['Kislorod (Z=8): 1s² 2s² 2p⁴']
          ),
          t(
            '2.2 Ion, kovalent va metall bog‘lanish',
            'Kristall panjara turlari va modda fizik xossalari.',
            'Ion bog‘lanish metall va nometall orasida, kovalent bog‘lanish umumiy elektron juftlar hisobiga hosil bo‘ladi.',
            ['Ion bog‘', 'Qutbli kovalent', 'Kristall panjara'],
            [],
            ['NaCl — ion bog‘, H₂O — qutbli kovalent bog‘.']
          ),
        ],
      },
      {
        title: '3-bob. Eritmalar, pH va reaksiya tezligi',
        topics: [
          t(
            '3.1 Eritma konsentratsiyasi va foiz ulush',
            'Massa ulushi ω va molyar konsentratsiya C_M hisoblash.',
            'Eritmadagi erigan modda massa ulushi erigan modda massasining umumiy eritma massasiga nisbatidir.',
            ['Eritma', 'Massa ulushi (ω)', 'Molyarlik'],
            ['ω = (m_modda / m_eritma)·100%', 'C = n / V'],
            ['20 g tuz + 180 g suv = 200 g 10% li eritma.']
          ),
          t(
            '3.2 Reaksiya tezligi va kimyoviy muvozanat',
            'Vant-Goff qoidasi, katalizator va Le Shatelye prinsipi.',
            'Harorat, konsentratsiya va katalizator reaksiya tezligini oshiradi.',
            ['Reaksiya tezligi', 'Katalizator', 'Muvozanat'],
            ['v₂ = v₁ · γ^((T₂−T₁)/10)'],
            ['Harorat 20 °C oshsa (γ=2) tezlik 4 marta ortadi.']
          ),
        ],
      },
      {
        title: '4-bob. Elementlar kimyosi va kundalik hayot',
        topics: [
          t(
            '4.1 Metallar va nometallarning asosiy xossalari',
            'Bekatov qatori, korroziya va o‘g‘itlar kimyosi.',
            'Aktiv metallar kislotalardan vodorodni siqib chiqaradi; azotli va fosforli o‘g‘itlar hosildorlikni oshiradi.',
            ['Aktivlik qatori', 'Korroziya', 'Mineral o‘g‘it'],
            ['Zn + 2HCl → ZnCl₂ + H₂↑'],
            ['Cu + HCl reaksiya bermaydi, chunki Cu vodoroddan keyin turadi.']
          ),
          t(
            '4.2 Ekologik kimyo va laboratoriya texnikasi',
            'Kislotali yomg‘irlar, issiqxona effekti va xavfsizlik.',
            'Sanoat chiqindilarini tozalash va yashil kimyo tamoyillari atrof-muhitni asraydi.',
            ['Yashil kimyo', 'pH', 'Neytrallash'],
            [],
            ['Kislota bilan ishlashda himoya ko‘zoynagi taqish.']
          ),
        ],
      },
    ],
  }),

  biologiya: (grade) => ({
    ch1ExtraTopics: [
      t(
        '1.2 Biologik tadqiqot usullari va hujayra nazariyasi',
        `${grade}-sinf mikroskopiya, sitologiya va hayot darajalari.`,
        'Barcha tirik organizmlar hujayraviy tuzilishga ega; hujayra tiriklikning eng kichik funksional birligidir.',
        ['Hujayra nazariyasi', 'Organoid', 'Mikroskop'],
        [],
        ['Yadro irsiy axborotni saqlaydi, mitoxondriya energiya ishlab chiqaradi.']
      ),
    ],
    chapters: [
      {
        title: '2-bob. Moddalar almashinuvi va fiziologiya',
        topics: [
          t(
            '2.1 Oziqlanish, nafas olish va energiya',
            'Avtotrof va geterotrof organizmlar, hujayra nafas olishi.',
            'Avtotroflar anorganik moddalardan organik modda sintezlaydi; geterotroflar tayyor organik modda bilan oziqlanadi.',
            ['Avtotrof', 'Geterotrof', 'Metabolizm'],
            [],
            ['Yashil o‘simliklar — avtotrof; zamburug‘lar — geterotrof.']
          ),
          t(
            '2.2 Ichki muhit, gomeostaz va gumoral boshqaruv',
            'Organizm ichki muvozanatini saqlash mexanizmlari.',
            'Nerv va endokrin tizimlar organizm faoliyatini uyg‘unlashtirib gomeostazni ta’minlaydi.',
            ['Gomeostaz', 'Gormon', 'Refleks'],
            [],
            ['Insulin qondagi glyukoza miqdorini tartibga soladi.']
          ),
        ],
      },
      {
        title: '3-bob. Ko‘payish, irsiyat va rivojlanish',
        topics: [
          t(
            '3.1 Jinssiz va jinsiy ko‘payish, ontogenez',
            'Hujayra bo‘linishi, urug‘lanish va individual rivojlanish.',
            'Jinsiy ko‘payishda ota va ona belgilari qo‘shilib yangi kombinatsiyalar paydo bo‘ladi.',
            ['Ontogenez', 'Zigota', 'Gameta'],
            ['2n → n (meyoz)'],
            ['Urug‘langan tuxum hujayra (zigota) diploid to‘plamga ega.']
          ),
          t(
            '3.2 Irsiyat va o‘zgaruvchanlik asoslari',
            'Gen, xromosoma, mutatsiya va biotexnologiya.',
            'Genetik axborot DNK molekulasida kodlangan bo‘lib avloddan avlodga o‘tadi.',
            ['DNK', 'Gen', 'Xromosoma', 'O‘zgaruvchanlik'],
            [],
            ['Genetik injeneriyada insulin ishlab chiqarish.']
          ),
        ],
      },
      {
        title: '4-bob. Ekologiya va biosferani muhofaza qilish',
        topics: [
          t(
            '4.1 Ekologik omillar va oziq zanjirlari',
            'Abiotik, biotik va antropogen omillar hamda biotsenoz.',
            'Ekotizimda energiya oqimi bir tomonlama bo‘lib, moddalar davriy aylanadi.',
            ['Abiotik omil', 'Oziq zanjiri', 'Biotsenoz'],
            [],
            ['O‘simlik → Chigirtka → Qurbaqa → Ilon.']
          ),
          t(
            '4.2 Biologik xilma-xillik va Qizil kitob',
            'O‘zbekiston qo‘riqxonalari va noyob turlarni asrash.',
            'Orolbo‘yi ekologiyasini tiklash va noyob hayvon-o‘simlik turlarini himoyalash dolzarb vazifadir.',
            ['Qizil kitob', 'Qo‘riqxona', 'Biosfera'],
            [],
            ['Chatqol va Hisor davlat qo‘riqxonalari.']
          ),
        ],
      },
    ],
  }),

  tabiiy: (grade) => ({
    ch1ExtraTopics: [
      t(
        '1.2 Ilmiy kuzatish va tajriba o‘tkazish',
        `${grade}-sinf Science: gipoteza, o‘lchash asboblari va xavfsizlik.`,
        'Tabiiy fanlarda bilimlar kuzatish, savol qo‘yish, gipoteza bildirish va tajriba orqali tekshiriladi.',
        ['Gipoteza', 'Kuzatish', 'Tajriba'],
        [],
        ['Termometr bilan suv haroratini o‘lchash.']
      ),
    ],
    chapters: [
      {
        title: '2-bob. Tirik organizmlar va inson salomatligi',
        topics: [
          t(
            '2.1 O‘simlik va hayvonlarning hayotiy jarayonlari',
            'Nafas olish, oziqlanish, o‘sish va tashqi muhitga moslashuv.',
            'Cho‘l o‘simliklari (saksovul, yantoq) suvni tejash uchun barglari tikanakka aylangan.',
            ['Moslashuv', 'Yashash muhiti'],
            [],
            ['Tuya o‘rkachida zaxira yog‘ saqlaydi.']
          ),
          t(
            '2.2 Sog‘lom ovqatlanish va tana a’zolari',
            'Oqsillar, uglevodlar, vitaminlar va suvning ahamiyati.',
            'Meva va sabzavotlar vitaminlarga boy bo‘lib immunitetni mustahkamlaydi.',
            ['Vitaminlar', 'Immunitet', 'Ratsion'],
            [],
            ['Kunlik suv muvozanatini saqlash.']
          ),
        ],
      },
      {
        title: '3-bob. Energiya, kuch, yorug‘lik va tovush',
        topics: [
          t(
            '3.1 Energiya turlari va manbalari',
            'Quyosh, shamol, suv energiyasi va elektr zanjiri.',
            'Qayta tiklanuvchi energiya manbalari (quyosh panellari, shamol turbinalari) atrof-muhitga zarar yetkazmaydi.',
            ['Qayta tiklanuvchi energiya', 'Elektr zanjiri'],
            [],
            ['Batareya, sim va lampochkadan oddiy zanjir tuzish.']
          ),
          t(
            '3.2 Yorug‘lik, soya va tovush to‘lqinlari',
            'Yorug‘likning to‘g‘ri chiziq bo‘ylab tarqalishi va tovush tebranishlari.',
            'Shaffof bo‘lmagan jismlar orqasida soya hosil bo‘ladi; tovush tebranayotgan jismdan chiqadi.',
            ['Yorug‘lik', 'Soya', 'Tovush'],
            [],
            ['Ertalab va kechqurun soya uzun, tushda qisqa bo‘ladi.']
          ),
        ],
      },
      {
        title: '4-bob. Yer, koinot va ekologiya',
        topics: [
          t(
            '4.1 Yer qobiqlari va foydali qazilmalar',
            'Litosfera, gidrosfera, atmosfera va O‘zbekiston tabiiy boyliklari.',
            'Yer po‘sti tog‘ jinslari va minerallardan iborat; foydali qazilmalardan oqilona foydalanish kerak.',
            ['Litosfera', 'Gidrosfera', 'Atmosfera'],
            [],
            ['Oltin, mis, tabiiy gaz va marmar konlari.']
          ),
          t(
            '4.2 Suv aylanishi va iqlimni asrash',
            'Bug‘lanish, kondensatsiya, yog‘in va ekologik iz.',
            'Quyosh issiqligi ta’sirida suv bug‘lanib bulut hosil qiladi va yog‘in bo‘lib Yerga qaytadi.',
            ['Suv aylanishi', 'Kondensatsiya', 'Ekologiya'],
            [],
            ['Chiqindilarni qayta ishlash tabiatni asraydi.']
          ),
        ],
      },
    ],
  }),

  geografiya: (grade) => ({
    ch1ExtraTopics: [
      t(
        '1.2 Geografik xaritalar, masshtab va koordinatalar',
        `${grade}-sinf kenglik, uzunlik, azimut va xarita proyeksiyalari.`,
        'Har bir nuqtaning Yer yuzasidagi o‘rni geografik kenglik (0°–90°) va uzunlik (0°–180°) bilan aniqlanadi.',
        ['Masshtab', 'Kenglik', 'Uzunlik'],
        ['1:100 000 ⇒ 1 sm = 1 km'],
        ['Toshkent koordinatalari ≈ 41° sh.k., 69° sh.u.']
      ),
    ],
    chapters: [
      {
        title: '2-bob. Tabiiy sharoit, relyef va iqlim',
        topics: [
          t(
            '2.1 Litosfera plitalari va relyef shakllari',
            'Tog‘lar, tekisliklar, zilzilalar va vulqonlar.',
            'Ichki (endogen) kuchlar tog‘larni ko‘taradi, tashqi (ekzogen) kuchlar ularni yemirib tekislaydi.',
            ['Relyef', 'Plitalar', 'Endogen kuch'],
            [],
            ['Pomir-Oloy va Tyan-Shan yosh tog‘ tizmalaridir.']
          ),
          t(
            '2.2 Atmosfera sirkulyatsiyasi va iqlim mintaqalari',
            'Harorat, atmosfera bosimi, shamollar va yog‘in taqsimoti.',
            'Ekvatordan qutblarga borgan sari quyosh nurlari burchagi kamayib havo harorati pasayadi.',
            ['Iqlim', 'Siklon', 'Yog‘in'],
            [],
            ['O‘zbekiston keskin kontinental iqlim mintaqasida joylashgan.']
          ),
        ],
      },
      {
        title: '3-bob. Aholi, resurslar va xo‘jalik tarmoqlari',
        topics: [
          t(
            '3.1 Aholi joylashuvi va demografiya',
            'Aholi zichligi, migratsiya va urbanizatsiya jarayonlari.',
            'Aholi zichligi hududning tabiiy sharoiti, suv manbalari va sanoat rivojlanishiga bog‘liq.',
            ['Demografiya', 'Zichlik', 'Migratsiya'],
            ['Zichlik = Aholi / Maydon'],
            ['Vodiy viloyatlarida aholi zichligi respublikada eng yuqori.']
          ),
          t(
            '3.2 Sanoat, qishloq xo‘jaligi va transport',
            'Energetika, metallurgiya, paxtachilik, bog‘dorchilik va logistika.',
            'Iqtisodiyotning barqaror o‘sishi xomashyoni qayta ishlash va yashil energetikaga bog‘liq.',
            ['Agrosanoat', 'Logistika', 'Eksport'],
            [],
            ['Navoiy va Olmaliq kon-metallurgiya majmualari.']
          ),
        ],
      },
      {
        title: '4-bob. Mintaqalar va ekologik barqarorlik',
        topics: [
          t(
            '4.1 Jahon va Markaziy Osiyo mamlakatlari',
            'Qo‘shni davlatlar bilan transchegaraviy hamkorlik.',
            'Markaziy Osiyo davlatlari umumiy suv, energetika va transport yo‘laklari orqali bog‘langan.',
            ['Markaziy Osiyo', 'Integratsiya'],
            [],
            ['O‘zbekiston–Qozog‘iston–Qirg‘iziston–Tojikiston–Turkmaniston.']
          ),
          t(
            '4.2 Global ekologik muammolar va yechimlar',
            'Iqlim o‘zgarishi, cho‘llanish va Orolbo‘yi hududini ko‘kalamzorlashtirish.',
            'Orol dengizining qurigan tubida saksovulzorlar barpo etish ekologik vaziyatni yumshatmoqda.',
            ['Cho‘llanish', 'Yashil makon', 'Barqarorlik'],
            [],
            ['Suv tejovchi tomchilatib sug‘orish texnologiyasi.']
          ),
        ],
      },
    ],
  }),

  tarix: (grade) => ({
    ch1ExtraTopics: [
      t(
        '1.2 Manbashunoslik va tarixiy davrlashtirish',
        `${grade}-sinf tarixiy davrlar, xronologiya va xaritalar bilan ishlash.`,
        'Tarixiy voqealarni sabab va oqibat zanjirida tahlil qilish davr mohiyatini ochadi.',
        ['Xronologiya', 'Manba', 'Sabab-oqibat'],
        [],
        ['Tarixiy xaritada davlatlar chegarasini kuzatish.']
      ),
    ],
    chapters: [
      {
        title: '2-bob. Davlatchilik va ijtimoiy-iqtisodiy hayot',
        topics: [
          t(
            '2.1 Davlat boshqaruvi va islohotlar',
            'Markaziy hokimiyat, soliq tizimi, armiya va qonunchilik.',
            'Kuchli davlatchilik adolatli qonunlar, mudofaa qudrati va iqtisodiy barqarorlikka tayanadi.',
            ['Islohot', 'Boshqaruv', 'Soliq'],
            [],
            ['Tuzuklar va kodekslarning jamiyatdagi roli.']
          ),
          t(
            '2.2 Savdo yo‘llari, shaharlar va hunarmandchilik',
            'Buyuk Ipak yo‘li, bozorlar, tanga zarb qilish va diplomatiya.',
            'Karvon yo‘llari nafaqat savdo, balki ilm-fan va madaniyat almashinuviga xizmat qilgan.',
            ['Savdo', 'Karvon', 'Diplomatiya'],
            [],
            ['Samarqand, Buxoro va Xiva — qadimiy madaniyat markazlari.']
          ),
        ],
      },
      {
        title: '3-bob. Ilm-fan, madaniyat va ma’naviy meros',
        topics: [
          t(
            '3.1 Buyuk allomalar va ilmiy kashfiyotlar',
            'Matematika, astronomiya, tibbiyot va falsafa rivoji.',
            'Movarounnahr allomalari jahon sivilizatsiyasi taraqqiyotiga poydevor qo‘ygan.',
            ['Alloma', 'Madrasa', 'Rasadxona'],
            [],
            ['Al-Xorazmiy, Beruniy, Ibn Sino, Ulug‘bek asarlari.']
          ),
          t(
            '3.2 Me’morchilik, san’at va adabiy muhit',
            'Tarixiy obidalar, miniatyura va xattotlik san’ati.',
            'Registon, Ichan qal’a va Poyikalon majmualari milliy me’morchilikning durdonalaridir.',
            ['Me’morchilik', 'Miniatyura', 'Meros'],
            [],
            ['Kamoliddin Behzod miniatyura maktabi.']
          ),
        ],
      },
      {
        title: '4-bob. Tarixiy saboqlar va zamonaviy dunyo',
        topics: [
          t(
            '4.1 Milliy uyg‘onish va ozodlik harakatlari',
            'Mustaqillik, suverenitet va ma’rifatparvarlik g‘oyalari.',
            'Ozodlik va taraqqiyotga intilish har bir xalq tarixining hal qiluvchi bosqichidir.',
            ['Suverenitet', 'Ma’rifat', 'Hamkorlik'],
            [],
            ['Tarixiy shaxslar jasoratidan saboq chiqarish.']
          ),
          t(
            '4.2 Tarixiy jarayonlarni qiyosiy tahlil qilish',
            'Turli mintaqalar taraqqiyotini solishtirish va xulosa chiqarish.',
            'Tarixni bilish bugungi islohotlarni to‘g‘ri baholash va kelajakni rejalashtirishga yordam beradi.',
            ['Qiyosiy tahlil', 'Sivilizatsiya'],
            [],
            ['Hujjat va guvohliklarni tanqidiy solishtirish.']
          ),
        ],
      },
    ],
  }),

  informatika: (grade) => ({
    ch1ExtraTopics: [
      t(
        '1.2 Raqamli xavfsizlik va axborot etikasi',
        `${grade}-sinf: kuchli parollar, mualliflik huquqi va kiberxavfsizlik.`,
        'Shaxsiy ma’lumotlarni himoyalash, phishing hujumlarini tanish va litsenziyalarga amal qilish zarur.',
        ['Kiberxavfsizlik', 'Phishing', '2FA'],
        [],
        ['Katta-kichik harf, raqam va belgili 12+ belgili parol.']
      ),
    ],
    chapters: [
      {
        title: '2-bob. Algoritmlar va dasturlash amaliyoti',
        topics: [
          t(
            '2.1 Shartli operatorlar va takrorlash (tsikl)',
            'Tarmoqlanish, for/while tsikllari va mantiqiy ifodalar.',
            'Tsikl bir xil amallarni ko‘p marta takrorlamasdan ixcham bajarish imkonini beradi.',
            ['for / while', 'Shart operatori', 'Mantiqiy amal'],
            ['for i in range(1, 11): sum += i'],
            ['1 dan 10 gacha sonlar yig‘indisini hisoblash = 55.']
          ),
          t(
            '2.2 Funksiyalar, massivlar va muammoni bo‘lish',
            'Dasturni kichik funksiyalarga ajratish va xatolarni tuzatish (debug).',
            'Dekompozitsiya murakkab masalani kichik, sinab ko‘rish oson qismlarga ajratadi.',
            ['Funksiya', 'Massiv / List', 'Debugging'],
            [],
            ['Ro‘yxatdagi eng katta elementni topuvchi funksiya.']
          ),
        ],
      },
      {
        title: '3-bob. Ma’lumotlar, jadvallar va veb-texnologiyalar',
        topics: [
          t(
            '3.1 Elektron jadvallar va ma’lumotlar tahlili',
            'SUM, AVERAGE, IF formulalari, saralash va grafik tuzish.',
            'Elektron jadvallar katta hajmdagi raqamlarni tez tahlil qilish va vizuallashtirish uchun qulay.',
            ['Formula', 'Filtrlash', 'Diagramma'],
            ['=AVERAGE(B2:B20)', '=IF(C2>=95, "Ochildi", "Yopiq")'],
            ['Sinf o‘zlashtirish jadvalini tuzish.']
          ),
          t(
            '3.2 Internet, veb-sahifalar va tarmoq protokollari',
            'IP manzil, DNS, HTTP/HTTPS va veb-dizayn asoslari.',
            'Brauzer DNS orqali domen nomini IP manzilga aylantiradi va HTTPS orqali shifrlangan ma’lumot oladi.',
            ['IP', 'DNS', 'HTTPS', 'HTML/CSS'],
            [],
            ['Semantik HTML teglari bilan sahifa tuzilishi.']
          ),
        ],
      },
      {
        title: '4-bob. Loyiha ishi va zamonaviy IT yo‘nalishlari',
        topics: [
          t(
            '4.1 Kichik dasturiy loyiha yaratish',
            'Talab qo‘yish, algoritm chizish, kod yozish va testlash.',
            'Har bir dasturiy loyiha g‘oya, prototip, kodlash va testlash bosqichlaridan o‘tadi.',
            ['Prototip', 'Testlash', 'Algoritm'],
            [],
            ['Viktorina yoki kalkulyator ilovasi yaratish.']
          ),
          t(
            '4.2 Sun’iy intellekt va avtomatlashtirish asoslari',
            'Ma’lumotlar asosida qaror qabul qilish va AI odobi.',
            'AI tizimlari katta ma’lumotlardan qonuniyat topadi; natijalarni inson tanqidiy tekshirishi kerak.',
            ['Sun’iy intellekt', 'Dataset', 'Etika'],
            [],
            ['Matn tarjimasi va tasvirni tanish misollari.']
          ),
        ],
      },
    ],
  }),

  ingliz: (grade) => ({
    ch1ExtraTopics: [
      t(
        '1.2 Vocabulary Expansion & Collocations',
        `Grade ${grade} academic and everyday collocations, phrasal verbs, and word formation.`,
        'Learning words in natural collocations (e.g., "make progress", "do homework") improves fluency and accuracy.',
        ['Collocations', 'Prefixes / Suffixes'],
        [],
        ['She made significant progress in English this term.']
      ),
    ],
    chapters: [
      {
        title: '2-bob. Grammar Accuracy in Context',
        topics: [
          t(
            '2.1 Verb Tenses & Time Expressions',
            'Choosing the right tense across present, past, and future contexts.',
            'Time markers such as "already", "while", "since", and "by next year" guide accurate tense choice.',
            ['Tense Contrast', 'Time Markers'],
            ['Have/Has + V3 (Present Perfect)'],
            ['We have studied this textbook since September.']
          ),
          t(
            '2.2 Modals, Clauses & Sentence Linking',
            'Expressing obligation, probability, contrast, and cause-effect.',
            'Linking words (however, although, therefore) connect ideas smoothly in speaking and writing.',
            ['Modal Verbs', 'Linking Words'],
            [],
            ['Although the task was challenging, he solved it independently.']
          ),
        ],
      },
      {
        title: '3-bob. Reading Comprehension & Listening',
        topics: [
          t(
            '3.1 Skimming, Scanning & Main Idea',
            'Finding key arguments, specific facts, and writer attitude in texts.',
            'Skim a passage first for overall meaning, then scan for dates, names, or key evidence.',
            ['Skimming', 'Scanning', 'Inference'],
            [],
            ['Identifying topic sentences in each paragraph.']
          ),
          t(
            '3.2 Everyday & Academic Listening Strategies',
            'Predicting content, catching key details, and note-taking.',
            'Focus on stressed keywords and signposting phrases like "firstly", "on the other hand".',
            ['Note-taking', 'Signposting'],
            [],
            ['Summarizing a 2-minute dialogue in 3 bullet points.']
          ),
        ],
      },
      {
        title: '4-bob. Speaking Fluency & Structured Writing',
        topics: [
          t(
            '4.1 Expressing Opinions & Dialogues',
            'Giving reasons, agreeing politely, and comparing options.',
            'Support every opinion with "because..." and a concrete real-life example.',
            ['Fluency', 'Opinion Phrases'],
            [],
            ['In my view, reading textbooks daily builds strong vocabulary.']
          ),
          t(
            '4.2 Paragraph, Letter & Essay Writing',
            'Writing clear topic sentences, supporting details, and conclusions.',
            'Check spelling, punctuation, and subject-verb agreement before submitting your draft.',
            ['Topic Sentence', 'Proofreading'],
            [],
            ['Writing a 120-word opinion paragraph with 2 examples.']
          ),
        ],
      },
    ],
  }),

  rus_tili: (grade) => ({
    ch1ExtraTopics: [
      t(
        '1.2 Orfografiya i proiznosheniye',
        `${grade}-sinf uchun urg‘u, unli-undoshlar imlosi va talaffuz me’yorlari.`,
        'Pravilnoye udareniye i proverka bezudarnyx glasnyx v korne slova delayut rech gramotnoy.',
        ['Орфография', 'Ударение', 'Корень'],
        [],
        ['Вода́ — во́ды, гора́ — го́ры.']
      ),
    ],
    chapters: [
      {
        title: '2-bob. Morfologiya va so‘z turkumlari',
        topics: [
          t(
            '2.1 Imya sushchestvitelnoye, prilagatelnoye i chislitelnoye',
            'Jins, son, kelishiklarda to‘g‘ri moslashuv (soglasovaniye).',
            'Prilagatelnyye soglasuyutsya s sushchestvitelnymi v rode, chisle i padeje.',
            ['Род', 'Число', 'Согласование'],
            [],
            ['Интересная книга, интересный урок, интересное задание.']
          ),
          t(
            '2.2 Glagol: vid, vremya i nakloneniye',
            'Sovershennyy (nima qildi?) va nesovershennyy (nima qilyapti?) turlar.',
            'Glagoly nesovershennogo vida oboznachayut dlitelnyy protsess (chital), sovershennogo — rezultat (prochital).',
            ['Совершенный вид', 'Несовершенный вид'],
            [],
            ['Я решал задачу — Я решил задачу.']
          ),
        ],
      },
      {
        title: '3-bob. Sintaksis va nutq madaniyati',
        topics: [
          t(
            '3.1 Postroyeniye prostyx i slojnyx predlojeniy',
            'So‘z tartibi, bog‘lovchilar (i, a, no, potomu chto, yesli) va vergul.',
            'Soyuzy svyazivayut chasti slojnogo predlojeniya i peredayut prichinu, uslovie ili protivopostavleniye.',
            ['Синтаксис', 'Союзы', 'Пунктуация'],
            [],
            ['Мы учимся каждый день, чтобы знать больше.']
          ),
          t(
            '3.2 Dialog i situativnoye obshcheniye',
            'Maktab, kutubxona, sayohat va kundalik mavzularda suhbat.',
            'V dialoge vajno ispolzovat formuly vejlivosti i tochnyye voprosy.',
            ['Диалог', 'Речевой этикет'],
            [],
            ['Подскажите, пожалуйста, на какой странице эта тема?']
          ),
        ],
      },
      {
        title: '4-bob. Matn tahlili va yozma bayon',
        topics: [
          t(
            '4.1 Chteniye i pereskaz xudojestvennyx tekstov',
            'Matnning asosiy g‘oyasini ajratish va reja tuzish.',
            'Vydeleniye mikrotekstov i klyuchevyx slov pomogayet tochno peredat soderjaniye.',
            ['Главная мысль', 'План текста'],
            [],
            ['Sostavleniye plana iz 4 punktov k rasskazu.']
          ),
          t(
            '4.2 Izlojeniye i mini-sochineniye',
            'Kirish, asosiy fikr va xulosa bilan bog‘liq matn yozish.',
            'Proverka logiki izlojeniya i otsutstviya rechevyx povtorov.',
            ['Сочинение', 'Аргументация'],
            [],
            ['Napisaniye otzyva o prochitannoy knige.']
          ),
        ],
      },
    ],
  }),

  tarbiya: (grade) => ({
    ch1ExtraTopics: [
      t(
        '1.2 Shaxsiy intizom va o‘z-o‘zini boshqarish',
        `${grade}-sinfda kun tartibi, mas’uliyat va hissiyotlarni boshqarish.`,
        'Intizomli inson o‘z vaqtini qadrlaydi va boshlagan ishini oxiriga yetkazadi.',
        ['Intizom', 'Mas’uliyat'],
        [],
        ['Har kuni o‘qish va dam olish vaqtini rejalashtirish.']
      ),
    ],
    chapters: [
      {
        title: '2-bob. Oila, jamoa va muloqot odobi',
        topics: [
          t(
            '2.1 Nizolarni tinch hal qilish va empatiya',
            'Boshqalarning fikrini tinglash va o‘zaro hurmat.',
            'Empatiya — o‘zini boshqa inson o‘rniga qo‘yib tushuna olish fazilatidir.',
            ['Empatiya', 'Murosa', 'Hurmat'],
            [],
            ['Bahsda dalil bilan, ovoz ko‘tarmasdan fikr bildirish.']
          ),
          t(
            '2.2 Halol mehnat va kasbga qiziqish',
            'Mehnatsevarlik, hamkorlik va jamoaviy loyiha.',
            'Har qanday yutuq ortida sabr va halol mehnat yotadi.',
            ['Mehnat', 'Hamkorlik'],
            [],
            ['Maktab tadbirini jamoa bo‘lib tayyorlash.']
          ),
        ],
      },
      {
        title: '3-bob. Fuqarolik madaniyati va huquq',
        topics: [
          t(
            '3.1 Huquq va burchlar muvozanati',
            'Qonunlarga hurmat, jamoat joylarida o‘zini tutish.',
            'Har bir huquq ortida boshqalarning huquqini hurmat qilish burchi turadi.',
            ['Huquq', 'Burch', 'Qonun'],
            [],
            ['Jamoat transporti va kutubxonada odob qoidalari.']
          ),
          t(
            '3.2 Raqamli etika va mediasavodxonlik',
            'Internetda xavfsiz, madaniyatli va tanqidiy fikrlash.',
            'Yolg‘on axborotga ishonmaslik va internetda hurmat saqlash muhimdir.',
            ['Raqamli etika', 'Tanqidiy fikrlash'],
            [],
            ['Manbani tekshirmasdan xabar tarqatmaslik.']
          ),
        ],
      },
      {
        title: '4-bob. Vatanparvarlik va umumbashariy qadriyatlar',
        topics: [
          t(
            '4.1 Milliy qadriyatlar va bag‘rikenglik',
            'Urf-odatlar, mehmondo‘stlik va turli madaniyatlarga hurmat.',
            'Milliy an’analarni asrash bilan birga umuminsoniy qadriyatlarni hurmat qilish lozim.',
            ['Qadriyat', 'Bag‘rikenglik'],
            [],
            ['Navro‘z va boshqa milliy bayramlar mazmuni.']
          ),
          t(
            '4.2 Ekologik ong va kelajak uchun mas’uliyat',
            'Tabiat resurslarini tejash va xayriya madaniyati.',
            'Bugungi tejamkorlik kelajak avlodlar uchun sog‘lom muhit yaratadi.',
            ['Ekologik ong', 'Tejamkorlik'],
            [],
            ['Suv va elektrni asrash, ko‘chat ekish.']
          ),
        ],
      },
    ],
  }),

  huquq: (grade) => ({
    ch1ExtraTopics: [
      t(
        '1.2 Huquqiy munosabatlar va huquqbuzarlik',
        `${grade}-sinf: huquq subyektlari, huquq layoqati va yuridik javobgarlik.`,
        'Huquqiy munosabat ishtirokchilari o‘zaro huquq va majburiyatlarga ega bo‘ladilar.',
        ['Huquq layoqati', 'Javobgarlik'],
        [],
        ['Qasddan qilingan zarar uchun fuqarolik yoki ma’muriy javobgarlik.']
      ),
    ],
    chapters: [
      {
        title: '2-bob. Konstitutsiyaviy tuzum va inson huquqlari',
        topics: [
          t(
            '2.1 Shaxsiy, siyosiy va ijtimoiy huquqlar',
            'Yashash, ta’lim olish, so‘z erkinligi va mehnat huquqlari.',
            'Konstitutsiya har bir fuqaroning sha’ni, qadr-qimmati va erkinliklarini kafolatlaydi.',
            ['Shaxsiy huquq', 'Ijtimoiy huquq'],
            [],
            ['Bepul umumiy o‘rta ta’lim kafolati.']
          ),
          t(
            '2.2 Davlat organlari va mahalliy o‘zini o‘zi boshqarish',
            'Qonun chiqaruvchi, ijro etuvchi, sud va mahalla instituti.',
            'Hokimiyat tarmoqlarining bo‘linishi adolat va muvozanatni ta’minlaydi.',
            ['Oliy Majlis', 'Sud', 'Mahalla'],
            [],
            ['Qonunlarni parlament qabul qiladi.']
          ),
        ],
      },
      {
        title: '3-bob. Fuqarolik, oila va mehnat huquqi',
        topics: [
          t(
            '3.1 Mulk huquqi va shartnomalar',
            'Shartnoma tuzish, iste’molchi huquqlari va meros.',
            'Iste’molchi sifatli tovar va to‘liq ma’lumot olish huquqiga ega.',
            ['Shartnoma', 'Iste’molchi huquqi'],
            [],
            ['Chek va kafolat taloni orqali huquqni himoyalash.']
          ),
          t(
            '3.2 Oila va voyaga yetmaganlarning mehnat huquqlari',
            'Voyaga yetmaganlar uchun qisqartirilgan ish vaqti va ta’lim ustuvorligi.',
            '18 yoshga to‘lmagan shaxslar uchun zararli mehnat sharoitlari taqiqlanadi.',
            ['Mehnat kodeksi', 'Bola huquqlari'],
            [],
            ['O‘qishdan bo‘sh vaqtda yengil mehnat qoidalari.']
          ),
        ],
      },
      {
        title: '4-bob. Qonun ustuvorligi va xalqaro huquq',
        topics: [
          t(
            '4.1 Jinoyat va ma’muriy huquq farqi',
            'Aybsizlik prezumpsiyasi va huquqni muhofaza qiluvchi organlar.',
            'Sudning qonuniy hukmi chiqmaguncha hech kim aybdor deb topilmaydi.',
            ['Aybsizlik prezumpsiyasi', 'Advokatura'],
            [],
            ['Yo‘l harakati qoidabuzarligi — ma’muriy huquqbuzarlik.']
          ),
          t(
            '4.2 Korrupsiyaga qarshi kurash va ekologik huquq',
            'Halollik standartlari va tabiatni muhofaza qilish qonunlari.',
            'Qonunga itoatkorlik va halollik demokratik jamiyatning tayanchidir.',
            ['Qonun ustuvorligi', 'Ekologik huquq'],
            [],
            ['Shaffof davlat xizmatlaridan foydalanish.']
          ),
        ],
      },
    ],
  }),

  iqtisod: (grade) => ({
    ch1ExtraTopics: [
      t(
        '1.2 Tanlov va muqobil xarajat (Opportunity Cost)',
        `${grade}-sinf: resurslar cheklangan sharoitda oqilona qaror qabul qilish.`,
        'Bir necha imkoniyatdan birini tanlaganda voz kechilgan eng yaxshi variant muqobil xarajat deyiladi.',
        ['Muqobil xarajat', 'Cheklangan resurs'],
        [],
        ['Vaqtni o‘yinga emas, darsga sarflashning foydasi.']
      ),
    ],
    chapters: [
      {
        title: '2-bob. Bozor mexanizmi, narx va raqobat',
        topics: [
          t(
            '2.1 Bozor turlari va raqobat',
            'Sof raqobat, monopoliya va sifat uchun kurash.',
            'Sog‘lom raqobat ishlab chiqaruvchilarni narxni tushirish va sifatni oshirishga undaydi.',
            ['Raqobat', 'Monopoliya', 'Bozor'],
            [],
            ['Xaridor uchun raqobatning foydasi.']
          ),
          t(
            '2.2 Pul, banklar va jamg‘arma',
            'Pulning vazifalari, depozit, kredit va murakkab foiz.',
            'Pul ayirboshlash, qiymat o‘lchovi va jamg‘arish vositasidir.',
            ['Depozit', 'Kredit', 'Foiz stavkasi'],
            ['A = P·(1 + r)^n'],
            ['10% yillik foizda 1 mln so‘m 2 yilda 1.21 mln bo‘ladi.']
          ),
        ],
      },
      {
        title: '3-bob. Tadbirkorlik va shaxsiy moliya',
        topics: [
          t(
            '3.1 Oilaviy va shaxsiy byudjet',
            'Daromad, majburiy xarajatlar, jamg‘arma va moliyaviy xavfsizlik.',
            '50/30/20 qoidasi daromadni ehtiyojlar, istaklar va jamg‘armaga taqsimlashga yordam beradi.',
            ['Byudjet', 'Daromad', 'Jamg‘arma'],
            ['Jamg‘arma = Daromad − Xarajat'],
            ['Favqulodda holatlar uchun zaxira fondi tuzish.']
          ),
          t(
            '3.2 Biznes g‘oya, xarajatlar va foyda',
            'Doimiy va o‘zgaruvchan xarajatlar, zararsizlik nuqtasi.',
            'Foyda umumiy tushumdan barcha ishlab chiqarish xarajatlarini ayirish orqali topiladi.',
            ['Tushum', 'Tannarx', 'Sof foyda'],
            ['Foyda = Tushum − Xarajatlar'],
            ['100 ta mahsulotni 15 000 dan sotish va tannarxni hisoblash.']
          ),
        ],
      },
      {
        title: '4-bob. Davlat iqtisodiyoti va jahon savdosi',
        topics: [
          t(
            '4.1 YaIM, soliqlar va davlat byudjeti',
            'Soliqlarning ta’lim, sog‘liqni saqlash va infratuzilmadagi o‘rni.',
            'Yalpi ichki mahsulot (YaIM) mamlakatda bir yilda ishlab chiqarilgan yakuniy tovar va xizmatlar qiymatidir.',
            ['YaIM', 'Soliq', 'Davlat byudjeti'],
            [],
            ['Maktab va yo‘llar davlat byudjetidan moliyalashtiriladi.']
          ),
          t(
            '4.2 Eksport, import va raqamli iqtisodiyot',
            'Valyuta kursi, elektron tijorat va startaplar.',
            'Raqamli platformalar mahalliy mahsulotlarni jahon bozoriga olib chiqishni osonlashtiradi.',
            ['Eksport', 'Import', 'Elektron tijorat'],
            [],
            ['Savdo balansi = Eksport − Import.']
          ),
        ],
      },
    ],
  }),

  chizmachilik: (grade) => ({
    ch1ExtraTopics: [
      t(
        '1.2 Chizma chiziqlari va o‘lcham qo‘yish qoidalari',
        `${grade}-sinf: tutash, shtrix, o‘q chiziqlar va GOST/ISO standartlari.`,
        'Chizmada asosiy kontur qalin tutash chiziq, ko‘rinmas qirralar shtrix chiziq bilan chiziladi.',
        ['Kontur chiziq', 'Shtrix chiziq', 'O‘lcham'],
        [],
        ['Diametr Ø belgisi, radius R bilan belgilanadi.']
      ),
    ],
    chapters: [
      {
        title: '2-bob. Geometrik yasashlar va tutashmalar',
        topics: [
          t(
            '2.1 Aylana va burchaklarni teng bo‘laklarga bo‘lish',
            'Sirkul yordamida muntazam ko‘pburchaklar yasash.',
            'Aylanani radius bilan 6 ga, perpendikulyar diametrlar bilan 4 va 8 ga bo‘lish mumkin.',
            ['Sirkul', 'Muntazam ko‘pburchak'],
            [],
            ['Bolt kallagi uchun muntazam oltiburchak chizish.']
          ),
          t(
            '2.2 To‘g‘ri chiziq va yoylarning tutashmasi',
            'Tutashma markazi va tutashish nuqtalarini aniq topish.',
            'Silliq o‘tish hosil qilish uchun aylana markazidan to‘g‘ri chiziqqa perpendikulyar tushiriladi.',
            ['Tutashma', 'Silliq o‘tish'],
            [],
            ['Burchaklarni R=15 mm radius bilan yaxlitlash.']
          ),
        ],
      },
      {
        title: '3-bob. Aksonometrik proyeksiyalar',
        topics: [
          t(
            '3.1 Izometrik va dimetrik proyeksiyalar',
            'Fazoviy o‘qlar burchaklari (120°) va hajmli tasvir chizish.',
            'Izometriyada X, Y, Z o‘qlari o‘zaro 120° burchak ostida joylashadi va o‘lchamlar o‘zgarmaydi.',
            ['Izometriya', 'Dimetriya', 'O‘qlar'],
            ['∠XOY = ∠YOZ = ∠ZOX = 120°'],
            ['Silindr asosi izometriyada ellips shaklida chiziladi.']
          ),
          t(
            '3.2 Kesim va qirqimlar',
            'Detalning ichki tuzilishini oddiy va murakkab qirqimlarda ko‘rsatish.',
            'Qirqimda tekislik kesib o‘tgan yuza 45° burchak ostida shtrixlanadi.',
            ['Qirqim', 'Kesim', 'Shtrixlash'],
            [],
            ['Frontal qirqim bilan teshikli vtulkani tasvirlash.']
          ),
        ],
      },
      {
        title: '4-bob. Yig‘ish chizmalari va 3D modellashtirish',
        topics: [
          t(
            '4.1 Rezba va birikmalar tasviri',
            'Bolt, gayka, shpilka va shponkali birikmalar chizmasi.',
            'Standart mahkamlash detallari maxsus shartli belgilar bilan ko‘rsatiladi.',
            ['Rezba', 'Bolt birikmasi'],
            [],
            ['M12 metrik rezba o‘lchami.']
          ),
          t(
            '4.2 Texnik rasm va SAPR (CAD) asoslari',
            'Kompyuterda 2D chizma va 3D detal modelini yaratish.',
            'Zamonaviy muhandislikda chizmalar AutoCAD, SolidWorks kabi tizimlarda loyihalanadi.',
            ['CAD / SAPR', '3D model'],
            [],
            ['Chizmadan 3D modelga o‘tish bosqichlari.']
          ),
        ],
      },
    ],
  }),

  chqbt: (grade) => ({
    ch1ExtraTopics: [
      t(
        '1.2 Qurolli Kuchlar tizimi va harbiy qasamyod',
        `${grade}-sinf: Vatan himoyachisi burchi, qo‘shin turlari va intizom.`,
        'O‘zbekiston Qurolli Kuchlari mamlakat suvereniteti va hududiy yaxlitligini himoya qiladi.',
        ['Qasamyod', 'Nizom', 'Mudofaa'],
        [],
        ['Harbiy intizom va saf tayyorgarligi qoidalari.']
      ),
    ],
    chapters: [
      {
        title: '2-bob. Saf, nizom va jismoniy tayyorgarlik',
        topics: [
          t(
            '2.1 Saf elementlari va buyruqlarni bajarish',
            'Safda turish, burilishlar, shaxdam qadam va salomlashish.',
            'Buyruq aniq va qisqa beriladi; barcha harakatlar bir maromda bajariladi.',
            ['Saf', 'Buyruq', 'Intizom'],
            [],
            ['"O‘ng-ga!", "Chap-ga!", "Orqaga!" burilishlari.']
          ),
          t(
            '2.2 Chiniqish va chidamlilik mashqlari',
            'Kuch, chaqqonlik va tezkorlikni rivojlantirish.',
            'Muntazam jismoniy tarbiya sog‘liq va stressga chidamlilikni oshiradi.',
            ['Chidamlilik', 'Jismoniy tayyorgarlik'],
            [],
            ['100 m va 1000 m masofaga yugurish me’yorlari.']
          ),
        ],
      },
      {
        title: '3-bob. Birinchi tibbiy yordam va xavfsizlik',
        topics: [
          t(
            '3.1 Qon ketishini to‘xtatish va bog‘lam qo‘yish',
            'Arterial va venoz qon ketishi, jgut va steril bog‘lam.',
            'Arterial qon ketishida jgut jarohatdan yuqoriga qo‘yiladi va vaqti yozib qo‘yiladi.',
            ['Jgut', 'Bog‘lam', 'Birinchi yordam'],
            [],
            ['Suyak singanda shina qo‘yib harakatsizlantirish.']
          ),
          t(
            '3.2 Kuyish, zaharlanish va sun’iy nafas berish',
            'Jabrlanuvchini xavfsiz joyga olib chiqish va 103 chaqirish.',
            'Elektr toki urganida avval tok manbaini uzish, so‘ng yordam ko‘rsatish shart.',
            ['Reanimatsiya', 'Xavfsizlik'],
            [],
            ['Tez yordam kelguncha nafas yo‘llarini tekshirish.']
          ),
        ],
      },
      {
        title: '4-bob. Fuqaro muhofazasi va favqulodda vaziyatlar',
        topics: [
          t(
            '4.1 Zilzila, yong‘in va suv toshqinida harakatlanish',
            'Evakuatsiya rejasi, o‘t o‘chirgichdan foydalanish.',
            'Yong‘in boshlanganda liftdan foydalanmasdan zina orqali chiqish zarur.',
            ['Evakuatsiya', 'O‘t o‘chirgich'],
            [],
            ['Maktabda favqulodda chiqish yo‘llarini bilish.']
          ),
          t(
            '4.2 Axborot xavfsizligi va vatanparvarlik',
            'Tinchlikni asrash, axborot xurujlaridan himoya va mas’uliyat.',
            'Vatanparvarlik — yurt ravnaqi, bilimi va tinchligi uchun halol xizmat qilishdir.',
            ['Vatanparvarlik', 'Tinchlik'],
            [],
            ['Favqulodda holatlarda hamjihatlik ko‘rsatish.']
          ),
        ],
      },
    ],
  }),
};

export function resolveExtraCurriculum(
  grade: number,
  slug: string,
  subject: string
): BookExtraCurriculum {
  const exactKey = `${grade}_${slug}`;
  if (SCHOOL_EXTRA_CURRICULUM[exactKey]) {
    return SCHOOL_EXTRA_CURRICULUM[exactKey];
  }

  let templateKey = slug;
  if (slug === 'uz_tarixi' || slug === 'jahon_tarixi' || slug === 'tarix') {
    templateKey = 'tarix';
  } else if (slug === 'tadbirkorlik' || slug === 'iqtisod') {
    templateKey = 'iqtisod';
  } else if (slug === 'ona_tili' || slug === 'alifbe') {
    templateKey = 'ona_tili';
  } else if (!SUBJECT_CURRICULUM_TEMPLATES[templateKey]) {
    const subjLower = subject.toLowerCase();
    if (subjLower.includes('matematika')) templateKey = 'matematika';
    else if (subjLower.includes('fizika')) templateKey = 'fizika';
    else if (subjLower.includes('kimyo')) templateKey = 'kimyo';
    else if (subjLower.includes('biologiya')) templateKey = 'biologiya';
    else if (subjLower.includes('geografiya')) templateKey = 'geografiya';
    else if (subjLower.includes('tarix')) templateKey = 'tarix';
    else if (subjLower.includes('informatika')) templateKey = 'informatika';
    else if (subjLower.includes('ingliz')) templateKey = 'ingliz';
    else if (subjLower.includes('rus')) templateKey = 'rus_tili';
    else templateKey = 'tarbiya';
  }

  const builder = SUBJECT_CURRICULUM_TEMPLATES[templateKey] || SUBJECT_CURRICULUM_TEMPLATES.tarbiya;
  return builder(grade);
}
