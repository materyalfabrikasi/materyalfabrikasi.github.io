'use strict';

const okulKararlari = [
  {
    title: 'Robot öğretmen',
    prompt: 'Yapay zekâ, bütün dersleri öğretmenlerden daha hızlı anlatabileceğini söylüyor. Okulda nasıl bir düzen kurarsın?',
    image: 'robot-ogretmen',
    audio: {
      prompt: 'robot-ogretmen-soru.mp3',
      options: ['robot-ogretmen-a.mp3', 'robot-ogretmen-b.mp3', 'robot-ogretmen-c.mp3']
    },
    alt: 'Sınıfta bir öğretmen ve bir robot birlikte ders anlatıyor.',
    options: [
      'Bütün dersleri yapay zekâ anlatsın.',
      'Okulda yapay zekâ kullanılmasın.',
      'Öğretmen ve yapay zekâ birlikte çalışsın.'
    ]
  },
  {
    title: 'Ödev krizi',
    prompt: 'Öğrencilerin ödevlerini tamamen yapay zekâya yaptırdığını öğrendin. Nasıl bir karar alırsın?',
    image: 'odev',
    audio: {
      prompt: 'odev-soru.mp3',
      options: ['odev-a.mp3', 'odev-b.mp3', 'odev-c.mp3']
    },
    alt: 'Bir öğrenci defteri ve tabletiyle evde ödev yapıyor.',
    options: [
      'Yapay zekâdan destek alsınlar ama ödevlerini kendileri hazırlasınlar.',
      'Bütün ödevleri yapay zekâ hazırlasın.',
      'Yapay zekâdan yararlanmak tamamen yasaklansın.'
    ]
  },
  {
    title: 'Nöbetçi robot',
    prompt: 'Yeni robotlar tahtayı siliyor ve sınıfı düzenliyor. Nöbetçi öğrenci uygulaması hakkında ne düşünüyorsun?',
    image: 'nobetci-robot',
    audio: {
      prompt: 'nobetci-robot-soru.mp3',
      options: ['nobetci-robot-a.mp3', 'nobetci-robot-b.mp3', 'nobetci-robot-c.mp3']
    },
    alt: 'İki öğrenci ve bir robot sınıfı birlikte düzenliyor.',
    options: [
      'Nöbetçi öğrenci uygulamasını kaldıralım.',
      'Robotlar ve nöbetçi öğrenciler görevleri paylaşsın.',
      'Robotları hiç kullanmayalım.'
    ]
  }
];
