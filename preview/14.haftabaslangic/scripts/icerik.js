const MISSIONS = [
  { title: 'Oku ve Resmi Seç', place: 'Sınıf' },
  { title: 'Sınıfa Girmek İçin İzin İste', place: 'Koridor' },
  { title: 'Anlamadığında Yardım İste', place: 'Sınıf' },
  { title: 'Bu Sözü Kime Söylersin?', place: 'Okul' }
];

const ACTIONS = [
  {
    image: 'kitap',
    description: 'Öğrenci açık bir kitabın iki kenarını tutuyor.',
    command: 'Kitabını aç.',
    clue: 'Kitabın resimli sayfalarını görebildiğin görseli bul.',
    support: 'Yeşil kapaklı kitap açık duruyor.',
    correct: 'Bu görselde öğrenci kitabını açmış.'
  },
  {
    image: 'defter',
    description: 'Öğrencinin eli kapalı, pembe, spiralli bir defterin üzerinde.',
    command: 'Defterini kapat.',
    clue: 'Defteri bul. Kapağı açık mı, kapalı mı?',
    support: 'Pembe kapak sayfaları örtüyor.',
    correct: 'Bu görselde öğrenci defterini kapatmış.'
  },
  {
    image: 'tahta',
    description: 'Öğrenci başını yeşil tahtaya doğru çevirmiş.',
    command: 'Tahtaya bak.',
    clue: 'Öğrencinin nereye baktığına dikkat et.',
    support: 'Öğrencinin yeşil tahtaya baktığı görseli bul.',
    correct: 'Bu görselde öğrenci tahtaya bakıyor.'
  },
  {
    image: 'el',
    description: 'Öğrenci bir elini başının üzerine kaldırmış.',
    command: 'Elini kaldır.',
    clue: 'Öğrencinin ellerine bak. Bir eli yukarıda mı?',
    support: 'Öğrencinin bir elini başının üzerine kaldırdığı görseli bul.',
    correct: 'Bu görselde öğrenci elini kaldırmış.'
  }
];

const DIALOGUES = {
  1: {
    image: 'koridor',
    description: 'Bir öğrenci sınıfın kapısında öğretmeniyle konuşuyor.',
    context: 'Ders başladı. Sınıfın kapısında bekliyorsun.',
    prompt: 'Öğretmeninden nasıl izin istersin?',
    options: ['Günaydın, öğretmenim.', 'Sınıfa girebilir miyim?', 'Teşekkür ederim, öğretmenim.'],
    answer: 1,
    clue: 'Sınıfa girmek için öğretmenine bir soru sorabilirsin.',
    support: '“Girebilir miyim?” diye sorarak izin isteyebilirsin.',
    correct: '“Sınıfa girebilir miyim?” diyerek izin istedin.'
  },
  2: {
    image: 'sinif',
    description: 'Öğretmen, sırasında oturan bir öğrenciyle konuşuyor.',
    context: 'Öğretmenin bir şey söyledi. Ne yapacağını anlamadın.',
    prompt: 'Öğretmenine ne dersin?',
    options: ['Sınıfa girebilir miyim?', 'Pencereyi açabilir miyim?', 'Anlamadım. Tekrar eder misiniz?'],
    answer: 2,
    clue: 'Öğretmenin bir daha söylesin. Bunun için ne dersin?',
    support: '“Tekrar” sözcüğünün geçtiği cümleyi bul.',
    correct: 'Öğretmeninden bir daha söylemesini istedin.'
  }
};

const PEOPLE = [
  {
    key: 'teacher', image: 'ogretmen', label: 'Öğretmen',
    phrase: 'Teşekkür ederim, öğretmenim.',
    correct: 'Öğretmenine teşekkür ettin.',
    clue: 'Bu cümlede kime sesleniyorsun?',
    support: '“Öğretmenim” sözcüğüne dikkat et.'
  },
  {
    key: 'director', image: 'mudur', label: 'Okul müdürü',
    phrase: 'Günaydın, Müdür Bey.',
    correct: 'Okul müdürüne günaydın dedin.',
    clue: 'Sabah karşılaştığın kişiye “Günaydın.” diyebilirsin. Cümlede kime sesleniyorsun?',
    support: '“Müdür Bey” ifadesine dikkat et.'
  },
  {
    key: 'worker', image: 'ayse', label: 'Ayşe abla',
    phrase: 'Kolay gelsin, Ayşe abla.',
    correct: 'Koridoru temizleyen Ayşe ablaya “Kolay gelsin.” dedin.',
    clue: 'Bir iş yapan kişiye “Kolay gelsin.” diyebilirsin. Burada kime sesleniyorsun?',
    support: 'Elinde süpürge olan Ayşe ablayı bul.'
  },
  {
    key: 'friend', image: 'efe', label: 'Efe',
    phrase: 'Efe, birlikte oynayalım mı?',
    correct: 'Arkadaşın Efe’yi oyuna çağırdın.',
    clue: 'Teneffüste kimi oyuna çağırıyorsun?',
    support: 'Cümlenin başındaki ada dikkat et.'
  }
];

const TOTAL_STEPS = ACTIONS.length + Object.keys(DIALOGUES).length + PEOPLE.length;
