/* =====================================================================
   KALİTE KAÇIŞI — İÇERİK DOSYASI (sorular + genel ayarlar)

   Sorular ÖRNEKTİR (genel GMP/GDP bilgisi). Yayından önce kendi
   SOP'larınıza göre QA tarafından doğrulanmalıdır. "TODO" yazan
   yerler özellikle kontrol edilmelidir.

   Her soru oyunda belirli bir kapıya / noktaya bağlıdır
   (anahtar isimlerini değiştirmeyin, içeriği değiştirin):

   SEVİYE 1 · Quality Compliance Katı
     q_gdp        → Ofis kapısı
     q_ink        → Arşiv odasında mahsur kalan Ayşe
     q_report     → Merdiven kapısı
   SEVİYE 2 · Üretim Katı
     q_date_spot  → Hat 3 hava kilidi
     q_date_input → Dolum kabininde mahsur kalan Burak
     q_alcoa      → QC Laboratuvarında mahsur kalan Zeynep ve Can
     q_backdating → Teknik kat merdiveni
   SEVİYE 3 · Teknik Kat ve Depo
     q_change     → Elektrik panosu (arızanın kök nedeni)
     q_assessment → Sapma kayıt terminali
     q_unlabeled  → Soğuk odada mahsur kalan Hakan ve Selin
     q_quarantine → Acil çıkış

   SORU HAVUZU: Her anahtar tek bir soru ya da [soru, soru, ...] listesi olabilir.
   Listede birden fazla soru varsa oyun her seferinde birini seçer: önceki soruyla
   AYNI TÜRDEN olmayanı ve oyuncunun daha önce GÖRMEDİĞİ soruyu tercih eder.
   Her sorunun "id"si ses dosyasının adıdır: audio/sorular/<id>.mp3

   Soru tipleri:
   - choice    : çoktan seçmeli. "answer" = doğru şıkkın sırası (0'dan başlar).
   - truefalse : "Doğru mu, yanlış mı?" "statement" = ifade, "answer" = true / false.
   - order     : adımları sırala. "steps" = DOĞRU sırayla adımlar (oyunda karışık görünür).
   - spot      : "hatayı bul". "answer" = hatalı satırın sırası (0'dan başlar).
   - input     : cevap klavyeden yazılır. "accept" = kabul edilen yazımlar.
   Yanlış cevap kapıyı açmaz; "why" içindeki açıklama gösterilir ve oyuncu tekrar
   dener (can gitmez). İlk denemede yanlış yapılan soru seviye çıkışında bir kez
   daha sorulur. "why": choice/spot için her şıkka karşılık bir liste (doğru olan için
   null); truefalse ve order için tek bir açıklama. TODO: QA doğrulasın.
   ===================================================================== */

