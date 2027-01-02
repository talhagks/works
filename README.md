# Boşver

Canın sıkılınca sosyal medya ya da oyun yerine açıp içinde vakit geçireceğin site. Kurulum yok: `index.html` dosyasını tarayıcıda aç.

- **Dünya** (ana sayfa): 164 şehirde gündüz ve gece yürüyüş videoları ve Amerikan mahallelerinde yürüyüşler (`walks.js`). Site: https://talhagks.github.io/works/
- Videolarda durdurma, ses, tam ekran ve kaydetme var. Bilgisayarda video üstünde düğme yok, klavye kullanılır: F, M, boşluk, oklar. Telefonda düğmeler görünür. Telefonda ana ekrana eklenebilir (`manifest.json`).
- Harita: `harita.js` (Natural Earth, kamu malı), şehir konumları `walks.js` içinde `KONUM`. Hava bilgisi Open-Meteo'dan gelir (ücretsiz, anahtarsız). Yeni şehir eklerken `KONUM`a da ekle.
- **Pencere**, **Tren**, **Canlı**: pencere manzaraları, makinist koltuğundan tren yolculukları ve canlı kameralar (`walks.js`, `KANAL`). Canlı yayınlar kapanabilir, o zaman kimliği değiştirilir.
- **Amerika**: Amerika içinde uç, New York ve Los Angeles sokaklarını durak durak gez, yaşamak istediğin şehri seç, orada bir günü oku, yol haritanı işaretle
- **İlham**: `ilham.js` içinde yüzlerce İngilizce motive edici söz, altı konu, 111 motivasyon videosu, sosyal medyasız gün sayacı, karışık deste, saklama, paylaşma ve 30 günlük kendi sözün

Dosyalar: `walks.js` videolar, `places.js` yerler, `photos.js` fotoğraf metinleri ve kaynakları, `img/` fotoğraflar (Unsplash lisansı; Paskalya Adası: Aurbina, kamu malı), `app.js` sayfalar ve kayıt.

Kayıtlar claude.ai üzerinde kişiye özel veritabanında, başka yerde açılırsa o tarayıcıda (localStorage) tutulur.

JavaScript dosyalarından biri değişince yayından önce `./surum.sh` çalıştır.


**Windows uygulaması**: [Bosver-Kurulum.exe](https://github.com/talhagks/works/releases/latest/download/Bosver-Kurulum.exe). Kaynağı `masaustu/`, her değişiklikte GitHub Actions gerçek Windows'ta derleyip dener. Diğer bilgisayarlarda Chrome, Brave ya da Edge ile sitedeki **Uygulamayı yükle** düğmesi.
