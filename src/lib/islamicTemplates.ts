import { DakwahTheme } from "@/types";

export const DEFAULT_HASHTAGS = [
  "#CahayaHumaira",
  "#DakwahSunnah",
  "#AdabAkhlak",
  "#JambiMengaji",
  "#CeramahHarian",
  "#KeluargaSakinah",
];

// ═══════════════════════════════════════════════════════════════════════════════
// Tipe Data Dalil Terverifikasi
// ═══════════════════════════════════════════════════════════════════════════════

export interface VerifiedDalilQuran {
  type: "quran";
  arabic: string;
  translation: string;
  surah: string;
  ayat: number | string; // e.g. 153 or "2-3"
  source: string; // e.g. "QS. Al-Baqarah: 153"
  explanation?: string;
}

export interface VerifiedDalilHadith {
  type: "hadith";
  arabic?: string;
  translation: string;
  kitab: string; // e.g. "Sahih Bukhari"
  nomorHadis?: string; // e.g. "6018"
  derajat: "Sahih" | "Hasan" | "Sahih li ghairihi";
  mukharrij?: string; // e.g. "Al-Imam al-Bukhari dan Muslim"
  source: string; // e.g. "HR. Bukhari no. 6018 dan Muslim no. 47 (Sahih)"
  explanation?: string;
}

export type VerifiedDalil = VerifiedDalilQuran | VerifiedDalilHadith;