window.GAME = {
  title: "KALİTE KAÇIŞI",
  company: "SANDOZ",
  heroName: "Elif",
  botName: "Q-Bot",
  shareText: "🏭 Kalite Kaçışı'nda {saved} kişiyi kurtardım! Skorum: {score} ⭐ Sen de dene:",

  // MÜZİK: "audio/muzik.mp3" varsa o çalar (döngü). Yoksa oyun kendi müziğini üretir.
  music: "audio/muzik.mp3",

  // SORULARIN SESLİ OKUNMASI: her soru için audio/sorular/<anahtar>.mp3
  // (ör. audio/sorular/q_gdp.mp3). Dosya varsa soru açılınca otomatik okunur ve
  // "🔊 Dinle" butonu çıkar. Okunacak metinler: audio/sorular/OKU-BENI.txt
  questionVoiceDir: "audio/sorular/",

  // Belge toplayınca çıkan kısa kalite ipuçları
  tips: [
    "GDP: Kayıtlar okunaklı, kalıcı ve eksiksiz olmalı.",
    "Tarih formatı: GÜN.AY.YIL → 14.12.2026",
    "İmza = sorumluluk. Başkası adına imza atılmaz.",
    "Eş zamanlı kayıt: İşi yaptığın anda kaydet.",
    "Sapma görürsen beklemeden bildir.",
    "Etiketsiz malzeme kullanılmaz.",
    "Kalibrasyonu geçmiş cihaz kullanılmaz.",
    "Değişiklik yapmadan önce: change control!",
    "Boş alan bırakma: kullanılmayan alanı çizip paraf at.",
    "Initial assessment 2 gün içinde tamamlanır."
  ],

  // ANONSLAR — sadece gerçek insan sesi kaydı çalınır (robotik ses yok).
  // Kayıtları "audio" klasörüne bu adlarla koyun. Yoksa sadece ding-dong + yazı.
  voice: {
    start:  { audio: "audio/anons-baslangic.mp3", text: "Dikkat! Dikkat! Tesiste güç kaybı. Tesis tahliye ediliyor. Tüm personel en yakın acil çıkışa!" },
    line3:  { audio: "audio/anons-hat3.mp3",      text: "Uyarı! Üretim katında personel mahsur kaldı." },
    backup: { audio: "audio/anons-yedek.mp3",     text: "Yedek hat devrede. Depo kapısı açılıyor. Tahliye sürüyor." },
    end:    { audio: "audio/anons-bitis.mp3",     text: "Güç geri geldi. Tahliye tamamlandı. Tüm personel toplanma alanında." }
  },
  announcements: [
    { audio: "audio/anons-1.mp3", text: "Dikkat! Tesis tahliye ediliyor. Tüm personel en yakın acil çıkışa ilerlesin." },
    { audio: "audio/anons-2.mp3", text: "Acil durum! Asansörleri kullanmayın." },
    { audio: "audio/anons-3.mp3", text: "Tahliye devam ediyor. Toplanma alanına ilerleyin." },
    { audio: "audio/anons-4.mp3", text: "Uyarı! Hat 3 basınç farkı kritik seviyede." },
    { audio: "audio/anons-5.mp3", text: "Dikkat! Bazı kapılar acil durum kilidinde. Panellerden doğrulama yapın." }
  ],
  // Arka plan insan sesleri (gerçek kayıt; yoksa çalınmaz)
  ambience: {
    loop: "audio/ortam-kalabalik.mp3",
    volume: 0.35,
    shouts: ["audio/bagiris-1.mp3", "audio/bagiris-2.mp3", "audio/bagiris-3.mp3", "audio/bagiris-4.mp3"]
  }
};

