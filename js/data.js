/* Ruang Sahabat BK - Single Source of Truth untuk Data Panduan Pustaka */

(() => {
  'use strict';

  const ARTICLES = [
    {
      id: 'cemas-ujian-5-menit',
      num: '01',
      featured: true,
      category: 'Belajar & Ujian',
      readTime: '4 Menit Baca',
      title: 'Mengelola Cemas Menjelang Ujian: Teknik 5 Menit di Kelas',
      excerpt: 'Tangan dingin, jantung berdebar, atau tiba-tiba lupa materi saat kertas soal dibagikan? Kenali cara menenangkan sistem saraf sebelum mulai mengerjakan.',
      searchSummary: 'Cara menenangkan sistem saraf saat tangan dingin, jantung berdebar, atau pikiran terasa kosong sebelum ujian.',
      keywords: 'cemas ujian panik takut gugup tegang blank grounding napas stres belajar nilai',
      reviewer: 'Tim Ruang Sahabat BK · Bidang Pribadi & Emosi',
      service: 'Konseling Individu',
      counselor: 'Konselor Pribadi & Emosi',
      paragraphs: [
        'Rasa cemas menjelang ujian sebenarnya adalah respons alami otak yang menganggap situasi tersebut penting. Masalahnya muncul ketika rasa tegang itu terlalu tinggi sehingga membuat pikiran terasa kosong (blank) saat kamu justru butuh fokus.',
        'Alih-alih memaksa diri untuk "jangan panik", cara paling efektif adalah memberi sinyal fisik ke tubuh bahwa kamu sedang aman. Saat napas melambat dan bahu mengendur, bagian otak yang bertugas mengingat materi akan kembali bekerja optimal.',
        'Kamu bisa mempraktikkan jeda singkat 5 menit tepat sebelum bel masuk atau sebelum membuka halaman pertama soal. Semakin sering dilatih saat belajar harian, semakin cepat tubuhmu merespons di hari ujian.'
      ],
      checklist: [
        'Lakukan teknik grounding 5-4-3-2-1: sadari 5 hal yang terlihat, 4 yang tersentuh, dan 3 suara di sekitarmu.',
        'Atur napas dengan ritme 4 detik tarik, 4 detik tahan, dan 6 detik hembuskan perlahan.',
        'Kerjakan soal yang paling kamu kuasai terlebih dahulu untuk membangun rasa percaya diri.',
        'Hindari berdiskusi soal materi berat tepat 15 menit sebelum masuk ruang ujian.'
      ]
    },
    {
      id: 'memilih-jurusan-tanpa-fomo',
      num: '02',
      featured: false,
      category: 'Karir & Kuliah',
      readTime: '5 Menit Baca',
      title: 'Cara Memilih Jurusan Kuliah Tanpa Ikut-ikutan Teman',
      excerpt: 'Bingung membedakan mana minat aslimu dan mana yang sekadar tren? Gunakan kerangka 3 lingkaran sederhana untuk memetakan pilihan studi lanjut.',
      searchSummary: 'Kerangka sederhana untuk membedakan minat asli dan tren saat menentukan jurusan studi lanjut.',
      keywords: 'jurusan kuliah kampus bingung masa depan minat bakat fomo karir lulus',
      reviewer: 'Tim Ruang Sahabat BK · Bidang Karir & Studi Lanjut',
      service: 'Karir & Studi Lanjut',
      counselor: 'Konselor Karir & Studi Lanjut',
      paragraphs: [
        'Banyak siswa merasa tertekan di kelas XI atau XII karena teman-temannya sudah mantap menyebut satu nama kampus atau jurusan, sementara dirinya masih ragu. Padahal, ragu itu tanda kamu sedang berpikir matang.',
        'Memilih jurusan bukan sekadar mencari nama yang terdengar keren, melainkan menyelaraskan tiga hal: aktivitas yang membuatmu penasaran, mata pelajaran yang relatif kuat kamu jalani, serta gambaran lingkungan kerja di masa depan.',
        'Luangkan waktu melihat kurikulum mata kuliah semester 1 sampai 6 dari jurusan incaranmu. Sering kali gambaran asli sebuah jurusan jauh berbeda dari sekadar nama program studinya.'
      ],
      checklist: [
        'Tuliskan 3 aktivitas yang membuatmu lupa waktu saat mengerjakannya.',
        'Bandingkan silabus/mata kuliah dari 3 jurusan yang menarik minatmu.',
        'Diskusikan ekspektasi biaya dan lokasi bersama orang tua secara terbuka.',
        'Manfaatkan sesi pemetaan minat bersama Konselor Karir di Ruang BK.'
      ]
    },
    {
      id: 'mengenali-tanda-burnout',
      num: '03',
      featured: false,
      category: 'Kesehatan Mental',
      readTime: '4 Menit Baca',
      title: 'Mengenali Tanda Burnout Belajar dan Kapan Harus Istirahat',
      excerpt: 'Merasa sudah belajar berjam-jam tapi tidak ada yang masuk, mudah tersinggung, dan selalu lelah? Bisa jadi kamu bukan malas, melainkan burnout.',
      searchSummary: 'Membedakan kelelahan mental dari rasa malas serta langkah memulihkan ritme belajar.',
      keywords: 'burnout capek lelah lemas malas stres tidur istirahat mental tugas menumpuk',
      reviewer: 'Tim Ruang Sahabat BK · Bidang Pribadi & Emosi',
      service: 'Konseling Individu',
      counselor: 'Konselor Pribadi & Emosi',
      paragraphs: [
        'Banyak siswa mengira kelelahan mental adalah bentuk kemalasan, lalu memaksa diri belajar lebih keras lagi hingga larut malam. Padahal, otak yang kelelahan kronis akan mengalami penurunan daya ingat dan motivasi drastis.',
        'Burnout belajar ditandai oleh tiga gejala utama: kelelahan fisik dan emosional meski sudah tidur, rasa sinis atau mati rasa terhadap tugas sekolah, serta perasaan tidak mampu meski sebelumnya kamu bisa.',
        'Istirahat yang berkualitas bukanlah hadiah yang baru boleh diambil setelah semua sempurna. Istirahat adalah bagian dari strategi belajar agar kamu bisa bertahan dalam jangka panjang.'
      ],
      checklist: [
        'Terapkan jeda belajar 25 menit fokus dan 5 menit istirahat tanpa layar HP.',
        'Tidur cukup minimal 7–8 jam; begadang justru menghambat konsolidasi memori.',
        'Berani bilang "cukup untuk hari ini" saat target realistis sudah tercapai.',
        'Ceritakan bebanmu ke orang terpercaya atau guru BK jika lelah berlangsung lebih dari 2 minggu.'
      ]
    },
    {
      id: 'menghadapi-perundungan-aman',
      num: '04',
      featured: false,
      category: 'Relasi & Aman',
      readTime: '5 Menit Baca',
      title: 'Menghadapi Perundungan (Bullying) & Cara Melapor dengan Aman',
      excerpt: 'Baik terjadi secara langsung di sekolah maupun di media sosial, kamu tidak pernah pantas menerima perundungan. Ini langkah aman untuk melindungi diri.',
      searchSummary: 'Langkah melindungi diri dari perundungan langsung maupun siber serta cara melapor secara rahasia.',
      keywords: 'bullying perundungan dibully diejek dikucilkan cyberbullying lapor aman takut',
      reviewer: 'Tim Ruang Sahabat BK · Bidang Sosial & Belajar',
      service: 'Konseling Individu',
      counselor: 'Konselor Sosial & Belajar',
      paragraphs: [
        'Perundungan tidak selalu berbentuk kekerasan fisik. Ejekan berulang yang merendahkan, pengucilan sengaja, hingga komentar jahat di grup kelas (cyberbullying) sama-sama berdampak serius pada rasa aman siswa.',
        'Hal terpenting yang perlu kamu ingat: melapor bukan berarti "mengadu" atau lemah. Melapor adalah langkah berani untuk menghentikan pola yang merugikan dirimu maupun siswa lain.',
        'Di Ruang Sahabat BK, kamu dapat menyampaikan laporan secara rahasia atau memakai Mode Anonim terlebih dahulu. Konselor akan menyusun langkah perlindungan bersamamu tanpa mengambil tindakan sepihak yang membahayakan.'
      ],
      checklist: [
        'Simpan bukti jika terjadi secara digital (tangkapan layar pesan, tanggal, dan konteks).',
        'Jangan membalas dengan emosi di ruang publik; prioritaskan keselamatan dirimu dulu.',
        'Bergeraklah bersama teman terpercaya saat berada di area sekolah yang sepi.',
        'Gunakan Mode Anonim di formulir Ruang Sahabat BK jika belum siap menyebutkan nama.'
      ]
    },
    {
      id: 'strategi-snbp-snbt',
      num: '05',
      featured: false,
      category: 'Karir & Kuliah',
      readTime: '6 Menit Baca',
      title: 'Strategi Persiapan SNBP & SNBT Sejak Kelas XI',
      excerpt: 'Persiapan masuk perguruan tinggi tidak perlu menunggu panik di semester akhir. Susun ritme belajar dan portofolio secara bertahap.',
      searchSummary: 'Menyusun ritme belajar, mata pelajaran pendukung, dan portofolio tanpa panik di semester akhir.',
      keywords: 'snbp snbt utbk kuliah ptn rapor portofolio tryout kelas 11 kelas 12',
      reviewer: 'Tim Ruang Sahabat BK · Bidang Karir & Studi Lanjut',
      service: 'Karir & Studi Lanjut',
      counselor: 'Konselor Karir & Studi Lanjut',
      paragraphs: [
        'Jalur prestasi (SNBP) menilai konsistensi nilai rapor dan kecocokan mata pelajaran pendukung, sedangkan jalur tes (SNBT) berfokus pada penalaran kognitif, literasi, dan penalaran matematika.',
        'Kesalahan yang paling sering terjadi adalah terlalu bergantung pada satu jalur saja. Dengan memetakan rencana A dan rencana B sejak kelas XI, tekanan mental di kelas XII akan jauh lebih ringan.',
        'Mulailah dari kebiasaan kecil: latihan 10–15 soal penalaran setiap pekan dan mencatat perkembangan nilai mata pelajaran pendukung di setiap semester.'
      ],
      checklist: [
        'Cek daftar mata pelajaran pendukung untuk jurusan incaranmu sejak awal.',
        'Ikuti tryout berkala bukan untuk membandingkan diri, tapi memetakan topik lemah.',
        'Kumpulkan sertifikat lomba atau karya portofolio yang relevan dalam satu folder rapi.',
        'Jadwalkan evaluasi strategi bersama Konselor Karir sebelum masa pendaftaran dibuka.'
      ]
    },
    {
      id: 'boundaries-pertemanan-sehat',
      num: '06',
      featured: false,
      category: 'Relasi & Aman',
      readTime: '4 Menit Baca',
      title: 'Menjaga Batas Sehat (Boundaries) dalam Pertemanan Sebaya',
      excerpt: 'Susah bilang "tidak" karena takut dijauhi teman? Belajar menetapkan batas sehat justru membuat pertemanan bertahan lebih lama dan saling menghargai.',
      searchSummary: 'Cara berlatih komunikasi asertif dan berkata tidak tanpa merasa bersalah dalam pertemanan.',
      keywords: 'boundaries batas teman pertemanan relasi toxic susah bilang tidak asertif',
      reviewer: 'Tim Ruang Sahabat BK · Bidang Sosial & Belajar',
      service: 'Bimbingan Kelompok',
      counselor: 'Konselor Sosial & Belajar',
      paragraphs: [
        'Di masa remaja, keinginan untuk diterima oleh lingkungan sebaya sangatlah wajar. Namun, jika kamu terus-menerus mengorbankan waktu istirahat, nilai, atau kenyamanan pribadi demi menyenangkan orang lain, hubungan itu perlahan akan terasa melelahkan.',
        'Menetapkan batas (boundaries) bukan berarti egois atau memutus pertemanan. Justru dengan menyampaikan apa yang nyaman dan tidak nyaman secara jujur, teman yang tepat akan lebih mudah menghargaimu.',
        'Kamu bisa melatih komunikasi asertif dengan kalimat sederhana yang fokus pada kebutuhanmu, bukan menyalahkan orang lain, misalnya: "Aku senang nemenin kamu, tapi malam ini aku perlu istirahat dulu ya."'
      ],
      checklist: [
        'Kenali tanda batasmu terlewati: perasaan kesal, terpaksa, atau kehabisan energi setelah bertemu.',
        'Gunakan kalimat "aku" (I-statement) yang tenang dan jelas tanpa perlu alasan berbelit.',
        'Ingat bahwa reaksi kecewa orang lain bukan berarti kamu melakukan kesalahan.',
        'Ikuti sesi Bimbingan Kelompok di BK jika ingin melatih keterampilan komunikasi asertif.'
      ]
    },
    {
      id: 'overthinking-malam-hari',
      num: '07',
      featured: false,
      category: 'Kesehatan Mental',
      readTime: '4 Menit Baca',
      title: 'Mengatasi Overthinking di Malam Hari agar Tidur Lebih Nyenyak',
      excerpt: 'Begitu lampu dimatikan, pikiran justru berputar memikirkan kesalahan lama atau tugas esok hari? Pelajari cara memarkir pikiran sebelum tidur.',
      searchSummary: 'Cara memarkir pikiran yang berputar di malam hari agar bisa tidur lebih tenang dan tidak kelelahan esok pagi.',
      keywords: 'overthinking malam tidur insomnia gelisah pikiran penuh khawatir cemas begadang',
      reviewer: 'Tim Ruang Sahabat BK · Bidang Pribadi & Emosi',
      service: 'Konseling Individu',
      counselor: 'Konselor Pribadi & Emosi',
      paragraphs: [
        'Malam hari terasa paling bising bagi pikiran karena distraksi harian sudah berhenti. Otak yang lelah cenderung membesar-besarkan kekhawatiran dan memutar ulang percakapan yang sudah lewat.',
        'Berusaha memaksa diri untuk "tidak memikirkan apa-apa" biasanya justru membuat pikiran makin aktif. Cara yang lebih lembut adalah memindahkan isi kepala ke kertas (brain dump) 20 menit sebelum tidur agar otak tahu hal itu sudah dicatat untuk besok.',
        'Jika setelah 20 menit berbaring mata belum juga terpejam, bangun sebentar, minum air hangat, atau lakukan 3 siklus latihan napas 4-7-8 tanpa membuka media sosial.'
      ],
      checklist: [
        'Tulis 3 hal yang mengganggu pikiranmu di kertas, lalu tutup bukunya sebagai tanda selesai untuk hari ini.',
        'Jauhkan layar HP minimal 30 menit sebelum jam tidur agar otak menangkap sinyal istirahat.',
        'Gunakan latihan napas 4-7-8 di Sudut Jeda untuk menurunkan ketegangan tubuh.',
        'Jika gangguan tidur terjadi terus-menerus lebih dari 2 minggu, diskusikan dengan konselor BK.'
      ]
    },
    {
      id: 'memutus-prokrastinasi-5-menit',
      num: '08',
      featured: false,
      category: 'Belajar & Ujian',
      readTime: '4 Menit Baca',
      title: 'Memutus Kebiasaan Menunda Tugas dengan Aturan 5 Menit',
      excerpt: 'Sering menunda mengerjakan tugas sampai mepet tenggat padahal tahu akibatnya? Pahami akar prokrastinasi dan trik memulai tanpa beban.',
      searchSummary: 'Mengatasi kebiasaan menunda tugas sekolah dengan memecah langkah kecil dan menerapkan aturan 5 menit.',
      keywords: 'prokrastinasi menunda tugas malas fokus belajar deadline mepet manajemen waktu',
      reviewer: 'Tim Ruang Sahabat BK · Bidang Sosial & Belajar',
      service: 'Konseling Individu',
      counselor: 'Konselor Sosial & Belajar',
      paragraphs: [
        'Prokrastinasi jarang disebabkan oleh kemalasan murni. Lebih sering, kita menunda karena tugas terasa terlalu besar, takut hasilnya tidak sempurna, atau tidak tahu harus mulai dari bagian mana.',
        'Aturan 5 menit bekerja dengan menurunkan hambatan awal: buat kesepakatan dengan dirimu sendiri untuk mengerjakan tugas hanya selama 5 menit saja. Jika setelah 5 menit kamu masih ingin berhenti, kamu boleh berhenti.',
        'Begitu langkah pertama terlewati—misalnya sekadar membuka buku dan menulis judul—otak akan jauh lebih mudah melanjutkan momentumnya daripada saat masih membayangkan keseluruhan tugas.'
      ],
      checklist: [
        'Pecah satu tugas besar menjadi langkah sangat kecil (misal: baca 1 halaman atau buat 3 poin kerangka).',
        'Pasang timer 5 menit dan jauhkan HP ke luar jangkauan tangan.',
        'Fokus pada "selesai dulu" daripada langsung sempurna di percobaan pertama.',
        'Catat jam produktifmu di rumah agar tugas berat dikerjakan saat energi masih cukup.'
      ]
    }
  ];

  function deepFreeze(obj) {
    if (obj && typeof obj === 'object') {
      Object.freeze(obj);
      Object.keys(obj).forEach((key) => deepFreeze(obj[key]));
    }
    return obj;
  }

  Object.defineProperty(window, 'RSBK_DATA', {
    value: deepFreeze({ articles: ARTICLES }),
    writable: false,
    configurable: false,
  });
})();
