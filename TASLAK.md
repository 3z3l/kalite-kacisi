# Kalite Kaçışı — Oyun Taslağı

Sandoz fabrikasında geçen, renkli ve yukarıdan bakışlı bir kalite oyunu (3 seviye, yaklaşık
10 dakika). Oyuncu, Quality Compliance çalışanı **Elif**'i joystick ile yönetir. Elektrikler
kesilmiş, kapılar kilitlenmiştir. Kilitleri açmak için kalite sorularını çözer, mahsur kalan
arkadaşlarını kurtarır ve herkesi dışarı çıkarır. Rehber karakter **Q-Bot** yol gösterir.

## Oyun öğeleri

| Öğe | Ne yapar |
|---|---|
| 🕹️ Joystick | Elif'i hareket ettirir (bilgisayarda ok tuşları / WASD) |
| 🛡️ Turuncu kalkan "!" | Kilitli kapı: yaklaşınca **Kalite Kontrolü!** sorusu açılır |
| 🛡️ Mavi kalkan "♥" | Mahsur kalanların kapısı: doğru cevapla kurtarılırlar ve Elif'in peşinden gelirler |
| 📄 Parlayan belge | +10 puan ve kısa bir kalite ipucu |
| ⚡ Kıvılcım | Dokunursa 1 can gider |
| ❤️❤️❤️ Can | Kıvılcım 1 can götürür. Canlar biterse seviye tekrar edilir |
| ✖ Yanlış cevap | Can götürmez: "neden olmaz" açıklaması çıkar, oyuncu tekrar dener (daha az puan). İlk denemede yanlış yapılan soru seviye çıkışında bir kez daha sorulur |
| ⏱️ Soru süresi | Sesli okuma bitince başlar; hız bonusu buna göre hesaplanır |
| ⏱️ Süre | Her seviyenin süresi var. Soru ekranında süre durur |
| ⭐ Puan | Doğru cevap 100 puan + hız bonusu; kurtarma 150; seviye sonunda süre ve can bonusu |
| ➜ Sarı ok | Sıradaki hedefi gösterir |

**Kaos:** Siren, dönen kırmızı alarm ışıkları, tahliye anonsları, "Koşun!", "Çabuk çıkın!"
diye bağırarak kaçışan çalışanlar, "YARDIM!" diye el sallayan mahsurlar.

## Seviyeler

| Seviye | Yer | Sorular / görevler |
|---|---|---|
| 1 | Quality Compliance Katı | Ofis kapısı (GDP hata düzeltme) → Arşivde mahsur **Ayşe** (kalem/mürekkep) → Merdiven kapısı (sapma bildirimi) |
| 2 | Üretim Katı | Hat 3 hava kilidi (hatalı tarihi bul) → Dolum kabininde **Burak** (tarihi 14.12.2026 yaz) → Laboratuvarda **Zeynep ve Can** (ALCOA) → Merdiven (backdating) |
| 3 | Teknik Kat ve Depo | Elektrik panosunda **kök neden**: "Sensör değiştirildi. Kaydı sonra açarım." (change control) → Sapma kaydı (initial assessment 2 gün) → Depo kapısı açılır → Soğuk odada **Hakan ve Selin** (etiketsiz numune) → Acil çıkış (karantina) |
| Final | Toplanma alanı | Işıklar geri gelir, konfeti. Mesaj: "Bir kalite adımı atlandı... ve bütün fabrika karanlıkta kaldı." Merak unsuru: "O sensörü kim değiştirdi? Bölüm 2". Öğrenilen hap bilgilerin listesi ve WhatsApp paylaşımı |


## Soru havuzu ve çeşitlilik

Her kapının 2–3 farklı türde sorusu var (toplam 25 soru). Oyun her kapıda bunlardan birini seçer:
önceki soruyla **aynı türden olmayanı**, oyunda **en az kullanılan türü** ve oyuncunun **daha önce
görmediği** soruyu tercih eder. Böylece aynı kalıp art arda gelmez, tekrar oynayan farklı sorular görür.