window.QUESTIONS = {
  q_gdp: [
    {
      type: "choice",
      scenario: "Kapı paneli son kaydı gösteriyor: biri saati yanlış yazıp üstünü karalamış.",
      question: "Kayıttaki bu hatayı nasıl düzeltirsin?",
      options: [
        "Tek çizgiyle çizilir, okunur kalır; doğrusu yazılıp paraf, tarih ve gerekçe eklenir",
        "Daksille kapatılıp üstüne doğrusu yazılır",
        "Üstü tamamen karalanıp yanına doğrusu yazılır",
        "Sayfa yırtılıp form baştan doldurulur"
      ],
      answer: 0,
      why: [null, "Daksil kaydı kalıcı olarak gizler; ilk yazılanın görünmesi gerekir.", "Karalama ilk kaydı okunmaz yapar; neyin düzeltildiği anlaşılmaz.", "Sayfa yırtmak kaydı yok eder. Bu ciddi bir veri bütünlüğü ihlalidir."],
      fact: "Hatalı kayıt <b>tek çizgiyle</b> çizilir ve <b>okunabilir</b> kalır. Yanına doğrusu, <b>paraf + tarih</b> ve gerekçe yazılır. Daksil, karalama, sayfa yırtmak YASAK."
    },
    {
      id: "q_gdp_dy",
      type: "truefalse",
      statement: "Hatalı bir kaydı daksille kapatıp üzerine doğrusunu yazabilirim.",
      answer: false,
      why: "Daksil ilk yazılanı gizler. Hatalı bilgi tek çizgiyle çizilir ve okunur kalmalıdır.",
      fact: "Hatalı kayıt <b>tek çizgiyle</b> çizilir ve <b>okunabilir</b> kalır. Daksil, karalama, sayfa yırtmak YASAK."
    },
    {
      id: "q_gdp_sira",
      type: "order",
      question: "Kayıttaki hatayı düzeltme adımlarını doğru sıraya koy.",
      steps: [
        "Hatalı bilgiyi tek çizgiyle çiz (okunur kalsın)",
        "Doğru bilgiyi yanına yaz",
        "Paraf ve tarih at",
        "Düzeltmenin gerekçesini yaz"
      ],
      // TODO: Sıra ve gerekçe zorunluluğunu SOP'unuza göre doğrulayın.
      why: "Önce hatalı bilgi tek çizgiyle çizilir, sonra doğrusu yazılır; ardından paraf, tarih ve gerekçe eklenir.",
      fact: "Düzeltme sırası: <b>tek çizgi → doğrusu → paraf + tarih → gerekçe</b>. İlk yazılan her zaman okunabilir kalır."
    }
  ],

  q_ink: [
    {
      type: "choice",
      question: "Arşiv kapısını açmak için: GMP kayıtları hangi kalemle doldurulur?",
      options: [
        "Kurşun kalemle, gerekirse silinebilsin diye",
        "Silinmeyen mürekkepli kalemle (prosedürde belirtilen renk)",
        "Fosforlu kalemle, dikkat çeksin diye",
        "Elimde hangi kalem varsa onunla"
      ],
      answer: 1,
      // TODO: İzin verilen mürekkep rengini SOP'unuza göre ekleyin.
      why: ["Kurşun kalem silinebilir; GMP kaydı kalıcı olmalıdır.", null, "Fosforlu kalem zamanla solar ve fotokopide çıkmaz; kalıcı değildir.", "Kalem rastgele seçilmez; türünü ve rengini prosedür belirler."],
      fact: "GMP kayıtları <b>kalıcı</b> olmalıdır. Kurşun kalem ve silinebilir kalem kullanılmaz. Mürekkep rengini prosedür belirler."
    },
    {
      id: "q_ink_dy",
      type: "truefalse",
      statement: "Kurşun kalemle doldurulan bir kayıt, sonradan silinip düzeltilebildiği için daha pratiktir ve kabul edilir.",
      answer: false,
      why: "Silinebilen kayıt kalıcı değildir; kim neyi değiştirdi anlaşılmaz. Kayıtlar silinmeyen mürekkeple doldurulur.",
      fact: "Kayıtlar <b>kalıcı</b> olmalıdır. Kurşun kalem ve silinebilir kalem kullanılmaz."
    }
  ],

  q_report: [
    {
      type: "choice",
      question: "Hatta normal olmayan bir durum (sapma) fark ettin. İLK adımın ne olur?",
      options: [
        "Vardiya sonunu beklerim",
        "Kendim düzeltirim, kimseye söylemem",
        "Hemen amirime/QA'ya bildirir, gördüğümü olduğu gibi kayda geçiririm",
        "Başkası fark eder diye beklerim"
      ],
      answer: 2,
      why: ["Beklemek riski büyütür; sapma fark edildiği anda bildirilir.", "Kayıtsız düzeltme sapmayı gizler; kök neden hiç bulunmaz.", null, "Herkes böyle düşünürse kimse bildirmez. Gördüysen sen bildirirsin."],
      fact: "Sapma <b>fark edildiği anda</b> bildirilir. Hızlı bildirim = hızlı değerlendirme = daha az risk."
    },
    {
      id: "q_report_dy",
      type: "truefalse",
      statement: "Küçük bir sapmayı kendim hemen düzelttiysem, kimseye bildirmeme gerek yoktur.",
      answer: false,
      why: "Küçük de olsa her sapma bildirilir. Kayıtsız düzeltme sorunu gizler ve kök neden hiç bulunmaz.",
      fact: "Sapmanın büyüğü küçüğü yoktur: <b>fark edildiği anda bildirilir</b> ve kayda geçirilir."
    },
    {
      id: "q_report_sira",
      type: "order",
      question: "Hatta bir sapma fark ettin. Yapman gerekenleri doğru sıraya koy.",
      steps: [
        "Durumu olduğu gibi bırak, değiştirme",
        "Hemen amirine ve QA'ya bildir",
        "Gördüğünü olduğu gibi kayda geçir",
        "Sapma kaydının açılmasına destek ol"
      ],
      // TODO: Adımları kendi sapma prosedürünüze göre doğrulayın.
      why: "Önce durumu bozmadan bırakırsın, sonra hemen bildirirsin; ardından gördüğünü kaydeder ve sapma kaydına destek olursun.",
      fact: "Sapma: <b>dokunma → bildir → kaydet → kayda destek ol</b>. Kendi başına düzeltmek kanıtı yok eder."
    }
  ],

  q_date_spot: [
    {
      type: "spot",
      docTitle: "BATCH KAYDI · 4471 · SAYFA 3/12",
      question: "Hava kilidi batch kaydını doğruluyor. Tarihi YANLIŞ formatta yazılmış satırı bul.",
      rows: [
        { label: "Hat temizliği tamamlandı", value: "13.12.2026  AY" },
        { label: "Dolum başlangıcı", value: "14.12.2026  MK" },
        { label: "Ara kontrol (IPC)", value: "12/14/26  SD" },
        { label: "Dolum bitişi", value: "14-12-2026  MK" }
      ],
      answer: 2,
      why: ["13.12.2026: GÜN.AY.YIL sırası doğru.", "14.12.2026: GÜN.AY.YIL sırası doğru.", null, "14-12-2026: Kısa çizgi de kabul edilir; sıra yine GÜN-AY-YIL."],
      fact: "Tarih <b>GÜN.AY.YIL</b> sırasıyla yazılır: <b>14.12.2026</b> ya da <b>14-12-2026</b>. \"12/14/26\" gibi yabancı yazımlar karışıklık yaratır."
    },
    {
      id: "q_date_secim",
      type: "choice",
      question: "Aşağıdakilerden hangisi doğru yazılmış bir tarihtir?",
      options: ["14.12.2026", "12/14/2026", "14 Dec 26", "2026/14/12"],
      answer: 0,
      why: [null, "Ay önce yazılmış (Amerikan formatı). Bizde sıra GÜN.AY.YIL'dır.", "Ay İngilizce kısaltmayla, yıl 2 haneli yazılmış. Ay rakamla, yıl 4 haneyle yazılır.", "Sıra karışık. Doğrusu GÜN.AY.YIL: 14.12.2026."],
      fact: "Tarih <b>GÜN.AY.YIL</b> sırasıyla yazılır: <b>14.12.2026</b> ya da <b>14-12-2026</b>."
    }
  ],

  q_date_input: [
    {
      type: "input",
      question: "Kabin kilidi tarih istiyor. Bu tarihi doğru formatta yaz: <b>14 Aralık 2026</b>",
      placeholder: "GG.AA.YYYY",
      accept: ["^14[.-]12[.-]2026$"],
      correctText: "14.12.2026",
      fact: "<b>Gün</b> (2 hane) . <b>Ay</b> (2 hane) . <b>Yıl</b> (4 hane): <b>14.12.2026</b> veya <b>14-12-2026</b>."
    },
    {
      id: "q_date_dy",
      type: "truefalse",
      statement: "Batch kaydına tarihi 12/14/26 şeklinde yazmak bizim tarih formatımıza uygundur.",
      answer: false,
      why: "12/14/26'da ay önce, yıl 2 haneli yazılmış. Bizde doğrusu 14.12.2026 ya da 14-12-2026'dır.",
      fact: "Tarih <b>GÜN.AY.YIL</b>: <b>14.12.2026</b>. Yıl her zaman 4 haneyle yazılır."
    }
  ],

  q_alcoa: [
    {
      type: "choice",
      question: "Veri bütünlüğünün temeli ALCOA'dır. İlk 'A' (Attributable) ne demektir?",
      options: [
        "Kaydı kimin, ne zaman yaptığı belli olmalıdır",
        "Kayıt otomatik olarak oluşturulmalıdır",
        "Kayıt mutlaka onaylanmış olmalıdır",
        "Kayıt arşive kaldırılmalıdır"
      ],
      answer: 0,
      why: [null, "Otomatik olması gerekmez; elle yazılan kayıt da geçerlidir. Önemli olan kimin yaptığının belli olmasıdır.", "Onay ayrı bir adımdır; Attributable, kaydı kimin, ne zaman yaptığıdır.", "Arşivleme kaydın saklanmasıyla ilgilidir; Attributable ile değil."],
      fact: "<b>ALCOA</b>: Attributable (kim/ne zaman), Legible (okunaklı), Contemporaneous (eş zamanlı), Original (orijinal), Accurate (doğru)."
    },
    {
      id: "q_alcoa_dy",
      type: "truefalse",
      statement: "ALCOA'daki C harfi, yani Contemporaneous, kaydın iş yapıldığı anda tutulması demektir.",
      answer: true,
      why: "Contemporaneous 'eş zamanlı' demektir: kayıt, iş yapıldığı anda tutulur; sonradan hatırlayarak yazılmaz.",
      fact: "<b>Contemporaneous</b> = eş zamanlı: işi yaptığın anda kaydet. Sonradan hatırlayarak yazılan kayıt güvenilmez."
    }
  ],

  q_backdating: [
    {
      type: "choice",
      scenario: "Merdiven kapısındaki defterde dünden kalma boş bir satır var.",
      question: "Dün yaptığın tartımı kaydetmeyi unuttun. Ne yaparsın?",
      options: [
        "Dünün tarihini atarak kaydederim",
        "Hiç yazmam, sonuç zaten belli",
        "Bugünün tarihiyle 'geç kayıt' olarak yazar, gerekçesini belirtirim",
        "Arkadaşımdan benim yerime imzalamasını isterim"
      ],
      answer: 2,
      why: ["Geçmiş tarih atmak (backdating) veri bütünlüğü ihlalidir.", "Yapılan iş kaydedilmezse yapılmamış sayılır.", null, "Başkası adına imza atılmaz; imza, işi yapanın sorumluluğudur."],
      fact: "Geriye tarih atmak (<b>backdating</b>) veri bütünlüğü ihlalidir. Unutulan kayıt <b>gerçek tarihiyle</b> ve gerekçesiyle 'geç kayıt' olarak girilir."
    },
    {
      id: "q_backdating_dy",
      type: "truefalse",
      statement: "Unuttuğum bir kaydı, işi yaptığım günün tarihini atarak sonradan yazabilirim.",
      answer: false,
      why: "Bu, geriye tarih atmaktır (backdating). Unutulan kayıt bugünün tarihiyle 'geç kayıt' olarak ve gerekçesiyle yazılır.",
      fact: "Geriye tarih atmak (<b>backdating</b>) yasaktır. Geç kayıt <b>gerçek tarihiyle</b> ve gerekçesiyle girilir."
    }
  ],

  q_change: [
    {
      type: "choice",
      scenario: "Panodaki not: \"Sensör değiştirildi. Kaydı sonra açarım.\"",
      question: "Bir ekipmanda (ör. sensör) değişiklik yapmadan ÖNCE ne gerekir?",
      options: [
        "Change control (değişiklik kontrol) kaydı açılmalı ve onaylanmalı",
        "İş acilse önce değiştirilir, kayıt sonra açılır",
        "Vardiya amirine sözlü bilgi vermek yeterlidir",
        "Aynı model parçaysa hiçbir şey gerekmez"
      ],
      answer: 0,
      // TODO: Change control sürecini kendi prosedürünüze göre doğrulayın.
      why: [null, "Önce değiştirip sonra kayıt açmak kontrolsüz değişikliktir; bu oyundaki arıza da böyle başladı.", "Sözlü bilgi iz bırakmaz; değişiklik kayıtla değerlendirilip onaylanmalıdır.", "Aynı model parça bile kalibrasyonu ve sistemi etkileyebilir; değerlendirme şart."],
      fact: "Planlı her değişiklik <b>önce</b> change control ile değerlendirilir ve onaylanır. \"Kaydı sonra açarım\" = kontrolsüz değişiklik."
    },
    {
      id: "q_change_sira",
      type: "order",
      scenario: "Panodaki not: \"Sensör değiştirildi. Kaydı sonra açarım.\"",
      question: "Ekipmanda bir değişiklik gerekiyor. Doğru adımları sıraya koy.",
      steps: [
        "Change control kaydını aç",
        "Değişikliğin etkisini ve riskini değerlendir",
        "Onay al",
        "Değişikliği uygula ve belgele"
      ],
      // TODO: Change control adımlarını kendi prosedürünüze göre doğrulayın.
      why: "Değişiklik önce kayda geçirilir ve değerlendirilir, onaylanır; uygulama en son yapılır. Bu oyundaki arıza tam tersi yapıldığı için başladı.",
      fact: "Change control: <b>kayıt → değerlendirme → onay → uygulama</b>. \"Kaydı sonra açarım\" = kontrolsüz değişiklik."
    }
  ],

  q_assessment: [
    {
      type: "choice",
      question: "Bu olay için sapma kaydı açıyorsun. <b>Initial assessment</b> ne kadar sürede tamamlanmalı?",
      options: [
        "2 gün içinde",
        "1 hafta içinde",
        "30 gün içinde",
        "Batch serbest bırakılmadan önce, ne zaman olursa"
      ],
      answer: 0,
      // TODO: "2 gün" iş günü mü takvim günü mü? SOP'a göre netleştirin.
      why: [null, "Bu süre çok uzun; ilk değerlendirme 2 gün içinde tamamlanmalıdır.", "30 gün, ilk değerlendirme için çok uzun; risk bu arada büyür.", "Süre serbest değildir; geç kalmak başlı başına yeni bir uyumsuzluktur."],
      fact: "Initial assessment <b>2 gün</b> içinde tamamlanmalıdır. Süreyi kaçırmak başlı başına yeni bir uyumsuzluktur."
    },
    {
      id: "q_assessment_yaz",
      type: "input",
      question: "Initial assessment en geç kaç gün içinde tamamlanmalı? Sadece rakamı yaz.",
      placeholder: "Gün sayısı",
      accept: ["^2$", "^iki$"],
      correctText: "2",
      // TODO: "2 gün" iş günü mü takvim günü mü? SOP'a göre netleştirin.
      fact: "Initial assessment <b>2 gün</b> içinde tamamlanmalıdır."
    }
  ],

  q_unlabeled: [
    {
      type: "choice",
      scenario: "Soğuk oda kapısının önünde etiketi olmayan bir numune kabı duruyor.",
      question: "Etiketsiz bir numune kabı bulursan ne yaparsın?",
      options: [
        "İçeriğine bakıp tahmin eder, etiketlerim",
        "Çöpe atarım, sorun çözülür",
        "Kullanmam; ayırır, alanı işaretler ve hemen amirime/QA'ya bildiririm",
        "Yandaki rafın etiketini kopyalarım"
      ],
      answer: 2,
      why: ["Tahminle etiketlemek yanlış malzemenin kullanılmasına yol açabilir.", "Atmak kanıtı yok eder; neyin, nasıl kaybolduğu araştırılamaz.", null, "Başka rafın etiketini kopyalamak kayıtları tahrif etmektir."],
      fact: "Kimliği belli olmayan malzeme <b>asla kullanılmaz</b> ve <b>tahminle etiketlenmez</b>. Ayır, bildir: kararı QA verir."
    },
    {
      id: "q_unlabeled_dy",
      type: "truefalse",
      scenario: "Soğuk oda kapısının önünde etiketi olmayan bir numune kabı duruyor.",
      statement: "Etiketsiz bir kabın içinde ne olduğundan eminsem, kendim etiketleyip kullanabilirim.",
      answer: false,
      why: "Emin olmak yetmez: kimliği belgelenmemiş malzeme kullanılmaz ve tahminle etiketlenmez. Ayır, bildir; kararı QA verir.",
      fact: "Kimliği belli olmayan malzeme <b>asla kullanılmaz</b>. Ayır, bildir: kararı QA verir."
    }
  ],

  q_quarantine: [
    {
      type: "choice",
      question: "Son kilit! KARANTİNA statüsündeki bir hammadde üretime gönderilebilir mi?",
      options: [
        "Evet, iş acilse",
        "Evet, tedarikçinin analiz sertifikası varsa",
        "Hayır, QA onayı (release) olmadan kullanılamaz",
        "Amir sözlü onay verirse evet"
      ],
      answer: 2,
      why: ["Aciliyet kuralı değiştirmez; karantinadaki malzeme kullanılamaz.", "Tedarikçi sertifikası tek başına yetmez; QC testi ve QA kararı gerekir.", null, "Sözlü onay geçerli değildir; serbest bırakma (release) kararını QA verir."],
      fact: "Malzemenin yolculuğu: <b>Karantina → QC testi → QA kararı → Onaylı / Red</b>. Sadece <b>onaylı</b> malzeme kullanılır."
    },
    {
      id: "q_quarantine_dy",
      type: "truefalse",
      statement: "Tedarikçinin analiz sertifikası varsa, karantinadaki malzeme QA onayı beklemeden üretimde kullanılabilir.",
      answer: false,
      why: "Tedarikçi sertifikası tek başına yetmez. Malzeme QC testinden geçer, kullanım kararını QA verir.",
      fact: "<b>Karantina → QC testi → QA kararı → Onaylı</b>. Sadece onaylı malzeme kullanılır."
    },
    {
      id: "q_quarantine_sira",
      type: "order",
      question: "Yeni gelen bir hammaddenin üretime kadarki yolculuğunu sıraya koy.",
      steps: [
        "Karantinaya alınır",
        "QC numune alır ve test eder",
        "QA kararı verir (onay / red)",
        "Onaylı malzeme üretime verilir"
      ],
      why: "Malzeme önce karantinaya girer, QC test eder, QA karar verir; ancak onaylanırsa üretime gider.",
      fact: "Malzemenin yolculuğu: <b>Karantina → QC testi → QA kararı → Onaylı / Red</b>."
    }
  ]
};