/** Pasangan dalil per topik: 1 Qur'an + 1 Hadis */
export interface TopicDalilPair {
  topicLabel: string;
  keywords: string[];
  quran: VerifiedDalilQuran;
  hadith: VerifiedDalilHadith;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Basis Data Dalil Terverifikasi (20 Pasangan Topik)
// Mengutamakan dalil yang masyhur & mutawatir, referensi dapat diperiksa.
// TIDAK menjadikan QS. At-Talaq 2-3 sebagai default.
// ═══════════════════════════════════════════════════════════════════════════════

export const DALIL_DATABASE: TopicDalilPair[] = [
  {
    topicLabel: "Sabar & Keteguhan Hati",
    keywords: ["sabar", "kesabaran", "musibah", "cobaan", "ujian", "kehilangan", "duka", "keutamaan sabar"],
    quran: {
      type: "quran",
      arabic: "يٰٓاَيُّهَا الَّذِيْنَ اٰمَنُوا اسْتَعِيْنُوْا بِالصَّبْرِ وَالصَّلٰوةِ ۗ اِنَّ اللّٰهَ مَعَ الصّٰبِرِيْنَ",
      translation: "Wahai orang-orang yang beriman! Mohonlah pertolongan (kepada Allah) dengan sabar dan salat. Sungguh, Allah beserta orang-orang yang sabar.",
      surah: "Al-Baqarah",
      ayat: 153,
      source: "QS. Al-Baqarah: 153",
    },
    hadith: {
      type: "hadith",
      arabic: "عَجَبًا لِأَمْرِ الْمُؤْمِنِ إِنَّ أَمْرَهُ كُلَّهُ خَيْرٌ",
      translation: "Sungguh menakjubkan urusan seorang mukmin, semua urusannya adalah baik baginya. Jika ia mendapatkan kelapangan ia bersyukur, maka itu baik baginya. Dan jika ia ditimpa kesulitan ia bersabar, maka itu pun baik baginya. Dan yang demikian itu tidak dimiliki kecuali oleh seorang mukmin.",
      kitab: "Sahih Muslim",
      nomorHadis: "2999",
      derajat: "Sahih",
      mukharrij: "Al-Imam Muslim",
      source: "HR. Muslim no. 2999 (Sahih)",
    },
  },
  {
    topicLabel: "Akhlak & Budi Pekerti",
    keywords: ["akhlak", "adab", "budi pekerti", "moral", "santun", "sopan", "karakter", "akhlak mulia", "perangai"],
    quran: {
      type: "quran",
      arabic: "وَاِنَّكَ لَعَلٰى خُلُقٍ عَظِيْمٍ",
      translation: "Dan sesungguhnya engkau benar-benar berbudi pekerti yang luhur.",
      surah: "Al-Qalam",
      ayat: 4,
      source: "QS. Al-Qalam: 4",
    },
    hadith: {
      type: "hadith",
      arabic: "إِنَّ مِنْ أَحَبِّكُمْ إِلَيَّ وَأَقْرَبِكُمْ مِنِّي مَجْلِسًا يَوْمَ الْقِيَامَةِ أَحَاسِنُكُمْ أَخْلاَقًا",
      translation: "Sesungguhnya orang yang paling aku cintai di antara kalian dan paling dekat tempat duduknya denganku pada hari kiamat adalah yang paling baik akhlaknya.",
      kitab: "Jami' at-Tirmidzi",
      nomorHadis: "2018",
      derajat: "Sahih",
      mukharrij: "Al-Imam at-Tirmidzi",
      source: "HR. Tirmidzi no. 2018 (Sahih)",
    },
  },
  {
    topicLabel: "Ikhlas & Kemurnian Niat",
    keywords: ["ikhlas", "keikhlasan", "niat", "riya", "pamer", "hanya karena allah", "lillahi", "amalan niat"],
    quran: {
      type: "quran",
      arabic: "وَمَآ اُمِرُوْٓا اِلَّا لِيَعْبُدُوا اللّٰهَ مُخْلِصِيْنَ لَهُ الدِّيْنَ",
      translation: "Padahal mereka hanya diperintah menyembah Allah dengan ikhlas menaati-Nya semata-mata karena (menjalankan) agama.",
      surah: "Al-Bayyinah",
      ayat: 5,
      source: "QS. Al-Bayyinah: 5",
    },
    hadith: {
      type: "hadith",
      arabic: "إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى",
      translation: "Sesungguhnya setiap amalan tergantung pada niatnya, dan setiap orang akan mendapatkan balasan sesuai dengan apa yang ia niatkan.",
      kitab: "Sahih al-Bukhari dan Sahih Muslim",
      nomorHadis: "1 (Bukhari), 1907 (Muslim)",
      derajat: "Sahih",
      mukharrij: "Al-Imam al-Bukhari dan Muslim",
      source: "HR. Bukhari no. 1 dan Muslim no. 1907 (Sahih)",
    },
  },
  {
    topicLabel: "Menjaga Lisan & Tutur Kata",
    keywords: ["lisan", "menjaga lisan", "bicara", "perkataan", "ucapan", "lidah", "diam", "kata baik"],
    quran: {
      type: "quran",
      arabic: "وَقُلْ لِّعِبَادِيْ يَقُوْلُوا الَّتِيْ هِيَ اَحْسَنُ",
      translation: "Dan katakanlah kepada hamba-hamba-Ku, hendaklah mereka mengucapkan perkataan yang lebih baik (benar).",
      surah: "Al-Isra'",
      ayat: 53,
      source: "QS. Al-Isra': 53",
    },
    hadith: {
      type: "hadith",
      arabic: "مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ",
      translation: "Barangsiapa yang beriman kepada Allah dan hari akhir, hendaklah ia berkata yang baik atau diam.",
      kitab: "Sahih al-Bukhari dan Sahih Muslim",
      nomorHadis: "6018 (Bukhari), 47 (Muslim)",
      derajat: "Sahih",
      mukharrij: "Al-Imam al-Bukhari dan Muslim",
      source: "HR. Bukhari no. 6018 dan Muslim no. 47 (Sahih)",
    },
  },
  {
    topicLabel: "Tawakal & Berserah Diri",
    keywords: ["tawakal", "tawakkal", "berserah diri", "pasrah", "ikhtiar", "kuasa allah", "takdir"],
    quran: {
      type: "quran",
      arabic: "فَاِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللّٰهِ ۗ اِنَّ اللّٰهَ يُحِبُّ الْمُتَوَكِّلِيْنَ",
      translation: "Kemudian, apabila engkau telah membulatkan tekad, maka bertawakallah kepada Allah. Sungguh, Allah mencintai orang-orang yang bertawakal.",
      surah: "Ali 'Imran",
      ayat: 159,
      source: "QS. Ali 'Imran: 159",
    },
    hadith: {
      type: "hadith",
      arabic: "لَوْ أَنَّكُمْ تَتَوَكَّلُونَ عَلَى اللَّهِ حَقَّ تَوَكُّلِهِ لَرَزَقَكُمْ كَمَا يَرْزُقُ الطَّيْرَ تَغْدُو خِمَاصًا وَتَرُوحُ بِطَانًا",
      translation: "Seandainya kalian bertawakal kepada Allah dengan sebenar-benar tawakal, niscaya Dia akan memberikan rezeki kepada kalian sebagaimana Dia memberi rezeki kepada burung yang pergi di pagi hari dalam keadaan lapar dan pulang di petang hari dalam keadaan kenyang.",
      kitab: "Jami' at-Tirmidzi",
      nomorHadis: "2344",
      derajat: "Sahih",
      mukharrij: "Al-Imam at-Tirmidzi, disahihkan oleh al-Albani",
      source: "HR. Tirmidzi no. 2344 (Sahih)",
    },
  },
  {
    topicLabel: "Adab kepada Orang Tua",
    keywords: ["orang tua", "ibu", "ayah", "bapak", "birrul walidain", "berbakti", "ridha orang tua", "bakti anak"],
    quran: {
      type: "quran",
      arabic: "وَقَضٰى رَبُّكَ اَلَّا تَعْبُدُوْٓا اِلَّآ اِيَّاهُ وَبِالْوَالِدَيْنِ اِحْسٰنًا",
      translation: "Dan Tuhanmu telah memerintahkan agar kamu jangan menyembah selain Dia dan hendaklah berbuat baik kepada ibu bapak.",
      surah: "Al-Isra'",
      ayat: 23,
      source: "QS. Al-Isra': 23",
    },
    hadith: {
      type: "hadith",
      arabic: "رِضَا الرَّبِّ فِي رِضَا الْوَالِدِ وَسَخَطُ الرَّبِّ فِي سَخَطِ الْوَالِدِ",
      translation: "Keridhaan Allah terletak pada keridhaan orang tua, dan kemurkaan Allah terletak pada kemurkaan orang tua.",
      kitab: "Jami' at-Tirmidzi",
      nomorHadis: "1899",
      derajat: "Sahih",
      mukharrij: "Al-Imam at-Tirmidzi, disahihkan oleh al-Albani",
      source: "HR. Tirmidzi no. 1899 (Sahih)",
    },
  },
  {
    topicLabel: "Syukur & Qana'ah",
    keywords: ["syukur", "bersyukur", "nikmat", "qanaah", "qana'ah", "merasa cukup"],
    quran: {
      type: "quran",
      arabic: "لَئِنْ شَكَرْتُمْ لَاَزِيْدَنَّكُمْ وَلَئِنْ كَفَرْتُمْ اِنَّ عَذَابِيْ لَشَدِيْدٌ",
      translation: "Sesungguhnya jika kamu bersyukur, niscaya Aku akan menambah (nikmat) kepadamu, tetapi jika kamu mengingkari (nikmat-Ku), maka pasti azab-Ku sangat berat.",
      surah: "Ibrahim",
      ayat: 7,
      source: "QS. Ibrahim: 7",
    },
    hadith: {
      type: "hadith",
      arabic: "انْظُرُوا إِلَى مَنْ أَسْفَلَ مِنْكُمْ وَلاَ تَنْظُرُوا إِلَى مَنْ هُوَ فَوْقَكُمْ فَهُوَ أَجْدَرُ أَنْ لاَ تَزْدَرُوا نِعْمَةَ اللَّهِ",
      translation: "Lihatlah orang yang berada di bawah kalian, dan jangan melihat orang yang berada di atas kalian. Yang demikian itu lebih pantas agar kalian tidak meremehkan nikmat Allah.",
      kitab: "Sahih Muslim",
      nomorHadis: "2963",
      derajat: "Sahih",
      mukharrij: "Al-Imam Muslim",
      source: "HR. Muslim no. 2963 (Sahih)",
    },
  },
  {
    topicLabel: "Taubat & Istighfar",
    keywords: ["taubat", "istighfar", "dosa", "ampunan", "khilaf", "bertaubat", "kembali kepada allah"],
    quran: {
      type: "quran",
      arabic: "قُلْ يٰعِبَادِيَ الَّذِيْنَ اَسْرَفُوْا عَلٰٓى اَنْفُسِهِمْ لَا تَقْنَطُوْا مِنْ رَّحْمَةِ اللّٰهِ ۗ اِنَّ اللّٰهَ يَغْفِرُ الذُّنُوْبَ جَمِيْعًا",
      translation: "Katakanlah, 'Wahai hamba-hamba-Ku yang melampaui batas terhadap diri mereka sendiri! Janganlah kamu berputus asa dari rahmat Allah. Sesungguhnya Allah mengampuni dosa-dosa semuanya.'",
      surah: "Az-Zumar",
      ayat: 53,
      source: "QS. Az-Zumar: 53",
    },
    hadith: {
      type: "hadith",
      arabic: "يَا أَيُّهَا النَّاسُ تُوبُوا إِلَى اللَّهِ فَإِنِّي أَتُوبُ فِي الْيَوْمِ إِلَيْهِ مِائَةَ مَرَّةٍ",
      translation: "Wahai manusia, bertaubatlah kepada Allah, karena sesungguhnya aku bertaubat kepada-Nya seratus kali dalam sehari.",
      kitab: "Sahih Muslim",
      nomorHadis: "2702",
      derajat: "Sahih",
      mukharrij: "Al-Imam Muslim",
      source: "HR. Muslim no. 2702 (Sahih)",
    },
  },
  {
    topicLabel: "Istiqomah di Jalan Kebenaran",
    keywords: ["istiqomah", "istiqamah", "konsisten", "hijrah", "teguh iman", "bertahan"],
    quran: {
      type: "quran",
      arabic: "اِنَّ الَّذِيْنَ قَالُوْا رَبُّنَا اللّٰهُ ثُمَّ اسْتَقَامُوْا تَتَنَزَّلُ عَلَيْهِمُ الْمَلٰٓئِكَةُ اَلَّا تَخَافُوْا وَلَا تَحْزَنُوْا",
      translation: "Sesungguhnya orang-orang yang berkata, 'Tuhan kami adalah Allah' kemudian mereka meneguhkan pendirian mereka (istiqomah), maka malaikat-malaikat akan turun kepada mereka (dengan berkata), 'Janganlah kamu merasa takut dan janganlah kamu bersedih hati.'",
      surah: "Fussilat",
      ayat: 30,
      source: "QS. Fussilat: 30",
    },
    hadith: {
      type: "hadith",
      arabic: "قُلْ آمَنْتُ بِاللَّهِ ثُمَّ اسْتَقِمْ",
      translation: "Katakanlah: 'Aku beriman kepada Allah,' kemudian beristiqomahlah.",
      kitab: "Sahih Muslim",
      nomorHadis: "38",
      derajat: "Sahih",
      mukharrij: "Al-Imam Muslim",
      source: "HR. Muslim no. 38 (Sahih)",
    },
  },
  {
    topicLabel: "Dzikir & Ketenangan Hati",
    keywords: ["dzikir", "mengingat allah", "zikir", "tenang", "ketenangan", "damai", "tahajjud", "doa"],
    quran: {
      type: "quran",
      arabic: "اَلَا بِذِكْرِ اللّٰهِ تَطْمَئِنُّ الْقُلُوْبُ",
      translation: "Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram.",
      surah: "Ar-Ra'd",
      ayat: 28,
      source: "QS. Ar-Ra'd: 28",
    },
    hadith: {
      type: "hadith",
      arabic: "مَثَلُ الَّذِي يَذْكُرُ رَبَّهُ وَالَّذِي لاَ يَذْكُرُ رَبَّهُ مَثَلُ الْحَيِّ وَالْمَيِّتِ",
      translation: "Perumpamaan orang yang mengingat Rabb-nya dengan orang yang tidak mengingat Rabb-nya adalah seperti orang hidup dan orang mati.",
      kitab: "Sahih al-Bukhari",
      nomorHadis: "6407",
      derajat: "Sahih",
      mukharrij: "Al-Imam al-Bukhari",
      source: "HR. Bukhari no. 6407 (Sahih)",
    },
  },
  {
    topicLabel: "Kasih Sayang & Ukhuwah Islamiyah",
    keywords: ["ukhuwah", "persaudaraan", "kasih sayang", "memaafkan", "silaturahmi", "rukun"],
    quran: {
      type: "quran",
      arabic: "اِنَّمَا الْمُؤْمِنُوْنَ اِخْوَةٌ فَاَصْلِحُوْا بَيْنَ اَخَوَيْكُمْ",
      translation: "Sesungguhnya orang-orang mukmin itu bersaudara, karena itu damaikanlah antara kedua saudaramu.",
      surah: "Al-Hujurat",
      ayat: 10,
      source: "QS. Al-Hujurat: 10",
    },
    hadith: {
      type: "hadith",
      arabic: "لاَ يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ",
      translation: "Tidak sempurna iman salah seorang di antara kalian sampai ia mencintai untuk saudaranya apa yang ia cintai untuk dirinya sendiri.",
      kitab: "Sahih al-Bukhari dan Sahih Muslim",
      nomorHadis: "13 (Bukhari), 45 (Muslim)",
      derajat: "Sahih",
      mukharrij: "Al-Imam al-Bukhari dan Muslim",
      source: "HR. Bukhari no. 13 dan Muslim no. 45 (Sahih)",
    },
  },
  {
    topicLabel: "Kejujuran & Amanah",
    keywords: ["jujur", "kejujuran", "amanah", "terpercaya", "lurus", "benar"],
    quran: {
      type: "quran",
      arabic: "يٰٓاَيُّهَا الَّذِيْنَ اٰمَنُوا اتَّقُوا اللّٰهَ وَكُوْنُوْا مَعَ الصّٰدِقِيْنَ",
      translation: "Wahai orang-orang yang beriman! Bertakwalah kepada Allah, dan bersamalah kamu dengan orang-orang yang benar.",
      surah: "At-Taubah",
      ayat: 119,
      source: "QS. At-Taubah: 119",
    },
    hadith: {
      type: "hadith",
      arabic: "عَلَيْكُمْ بِالصِّدْقِ فَإِنَّ الصِّدْقَ يَهْدِي إِلَى الْبِرِّ وَإِنَّ الْبِرَّ يَهْدِي إِلَى الْجَنَّةِ",
      translation: "Hendaklah kalian senantiasa bersikap jujur, karena sesungguhnya kejujuran itu membawa kepada kebaikan, dan kebaikan itu membawa ke surga.",
      kitab: "Sahih al-Bukhari dan Sahih Muslim",
      nomorHadis: "6094 (Bukhari), 2607 (Muslim)",
      derajat: "Sahih",
      mukharrij: "Al-Imam al-Bukhari dan Muslim",
      source: "HR. Bukhari no. 6094 dan Muslim no. 2607 (Sahih)",
    },
  },
  {
    topicLabel: "Rendah Hati & Menjauhi Sombong",
    keywords: ["tawadhu", "tawadhu'", "rendah hati", "sombong", "angkuh", "ujub", "kibr"],
    quran: {
      type: "quran",
      arabic: "وَلَا تُصَعِّرْ خَدَّكَ لِلنَّاسِ وَلَا تَمْشِ فِي الْاَرْضِ مَرَحًا ۗ اِنَّ اللّٰهَ لَا يُحِبُّ كُلَّ مُخْتَالٍ فَخُوْرٍ",
      translation: "Dan janganlah kamu memalingkan wajahmu dari manusia (karena sombong) dan janganlah berjalan di bumi dengan angkuh. Sungguh, Allah tidak menyukai orang-orang yang sombong dan membanggakan diri.",
      surah: "Luqman",
      ayat: 18,
      source: "QS. Luqman: 18",
    },
    hadith: {
      type: "hadith",
      arabic: "مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ وَمَا زَادَ اللَّهُ عَبْدًا بِعَفْوٍ إِلاَّ عِزًّا وَمَا تَوَاضَعَ أَحَدٌ لِلَّهِ إِلاَّ رَفَعَهُ اللَّهُ",
      translation: "Tidaklah sedekah itu mengurangi harta. Tidaklah Allah menambahkan kepada seorang hamba sikap pemaaf melainkan kemuliaan. Dan tidaklah seseorang merendahkan diri karena Allah melainkan Allah akan meninggikan derajatnya.",
      kitab: "Sahih Muslim",
      nomorHadis: "2588",
      derajat: "Sahih",
      mukharrij: "Al-Imam Muslim",
      source: "HR. Muslim no. 2588 (Sahih)",
    },
  },
  {
    topicLabel: "Menuntut Ilmu",
    keywords: ["ilmu", "menuntut ilmu", "belajar", "pengetahuan", "pemahaman", "keutamaan ilmu"],
    quran: {
      type: "quran",
      arabic: "يَرْفَعِ اللّٰهُ الَّذِيْنَ اٰمَنُوْا مِنْكُمْ ۙ وَالَّذِيْنَ اُوْتُوا الْعِلْمَ دَرَجٰتٍ",
      translation: "Allah akan meninggikan orang-orang yang beriman di antaramu dan orang-orang yang diberi ilmu pengetahuan beberapa derajat.",
      surah: "Al-Mujadalah",
      ayat: 11,
      source: "QS. Al-Mujadalah: 11",
    },
    hadith: {
      type: "hadith",
      arabic: "مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ",
      translation: "Barangsiapa menempuh jalan untuk mencari ilmu, maka Allah akan memudahkan baginya jalan menuju surga.",
      kitab: "Sahih Muslim",
      nomorHadis: "2699",
      derajat: "Sahih",
      mukharrij: "Al-Imam Muslim",
      source: "HR. Muslim no. 2699 (Sahih)",
    },
  },
  {
    topicLabel: "Shalat Berjamaah",
    keywords: ["shalat", "sholat", "berjamaah", "jamaah", "masjid", "keutamaan shalat"],
    quran: {
      type: "quran",
      arabic: "وَاَقِيْمُوا الصَّلٰوةَ وَاٰتُوا الزَّكٰوةَ وَارْكَعُوْا مَعَ الرّٰكِعِيْنَ",
      translation: "Dan laksanakanlah salat, tunaikanlah zakat, dan rukuklah beserta orang-orang yang rukuk.",
      surah: "Al-Baqarah",
      ayat: 43,
      source: "QS. Al-Baqarah: 43",
    },
    hadith: {
      type: "hadith",
      arabic: "صَلاَةُ الْجَمَاعَةِ تَفْضُلُ صَلاَةَ الْفَذِّ بِسَبْعٍ وَعِشْرِينَ دَرَجَةً",
      translation: "Shalat berjamaah lebih utama daripada shalat sendirian sebanyak dua puluh tujuh derajat.",
      kitab: "Sahih al-Bukhari dan Sahih Muslim",
      nomorHadis: "645 (Bukhari), 650 (Muslim)",
      derajat: "Sahih",
      mukharrij: "Al-Imam al-Bukhari dan Muslim",
      source: "HR. Bukhari no. 645 dan Muslim no. 650 (Sahih)",
    },
  },
  {
    topicLabel: "Keutamaan Sedekah",
    keywords: ["sedekah", "infaq", "infak", "shadaqah", "bersedekah", "memberi", "dermawan"],
    quran: {
      type: "quran",
      arabic: "مَثَلُ الَّذِيْنَ يُنْفِقُوْنَ اَمْوَالَهُمْ فِيْ سَبِيْلِ اللّٰهِ كَمَثَلِ حَبَّةٍ اَنْۢبَتَتْ سَبْعَ سَنَابِلَ فِيْ كُلِّ سُنْۢبُلَةٍ مِّائَةُ حَبَّةٍ",
      translation: "Perumpamaan orang yang menginfakkan hartanya di jalan Allah seperti sebutir biji yang menumbuhkan tujuh tangkai, pada setiap tangkai ada seratus biji.",
      surah: "Al-Baqarah",
      ayat: 261,
      source: "QS. Al-Baqarah: 261",
    },
    hadith: {
      type: "hadith",
      arabic: "مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ",
      translation: "Tidaklah sedekah itu mengurangi harta.",
      kitab: "Sahih Muslim",
      nomorHadis: "2588",
      derajat: "Sahih",
      mukharrij: "Al-Imam Muslim",
      source: "HR. Muslim no. 2588 (Sahih)",
    },
  },
  {
    topicLabel: "Tauhid & Mengesakan Allah",
    keywords: ["tauhid", "syirik", "mengesakan allah", "la ilaha illallah", "aqidah", "akidah"],
    quran: {
      type: "quran",
      arabic: "قُلْ هُوَ اللّٰهُ اَحَدٌ ۚ اَللّٰهُ الصَّمَدُ ۚ لَمْ يَلِدْ ۙ وَلَمْ يُوْلَدْ ۙ وَلَمْ يَكُنْ لَّهٗ كُفُوًا اَحَدٌ",
      translation: "Katakanlah (Muhammad), 'Dialah Allah, Yang Maha Esa. Allah tempat meminta segala sesuatu. (Allah) tidak beranak dan tidak pula diperanakkan. Dan tidak ada sesuatu yang setara dengan Dia.'",
      surah: "Al-Ikhlas",
      ayat: "1-4",
      source: "QS. Al-Ikhlas: 1-4",
    },
    hadith: {
      type: "hadith",
      arabic: "حَقُّ اللَّهِ عَلَى الْعِبَادِ أَنْ يَعْبُدُوهُ وَلاَ يُشْرِكُوا بِهِ شَيْئًا",
      translation: "Hak Allah atas hamba-hamba-Nya adalah agar mereka beribadah kepada-Nya dan tidak menyekutukan-Nya dengan sesuatu apapun.",
      kitab: "Sahih al-Bukhari dan Sahih Muslim",
      nomorHadis: "2856 (Bukhari), 30 (Muslim)",
      derajat: "Sahih",
      mukharrij: "Al-Imam al-Bukhari dan Muslim",
      source: "HR. Bukhari no. 2856 dan Muslim no. 30 (Sahih)",
    },
  },
  {
    topicLabel: "Bahaya Ghibah & Namimah",
    keywords: ["ghibah", "namimah", "adu domba", "membicarakan", "menggunjing", "gosip"],
    quran: {
      type: "quran",
      arabic: "وَلَا يَغْتَبْ بَّعْضُكُمْ بَعْضًا ۗ اَيُحِبُّ اَحَدُكُمْ اَنْ يَّأْكُلَ لَحْمَ اَخِيْهِ مَيْتًا فَكَرِهْتُمُوْهُ",
      translation: "Dan janganlah ada di antara kamu yang menggunjing sebagian yang lain. Apakah ada di antara kamu yang suka memakan daging saudaranya yang sudah mati? Tentu kamu merasa jijik.",
      surah: "Al-Hujurat",
      ayat: 12,
      source: "QS. Al-Hujurat: 12",
    },
    hadith: {
      type: "hadith",
      arabic: "أَتَدْرُونَ مَا الْغِيبَةُ قَالُوا اللَّهُ وَرَسُولُهُ أَعْلَمُ قَالَ ذِكْرُكَ أَخَاكَ بِمَا يَكْرَهُ",
      translation: "Tahukah kalian apa itu ghibah? Para sahabat menjawab: 'Allah dan Rasul-Nya lebih mengetahui.' Beliau bersabda: 'Engkau menyebut saudaramu dengan sesuatu yang ia benci.'",
      kitab: "Sahih Muslim",
      nomorHadis: "2589",
      derajat: "Sahih",
      mukharrij: "Al-Imam Muslim",
      source: "HR. Muslim no. 2589 (Sahih)",
    },
  },
  {
    topicLabel: "Ketakwaan & Bekal Akhirat",
    keywords: ["takwa", "taqwa", "bekal", "amal shalih", "kebaikan", "akhirat", "ibadah"],
    quran: {
      type: "quran",
      arabic: "وَتَزَوَّدُوْا فَاِنَّ خَيْرَ الزَّادِ التَّقْوٰى ۖ وَاتَّقُوْنِ يٰٓاُولِي الْاَلْبَابِ",
      translation: "Berbekallah, dan sesungguhnya sebaik-baik bekal adalah takwa. Dan bertakwalah kepada-Ku wahai orang-orang yang mempunyai akal sehat.",
      surah: "Al-Baqarah",
      ayat: 197,
      source: "QS. Al-Baqarah: 197",
    },
    hadith: {
      type: "hadith",
      arabic: "اتَّقِ اللَّهِ حَيْثُمَا كُنْتَ وَأَتْبِعِ السَّيِّئَةَ الْحَسَنَةَ تَمْحُهَا وَخَالِقِ النَّاسَ بِخُلُقٍ حَسَنٍ",
      translation: "Bertakwalah kepada Allah di mana saja kamu berada, iringilah keburukan dengan kebaikan niscaya kebaikan itu akan menghapusnya, dan pergaulilah manusia dengan akhlak yang baik.",
      kitab: "Jami' at-Tirmidzi",
      nomorHadis: "1987",
      derajat: "Hasan",
      mukharrij: "Al-Imam at-Tirmidzi, dihasankan oleh al-Albani",
      source: "HR. Tirmidzi no. 1987 (Hasan)",
    },
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
// PRESET THEMES (6 tema dengan caption siap pakai) — Kompatibel dengan DakwahTheme
// ═══════════════════════════════════════════════════════════════════════════════

export const PRESET_THEMES: DakwahTheme[] = [
  {
    id: "sabar-keteguhan",
    name: "Sabar & Keteguhan Hati",
    emoji: "🌸",
    description: "Ketenangan hati di kala diuji, keikhlasan seorang mukmin saat menghadapi takdir Allah.",
    dalil: {
      arabic: "يٰٓاَيُّهَا الَّذِيْنَ اٰمَنُوا اسْتَعِيْنُوْا بِالصَّبْرِ وَالصَّلٰوةِ ۗ اِنَّ اللّٰهَ مَعَ الصّٰبِرِيْنَ",
      translation: "Wahai orang-orang yang beriman! Mohonlah pertolongan (kepada Allah) dengan sabar dan salat. Sungguh, Allah beserta orang-orang yang sabar.",
      source: "QS. Al-Baqarah: 153",
    },
    sampleCaption: `Bismillahirrahmanirrahim.
Assalamu'alaikum warahmatullahi wabarakatuh.

Saudaraku seiman yang dirahmati Allah, kehidupan di dunia ini tidak luput dari pasang surut ujian. Terkadang hati merasa gundah dan langkah terasa berat menanggung beban yang tak terucapkan. Namun ingatlah, setiap kesedihan, keletihan, dan rasa sakit yang menimpa seorang mukmin adalah sarana penggugur dosa dan pengangkat derajat di sisi Allah Azza wa Jalla.

Dalil Al-Qur'an:
"Wahai orang-orang yang beriman! Mohonlah pertolongan (kepada Allah) dengan sabar dan salat. Sungguh, Allah beserta orang-orang yang sabar." (QS. Al-Baqarah: 153)

Dalil Sunnah:
Rasulullah ﷺ bersabda: "Sungguh menakjubkan urusan seorang mukmin, semua urusannya adalah baik baginya. Jika ia mendapatkan kelapangan ia bersyukur, maka itu baik baginya. Dan jika ia ditimpa kesulitan ia bersabar, maka itu pun baik baginya." (HR. Muslim no. 2999, Sahih)

Semoga Allah meneguhkan hati kita di atas kesabaran dan ketaatan.

Barakallahu fiikum.`,
  },
  {
    id: "akhlak-adab",
    name: "Akhlak & Adab Islami",
    emoji: "✨",
    description: "Menghiasi diri dengan tutur kata santun, keluhuran budi, dan adab yang mulia.",
    dalil: {
      arabic: "وَاِنَّكَ لَعَلٰى خُلُقٍ عَظِيْمٍ",
      translation: "Dan sesungguhnya engkau benar-benar berbudi pekerti yang luhur.",
      source: "QS. Al-Qalam: 4",
    },
    sampleCaption: `Bismillahirrahmanirrahim.
Assalamu'alaikum warahmatullahi wabarakatuh.

Saudaraku seiman yang dimuliakan Allah, keindahan Islam terpancar nyata melalui keelokan adab dan kemuliaan akhlak pemeluknya. Rasulullah ﷺ diutus untuk menyempurnakan budi pekerti yang luhur.

Dalil Al-Qur'an:
"Dan sesungguhnya engkau benar-benar berbudi pekerti yang luhur." (QS. Al-Qalam: 4)

Dalil Sunnah:
Rasulullah ﷺ bersabda: "Sesungguhnya orang yang paling aku cintai di antara kalian dan paling dekat tempat duduknya denganku pada hari kiamat adalah yang paling baik akhlaknya." (HR. Tirmidzi no. 2018, Sahih)

Semoga Allah menganugerahkan taufik untuk meneladani akhlak Nabi ﷺ.

Barakallahu fiikum.`,
  },
  {
    id: "ikhlas-niat",
    name: "Ikhlas & Kemurnian Niat",
    emoji: "🤍",
    description: "Menjaga kemurnian amalan semata-mata mengharap ridha Allah Azza wa Jalla.",
    dalil: {
      arabic: "وَمَآ اُمِرُوْٓا اِلَّا لِيَعْبُدُوا اللّٰهَ مُخْلِصِيْنَ لَهُ الدِّيْنَ",
      translation: "Padahal mereka hanya diperintah menyembah Allah dengan ikhlas menaati-Nya semata-mata karena (menjalankan) agama.",
      source: "QS. Al-Bayyinah: 5",
    },
    sampleCaption: `Bismillahirrahmanirrahim.
Assalamu'alaikum warahmatullahi wabarakatuh.

Saudaraku yang mencintai kebaikan, niat di dalam hati adalah penentu nilai amalan di hadapan Allah. Amalan yang besar bisa menjadi debu beterbangan jika terselip keinginan dipuji manusia.

Dalil Al-Qur'an:
"Padahal mereka hanya diperintah menyembah Allah dengan ikhlas menaati-Nya semata-mata karena (menjalankan) agama." (QS. Al-Bayyinah: 5)

Dalil Sunnah:
Rasulullah ﷺ bersabda: "Sesungguhnya setiap amalan tergantung pada niatnya, dan setiap orang akan mendapatkan balasan sesuai dengan apa yang ia niatkan." (HR. Bukhari no. 1 dan Muslim no. 1907, Sahih)

Semoga Allah menerima amal saleh kita dan membersihkan hati dari noda ketidakikhlasan.

Barakallahu fiikum.`,
  },
  {
    id: "menjaga-lisan",
    name: "Menjaga Lisan & Tutur Kata",
    emoji: "🌿",
    description: "Keutamaan menahan lisan dari perkataan sia-sia, ghibah, dan perdebatan.",
    dalil: {
      arabic: "مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ",
      translation: "Barangsiapa beriman kepada Allah dan hari akhir, hendaklah ia berkata yang baik atau diam.",
      source: "HR. Bukhari no. 6018 dan Muslim no. 47 (Sahih)",
    },
    sampleCaption: `Bismillahirrahmanirrahim.
Assalamu'alaikum warahmatullahi wabarakatuh.

Saudaraku yang dirahmati Allah, lisan adalah salah satu nikmat terbesar sekaligus ujian terberat bagi seorang hamba.

Dalil Al-Qur'an:
"Dan katakanlah kepada hamba-hamba-Ku, hendaklah mereka mengucapkan perkataan yang lebih baik (benar)." (QS. Al-Isra': 53)

Dalil Sunnah:
Rasulullah ﷺ bersabda: "Barangsiapa yang beriman kepada Allah dan hari akhir, hendaklah ia berkata yang baik atau diam." (HR. Bukhari no. 6018 dan Muslim no. 47, Sahih)

Semoga Allah menjaga lisan kita dari menyebarkan keburukan.

Barakallahu fiikum.`,
  },
  {
    id: "tawakal-ikhtiar",
    name: "Tawakal & Berserah Diri",
    emoji: "🌙",
    description: "Menggantungkan segala urusan dan pengharapan hanya kepada Sang Maha Pengatur.",
    dalil: {
      arabic: "فَاِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللّٰهِ ۗ اِنَّ اللّٰهَ يُحِبُّ الْمُتَوَكِّلِيْنَ",
      translation: "Kemudian, apabila engkau telah membulatkan tekad, maka bertawakallah kepada Allah. Sungguh, Allah mencintai orang-orang yang bertawakal.",
      source: "QS. Ali 'Imran: 159",
    },
    sampleCaption: `Bismillahirrahmanirrahim.
Assalamu'alaikum warahmatullahi wabarakatuh.

Saudaraku yang dimuliakan Allah, seringkali rasa cemas menyelimuti hati ketika menghadapi perkara yang rumit. Namun kita diperintahkan berikhtiar sungguh-sungguh, sedangkan hasil berada dalam genggaman Allah.

Dalil Al-Qur'an:
"Kemudian, apabila engkau telah membulatkan tekad, maka bertawakallah kepada Allah. Sungguh, Allah mencintai orang-orang yang bertawakal." (QS. Ali 'Imran: 159)

Dalil Sunnah:
Rasulullah ﷺ bersabda: "Seandainya kalian bertawakal kepada Allah dengan sebenar-benar tawakal, niscaya Dia akan memberikan rezeki kepada kalian sebagaimana Dia memberi rezeki kepada burung." (HR. Tirmidzi no. 2344, Sahih)

Teguhkan ikhtiarmu, lalu serahkan hasilnya kepada Allah.

Barakallahu fiikum.`,
  },
  {
    id: "birrul-walidain",
    name: "Adab kepada Orang Tua",
    emoji: "🤍",
    description: "Bakti tulus, kelembutan tutur kata, dan doa yang tak terputus untuk kedua orang tua.",
    dalil: {
      arabic: "وَقَضٰى رَبُّكَ اَلَّا تَعْبُدُوْٓا اِلَّآ اِيَّاهُ وَبِالْوَالِدَيْنِ اِحْسٰنًا",
      translation: "Dan Tuhanmu telah memerintahkan agar kamu jangan menyembah selain Dia dan hendaklah berbuat baik kepada ibu bapak.",
      source: "QS. Al-Isra': 23",
    },
    sampleCaption: `Bismillahirrahmanirrahim.
Assalamu'alaikum warahmatullahi wabarakatuh.

Saudaraku seiman yang dirahmati Allah, di antara pintu surga yang paling lapang adalah pintu bakti kepada kedua orang tua (birrul walidain).

Dalil Al-Qur'an:
"Dan Tuhanmu telah memerintahkan agar kamu jangan menyembah selain Dia dan hendaklah berbuat baik kepada ibu bapak." (QS. Al-Isra': 23)

Dalil Sunnah:
Rasulullah ﷺ bersabda: "Keridhaan Allah terletak pada keridhaan orang tua, dan kemurkaan Allah terletak pada kemurkaan orang tua." (HR. Tirmidzi no. 1899, Sahih)

Mari senantiasa menyisipkan nama orang tua di setiap doa kita.

Barakallahu fiikum.`,
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
// Fungsi Pencarian & Generator Fallback
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Mencari pasangan dalil (Qur'an + Hadis) yang paling relevan dengan tema.
 * Jika tidak ditemukan, mengembalikan dalil ketakwaan umum (QS. Al-Baqarah: 197).
 */
export function findRelevantDalilPair(topic: string): TopicDalilPair {
  const normalized = topic.toLowerCase();

  // Cari kecocokan kata kunci
  for (const pair of DALIL_DATABASE) {
    for (const kw of pair.keywords) {
      if (normalized.includes(kw.toLowerCase())) {
        return pair;
      }
    }
  }

  // Fallback: Ketakwaan (BUKAN At-Talaq)
  return DALIL_DATABASE[DALIL_DATABASE.length - 1]; // Ketakwaan & Bekal Akhirat
}

/**
 * Generator Caption Dakwah format lengkap (~150-200 kata).
 * Menyertakan: Dalil Qur'an + Dalil Sunnah + Penjelasan tema.
 */
export function generateCustomDakwahCaption(
  topic: string,
  subAudience = "Saudaraku seiman"
): {
  title: string;
  caption: string;
  dalil: { arabic?: string; translation: string; source: string };
  dalilQuran: VerifiedDalilQuran;
  dalilHadith: VerifiedDalilHadith;
  hashtags: string[];
} {
  const cleanTopic = topic.trim();

  // Cek apakah cocok dengan preset
  const matchedPreset = PRESET_THEMES.find(
    (t) =>
      t.name.toLowerCase() === cleanTopic.toLowerCase() ||
      cleanTopic.toLowerCase().includes(t.name.toLowerCase())
  );

  // Cari pasangan dalil
  const pair = findRelevantDalilPair(cleanTopic);

  if (matchedPreset) {
    return {
      title: `${matchedPreset.emoji} ${matchedPreset.name} | Cahaya Humaira`,
      caption: matchedPreset.sampleCaption,
      dalil: {
        arabic: matchedPreset.dalil.arabic,
        translation: matchedPreset.dalil.translation,
        source: matchedPreset.dalil.source,
      },
      dalilQuran: pair.quran,
      dalilHadith: pair.hadith,
      hashtags: DEFAULT_HASHTAGS,
    };
  }

  // Sintesis caption baru dengan format lengkap
  const synthesizedCaption = `Bismillahirrahmanirrahim.
Assalamu'alaikum warahmatullahi wabarakatuh.

${subAudience} yang dirahmati Allah Azza wa Jalla, perbincangan mengenai "${cleanTopic}" adalah pengingat berharga bagi hati yang seringkali terlena oleh hiruk-pikuk dunia. Setiap nilai kebaikan yang kita tanamkan dengan sungguh-sungguh akan menjadi penuntun langkah menuju ketenteraman jiwa dan keridhaan Ilahi.

Dalil Al-Qur'an:
${pair.quran.arabic}
"${pair.quran.translation}" (${pair.quran.source})

Dalil Sunnah:
${pair.hadith.arabic ? pair.hadith.arabic + "\n" : ""}Rasulullah ﷺ bersabda: "${pair.hadith.translation}" (${pair.hadith.source})

Semoga Allah melimpahkan taufik dan hidayah kepada kita semua untuk mengamalkan petunjuk Al-Qur'an dan Sunnah dalam kehidupan sehari-hari.

Barakallahu fiikum.`;

  return {
    title: `🌸 ${cleanTopic} | Cahaya Humaira`,
    caption: synthesizedCaption,
    dalil: {
      arabic: pair.quran.arabic,
      translation: pair.quran.translation,
      source: pair.quran.source,
    },
    dalilQuran: pair.quran,
    dalilHadith: pair.hadith,
    hashtags: DEFAULT_HASHTAGS,
  };
}