| Tür | Ekranda | Örnek |
|---|---|---|
| Çoktan seçmeli | Kalite Kontrolü! | Hatalı kayıt nasıl düzeltilir? |
| Doğru mu, Yanlış mı? | büyük ✔ DOĞRU / ✖ YANLIŞ butonları | "Daksille kapatıp üzerine yazabilirim." |
| Sırala! | adımlara sırayla dokunulur | Karantina → QC testi → QA kararı → Onaylı |
| Hatayı Bul! | sahte batch kaydında hatalı satır | 12/14/26 |
| Yaz ve Aç! | klavyeyle cevap | 14.12.2026 · 2 (gün) |

## Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `questions.js` | **Sorular, belge ipuçları, anons metinleri, karakter adı.** Değiştireceğiniz dosya |
| `audio/` | Gerçek insan sesi anons kayıtları ve kalabalık sesleri (`audio/OKU-BENI.txt`) |
| `game.js` | Oyun motoru: haritalar, karakterler, seviye akışı |
| `style.css`, `index.html` | Görünüm ve ekran öğeleri |
| `manifest.json`, `sw.js`, `icons/` | Telefona kurulum ve internetsiz çalışma |

## Soru şablonu

```
Seviye / kapı: (ör. Seviye 2 · Hat 3 hava kilidi)
Durum (isteğe bağlı): ...
Soru: ...
A) ...   B) ...   C) ...   D) ...
Doğru: C
Hap bilgi (1–2 cümle): ...
```

İpucu: Doğru şık en uzun cümle olmasın. Yanlış şıkları da benzer uzunlukta ve inandırıcı yazın.

## Ses ve müzik

- **Müzik:** Siren yok. Oyun kendi müziğini üretir (gerilimli ama sıcak bir bulmaca havası; seviye
  ilerledikçe ritim artar). Hazır bir parça kullanmak isterseniz `audio/muzik.mp3` olarak koyun.
- **Soruların sesli okunması:** Her soru için `audio/sorular/<anahtar>.mp3` dosyası konursa soru
  açılınca otomatik okunur, müzik kısılır ve "🔊 Dinle" butonu çıkar. Okunacak metinler
  `audio/sorular/OKU-BENI.txt` içinde. Robotik / yapay tarayıcı sesi **hiç kullanılmaz**.
- **Seslendirme seçenekleri:** (1) Creative Claw eklentisi üzerinden ElevenLabs Türkçe yapay
  zekâ sesi, (2) bir arkadaşınızın telefonla kaydı. Anonslar için: `audio/OKU-BENI.txt`.

## Telefonlara dağıtım (Android + iOS)

Oyun bir **PWA**'dır (web uygulaması): App Store / Google Play gerekmez.

1. Klasör bir web adresine yüklenir (HTTPS şart).
2. Link WhatsApp'tan paylaşılır.
3. Kişi linke tıklar, oyun açılır.
4. Ana ekrana kurmak için **Android:** oyundaki "KUR" butonu; **iPhone:** Safari'de
   Paylaş ⬆︎ → *Ana Ekrana Ekle*. iPhone'da link WhatsApp içinde açılırsa "Safari'de aç" seçilmeli.

Barındırma için önce IT / Kurumsal İletişim ile konuşun. Netlify veya GitHub Pages gibi
ücretsiz servisler hızlıdır ama oyunu herkese açık yapar.

Dosyaları güncelledikten sonra `index.html` ve `sw.js` içindeki `v=` değerini bir artırın
(ör. `v=15` → `v=16`), böylece telefonlar yeni sürümü alır.

## Yayından önce kontrol listesi

- [ ] Sorular ve hap bilgiler QA tarafından doğrulandı (`questions.js` içindeki `TODO` notları)
- [ ] Oyundaki SANDOZ tabelaları (logo değil, sade yazı) için Kurumsal İletişim onayı alındı
- [ ] Anons kayıtları eklendi (isteğe bağlı)
- [ ] Barındırma yeri IT tarafından onaylandı
- [ ] Gerçek bir iPhone ve Android telefonda denendi
