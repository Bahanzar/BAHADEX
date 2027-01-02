# BAHADEX: ayrıntılı anlatım (0.8.3 beta.1)

Kısa tanıtım ve kurulum: [README.tr.md](../README.tr.md) · Daha kısa bir İngilizce rehber: [GUIDE.md](GUIDE.md)

**İçindekiler:** [Kurulum](#kurulum) · [Kütüphane](#kütüphane) · [Oyun sayfası](#oyun-sayfası) · [Mağaza](#mağaza) · [Akış](#akış) · [Takvim](#takvim) · [Yıllık Özet](#yıllık-özet) · [Topluluk](#topluluk) · [Kayıtlar ve Ekran Görüntüleri](#kayıtlar-ve-ekran-görüntüleri) · [Bildirimler](#bildirimler) · [Oyun içinde](#oyun-içinde) · [Big Picture](#big-picture) · [Yan menü](#yan-menü) · [Arkadaşlar ve sohbet](#arkadaşlar-ve-sohbet) · [Genel](#genel) · [Ayarlar](#ayarlar) · [Neler değişti](#neler-değişti) · [Tanılama](#tanılama) · [Yedekleme ve bakım](#yedekleme-ve-bakım) · [Tema ve renkler](#tema-ve-renkler) · [Bilinmesi gerekenler](#bilinmesi-gerekenler) · [Teşekkürler](#teşekkürler) · [Lisans](#lisans)

[Millennium](https://steambrew.app) için bir Steam teması: yan menülü Vertex düzeni, baştan
düzenlenmiş kütüphane, oyun sayfası ve mağaza oyun sayfası, başarım dereceleri ve istatistikleri.
Tema ayarları Steam Türkçeyse Türkçe, değilse İngilizce görünür.

## Kurulum

1. Millennium kurulu olmalı.
2. `BAHADEX` klasörünü Steam'in tema klasörüne kopyala:
   `<Steam klasörü>\millennium\themes\` (ör. `C:\Program Files (x86)\Steam\millennium\themes\`).
3. Steam'i yeniden başlat, Millennium ayarlarından **BAHADEX** temasını seç.
4. Temanın özelliklerinin çoğu JavaScript ile çalışır: Millennium temalarda JavaScript'e izin
   istiyorsa izin ver (izin yoksa yalnız renkler ve düzen gelir).

İsteğe bağlı: How Long To Beat süreleri (kütüphane, mağaza oyun sayfası ve mağaza kartları) için Millennium'un
**HLTB for Steam** eklentisi gerekir. Eklenti yoksa süreler görünmez. Eklentinin durumu
ve yokken nelerin boş kaldığı BAHADEX Ayarları → Bağlantılar ve bakım'da yazar. OpenCritic ve Metacritic
notları anahtar istemez.

## Neler var

### Kütüphane

#### Kapaklar ve oyun kartı

- Kapağın üzerine gelince kapak rengiyle uyumlu dönen 3D oyun kutusu (ya da yalnız büyüyen veya tamamen sabit duran kapak; BAHADEX Ayarları → Kütüphane → Kapak hareketi).
- Kapağın üzerinde bir saniye durunca yanında **oyun kartı** (BAHADEX Ayarları → Kütüphane → Kapağın yanındaki bilgi kartı). Kısa: ad, yıl, oynama
  süresi ve Steam puanı (oyun sayfasındakiyle aynı), resimsiz. Standart (varsayılan): görsel, ad, yıl, tür, Steam ve Metacritic
  puanı, oyunun diskte kapladığı yer ve İlerleme (süreler HLTB for Steam eklentisinden): üç parçalı ince çubuk (ana hikâye,
  ekstralar, tamamı) oynadığın süreye kadar dolar, üstünde süren ve sıradaki hedef yazar; süreler bilinmiyorsa yerine oynama süren
  gelir. Ayrıntılı: bunlara OpenCritic puanı ve başarımlar eklenir. Bilinmeyen bilgi yer kaplamaz: kurulu olmayan oyunda disk, Steam dışı oyunda puan ve başarım yoktur;
  kalanlar satırı eşit paylaşır, tek kalan puanın altında "Steam puanı" yazar, üç ya da daha az bilgi kalınca tek satıra iner. Kapalı seçilirse kart çıkmaz.
- **Kapaktan oyna** (BAHADEX Ayarları → Kütüphane, varsayılan kapalı): fareyi bir kapağın üzerinde kısa bir an tutunca kapakta
  düğme çıkar; köşede küçük bir düğme ya da altta şerit. Kapakla birlikte büyür ve döner; fare düğmeye
  yaklaşınca kapak düzleşip durur. Basınca düğme çöker, oyun açılana kadar "Başlatılıyor" yazar. Kurulu oyunu başlatır; kurulu değilse
  Steam'in kurulum penceresini açar (orada onaylamadan bir şey inmez); inen oyunda yüzdeyi gösterir ve İndirmeler'i, çalışan
  oyunda oyunun sayfasını açar. Kapağın geri kalanı eskisi gibi: tıklayınca oyunun sayfası, sağ tıkta Steam'in menüsü,
  sürükleyince koleksiyona taşıma. Kaydırırken ve sürüklerken düğme çıkmaz; henüz çıkmamış ya da bu bilgisayarda çalışmayan oyunlarda yoktur.
- **Kurulu olmayanları soldur** (BAHADEX Ayarları → Kütüphane, varsayılan kapalı): kurulu olmayan oyunların kapakları,
  üzerine gelene kadar gri ve soluk görünür. Steam dışı oyunlar solmaz.
- Kendi koyduğun kapaklar: büyük kütüphanede hızlı gezinirken Steam bazılarını yükleyemeyip kendi resmine dönebiliyor;
  tema bu kapakları kısa süre sonra yeniden dener ve yerine koyar.

#### Devam et, Sıradakiler ve Son 2 hafta

- **Devam et** (BAHADEX Ayarları → Kütüphane, varsayılan kapalı): kütüphane ana sayfasının en üstünde son oynadığın oyun.
  Üç görünümü var. Tek satır: ince bir satırda oyunun simgesi ve önceki üç oyun. Şerit: oyunun geniş resmi ve sağda önceki
  üç oyun. Sahne: pencerenin en üstüne, arama çubuğunun arkasına uzanan büyük resim ve önceki dört oyunun kapağı. Hepsinde
  oyunun adı, en son ne zaman oynadığın ve toplam süren var. Düğme oyunun durumuna göre Oyna, Yükle ya da Çalışıyor olur;
  ada tıklayınca oyunun sayfası, sağ tıkta Steam'in oyun menüsü açılır. Gizli oyunlar burada yer almaz.
- **Sıradakiler** (BAHADEX Ayarları → Kütüphane, varsayılan kapalı): oynamayı düşündüğün oyunların sıralı listesi. İki yeri
  var. Devam et ile: önceki oyunların yerinde durur; Devam et kapalıysa kendi rafına geçer. Ayrı raf: ana sayfada numaralı
  kapaklarla bir sıra. Eklemek ya da çıkarmak için oyuna sağ tıkla veya oyun sayfasındaki ··· menüsünü aç. Başlığa
  tıklayınca liste sağda açılır; satırları sürükleyerek (klavyede tutamaçta yukarı ve aşağı oklarıyla) sırala, oradan oyun
  ekle ya da çıkar. Eklendikten sonra 30 dakika oynadığın oyun listeden kendiliğinden çıkar. Liste yalnız bu bilgisayarda
  saklanır ve yedeğe girer; ayarın altındaki "Listeyi boşalt" düğmesi hepsini çıkarır, pencere kapanana kadar geri alınabilir.
- **Son 2 hafta** (BAHADEX Ayarları → Kütüphane, varsayılan kapalı): ana sayfanın en üstünde son iki haftanın özeti. Tek
  satır: oynama süresi ve oyun sayısı, başarımlar, ekran görüntüleri, kütüphaneye yeni giren oyunlar ve oyunların diskte
  kapladığı yer. Şerit: ayrıca sürenin oyunlara dağılımı, her oyun ayrı renkte (renkler vurgu renginden türetilir).
  Ayrıntılı: pencerenin en üstüne, arama çubuğunun arkasına uzanır; en çok oynanan beş oyun, günlere göre başarım grafiği,
  yanında en nadir başarımlar, arkada en çok oynadığın oyunun resmi (açık renkli resimler daha çok karartılır). Grafikte bir güne tıklayınca liste o
  günün başarımlarını saatleriyle gösterir; "En nadirleri göster" ya da aynı güne ikinci tıklama geri döndürür. Sarı nokta o
  gün %10'dan nadir bir başarım açtığın anlamına gelir. Oyuna, başarıma, ekran görüntülerine ve disk alanına tıklayınca kendi
  sayfası açılır, oyuna sağ tıklayınca Steam'in menüsü. Sürenin ve yeni oyunların üstünde durunca adları görünür. Herkese
  açık paylaşılan ekran görüntüsü varsa sayısı ipucunda yazar. Gizli oyunlar sayılmaz. Veriler Steam'in kendi kayıtlarından
  okunur, son hâli bu bilgisayarda saklanır; yalnız başarımların ne kadar nadir olduğu Steam'in herkese açık listesinden
  (api.steampowered.com, oyunun numarasıyla) sorulur.
- Ana sayfada kaydırma çubuğu görünmez; tekerlek, dokunmatik yüzey ve klavyeyle kaydırma aynıdır.
- İkisi birlikte açıksa Son 2 hafta üstte, Devam et altındadır; Sıradakiler'in rafı en altta durur. Ayrıntılı ile Sahne
  birlikteyse Sahne kart olur. Tek satır ya da Şerit ile Sahne birlikteyse Sahne üstte tam genişlikte kalır.

#### Kendi bilgilerin ve Steam dışı oyunlar

- Oyuna kendi adını, çıkış tarihini, kısa açıklamasını ve serisini verebilirsin: Özellikler → Özelleştirme →
  Çeşitli (Custom Name, Release Date, Short Description, Franchise). Yalnız bu bilgisayarda; boş bırakılan Steam'inkini kullanır.
  Kendi adını verdiğin oyun yeni adıyla sıralanır; Steam'in Custom Sort Name'i doluysa sıralama ona göre kalır.
- **Steam dışı oyunların süresi**: Steam bunların süresini tutmaz; tema oyunu Steam'den açtığın andan kapatana kadar
  sayar. Bilgisayar uykudayken, Steam kapalıyken ya da oyun Steam dışından açılınca saymaz. Süre oyun sayfasında,
  oyun kartında ve oynama süresine göre sıralamada görünür. Önceki saatlerini oyunun Özellikler → Özelleştirme sayfasındaki
  "Daha Önce Oynanan Saat" kutusuna yazabilirsin. Steam oyunlarının süresine dokunmaz, Steam'e bir şey yazmaz.
  Aynı seri adını verdiğin oyunlar oyun sayfasının seri penceresinde birlikte görünür (Steam'de o adda bir seri
  varsa onun oyunlarıyla birlikte); "-" yazarsan oyunun serisi gösterilmez.
  Kütüphane, sıralama, arama ve oyun sayfası bunu gösterir; mağaza, arkadaş listesi ve overlay Steam'in adını.

#### Dereceler, rozetler ve sıralama

- Başarım derecesi: %100 altın, seçilen eşiklerin üstü gümüş / bronz renkli etiket ve çerçeve.
  Etiket her kapak boyutunda kısa yazılır ("100%"; Steam yalnız küçük boyutta kısaltıyordu).
  Steam'in oyun başına başarım yüzdeleri (Kasım 2026 güncellemesiyle sıfırlandı) her açılışta eksik
  oyunlar için Steam'in kendi yoluyla tamamlanır; derece, Vertex'teki sayı ve Başarım İstatistikleri buna dayanır.
- Kapak etiketleri: sıralamaya göre değişen etiketler (tarih, süre, boyut, Metascore, başarım yüzdesi, Steam
  incelemesi) kapağın alt kenarında tek tip koyu, ince bir hap; rengin bir anlamı olduğunda yanında renkli
  nokta (Metascore'un rengi, başarım derecesinin metali). Steam incelemesine göre sıralarken 10 üzerinden
  Steam puanı ve renkli nokta, alfabetik sıralarken yüklü oyunlarda "● Yüklü". Araç çubuğunun Görünüm
  menüsündeki "Tarih, süre, puan" anahtarı hepsini gizler (bu bilgisayarda saklanır).
- Erken erişim: Tüm Oyunlar'da ve koleksiyonlarda kapağın sol üst köşesinde küçük bir deney şişesi, oyun sayfasında
  yapımcı ve yılın yanında, oyun kartında yılın ve türün yanında "Erken Erişim" etiketi. Bilgi mağazanın kendi
  kaydından okunur; mağaza etiketleri kullanılmaz, çünkü çoğu, oyun tam sürüme geçtikten sonra da kalır. İlk seferde
  bütün oyunlar arka planda bir kez sorulur (12.000 oyun yaklaşık 40 sn) ve bu bilgisayarda saklanır. Sonra yalnız
  erken erişimdekiler ile çıkmamış olanlar günde bir, mağazada bulunamayanlar 30 günde bir, yeni eklenen oyunlar
  hemen sorulur; tam sürüme geçen oyunun işareti kendiliğinden kalkar. Kütüphane ana sayfasında işaret yoktur.
- Erken erişimden çıkma haberi: böyle bir oyun tam sürüme geçince kütüphanenin alt köşesinde küçük bir kart çıkar (yan
  menü soldaysa sağda, sağdaysa solda): tek oyunda kapağı, adı ve mağazanın verdiği tarih; birkaç oyunda yan yana
  kapaklar, dörtten fazlaysa "+N" ile hepsi. Kapağa tıklayınca oyunun sayfası açılır. Yalnız kütüphane sayfalarında
  gösterilir, kapatılana kadar durur; her oyun bir kez haber verilir, gizli oyunlar hiç verilmez. İlk taramada haber
  çıkmaz. Steam kapalıyken çıkan oyun sonraki açılışta öğrenilir. Ayarı yoktur.
- Veri göstergesi: tema kütüphane verisini uzun uzun okurken arama çubuğunun sağında küçük bir halka: işin adı ve
  yüzdesi, tıklayınca listesi. İzlenenler: erken erişim, Steam puanları, yapımcı ve seriler, başarımlar, Mağazada
  Olmayanlar, diskteki boyut, arkadaşların oynadıkları. Beş saniyeden kısa sürecek okuma gösterilmez. Başarısız okuma bir
  ve iki dakika sonra kendiliğinden yeniden denenir; üçüncüde uyarı ve "Yeniden dene" düğmesi çıkar (Mağazada Olmayanlar
  kendi beş denemesinden sonra), sonra yarım saatte bir sessizce denenir. İnternet yokken deneme sayılmaz. Eski veri
  kullanılmaya devam eder. Uyarı, listesine bakılınca kalkar. Yalnız kütüphane sayfalarında görünür; dar pencerede ve
  oyun sayfasında yalnız halka. Mağazaya sorulan üç okuma artık sırayla çalışır.
- Sıralamaya göre yardımcılar:
  - Başlıkta oyun sayısının hemen yanında görünen harf / yıl / bölüm ve oyun sayısı (ekmek kırıntısı:
    "GAMES 1.200 › 2005 · 82 ⌄"; Steam'in bölüm başlıkları listede düz ayraç olarak kalır). Tıklayınca
    alfabetik, çıkış tarihi ve eklenme tarihinde atlama tablosu (bütün harfler ya da on yıllara göre
    bütün yıllar; boşlar soluk, "Yakında" ve "Tarihsiz" dahil), öteki bölümlü sıralamalarda (oynama
    süresi, başarım, puanlar) bölümlerin listesi; birine tıklayınca oraya gider.
  - Filtre menüsü bütün sıralamalarda aynı düzende; ortadaki bölüm sıralamaya göre değişir, birden çok grup seçilebilir:
    - % başarım: Altın · Gümüş · Bronz (eşik ayarlarına uyar) · Devam ediyor · Başlanmadı,
    - oynama süresi: 100+ · 60–100 · … · 1 saatten az; son oynama: son 2 hafta · son bir ay · bu yıl · geçen yıl · daha eski,
    - çıkış tarihi: on yıllar; eklenme tarihi: son üç yıl tek tek, öncesi beşer yıl; diskteki boyut: 100 GB+ … 1 GB'tan az,
    - Friends Playing: şimdi oynuyor · son 2 hafta · daha önce,
    - Metacritic ve Steam puanı: iki uçlu aralık (ör. 40–70); ok tuşlarıyla da değişir.
    Altında her zaman aynı satır: değeri olmayan oyunlar (başarımı, tarihi, puanı olmayan; hiç oynanmamış; boyutu bilinmeyen)
    için Göster · Gizle · Yalnız. Grup ya da aralık seçilince bu oyunlar kendiliğinden gizlenir, Göster'le geri gelir.
    Gizle ve Yalnız her sıralama için ayrı hatırlanır (`sd-sort-none`, yedeğe girer); grup seçimi sayfadan ya da sıralamadan
    çıkınca kalkar. "Oynanmamış" ile oynama süresi seçimi birbirini kaldırır. Boşalan bölümler gizlenir.
    Steam incelemesi sıralaması ve bölümleri (9 ve üstü, 8 – 9 …) mağazadakiyle aynı, inceleme sayısına göre
    düzeltilmiş Steam puanını kullanır; raflar ve Big Picture da.
  - % başarım sıralamasında liste aynı gruplara bölünür, atlama listesi oradan çalışır.
  - Friends Playing: Steam yalnız o an oyunda olan arkadaş sayısına bakar, eşitlikte alfabeye geçer. Tema listeyi dört bölüme
    ayırır (Şimdi oynuyor, Son 2 hafta, Daha önce, Arkadaşların oynamadıkları); bölümün içinde önce arkadaş sayısı, sonra süre.
    Kapağın altında "1 oynuyor · 3 arkadaş" ya da "7 arkadaş · 23 sa" ("Tarih, süre, puan" açıkken); üzerinde durunca açılan kartta
    kişiler ve süreleri (en çok altı kişi; kart kapalıysa görünmez). Süreler Steam'den arkadaş başına bir istekle okunur (149 arkadaş ~16 sn), yalnız bu sıralama
    seçiliyken ve günde bir kez; bu bilgisayarda yalnız oyun başına toplamlar saklanır (`sd-friends-play`), kişi saklanmaz.
    Oyunlarını gizli tutan arkadaşlar sayılmaz; 600'den çok arkadaşta en son görülen 600 kişi okunur.
  - Alfabetik sıralamada liste # ve A–Z bölümlerine, eklenme tarihinde yıllara ayrılır (Steam'in kendi
    bölüm ayraçlarıyla). Çıkış ve eklenme tarihinde bu yılın oyunları aylara bölünür; atlama tablosunun
    üstünde bu yılın ayları.
- Steam'in tarihini bilmediği oyunların çıkış tarihi mağazadan bir kez okunup bu bilgisayarda saklanır
  (çıkış tarihine göre sıralarken "Unknown" altında daha az oyun kalır).

#### Koleksiyonlar

- Koleksiyonlar sayfasının kutucukları yelpaze: her koleksiyonda çıkış tarihi en yeni beş oyunun kapağı
  eldeki iskambil kartları gibi durur (en yenisi önde; özel kapakların varsa onlar), üzerine gelince geniş bir
  yelpazeye açılıp kartın dışına taşar. Altında koleksiyonun adı, oyun sayısı ve dinamik koleksiyonun şimşeği; tıklama, sağ tık,
  oyun sürükleyip bırakma Steam'deki gibi; başlık satırında "+" yeni koleksiyon açar. Başlık satırında iki küçük menü: kartların sırası
  (Varsayılan, oyun sayısı, oynama süresi, son oynanan) ve yelpazedeki beş kapağın seçimi (çıkış tarihi, oynama
  süresi, son oynanan, eklenme tarihi, disk boyutu, Metacritic, Steam incelemesi, başarım yüzdesi, oynayan
  arkadaşlar); seçim hatırlanır. Kapaklar menüsünün altındaki "Benzersiz kapaklar" anahtarı bir oyunun
  kapağını yalnız bir kartta gösterir (önce öndeki kapaklar). "Tümü / Manuel / Dinamik" ile yalnız elle
  oluşturduğun ya da dinamik koleksiyonları görürsün. Kartın en alt satırında solda koleksiyondaki yüklü
  oyun sayısı (kütüphane filtresinden geçenler, Steam'in ilk sayısı gibi); üzerine gelince sağda iğne ve zar.
  İğne: sabitlenen koleksiyonlar sabitleme sırasıyla en üstte kalır, kenarları vurgu renginde; ana sayfadaki
  raf menüsünde ve oyun sağ tık menüsündeki Ekle / Kaldır listelerinde de bir çizgiyle ayrılıp en üstte durur
  (bu bilgisayarda saklanır, Steam'e yazılmaz). Zar: koleksiyondan rastgele bir oyunun sayfasını açar.
  Koleksiyon destelerinin özeti ve 140×210 WebP küçük kapak kopyaları (en çok 250 kapak) bu bilgisayarda ayrı bir
  IndexedDB veritabanında (`sd-cf-thumbs`) saklanır; sayfa sonraki açılışlarda yeniden ağa gitmeden anında açılır.

#### Araç çubuğu

- Tüm Oyunlar (All Games) ve her koleksiyon sayfasının başlık satırında tek sıra araç çubuğu (Steam'in
  "Sort By" satırı katlanır, işlevi araç çubuğunda). Başlık satırı kaydırırken üstte kalır; dinamik
  koleksiyonların başlık altındaki filtre etiketleri gizlidir (ayar simgesinde hepsi var):
  - ⌕ Arama: tıklayınca (ya da "/") açılır; ızgarayı oyun adına göre süzer (Steam'in koleksiyon filtresi;
    sol paneldeki arama ayrıdır). Koleksiyon sayfalarından çıkınca kendiliğinden boşalır.
  - Sıralama: Steam'in sıralamaları simgeleriyle ve Artan / Azalan yönü tek menüde. Sıralamayı Steam'in kendi
    işlevi değiştirir; yön her sıralama için ayrı, yalnız bu bilgisayarda hatırlanır (bölümlü sıralamalarda
    bölümler de ters döner). Disk boyutuna göre sıralamada yüklü olmayan oyunlar da sıralanır: yüklüler
    gerçek boyutlarıyla üstte, "Not Installed" bölümünde ötekiler Steam'in kurulum penceresindeki "gereken
    disk alanı"na göre (kapakta yaklaşık olduğu belli "~ 35.37 GB"; bilgisi olmayanlar sonda). Boyutlar
    Steam'in kendi verisinden, internete gitmeden okunur (ilk seferde arka planda ~30 sn), saklanır ve
    haftada bir yenilenir.
  - Filtre: Yalnız bunlar (Yüklü, Oynanmamış, Kumanda: Steam'in Filtreler panelinin seçenekleri), sıralamanın kendi bölümü
    (yukarıda) ve Oyun türleri: ücretsiz oyunlar (istersen yalnız hiç oynanmamışları), erken erişimdekiler, demolar, playtest'ler, Steam dışı ve
    gizli oyunlar. Her satırda Göster · Gizle · Yalnız; renkli olan süzüyordur. Bir oyun iki türe birden
    giriyorsa (ücretsiz ve erken erişimde) Gizle, Yalnız'dan önce gelir. Düğmede açık filtre sayısı.
  - 🎲 Zar: ekrandaki listeden (filtreler ve arama dahil) rastgele bir oyun seçip altta "Öneri: …" diye gösterir; tıklayınca oyunun
    sayfası açılır, oyun başlatılmaz. Filtre değişince öneri kalkar.
  - ⊞ Görünüm: kapak boyutu (Küçük / Orta / Büyük; her sayfa için ayrı saklanır) ve "Kapakların üstünde" bölümünde, kapaktaki
    sırayla üç anahtar: "Yeni, Yakında" (Steam'in New to Library, Coming Soon ve Pre-Load şeridi), "Erken Erişim"
    (köşedeki işaret), "Tarih, süre, puan" (alttaki etiket). Baştaki küçük kapak çizimi yerini gösterir; üçü de açık başlar.
  Bir şey süzerken başlığın altında her filtre × ile kaldırılabilen bir çip ve "Temizle" (Steam'in
  filtresi, arama, sıralama bölümü, Türler ve Gizliler); başlıktaki sayı "142 / 1.200" olur. Gizliler
  açıkken gizlediğin oyunlar da listede ve sayıda görünür (koleksiyonlarda, dinamikler dahil); Gizliler
  ve Türler bütün sayfalar için tek ayar, kütüphane ve gizli koleksiyon değişmez.
  Sort By menüsü (ana sayfa raflarında da) yuvarlak bir kart: her sıralamanın simgesi var, seçili olan işaretli.

#### Demolar ve mağazada olmayan oyunlar

- Bir demoya sağ tık → Yönet: "Hesaptan kaldır…". Steam bu seçeneği ücretsiz oyunlarda gösterir, demolarda
  gizler. Tema onu yalnız Steam'in kaldırılabilir saydığı demolarda gösterir; seçince Steam'in kendi onay
  penceresi açılır, kaldırmayı Steam yapar. Steam'in izin vermediği demolarda (çoğu eski demo) yerinde
  "Hesaptan kaldırılamaz" yazar.
- Kütüphane → Mağazada Olmayanlar (Gizli Oyunlar'ın altında): sahip olduğun oyunlardan mağazadan
  kaldırılan, satışa kapatılan ya da bulunduğun ülkede satılmayanlar (gizliler dahil), Steam'in kendi
  koleksiyon görünümünde; Tümü · Mağazadan Kaldırıldı · Satışa Kapalı · Bölge Kilitli kartları,
  sağ üstte son kontrol zamanı ve yeniden kontrol düğmesi (Başarım İstatistikleri'nde de aynısı). Bilgi Steam mağazasının kendi verisinden okunur; ilk kontrol birkaç dakika
  sürer, sonra yalnız yeni eklenen oyunlara, haftada bir de hepsine yeniden bakılır.

#### Ana sayfa ve sayfa geçişi

- Kütüphane ana sayfasının üstünde de kaydırırken yerinde kalan araç çubuğu: yüklü ve toplam oyun sayısı
  (tıklayınca Tüm Oyunlar), arama, filtre, zar, görünüm ve "+" ile raf ekleme (Steam'in "Raf ekle" satırı
  gizli; düğme onu çalıştırır). Rafın başlığının üzerine gelince ↑ ↓ ile rafı taşıyabilir, 🗑 ile kaldırabilirsin
  (ikinci tıklamada). Rafı tema doğrudan kaldırır; oyunlar ve koleksiyonlar etkilenmez, raf yeniden eklenebilir.
  Tek raf varken ayrı bir üst satır olmaz: rafın başlığı yerinde kalan çubuktur ve araçlar tek satırda onun
  sağındadır (raf · arama · sıralama · filtre · zar · görünüm · + · daralt); ikinci raf eklenince üst satır geri gelir.
  Mağazada Olmayanlar sayfasında da aynı araç çubuğu; filtresinde mağaza durumu seçimi.
- Ana sayfadaki What's New satırının başlığındaki "Tüm haberler" Akış'ı açar; takip ettiğin oyunların
  haberleri de orada, Oyunlar sekmesinde (aşağıda **Akış**).
- **Sayfa Geçişi** (BAHADEX Ayarları → Görünüm → Sayfa geçiş hareketi): kapağa tıklayınca kısa parlama,
  kütüphane içi sayfalarda yön duyarlı (ileri / geri / kardeş) GPU geçişleri, oyun sayfasında kademeli kart girişi ve
  0 ms bellekten anlık başarım özet çubuğu, BAHADEX tam ekran sayfalarında yumuşak açılış/kapanış ve mağaza/topluluk
  sayfalarında hafif giriş. Windows'ta animasyonlar kapalıysa (`prefers-reduced-motion`) kendiliğinden devre dışı kalır.
  Aynı durumda temanın öteki hareketleri de anında biter, kapaklar 3D kutu yerine düz büyür (bildirim kartları hariç).

### Oyun sayfası

- Minimal düzen (tek düzen; eski Varsayılan düzen 10 Kas 2026'da kaldırıldı): üst görsel
  kesintisiz sayfanın arka planına karışır; üzerinde oyunun adı, geliştirici ve yıl, Play ve ⋯ düğmesi;
  altında kısa açıklama ve durum satırı (Steam'in kendi simgeleriyle): bulut durumu, oynama süresi, disk
  boyutu, oyunu Steam'de şu an oynayan kişi sayısı, mağazadan kaldırılmışsa / satışa kapalıysa / bölge kilitliyse o, kumanda desteği (kumanda
  bağlıysa "Kumandanı Destekliyor"), Steam Deck uyumluluğu (Onaylı, Oynanır ya da Desteklenmiyor; Steam'in kendi verisinden, ağ isteği yok; varsayılan kapalı), oyunun son güncellemesi (üzerine gelince tarih, yama notu ve build
  numarası; tıklayınca yama notu; varsayılan kapalı — bu üçü **BAHADEX Ayarları → Oyun sayfası → Bilgi satırı** altında toplanır), oyunun serisi (Steam'in "Franchise" bilgisi ya da senin verdiğin seri: ör. "Assassin's Creed 17";
  tıklayınca serinin kütüphanendeki oyunları kapak, oynama süresi ve çıkış yılıyla açılır (bir satırda en çok 8 kapak,
  25 oyundan sonra 10; dar pencerede daha az), ada göre (varsayılan),
  çıkış sırasına, en çok oynanana ya da son oynanana göre sıralanır, oyuna tıklayınca o oyunun sayfası, sağ tıkta Steam'in oyun
  menüsü; penceredeki "Eksik oyunlar" düğmesiyle sende olmayanlar da fiyatlarıyla yanda listelenir, varsayılan
  kapalı, seçim hatırlanır);
  geliştiricinin adına tıklayınca aynı pencere o geliştiricinin oyunlarıyla açılır (Steam mağazasının geliştirici
  aramasındaki liste, en çok 100 oyun; daha fazlası "Developer page"de; çıkmamış oyunlar "Coming soon" etiketiyle,
  eksik oyunlar düğmesi ayrı hatırlanır);
  sağda kütüphanedeki gibi üzerine gelince dönen kapak. ⋯ menüsü:
  Yerel dosyalara göz at · Mağaza Sayfası, Tartışmalar, Rehberler · Steam'in oyun menüsü. Kaydırınca
  üstte yalnız Play, ⋯ ve oyunun adı kalır.
- Geniş ekranda tam görünen üst görsel.
- Oyun sayfasında kapağın yeri (BAHADEX Ayarları → Oyun sayfası): sağda (varsayılan) ya da solda; ikisinde de yazılar
  istersen sağa yaslı. Tek bir oyun için Özellikler → Özelleştirme → Kapağın Yeri; o seçim genel ayardan önce gelir.
- Rengi kapaktan al (BAHADEX Ayarları → Oyun sayfası; varsayılan kapalı; yalnız Light ve Dark temada): oyun sayfasının düğmeleri, çubukları, kartları ve
  zemini kapağın ana rengine bürünür; yan menü ve öteki sayfalar aynı kalır. Siyah, beyaz ve gri kapaklarda vurgu rengin
  kullanılır. Renk bu bilgisayarda bulunur ve saklanır, hiçbir yere istek gitmez.
- Oyun sayfasının üst görselinde sağ tık: Steam'in arka plan ve logo seçeneklerinin yanında kapak da (Set / Clear
  Custom Artwork); her satırın önünde neyi değiştirdiğini gösteren küçük bir ikon.
- Sol sütunda sırayla başarımlar, yan yana ilerleme (How Long To Beat) ve incelemeler (Steam, OpenCritic, Metacritic),
  ekran görüntüleri, DLC'ler; sağ sütunda notların ve haberler (tıklayınca Steam'in haber penceresinde, oyun
  sayfasının üstünde açılır; dışına tıklayınca sayfaya dönülür).
- Notlar (BAHADEX Ayarları → Oyun sayfası → Notlar; varsayılan açık): sağ sütunun başında son notun; tıklayınca bütün
  notların tarihleriyle açılır. + ile yeni not yazılır (Ctrl + Enter kaydeder, Esc vazgeçer), kalemle düzenlenir, çöp
  kutusuyla silinir (6 saniye "Geri al"). Notlar Steam'in kendi Notlar'ıdır: Steam'de saklanır, oyun içinde yazdığın
  burada, burada yazdığın oyun içinde görünür; Steam dışı oyunlarda da çalışır ve buluta gider.
  Steam onların notunu oyunun adıyla sakladığı için ad değişince not görünmez olur: kart bunu fark eder ve eski addaki
  notları (resimleriyle) taşımayı sorar. "Taşı" dersen önce yeni ada yazılır, okunup doğrulanır, eskisi ondan sonra silinir;
  "Kalsın" dersen bir daha sorulmaz. Oyunun eski adını temanın bir kez görmüş olması gerekir. Kalın yazı, liste ya da resim içeren
  notlar burada okunur, düzenlemek için Steam'in Notlar penceresi açılır. Aynı not bu arada başka yerde
  değiştiyse ikisi de saklanır. Dörtten çok not tek satırlık listeye döner, tıklanan açılır; sekiz nottan sonra
  notların içinde arama var. Kart en çok 460 piksel uzar, gerisi içinde kayar. İçi boş notlar
  gösterilmez. Notlarına Steam dışında steamcommunity.com/notes/list adresinden de ulaşırsın. Tema notları başka hiçbir yere göndermez.
- Steam'in Notlar penceresinde (oyunda Shift + Tab, kütüphanede "Steam Notlar'da aç") **Ekran görüntüleri** düğmesi:
  o oyunda çektiğin görüntülerden istediklerini sırayla seçersin; nota numaralı eklenir, altlarına yazarsın. Nota en
  çok 1600 piksellik bir kopya girer, asıl görüntü değişmez. Kopya da not gibi Steam'de saklanır. **Düzenle**
  eklemeden önce kırpmak, çevirmek ve üstüne daire, ok ya da serbest çizgi koymak içindir; birkaç görüntü yan yana,
  numaralı tek resim de olabilir (Yan yana'ya basınca sonucu görürsün). Koyduğun işaret, nota eklenene kadar tutulup kaydırılır, büyütülür ya da silinir
  (Delete); Ctrl + Z geri alır. Nota eklenmiş resim de düzenlenir: üzerine gelince çıkan kaleme bas; önceden konan işaretler artık
  resmin parçasıdır. Notta Ctrl + Z eski resmi geri getirir. Sonuç sıradan bir resimdir, temanın olmadığı yerde de aynı görünür. Pencereyi Steam'in
  iğnesiyle ekrana sabitleyebilirsin; oyuna dönünce yalnız notun kendisi görünür, notun boyu kadar. O pencerenin çöp
  kutusu yeni yazılmış notlarda çalışmıyordu (Steam'in kendi hatası); tema düzeltir, soruyu yine Steam sorar.
- İncelemeler mağazadaki gibi üç kart: 10 üzerinden Steam, OpenCritic ve Metacritic, puanın renginde.
  Steam puanı mağazadakiyle aynı düzeltilmiş puandır; mağazadan kalkmış
  oyunların inceleme sayısı bilinmediğinden puanları temkinli hesaplanır. Notun kaynağı kartın ipucunda yazar.
- Başarımların üzerine gelince açılan Steam kartı temanın renklerinde: küçük simge, nadir başarımlarda
  altın halka ve oyuncu oranı etiketi.
- Oynat çubuğunda bulut simgesi, oynama süresinin üzerine gelince son oynama ve satın alma
  tarihi, diskteki boyut (üzerine gelince varsa DLC, gölgelendirici ve Atölye boyutları);
  mağaza ve yerel dosyalar düğmeleri.
- Ayar menüsünün başında Tartışmalar, Rehberler ve Atölye.
- Başarım grafiği: nadir başarım açılan günler altın noktalı; noktanın üzerine gelince o gün açılanlar,
  tıklayınca hepsi açıklamaları ve saatleriyle grafiğin altında. Yanında aktif gün sayısı ve en verimli gün.
- Başarım setleri özeti, oyunun kendi haber merkezinden haberler, Atölye abonelikleri,
  DLC'ler sıralanabilir bir liste olarak (etkin, ad, eklenme tarihi, boyut).
- Oyunun başarım sayfası temanın renklerinde (Steam'in Kasım 2026'da yenilediği sayfa).
- Başarım sayfasının araç çubuğunda İstatistikler düğmesi (Başarımlar → Başarım İstatistikleri): açılan /
  toplam, nadir açılanlar, en nadir ve son açılış; nadirliğe göre başarımlar (altın / gümüş / bronz
  renklerle); gün, hafta ya da aya göre açılışlar; en nadir açtıkların ve en kolay kalanlar. Düğmeye
  yeniden basınca liste geri gelir.
  Gizli başarımlar (BAHADEX Ayarları → Oyun sayfası → Gizli başarımları göster): kapalıyken (varsayılan) Steam'deki gibi "Gizli başarım"; açıkken
  adı, açıklaması ve gri simgesiyle (Gizli etiketiyle) oyun sayfasında, Başarımlar sayfasında ve İstatistikler'de.
- Kütüphane → Başarım İstatistikleri: tüm kütüphane için genel ilerleme, mükemmel oyunlar, ortalama
  tamamlama, tüm kütüphanenin oyun süresi; başarım zaman çizelgesi (son 30 gün, bir ay, bir yıl ya da tek
  oyun; Günlük / Toplam eğri; bir noktaya tıklayınca o günün başarımları, zamana ya da nadirliğe göre);
  yılın her günüyle başarım takvimi ve yanında yıl özeti (en uzun ve şu anki seri, en verimli ay ve gün;
  tıklayınca zaman çizelgesi oraya gider); nadirlik bantları (Nadir %10 altı altın, Seyrek %10–25 gümüş, Yaygın %25–50 bronz, Çok yaygın; banda
  tıklayınca başarımları) ve kütüphane
  ilerlemesi (gruba tıklayınca oyunları, kalan başarım sayısıyla). İlk açılışta başladığın oyunların
  başarımları arka planda okunur ve bu bilgisayarda saklanır.
  Kapatmak için Esc, bir oyun ya da yan menüden bir sayfa (Mağaza, Kütüphane, Topluluk, Profil).

### Mağaza

#### Mağazadaki oyun sayfası

- Modern oyun sayfası (BAHADEX Ayarları → Mağaza → Oyun sayfasının düzeni: Modern): medyanın altında, ekran
  görüntüleri / videolar satırının sağında tek düğme: kütüphanedeysen üzerine gelince "Play Now"a
  dönüşen "In library ▾", değilse istek listesi düğmesi + "▾"; menüde istek listesindeyse Steam'in
  istek listesi seçenekleri (yönet, çıkar, kategorile), Topluluk Merkezi, takip, yoksay, demo varsa
  indir / kütüphaneye ekle ve bağlantılar (varsa Steam başarımları, Puan Dükkanı ve üçüncü taraf sözleşmesi, SteamDB);
  büyük medya, ekran görüntüleri / videolar ayrı (video kategorisi etiketli, videoya geçince kendiliğinden
  başlamaz); sağda kapak ve 10 üzerinden üç not: Steam, OpenCritic ve Metacritic (10'dan az incelemeli not gri
  görünür). Notların rengi üç kaynakta ve bütün sayfalarda aynı ölçekten gelir: 9'dan itibaren parlak yeşil, aşağı
  indikçe yeşil, sarı, turuncu ve kırmızı; 7'nin altında her tam puanda, 7'den sonra her yarım puanda bir basamak.
  Listelerde (Özel Teklifler, İstek Listesi, mağaza ana sayfasının tabloları) Steam puanı not kadar dolan bir halkanın içinde,
  kartlarda ve küçük pencerelerde yalnız kendi renginde yazılır.
  Kartın sağ kenarındaki çubuk notun renginde ve not kadar doludur, arka planda kaynağın logosu durur. Steam puanı, olumlu yüzdesinin inceleme
  sayısına göre düzeltilmiş hâlidir (SteamDB'nin yayımladığı formül): az incelemeli oyun yüksek yüzdeyle büyük oyunların
  önüne geçmez. Mağazadaki kartlar, listeler, puana göre sıralama, kütüphane, Akış ve Arkadaş Etkinliği de bu puanı kullanır; Metacritic ve OpenCritic ayrı yazılır. OpenCritic ve Metacritic
  kartı oyunun kendi sayfasını açar; son 30 gün ve notun kaynağı kartların ipucunda. Altında
  How Long To Beat (oynadığın süreyle); medyanın altında çıkış tarihi · tür · geliştirici ·
  yayıncı ve kısa tanıtım. Steam kartına tıklayınca çıkış tarihi satırının altında inceleme
  paneli açılır (Ctrl + tık Steam'in inceleme sayfasını açar): görünümün puanı, dillerine göre (EN, TR ayrı
  ayrı), son 30 gün ve tüm diller; inceleme eğilimi (son 30 gün, son 1 yıl, tüm zamanlar; bir sütuna
  tıklayınca o dönemin incelemeleri); Tümü / Olumlu / Olumsuz sekmeleri, dil, oynama süresi ve sıralama
  menüleri; inceleme kartları (süre, 👍/👎, varsa Deck ve sistem bilgisi, "Devamını oku" sayfada açar,
  "Daha fazla" ile sonraki sayfalar); yanda arkadaşların incelemeleri (tıklayınca listede açılır) ve
  takip ettiğin küratörlerin yazdıkları, altında son gönderilenler. Oy ve ödül düğmesi yok; yalnız okunur.
  Sürümler tam genişlikte satırlar; paketlerde "Includes" kutusu her parçanın
  kendi fiyatıyla ve "ayrı ayrı alınırsa" / "yalnız sende olmayanlar" karşılaştırmasıyla (uzun listelerde ilk 5
  parça, "Show all" ile hepsi). Sende olanlar sayfanın her yerinde (sürümler, paket içerikleri, DLC'ler) yeşil ad
  ve ince yeşil çerçeveyle, istek listendekiler mavi. Birden çok sürümü olan oyunlarda sürümler tek kartta
  sekmeli (Standard / Deluxe / …, fiyatlarıyla); Compare Editions hangi parçanın hangi sürümde olduğunu
  parçaların kendi fiyatlarıyla tablo olarak gösterir (fark mağazada görünmüyorsa yayıncının karşılaştırma
  görseli). Sürümlerin altında DLC ve paketler tek kartta iki sekme: DLC (DLC paketleri ve liste; uzun
  listelerde ilk 8, "Show all" ile hepsi) ve Bundles (oyunun Steam'deki bütün paketleri, sekme ilk açılınca
  yüklenir: kısa satırlar, parçalar çip olarak, Complete Set / Saves etiketleri, ilk 3 ve "Show all", 4 ve
  üzeri pakette Top / Complete Set / Best Discount ve arama). Sepetindekiler "In cart" etiketiyle, düğmeleri
  "In Cart" (tıklayınca sepet). Abonelik planları da sürümler gibi kart (plan menüsü ve düğme Steam'in). DLC'ler onay
  kutulu: seçilenleri ya da sende olmayanların hepsini sepete ekler (sende olanlar atlanır). Sağ sütunda
  "Satın almadan önce" (en üstte özellik simgeleri; çekirdek seviyesi anti-cheat ve DRM uyarısı, Steam'in Secure Boot / TPM 2.0 ve
  VR başlığı gerektiren oyunlarda VR uyarısı, Erken Erişim kartı (tek satır, neresine tıklansa açılıp kapanır: önce ne kadar süreceği ve fiyatın değişip değişmeyeceği, sonra geliştiricinin bütün yanıtları ve Steam'in notu; üstünde Steam uzun süredir güncelleme olmadığını yazıyorsa kırmızı, geliştirici tarih verdiyse sarı "1.0 planlandı" şeridi), diller: senin dillerin kutularla, tam tablo açılır; arkadaşların, şu an oynayan / tüm zamanların zirvesi, kumanda, başarımlar ve oyun içi
  satın alma (yalnız varsa), üçüncü taraf hesap, yaş sınırı, VR desteği, depolama, yapay zekâ açıklaması) ve erişilebilirlik. Arkadaş kutuları (öneren, önermeyen, sahip
  olan, isteyen) sayfadan çıkmadan hemen altlarında bir çekmece açar: öneren / önermeyenlerde arkadaşların
  incelemeleri (tıklayınca kartın içinde tam metin, spoiler'lar gizli), sahip olanlarda şu an oynayanlar, son
  2 haftada oynayanlar, süreye göre diğerleri ve henüz oynamamışlar, isteyenlerde çevrimiçi olanlar önce;
  6'dan uzun listelerde arama ve süzgeçler. Bilgiler Steam istemcisinin kendi servislerinden, yalnız okunarak
  gelir. Keşif kuyruğundan gelindiyse "Next in Queue"
  başlığın sağında, yanında önceki oyuna dönen ok, W ve I düğmeleri. Etiketlerin üstünde "More like" bölümü: Steam'in önerdiği oyunlar Arkadaş Etkinliği
  kartlarıyla (sende olanlar yeşil çerçeve ve tik, istek listendekiler mavi çerçeve ve kalp, fiyat sağ
  üstte; fare tekerleği ve oklarla kayar). Kartların ad, resim ve fiyatları Steam'den, sayfanın kendi
  oturum anahtarıyla (kişisel paket fiyatları için) alınır; anahtar yalnız Steam'in API'sine gider ve
  hiçbir yere kaydedilmez. Kart bilgileri 3 saat, hesap ve ülkeye ayrı saklanır. Bölümün "See all" sayfası
  (Steam'in benzer oyunlar sayfası) da aynı kartlarla: üstte oyun, altında Steam'in listeleri; kartın üzerine
  gelince More like this, istek listesine ekle ve Steam'in ⋯ menüsü. Canlı yayın ("Now broadcasting")
  şeridi gösterilmez. DLC ve müzik (soundtrack) sayfalarında başlık resminde DLC / Müzik rozeti (Steam'in
  resme bastığı köşe kurdelesi, kurdelesiz büyük kapak varsa onunla gizlenir); Steam'in
  "ana oyunu gerektirir" satırı ve küçük resmi yerine ana oyun tek kart (oyunun resmi sağdan açılır, "Ana
  oyun gerekli" ve adı; tıklayınca oyunun sayfası). Bir hata olursa sayfa Steam'in kendi düzenine döner
  (Classic yedekte).
- Modern oyun sayfasının bilgi şeridinde son güncelleme tarihi; üzerine gelince yama notu, build numarası
  ve SteamDB bağlantısı (varsayılan kapalı: BAHADEX Ayarları → Oyun sayfası → Son güncelleme ve yama notları).
- **Bu bilgisayar** (mağaza oyun sayfası, Modern): sistem gereksinimlerinin altında işlemcin, ekran kartın ve belleğin; her birinin yanında
  oyunun istediğine göre durumu (önerileni karşılıyor, önerilene yakın, minimumu karşılıyor, minimuma yakın, minimumun altında; oyun yalnız minimum
  yazdıysa minimumun çok üstünde) ve başta tek cümlelik sonuç. Donanımın temayla gelen yaklaşık güç tablosuna dayanan bir tahmindir, ölçüm değildir;
  oyunun çalışacağını garanti etmez. "2 GHz", "Dual Core" ya da "1 GB, DirectX 11" gibi model adı vermeyen metinler de kabaca karşılaştırılır.
  "AMD Radeon Graphics" gibi modeli belli olmayan ekran kartlarında yalnız çok küçük oyunlar için sonuç verir. Karşılaştırma Windows gereksinimleriyledir.
  Donanım bilgisini Steam verir, yalnız açık sayfada kullanılır; saklanmaz, hiçbir yere gönderilmez.
- **Keşif kuyruğu klavyeyle:** → sıradaki oyun, ← önceki oyun, W istek listesine ekler ya da çıkarır, I oyunu yok sayar ya da geri
  alır; kuyruğun açılış sayfasında → kuyruğu başlatır. Her tuş Steam'in kendi düğmesine basar, kendiliğinden hiçbir oyun geçilmez.
  Yok sayınca sayfada kalınır. Geri dönülen oyunda → kaldığın yere götürür. Bir ekran görüntüsüne tıkladıysan oklar görüntülerde gezer,
  Esc bırakır; yazı yazarken ve bir pencere açıkken tuşlar çalışmaz. Yalnız kuyruktan açılan sayfalarda; Steam'in Classic düzeninde W ve I
  yazmaz ama çalışır. Geçtiğin oyunların numaraları yalnız pencere açık kaldıkça hatırlanır.

#### Mağaza ana sayfası, Özel Teklifler ve İstek Listesi

- Üzerine gelince büyüyen kart oyunun kiminle oynandığını da söyler: Çevrimiçi Eşli, Çevrimiçi PvP ve Yerel Eşli renkli,
  Tek Oyunculu gri. Üçü de yoksa en yakın tür yazar (MMO, LAN Eşli gibi). Bilgi Steam'in kendi kategorilerinden, oyuncu
  etiketlerinden değil. Kaçırdıkların sayfasında da var.
- Tema ana sayfadayken Steam'in gizli duran kendi sayfası arkada yeni oyun yüklemez; Steam'in görünümüne geçince yükler.

- Mağaza ana sayfası (`store.steampowered.com/`): Steam'in 15+ tekrar eden karuseli yerine sakin ve ferah
  BAHADEX editoryal vitrini — büyük indirim dönemlerinde Steam'in kendi resmi sezon görseliyle desteklenen
  etkinlik başlığı (Steam Ödülleri / İstek Listesi / Özel Teklifler kısayolları), sağ rayında **Öne Çıkanlar ·
  ★ İstek Listem · Çok Satanlar** 3 modlu hızlı geçişli 4 oyunlu Spotlight vitrini (her oyunda neden etiketi,
  inceleme puanı ve indirim/fiyat), 5 sekmeli tek birleşik keşif ızgarası (Senin İçin · Yeni & Popüler · Çok
  Satanlar · Yakında Çıkacaklar · İndirimdekiler [yüksek indirim yüzdesinden düşüğe sıralı]; sağda sade açılır
  arama, noktalı sabit duraklı Fiyat ve En Az İndirim sürgülü + Özellik/Tür Filtre menüsü, fareyle tutup
  sütun-sütun sürüklenebilir ve tekerlekle gezilebilir yatay raf), tek satırlık 3 sekmeli kişisel raf
  ("… Oynadığın İçin" · "$10 Altı Yüksek Puanlılar" · "★ İstek Listenden Yakında"; sürükleme ve tekerlek
  destekli), tüm 12 türü doğrudan gösteren Tür şeridi ve bir tür seçildiğinde hemen altında açılan **Sayfa İçi
  Kategori Gezgini** (üstte ikinci satırda seçilebilir Alt Türler şeridi, Çok Satanlar · Yeni & Popüler · En
  Yüksek Puanlı · Yakında · İndirimdekiler sekmeleri, noktalı Fiyat/İndirim + Özellik/İstek Listesi filtreleri,
  canlı katalog araması ve sürüklenebilir/tekerlekli yatay raf), kart üzerinde 300 ms hover büyüme + sessiz
  mikro-fragman / ekran görüntüsü slayt gösterisi, Fiyat Çevirisi (PriceTRY) uyumu ve tek tıkla "Steam Klasik" dönüşü.
  Steam'in sunucusu yanıt vermezse boş kutular yerine tek panel çıkar (Yeniden dene · Steam'in sayfasını aç);
  yalnız bir raf gelmezse uyarı ve Yeniden dene o rafta görünür.
- Özel Teklifler sayfası (`/specials`, Mağaza menüsünde **Öne Çıkanlar** altında): Steam'in karmaşık ve tekrar eden kaydırmalı şeritleri yerine
  BAHADEX tasarım dilinde yeniden kurgulanmış tek ekran: kompakt sezon/geri sayım başlığı, Tüm Oyunlar
  sayfasıyla aynı tek satırlı sabit araç çubuğu (Genel Bakış · İstek Listem · İlk Kez & Bitiyor · %75+ İndirim ·
  Etkinlikler · Tüm İndirimler · açılır arama · Artan/Azalan yönlü Sıralama menüsü · Fırsat Türü / Fiyat / En Az
  İndirim ve Steam'in Tür · Tema · Özellik · Etiketlerin ağacını alt kırılımlarıyla barındıran birleştirilebilir
  Filtre menüsü · Görünüm menüsü), aktif filtreler için kaldırılabilir çipler, İstek Listesi sıralama/filtrelemede
  tüm indirimli istek listesini paralel çekip gerçek küresel sıralama, Steam'in resmi fırsat rozetleri (Çok Satan,
  Sıcak Fırsat, İlk İndirim, Yeni İndirim, Çok Beğenilen, Son Şans, %90+, Yeni Güncelleme), kart üzerine gelince
  yumuşak büyüme ve kapak içinde sessiz mikro-fragman oynatma, anında istek listesine ekleme/çıkarma, Fiyat
  Çevirisi (PriceTRY) uyumu ve tek tıkla "Steam Klasik" görünümüne dönüş düğmesi.
  - **Ücretsiz sekmesi:** üstte **Kütüphanende Kalır**: normalde ücretli olup bugün %100 indirimli olan oyun ve DLC'ler; yalnız Steam'in
    "alan saklar" diye işaretledikleri. Kartta son gün, normal fiyat, DLC'de ana oyunun adı. Ürün olmayan günde bölüm yok.
    Altta **Oynaması Ücretsiz**: En Çok Oynanan (önce Steam'in Top 100 listesi, sonra Steam'in sırası) · En Yeni · En Beğenilen. Demo yok.
    Filtre: çıkış tarihi (bu ay / geçen ay / son 3 ay), en az puan 8 / 8,5 / 9, en az inceleme 50 / 100 / 500 / 1.000; gizle: +18 (varsayılan
    açık, yalnız Steam'in kendi yetişkin işareti; oyuncu etiketlerine bakılmaz), sahip olduklarım, Prologue'lar (varsayılan açık; adında
    "Prologue" geçen oyun, yalnız aynı yapımcının aynı adlı tam oyunu Steam'de varsa gizlenir), oyun içi satın alma (varsayılan açık).
    Tarih seçiliyken de sıra Steam'in kendi sırasıdır. Steam'e ulaşılamazsa liste yerine Yeniden dene çıkar. Gizleme varken toplam sayı yalnız liste burada sayılabildiğinde yazılır. Bütün veri Steam'den.
  - **Etkinlikler sekmesi:** solda şu an canlı olan her şey, türüne göre: Steam'in Öne Çıkardığı (bunlar kendi türünde ikinci kez yazılmaz) ·
    Yayıncı İndirimleri · Seri İndirimleri · Festivaller · Yayınlar. Satırda düzenleyen, kalan süre ve etkinlikteki oyunlardan kaçının istek
    listende olduğu; sayıya tıklayınca o oyunlar İstek Listem sekmesinde açılır. Sıralama: istek listesi · bitişi yakın · yeni başlayan. Her türde
    ilk 12 satır, sonra "daha fazla". Sağda Valve'ın Steamworks'te duyurduğu bütün tarihler (iptal edilen üstü çizili). Liste 3 saat saklanır.
  - Tüm İndirimler ve Ücretsiz sekmesindeki arama mağazanın kendi aramasını kullanır.
- **En İyi 100 sayfası** (`/specials?sd=top100`, Mağaza menüsünde **Kaçırdıkların** yanında): altı görünüm — **En İyiler**, **En Çok İncelenenler**, **Gizli Cevherler** (`%90+` olumlu, `100–2.500` inceleme), **Ücretsiz**, **En Kötüler** (Utanç Tablosu) ve **Yıllara Göre** (`2027–2004` dikey 24 yıllık cetvelli animasyonlu **Zaman Tüneli**, büyük hover önizleme kartları, 4 genel kapsama kartı + resmî Steam **Türler ve Temalar**, **Senin Etiketlerin** ve kalıcı **Özel** etiket takipçisi). Her listeyi kütüphanen, istek listen ve yerel oynama sürenle canlı karşılaştırır (`X / 100` oynandı/oynanmadı çubuğu, istek sayısı ve toplam saat); dönem/yıl seçici, çift dilli içer/hariç tut çoklu etiket araması, 7'li sıralama, `100–10 B` en az inceleme, iki gruplu birleştirilebilir filtre hapları (`Tümü / Sahip Olduklarım / Hiç Oynamadıklarım / Eksiklerim` + 3 durumlu `+ / −` `İstek Listem` ve `İndirimde`), Specials ile aynı çerçevesiz Eleştirmen/HLTB liste görünümü, tek tık Kartlar/Liste geçişi ve yerel normalleştirilmiş IndexedDB veritabanı (`sd-top100`, "Her şeyi sıfırla" ile temizlenir) içerir.
- Kaçırdıkların sayfası (`/specials?sd=missed`, Mağaza menüsünde **Özel Teklifler** altında; Özel Teklifler sayfasının kardeşi): en az
  100 incelemesi ve kartlardaki puanı en az 8 olan yeni oyunlar. Sekmeler: Yeni Girenler (çıkış ayına göre bölümlü) · Bu Ay ·
  önceki iki ay · Son 1 Yıl · Geç Keşfedilenler (son 4 hafta içinde, çıkıştan en az 4 hafta sonra 100 ya da en az 12 hafta sonra
  500 / 1.000 incelemeye ulaşanlar). Yeni Girenler 100, 500 ya da 1.000 incelemeye yeni ulaşanlardır. İki sekmede de en az inceleme
  sınırını düşürmek listeye yalnız oyun ekler, hiçbirini çıkarmaz. Yeni Girenler'de
  görmediğin oyun en fazla 2 ay kalır, gördüğün (kartın yarısı 1 sn ekranda) 7 gün sonra düşer; "Tümünü gördüm" hepsini kaldırır,
  geri alınabilir. Görmediğin oyun varsa sayfa bu sekmeyle, yoksa Bu Ay ile açılır. Hızlı süzgeçler: Gizli Cevherler (%90+ ve 500'den az
  inceleme) · Çok İncelenenler (1.000+) · İndirimdekiler · Erken Erişim · Ücretsiz. Filtre: en az puan 8 / 8,5 / 9, en az inceleme
  100 / 500 / 1.000, gizle: +18 (başta açık; yalnız Steam'in resmî içerik işareti, oyuncu etiketleri değil), Erken Erişim, Yalnızca VR
  ve oyun içi satın alma (ikisi de öteki mağaza listeleriyle ortak), İstek listem, Kütüphanem. Steam hesabında kapattığın içerik türleri ve Steam'de yoksaydığın oyunlar hiç görünmez.
  Kartlar öteki mağaza sayfalarındakiyle aynı düzende. Üzerine gelince büyür, sessiz kısa
  fragmanı (yoksa ekran görüntüleri) oynar; kiminle oynandığı, süresi, öteki puanlar, beş etiket ve tanıtım yazısı
  açılır; bu iki sekmede en altta oyunun neden listede olduğu yazar ("25 haftada 500 incelemeye ulaştı"). "+ Kütüphane" ücretsiz oyunu kütüphanene (Steam'in oyun sayfasındaki düğmesiyle aynı istek), "+ Sepet" ötekileri sepete
  ekler. Listede oyunun türü ve beş etiketi durur. ✕ oyunu yalnız bu sayfada gizler, Steam hesabını değiştirmez. Yeni Girenler ve Geç Keşfedilenler yalnız
  ilk açılışta yaklaşık 30 saniye hazırlanır (inceleme geçmişine bir kez bakılır), öteki sekmeler hemen açılır; geri kalan oyunlara
  arka planda bakılır ve ekrandaki liste sen gezerken değişmez.
- **Oyun İçi Satın Alımı Gizle:** mağaza ana sayfası, Özel Teklifler, Kaçırdıkların ve İstek Listesi'nin filtresinde. Dördünde ortak ve
  varsayılan kapalı; Ücretsiz sekmesinin ayrı seçimi var, varsayılan açık. Yapımcının Steam'deki beyanına bakar; beyan etmeyen birkaç oyun kalır.
- **Ortak mağaza filtreleri ve çift dilli çoklu etiket araması:** Mağaza Ana Sayfası, Özel Teklifler, Kaçırdıkların, İstek Listesi ve En İyi 100 aynı filtre düzenini paylaşır (En Az Puan, En Az İnceleme, kaydırmasız 4 sütunlu `2027–2004` Yıl/Dönem ve 2 sütunlu Dil ızgaraları, sessiz `+18`, anında Türkçe/İngilizce etiket araması ve Özel Teklifler / Mağaza Ana Sayfası ücretli sekmelerinde kapatılabilir `Sahip Olduklarım` filtresi).
- Özel Teklifler, Kaçırdıkların, İstek Listesi ve En İyi 100'de Filtre'nin yanında **Görünüm** düğmesi: yerleşim (kartlar ya da liste; sayfa başına seçeneği bulunmayan En İyi 100 ve Özel Teklifler Genel Bakış sekmesinde menü açmadan doğrudan tek tık geçiş) ve sayfalı listelerde sayfa başına 24, 48 ya da 96 oyun. "Daha Fazla Göster" aynı sayı kadar ekler. Her sayfa kendi seçimini hatırlar (İstek Listesi 96, ötekiler 24 ile başlar).
- İstek Listesi sayfası (`/wishlist/`): Steam'in 2010'lardan kalma yoğun satırları yerine sakin ve düzenli
  BAHADEX görünümü — üstte avatar, toplam öge sayısı ve tıklanabilir özet kartları (İndirimde · %75+ İndirim ·
  Yakında), hemen altında Steam'in kendi İstek Listesi Kategorileri şeridi (ör. CO-OP, Must Buy, Kategorisiz),
  tek satırlı sabit araç çubuğu (Tümü · İndirimde · Yakında · Demolu [yalnız demo varsa] · canlı arama ·
  Artan/Azalan yönlü Sıralama menüsü · kaydırma çubuksuz 2 sütunlu Filtre menüsü: noktalı sabit duraklı Fiyat ve
  En Az İndirim sürgüleri, **yalnız listede mevcut olan türleri** gösteren dinamik Tür filtresi, dinamik Özellik
  filtreleri ve anında aranabilir çoklu Etiket filtresi · Görünüm menüsü: kartlar / 68 px liste), ızgara kartlarında
  300 ms hover sessiz mikro-fragman / ekran görüntüsü slayt gösterisi, doğrudan Sepete Ekle (`Sepette ✓`, yalnız Steam oyunu sepette gösterince; eklenemezse adıyla bildirim),
  kendi listende 5 saniyelik **Geri Al** bildirimli hızlı kaldırma, arkadaş listesinde "Kütüphanede" rozeti,
  Fiyat Çevirisi (PriceTRY) uyumu ve tek tıkla "Steam Klasik" dönüşü. Ayrıca 48 saat içinde bitecek
  indirimlerde geri sayım rozeti ve "Bitişi Yakın" sıralaması; araç çubuğunda **Plan** düğmesiyle açılan
  **Bütçe / Sepet Planlayıcı** (kart seçimi, canlı toplam + tasarruf + bütçe farkı ve "Hepsini Sepete Ekle");
  ve kart üzerindeki zil düğmesiyle **Yerel Hedef Fiyat** alarmı (hedefine düşen oyunlar için otomatik açılan
  "Hedefe Ulaşanlar" sekmesi). Oyunların üstündeki satırın sağında, o an listelenen oyunların bugünkü toplamı, indirimsiz
  fiyatı ve tasarrufu yazar; kategori, sekme, arama ve filtreyle birlikte değişir. Fiyatı belli olmayan oyunlar toplama
  girmez, kaç oyunun fiyatı olduğu yanında yazar. "Deck'te Oynanır" filtresi onaylı oyunları da kapsar.

#### Fiyatlar ve sepet

- Fiyat çevirisi (BAHADEX Ayarları → Mağaza → Fiyatlar kendi para biriminde; varsayılan kapalı, 39 para birimi): "Üzerine gelince"
  (fiyatın üzerinde bir kart) ya da "Fiyatın yerine" (çevrilmişi yazılır, asıl fiyat kartta).
  Akış'taki fiyatlarda da ("Üzerine gelince" seçiliyken Akış'ın oyun kartında "≈" fiyatın yanında
  durur, çünkü kartın üzerine gelinemez). Sepette fiyat hiç değiştirilmez (yalnız "≈"), ödeme ve hesap sayfalarında
  çeviri yoktur: ödeyeceğin tutar Steam'in yazdığıdır.
- Sepet: sepette bir şey varken mağaza sayfalarının sağ üstünde Sepet düğmesi (adet ve ara toplam), yan
  menüde Mağaza → Sepet. Sepet sayfası ve Steam'in "Sepete eklendi" penceresi temanın renklerinde (vurgu
  renginde düğmeler, temanın panelleri ve yazıları; sayfanın kendi menü çubuğu gizli). Sepet tek kart:
  başlıkta ürün sayısı ve Sepeti boşalt; kısa satırlar (küçük resimde türü: OYUN / DLC / PAKET / SÜRÜM; ad,
  paket parçaları — alacakların fiyatıyla, sende olanlar yeşil ✓ ile —, hesap menüsü; fiyat; + ve ✕); aynı
  oyunun iki ya da daha çok DLC'si tek başlık altında (sayı, kazanç, toplam; açılır / kapanır); sağda
  görünür kalan sipariş özeti (ara toplam, indirim kazancı, tahmini toplam, sepettekiler, ödeme ve
  alışverişe devam). Uzun liste kartın içinde kayar.

#### Öteki mağaza sayfaları

- **Sayfa genişliği** (BAHADEX Ayarları → Mağaza → Sayfa genişliği: Geniş / Standart, varsayılan Geniş): geniş pencerede ana sayfa,
  indirimler ve istek listesi en çok 1840 piksel olur, kartlar 5 ya da 6 sütun dizilir; Modern oyun sayfası en çok 1640 pikseldir ve fazla
  yer medyaya gider (alçak pencerede daha az genişler, ekranı yalnız medya doldurmasın). Yaklaşık 1450 pikselden dar pencerede fark yoktur. Steam'in kendi sayfaları ve Classic görünümler değişmez.
- Mağaza sayfalarının üstündeki menü çubuğu (Browse, Recommendations, Categories …, mağaza araması ve
  Wishlist) kaldırılır; mağazada gezinmek yan menüden ve üstteki aramadan.
- Steam'in öteki bütün sayfaları (arama, kategoriler, Çok Oynananlar, Oyun Önerici, Haber Merkezi, Puan Dükkanı,
  Topluluk Pazarı, atölye, oyun merkezleri, rehberler …) Steam'in düzeninde kalır, renkleri temanındır: mavi-gri
  zeminler temanın yüzeylerine, Steam'in mavisi vurgu rengine döner. Yeşil fiyatlar, uyarılar ve resimler aynı kalır.
- Paket sayfaları (bundle ve package) ile küratörler sayfası temanın düz zemininde ve kartlarında: satın alma
  kartı modern oyun sayfasındaki gibi, arkada bulanık oyun resmi yok. Düğmeler ve bağlantılar Steam'in.
- Haber / güncelleme sayfaları (kütüphanedeki haberlerden açılanlar) oyunun bulanık görseli yerine
  temanın arka planında (Deep Night'ta gece gökyüzü), yazı temanın kart renginde.

### Akış

Yan menüde, Profil'in altında.

- Oyunlarının haberleri, arkadaşların, gruplar, küratörler ve Steam'in haberleri tek sayfada. Beş sekme: Özet ·
  Oyunlar · Arkadaşlar · Gruplar ve Küratörler · Steam Haberleri; yeni bir şey olan sekmenin yanında küçük bir nokta.
  Sağda gün (Bugün, Dün, önceki beş gün, Bu hafta), üstte arama, hepsini okundu say, Akış ayarları (iki kaydırıcılı simge);
  Arkadaşlar'da **+** durum paylaşır: Steam'in Arkadaş Etkinliği sayfası yazı kutusu açık gelir, göndermek Steam'in düğmesiyle.
- **Özet**: son 24 saatin ya da haftanın tek büyük haberi, oyunlarının son dört haberi, sağda arkadaşlar, gruplar ve
  Steam'den birkaç satır. **Oyunlar**: kütüphanen ve takip ettiklerin birlikte ya da ayrı, her haber tek satır: oyunun
  kendi görseli, haberin başlığı, altında vurgu renginde oyunun adı. Habere tıklayınca altında kendi resmiyle açılır. Sağda
  haberi olan oyunlar (tıklayınca son 5 haberi) ve takip ettiğin oyunların listesi (arama, süzme, sıralama).
- **Arkadaşlar**: her arkadaşın bir günü tek satır grubu, her etkinlik türü kendi cümlesiyle: başarımlar (simgeleriyle; "ayrıntılar"
  adlarını açar), ekran görüntüleri, satın almalar, istek listesi, ilk kez oynananlar, yeni arkadaş / takip, Atölye. Altı oyuna
  kadar hepsi yazılır, daha çoğunda "ve … tane daha" listeyi satırın altında açar; paketin yanındaki "(7 içerik)" içindekileri
  gösterir. Sende olan oyunun adı yeşil, istek listendekinin mavi. Satırda fiyat yazmaz; oyunun üstüne
  gelince fiyatının da olduğu oyun kartı açılır. Bir günde on ve daha çok oyun ilk
  kez oynandıysa yalnız sayısı yazar, "ayrıntılar" adlarını açar. Sağda tek süzgeç (Göster) ve iki sekme: o günün **Arkadaşlar**'ı ve
  Steam'deki **Favoriler**'in. Birine tıklayınca bu haftaki etkinliği açılır. En altta **Şu an oynayanlar**: o an oyunda olan
  arkadaşların sayısı. Tıklayınca adları ve oyunları açılır, ada tıklayınca kartı gelir. Wallpaper Engine gibi programlar sayılmaz;
  oynayan yoksa satır görünmez.
- **Seçilen arkadaşın kartı** (Akış'ta bir ada ya da avatara tıklayınca da profil sayfası yerine bu açılır; arkadaşın olmayanlarda
  yalnız kart görünür, etkinlik satırı olmaz): üstte adı, seviyesi, şu an oynadığı oyun, "Geri" (tıkladığın yere döner), "Mesaj" (Steam'in sohbet
  penceresi) ve "Profili aç". Altında son 2 hafta: kaç oyun, kaç saat, kaç başarım, varsa bütün başarımlarını tamamladığı oyunlar, günlere göre
  başarım grafiği (sarı nokta o gün oyuncuların %10'undan azında olan bir başarım demek) ve yanında başarım listesi: önce en nadirleri,
  grafikte bir güne tıklayınca o günün başarımları saatleriyle. En altta oynadığı oyunlar (12'si, gerisi "oyun daha göster" ile). Saatler ve kupalar da son 2 haftanındır; saatin üstüne gelince oyundaki toplam süre ve
  başarım sayısı görünür. Süreler Steam'in "son iki hafta" kaydı; başarımlar
  oyun oyun Steam'den sorulur, birkaç saniye sürebilir. Bir oyun yanıt vermezse sayının yanında "+" durur. Oynama süresini gizleyenlerde
  Akış'ın bildiği bu hafta görünür: başarım, satın alma ve ilk kez oynanan oyun sayıları.
- **Başarım kartı**: satırdaki simgelerin, ayrıntılardaki adların ve arkadaş kartındaki listenin üstüne gelince açılır: adı, ne için verildiği,
  oyuncuların yüzde kaçında olduğu (nadirlik rengiyle), oyunu ve açıldığı zaman.
- Ekran görüntüleri ve Atölye ögeleri satırın altında, sayısı ne olursa olsun aynı boyda (en çok dört, sonuncuda "+N").
  Tıklayınca sayfadan çıkmadan küçük pencerede açılır: altında bütün resimler küçük küçük durur (sığmazsa tekerlekle kayar),
  oklarla ve klavyenin ok tuşlarıyla gezilir; başlık, tür, yapan, yorum sayısı ve "Steam'de aç" da orada. Spoiler işaretli
  resim tıklayana kadar bulanık kalır; ekran görüntüsü resimleri gizliyse bulanık resmin üstünde "Göster" yazar.
- Pencerede **Beğen**: beğenin Steam'in kendi hizmetine gider, daha önce beğendiklerin yeşil görünür. Steam geri alma
  sunmadığı için ikinci tıklama bir şey yapmaz.
- İncelemeler (öneri, saat, metin) ve durum paylaşımları aynı düzende, yazıları adın altında.
- **Gruplar ve Küratörler**: her duyuru ve öneri tek satır; tıklayınca yazısı, oyunları ve fiyatları açılır. Sağda kaynak türü,
  en etkinler ve hepsinin listesi (arama, süzme, sıralama, ayda yaklaşık kaç gönderi). **Steam Haberleri**: Steam duyuruları, istemci,
  SteamOS ve donanım, SteamVR, Steamworks; takip etmesen de gelir, konular sağdaki anahtarlarla açılıp kapanır.
- **Akış ayarları**: gönderi türleri (istemediğin türü gizle), yalnız favori arkadaşlar, yalnız yüklü oyunlar, gizlediğin kişi ve
  oyunlar; ekran görüntüsü resimleri, yorumlar, önce takma ad, gönderi okuma; yan menüdeki sayının neleri sayacağı;
  Steam'in Arkadaş Etkinliği sayfası, durum paylaşma ve yenileme.
- Bir gönderinin ⋯ menüsünden oyunun haberleri, bir arkadaş, arkadaşın başarımları, grup ya da küratör akıştan
  gizlenir ("Geri al" çıkar). Takibi bırakmak için Mağaza / Steam'de aç düğmesi Steam'in kendi Takip düğmesinin olduğu
  sayfayı açar; tema takip listeni kendisi değiştirmez.
- Kapatmak için Esc ya da yan menüden bir sayfa. Veriler Steam'in kendi servislerinden okunur; beğeni düğmesine tıklamadıkça hiçbir şey yazılmaz;
  haberlerin okundu bilgisi bu bilgisayarda tutulur.

### Takvim

- Mağaza → Kişisel Takvim: istek listendeki ve ön sipariş verdiğin oyunların çıkış takvimi (Dead Dinos'un "Upcoming Games" takviminden esinlenme).
  Bu ay açılır, ‹ › ile önceki / sonraki aylar; çıkış olmayan günler dar, kalabalık günler geniş
  (haftanın dörtten az gününde oyun varsa takvim bütün genişliğe yayılır); günü belli
  olmayanlar altta; Steam'in kendi takvimi en altta bağlantı. "Schedule" düğmesi ayın çıkışlarını
  yandan açılan bir listede gün gün gösterir (oyun adına tıklayınca oyunun sayfası). Başlığın arkasındaki
  görsel her ay için o ayın oyunlarından rastgele seçilir; Steam yeniden başlayana kadar aynı kalır.
- Erken erişimden çıkış: kütüphanendeki ve istek listendeki erken erişim oyunlarının planlanan tam sürüm günü, "1.0 planlandı"
  etiketi ve "Tam sürüm" süzgeciyle. Tarihi geliştirici mağazaya girer (isteğe bağlı, değişebilir). Yalnız ayı ya da çeyreği
  belliyse "Günü belli değil" bölümünde; yalnız yılı belli olanlar, günü geçtiği hâlde çıkmamış olanlar ve gizli oyunlar
  gösterilmez. Sende olan oyuna tıklayınca kütüphanedeki sayfası açılır.

### Yıllık Özet

- Profil → Yıllık Özet: hesabının ilk yılından bugüne tüm Steam geçmişini tek sayfada toplar. 2022 ve sonrası için
  Steam'in resmi Yıllık Özet verilerini (`SaleFeature.GetUserYearInReview`), 2022 öncesi arşiv yılları ve yıl içi
  görünüm için BAHADEX'in yerel veritabanlarını (`sd-achpage`, HLTB, çıkış tarihleri, özel adlar) birleştirir; Steam'in
  kendi Yıllık Özet sayfası 2022+ yıllarında en altta bağlantı olarak kalır. Üst 6'lı özet şeridi (Toplam Süre, Oynanan/Alınan,
  Başarım & %100, HLTB Eşiği, Aktif Gün & Seri, Net Harcama); tam genişlikte animasyonlu **Yılın Önemli Anları** zaman
  çizelgesi (paylaşılan Bulut ekran görüntüleri, tam çözünürlüklü lightbox, başarım hover detay kartları, dönüm noktaları
  ve Yılı İzle modu); komşu yıllarla (önceki ve sonraki yıl) kıyaslamalı aylık ritim grafiği ve ay özeti; **Son 5 Yıl /
  Tüm Kariyer** özeti ve yıllık `#1` oyun ızgarası; 365 günlük başarım takvimi ve yılın ilk/son/nadir başarımları;
  sıralanabilir En Çok Oynananlar, aylık gruplu Bu Yıl Eklenenler ve %100 sekmeleri; seçilebilir Backlog koleksiyonu ve
  HLTB önerileri; 16:9 / 4:5 paylaşılabilir PNG özet kartı. İsteğe bağlı harcama analizi (sayfanın içindeki düğmeyle
  açılır, varsayılan kapalı) açıkken yıllık net harcama, toplam indirim tasarrufu, en pahalı oyun, en yüksek/düşük
  indirim ve çoklu sepetlerin tekil oyunlara bölünmüş fiyat/saat analizi görünür; üst çubuktan tutarlar tek tıkla
  bulanıklaştırılabilir veya güncel piyasa kuruyla seçili para birimine (Orijinal / TRY / USD / EUR / GBP vb.) çevrilebilir.

### Topluluk

- **Profil sayfası** (BAHADEX Ayarları → Mağaza → Profil sayfası: Modern / Steam'inki, varsayılan Modern): kişinin satın aldığı hareketli veya statik arka planı tüm ekranda buzlu cam kartların arkasında korur (orijinal boyutlu piksel hizalı arka planlarda hizayı bozmaz, arka plansız profillerde yumuşak üst vurgu ışığı ekler; Light tema dahil dört temada yüksek kontrastlıdır). Üstte tek birleşik seviye/rozet kartlı kimlik başlığı, altında oyuncu özeti şeridi (Steam üyelik yaşı, toplam süre, mükemmel oyun sayısı ve en çok oynanan 3 oyun — kendi profilinde RAM'den anında, herkese açık profillerde Steam köprüsünden), solda `632 px` piksel korumalı vitrinler + başlıkta tıklanabilir istatistikler + saf 4 görselli ekran görüntüsü vitrini, sağda ise sayfayla akan yapışkan sütunda durum, minimal Son Aktiviteler ve İstek Listesi dâhil birleşik sayı menüsü bulunur. İstersen tek ayarla Steam'in kendi profil görünümüne dönebilirsin.
- Arkadaş Etkinliği sayfası Akış'ın Arkadaşlar sekmesinin aynısı (yukarıda **Akış**): aynı satırlar, sıralama, Favoriler sekmesi, kişi kartı,
  resim penceresi ve kartlar. Ayarlar da ortak: birinde gizlediğin tür ya da kişi ötekinde de gizlenir. Yanındaki sekme Gruplar ve Küratörler.
- Steam'in kendi gönderileri silinmez: satın alma, ekran görüntüsü ve Atölye satırının üstüne gelince çıkan "Beğen ya da yorum yap" Steam'in
  düğmelerini ve yorumlarını satırın altında açar; inceleme ve durumlarda aynı işi altlarındaki bağlantı görür. Eski günlerde Steam gönderiyi
  birkaç saniyede getirir.
- **+** durum paylaşma kutusunu açar (Steam'in kendi kutusu). Steam'in etkinlik ayarları, Etkinliğim ve Yaklaşan etkinlikler ayar menüsünün
  sonunda, Steam'de başlığının altında.
- Oyun içi ekranın tarayıcısında Steam penceresinin verisine ulaşılamaz; orada sayfa Steam'in kendi gönderilerinden, daha sade kurulur.
- Akış'ta ve Arkadaş Etkinliği'nde bir kişinin resminin ya da adının üstünde yarım saniye bekleyince
  kişi kartı açılır: seviye, takma ad, ülke ve gerçek ad (yalnız profilinde paylaşıyorsa), kaç yıldır Steam'de olduğu, şu an
  oynadığı oyun, oyun sayısı, tam oyunlar, toplam süre, en çok oynadığı üç oyun, son günlerde oynadıkları ve ortak oyunlarınız.
- Kartta yasak kaydı varsa kırmızı satırda yazar: VAC, oyun, takas ve topluluk yasağı. Kaynak yalnız Steam'in kendi kaydıdır;
  Steam'in profil sayfasından kaldırdığı eski VAC yasağı "Eski VAC yasağı" diye görünür. Steam o an cevap
  vermezse kart "Yasak bilgisi alınamadı" yazar.
- Aynı kart Akış'ta, mağaza oyun sayfasının arkadaş çekmecesinde ve inceleme panelinde de açılır; mağazada kişinin o oyundaki
  süresi ve başarımları da yazar. Arkadaş listesinde ve sohbette Steam'in kendi kartının yerini alır; sohbette ve geniş
  listede resmin, dar listede pencerenin yanında durur. Bilgi gelmezse Steam'in kartı görünür. Bilgiler yalnız o an ve yalnız Steam'den okunur, diske kaydedilmez.

### Kayıtlar ve Ekran Görüntüleri

Steam'in Recordings & Screenshots penceresi.

- İki sekme: Bu Bilgisayar (bilgisayardaki görüntüler, hepsi tek listede) ve Bulut (Steam Bulut'a
  yüklenenlerin hepsi; yalnız sekme açılınca ve Steam açık kaldıkça bir kez getirilir).
- Gruplama: aylık, günlük, oyun oturumu (aynı oyunda aralarında bir saatten az olan kareler) ya da
  grupsuz; En Yeni / En Eski sıralama. Üstteki dönem düğmesi bulunduğun ayı gösterir; açılınca aya ve yıla,
  günlükte güne, oturumda oturuma atlanır.
- Bir görüntüyü açıp (yükleyip) geri dönünce liste kaldığın yerde açılır, döndüğün kare kısa bir çerçeveyle
  belirir; açık görüntüde ← / → listedeki sırayı izler.
- Filtre: medya türü ve bulut durumu (yüklenmemişler / yüklenenler). Düzen: kart boyutu; Steam'in oturum
  görünümü de buradan açılır. Bulutta olan kartın köşesinde bulut simgesi.
- Düzen → Yerel görüntüleri temizle: bu bilgisayardaki, buluta hiç yüklenmemiş ekran görüntülerini siler;
  Steam'in oyun kutusunda seçili oyun ya da bütün oyunlar, hepsi ya da 1 hafta / 1 ay / 3 ay / 6 aydan
  eskiler. Silmeden önce bir kez daha sorar; yüklenenlere ve Steam Bulut'a dokunmaz (Steam'in yalnız
  bilgisayardakini silen yolu).
- Delete (seçilenlerde, sağ tıkta ve açık görüntüde): görüntü hem bilgisayarda hem buluttaysa nereden
  silineceğini sorar: Bu Bilgisayar, Bulut ya da İkisi de. Hazır gelen, bulunduğun sekmedir; İkisi de hiçbir
  zaman seçili gelmez. İkisi de seçiliyken buluttan silinemeyen görüntünün bilgisayardaki kopyasına dokunulmaz.
  Silmeyi Steam'in kendi servisleri yapar (`PublishedFile.Delete`, `DeleteLocalScreenshots`).
- Yalnız buluttan silinen görüntü yeniden yüklenebilir. Steam onu "yüklenmiş" saymayı sürdürüp Share'i
  gizliyordu; tema buluttaki dosyanın durup durmadığını Steam'e sorar (`PublishedFile.GetDetails`, pencere
  açılınca ve öne gelince), yoksa işareti kaldırır. Tarayıcıdan ya da başka bilgisayardan silinenler de böyle bulunur.
- Steam dışı bir oyunun sayfasında Steam bütün ekran görüntülerinin sayısını yazıyordu. Tema, oyunun Steam
  Bulut'taki numarasını Steam'e verir, yalnız o oyununkiler sayılır (`steam/MediaManager.js`). Hesapta bir şey değişmez.
- Oyun listesinin başında son oynadığın 10 oyun, altında bütün oyunlar alfabetik.
- Pencere her açılışta Bu Bilgisayar sekmesinde, oyun oturumuna göre gruplu ve listenin başında açılır;
  oyun seçimi Steam'inki gibidir (En Son ya da pencereyi açtığın oyun). Kart boyutu ve sıralama yönü hatırlanır.
- Kartlar Steam'in kendi kartları (tıklama, sağ tık menüsü, seçim, paylaşma, silme Steam'in); karta gelince
  hafif büyür. Kartlarda görüntünün kart boyutunda bir kopyası gösterilir: Steam'in tam boy görüntüleri
  çok görüntüde kaydırırken takılıyordu. Açınca tam boy görüntü gelir.
- Yalnız masaüstü penceresinde; Big Picture açıkken pencere Steam'in kendi hâlindedir.

### Bildirimler

- Açılan başarım: ekranın altında ya da üstünde ortada tek kartta iki adımlı animasyon — önce
  kupa, oyun ve açılma oranı; sonra kupa kartın sağına kayarken başarımın simgesine dönüşür ve aynı
  kartta başarımın adı ve açıklaması belirir (BAHADEX Ayarları → Oyun sırasında → Başarım kartı). Oyun içinde de, kumandayla oynarken (Steam'in Big Picture arayüzü) dahil.
- Öteki bildirimler (mesaj, indirme, arkadaş, kumanda, pil uyarısı …) temanın kartında, seçilen
  köşede (aynı sayfada, Öteki bildirimler); masaüstünde ve oyun içinde. Steam'in arayüz ölçeği ne olursa olsun
  ekranın içinde kalır.

### Oyun içinde

BAHADEX Ayarları → Oyun sırasında → Shift + Tab'daki bilgiler: Kapalı / Sade / Ayrıntılı.

- Sade (varsayılan): Shift + Tab ekranının sol üst köşesinde bu oturumun süresi saat ve dakikayla yazar (Steam yalnız dakika
  yazıyor); altında başarım sayın, çubuğu ve bu oturumda kazandıkların durur, tıklayınca Steam'in başarım penceresi açılır.
  Kumandayla açılan menüde aynı bilgi oyunun adının altındadır.
- Ayrıntılı: köşenin altında İlerleme (oyun kartındaki çubuk, süreler HLTB for Steam eklentisinden), başarımlar, bu oturumda
  kazandığın son iki başarım ve sıradaki iki başarım. Yarıyı geçmiş olanlar önce gelir (43 / 50 gibi), sonra oyuncuların en
  çok kazandıkları; gizli başarımlar gösterilmez. Kumanda menüsünde bunlar menünün altındadır, alçak ekranda sığdığı kadarı görünür.
- Başarımı olmayan ve Steam dışı oyunlarda başarım, süresi bilinmeyen oyunlarda İlerleme çizilmez. Ekran kapalıyken
  tema hiçbir şey sormaz ve hesaplamaz; bilgiler ekran açılınca ve açık kaldığı sürece 20 saniyede bir yenilenir.
- Shift + Tab ekranı penceresiz açılır: Steam'in oyun başında kendiliğinden açtığı Game Overview ve arkadaş listesi kapalı gelir,
  alttaki düğmelerinden açılır. Oynarken açtığın pencere o oyun kapanana kadar açık kalır; iğnelediğin ve kendin açık bıraktığın
  öteki pencereler eskisi gibi geri gelir. Bu ayar Kapalı iken Steam'in açılışı olduğu gibi kalır.
- Kumandayla açılan menü ve hızlı erişim menüsü temanın renklerindedir; Light'ta da koyu kalırlar.

### Big Picture

BAHADEX Ayarları → Oyun sırasında → Big Picture: BAHADEX / Steam'inki.

- Ana sayfa: üzerinde durduğun oyunun görseli ekranın üst kısmını kaplar; solda logosu (yoksa adı), İlerleme, Başarım ve Son oynama
  yazar. Kapaklar, seçenekler ve What's New / Friends / Recommended sekmeleri Steam'inkidir; sekmelere aşağı basınca inilir.
- Oyun sayfası: logo, geliştirici, Steam'in Oyna, kumanda ve ayar düğmeleri, dört bilgi, kısa açıklama, Steam / Metacritic / OpenCritic
  notları ve altı ekran görüntüsü. Ekran görüntüleri kumandayla seçilir, A ile büyür, sağ ve sol ile gezilir, B ile kapanır.
  Kurulu olmayan oyunda gereken yer, bulut kaydı sorunluysa Steam'in uyarısı görünmeye devam eder. Steam dışı oyunda mağaza bilgisi olmaz.
- **Big Picture'da fragman** (Kapalı / Sessiz / Sesli, varsayılan Sessiz): bir oyunun üzerinde iki saniye durunca mağazadaki ilk
  fragmanı görselin yerine oynar, bitince görsel geri gelir. Kumandada Y, klavyede F4 sesini açar ve kapatır; seçimin Big Picture
  kapanana kadar geçerlidir. Menü açıkken, sayfanın altındayken ya da başka bir programa geçince durur; oyun açıkken ve Steam'in
  ekran koruyucusunda hiç oynamaz. Video Steam'in sunucusundan gelir ve yalnız birkaç saniyesi önden indirilir.
- Steam menüsü ve hızlı erişim menüsü de temanın renginde.
- Steam'in ekran koruyucusu (Game Slideshow): büyük saat, tarih ve görüntünün hangi oyundan olduğu yazar; oyun görselinde ad yerine
  Steam'in logosu durur. Saat her resimde karşı tarafa geçer; OLED ekranda iz kalma olasılığını azaltır. Ne zaman açılacağı, neyi göstereceği ve başka bir
  ekran koruyucusu seçmek Steam'in kendi ayarlarındadır (Big Picture → Settings → Customization); öteki ekran koruyucularına dokunulmaz.
- Light temada da koyu kalır. Ayar değişince Big Picture'ı kapatıp açmak yeter.

### Yan menü

BAHADEX Ayarları → Yan menü → Yeri: Sol / Sağ.

- Kütüphanenin oyun listesi menüyle aynı tarafta durur (menü sağdaysa liste de sağda).
- Menünün simgelerinde ad kartı çıkmaz: Steam mağaza sayfasını üstüne çizdiği için kesiliyordu. Bölümlerin yanda açılan menüleri aynıdır.
- Menünün gölgesi mağaza, topluluk ve destek sayfalarına da düşer. Steam bu sayfaları kendi penceresinin üstüne çizdiği
  için gölgeyi sayfa kendisi çizer; menünün yanını Steam penceresinden öğrenir (`steam/MenuShadow.js`, `themes/WebTheme.js`).
  Sayfanın yanında menü yoksa (ayrı pencere, oyun içi tarayıcı, arada arkadaş paneli) gölge de yok.
- **Kişisel bilgileri bulanıklaştır** (BAHADEX Ayarları → Görünüm, varsayılan kapalı), ekran görüntüsü ve yayın için.
  Hesap bilgileri: bakiye, giriş adı, e-posta, Steam kimliği, arkadaş kodu ve davet bağlantısı (Steam'in ayarları, mağazanın hesap
  sayfası, pazar, arkadaş ekleme sayfası). Hesap bilgileri ve kişiler: bunlarla birlikte senin ve arkadaşlarının adları ile
  avatarları (yan menü, arkadaş listesi ve sohbet, Akış, Arkadaş Etkinliği, profiller, arama, mağazadaki arkadaşlar). Üzerine
  gelince görünür. Mesajların metni açık kalır; bir oyun adında da geçen adlar
  yalnız tek başına yazıldığında bulanıklaşır.
- En üstteki resmin yuvarlak ya da kare olur (Avatar biçimi, varsayılan yuvarlak); çevresindeki çizgi durumunun renginde.
- Hesabın ve bildirim zili, Mağaza / Kütüphane / Topluluk / Profil ve altlarında sayfaları (aynı anda
  yalnız biri açık), en altta Akış (okunmamış rozetiyle), son
  oynanan oyunlar, Arkadaşlar ve Sohbet ve Ayarlar; başlık satırında geri / ileri ve arama.
- Arama (başlık satırındaki kutu ya da her sayfada Ctrl + Boşluk): kütüphane, arkadaşlar, koleksiyonlar, Steam
  sayfaları, BAHADEX ayarları ve mağaza tek listede, her sayfada aynı sırayla; kutu boşken son oynanan dört oyun ve altında
  kısayollar (indirmeler, ekran görüntüleri, rastgele oyun, BAHADEX ayarları). ↑ ↓ ile gezilir, Enter açar, Esc kapatır. Sendeki oyunda
  Enter oyun sayfasını, Ctrl + Enter oyunu (kurulu değilse yükleme penceresini), Shift + Enter mağaza sayfasını açar; önizlemede ikisinin de
  düğmesi var. Komutlar: Steam'i yeniden başlat (ikinci Enter ister), arayüzü yenile, Big Picture, Steam dışı oyun ekle, Millennium,
  rastgele oyun, durum (çevrimiçi, uzakta, görünmez, çevrimdışı). Steam ayarlarının bölümleri de adıyla açılır ("depolama"); Remote Play
  bölümünün Steam'de doğrudan adresi olmadığı için yok. Elli kadar ayar tek tek de bulunur ("indirme sınırı", "dil", "FPS sayacı");
  Enter Steam'in ayarlarını o bölümde açar. Komutlar ve bölümler üç harften sonra, iki dilde aranır. Sağdaki önizlemede oyunda Oyna / Yükle, arkadaşta mesaj ve profil, ayarda ayarın kendisi (oradan
  değişir), koleksiyonda kapaklar, mağaza oyununda fiyat, yapımcı ve kısa açıklama. Listenin sonundaki Mağaza
  bölümünde sende olmayan oyunlar fiyatıyla durur; son satır Steam'in arama sayfasını açar. Oyun
  sayfasında kutu ve oklar pencere düğmeleri kadar soluktur, üzerine gelince belirir; aşağı kaydırıp oyunun adı üst satıra gelince saklanır, Ctrl + Boşluk yine açar. Dar pencerede yalnız liste kalır. Adlar aksansız
  ve boşluksuz da bulunur ("spiderman"). Takma ad verdiğin arkadaş kendi Steam adıyla da çıkar; önizlemesinde kişi
  kartındaki bilgiler var (en çok oynadıkları, son günlerde, ortak oyunlar). Yapımcı, yayıncı ve seri adı da aranır:
  oyunları listeye gelir. Ayarlar Türkçe ve İngilizce adıyla bulunur
  ("tema", "theme"), son harfi yumuşayan sözcükler de ("renk", "rengi"); oyun, arkadaş ya da koleksiyon çıkmadıysa bölüm adı,
  açıklama ve seçenekler de aranır ("görünüm"). Yapımcı, yayıncı ya da seri adının kendisine Enter yalnız onun oyunlarını gösterir
  (Esc geri döner): Kütüphane sekmesinde sende olanlar, Mağaza sekmesinde sende olmayanlar fiyatıyla (← → ile geçilir). Bu bilgi Steam
  mağazasından bir kez okunup saklanır (ilk seferde yaklaşık bir dakika), sonra yalnız yeni oyunlara, üç ayda bir
  hepsine yeniden bakılır; Özellikler'de yazdığın seri adı önce gelir. Mağazadan kalkmış oyunlarda bilgi olmayabilir.
  Mağaza sonuçları için yazdığın Steam'in mağaza aramasına gider, başka bir yere gitmez.
- İndirme, Kütüphane Paneli'nin üstünde kendi bölümünde: oyun, yüzde, hız ve kalan süre, sıradakilerin
  sayısı (dar menüde yüzdeli bir halka); tıklayınca İndirmeler sayfası, sağ tıkta Steam'in indirme menüsü.
  İnen bir şey yokken Steam'in İndirmeler listesinde bekleyen (sıradaki, zamanlanmış) bir güncelleme ya da
  kurulum varsa İndirmeler simgesinin üstünde tema renginde bir nokta.
- Son oynanan beş oyun istenirse gösterilir (BAHADEX Ayarları → Yan menü → Son oynanan oyunlar). Hesabının altında oyun, DLC, istek
  listesi, toplam oyun saati ve başarım sayıları (aynı sayfada, Profil sayaçları: Tam / Kısa / Gizle);
  profil menüsünde hesap değiştirme ve oturumu kapatma.
- En altta Steam menüsü: ürün etkinleştirme, cüzdan kodu, Steam dışı oyun ekleme, güncelleme denetimi,
  yedekten geri yükleme, Millennium, yeniden başlatma, arayüzü yenileme, çıkış. Menünün üstünde tema
  düğmeleri ve vurgu rengi noktaları (sondan ikincisi Windows'taki rengin, sonuncusu Özel; Özel'in altında renk seçici açılır): seçince arayüz yenilenmeden bütün Steam pencerelerinde hemen değişir ve tema
  ayarlarına kaydedilir (mağaza ve topluluk sayfaları bir sonraki sayfada, Big Picture yeniden
  açılınca).
- Genişlik iç kenarı sürükleyerek değişir. Kenar iyice daraltılınca menü simgelere küçülür (mini
  menü), dışarı sürükleyince geri açılır; kenara çift tıklamak ikisi arasında geçirir (hatırlanır).
  Mini menüde bir bölümün üzerine gelince sayfaları yanında açılır; yeni bildirim varken profil
  resminin yerinde zil, okunmamış mesaj varken sohbet simgesinin yerinde yeşil sayı görünür.

### Arkadaşlar ve sohbet

- Üç görünüm (BAHADEX Ayarları → Arkadaşlar → Liste ve sohbet görünümü): **Geniş** (varsayılan; yüksek
  satırlar, durum rengi avatarın çevresinde, oyunun simgesi sağda); **Tek satır** (her satırda bir arkadaş,
  oyunu sağda); **Vitrin** (oyundaki arkadaş oyunun resmiyle geniş bir kartta, ötekiler avatarlarıyla yan yana).
  Üçünde de okunmamış mesaj sayısı görünür. Vitrin'in resimleri Steam'in mağaza sunucusundan gelir, oyun başına bir kez
  (yaklaşık 300 KB) inip küçültülür. Gruplar, sıralama, sağ tık ve sürükleme Steam'inki gibi çalışır.
- **Liste ve sohbet Steam'in içinde** (BAHADEX Ayarları → Arkadaşlar → Nerede açılsın; varsayılan ayrı pencere):
  yan menüdeki Friends & Chat düğmesi sayfanın üstünde bir panel açar, ikinci basışta ya da Esc'de kapatır; sayfa kaymaz.
  Mağaza ve topluluk sayfalarını Steam her şeyin üstüne çizdiği için orada sayfa panele yer açar. Baştaki raptiye paneli
  sayfanın yanında sabitler; sabit panel resimlerden oluşan bir şeride katlanabilir (üzerinde durunca kişi kartı, tıklayınca
  sohbet), dar pencerede kendiliğinden katlanır. Kenarından genişliği değişir, çift tık sıfırlar. Tarafı: menünün yanında ya
  da karşı tarafta. Liste Steam'in kendi listesidir: gruplar, sağ tık, arama ve üç görünüm aynıdır. Düğmeye
  sağ tıklamak listeyi ayrı pencerede açar. Steam güncellemesi listeyi değiştirirse panel yerine ayrı pencere açılır.
  Panel solda, arama kutusuna değmediği sürece pencerenin tepesinden başlar; başlığının boş yeri pencereyi taşır. Dar pencerede
  ve sağ tarafta (pencere düğmeleri orada) üst satırın altında kalır. Avatarın menüde olduğu için panelin başlığında yoktur.
- Aynı ayarda **sohbetler** panelde listenin yerinde açılır. Üstteki geri oku ya da Esc listeye döndürür, sohbet açık kalır:
  listenin üstündeki küçük resimler kimin sohbetinin açık olduğunu gösterir ve sohbete döndürür (son bakılan önde; üçten
  fazlaysa iki resim ve +sayı; resmi olmayan grupta baş harfi). Sekmenin çarpısı o sohbeti kapatır. Geniş
  pencerede bir düğme listeyi ve sohbeti yan yana gösterir (seçim hatırlanır); şeridin yanında sohbet hep yanda açılır. Steam'in
  kendi sohbet ekranıdır: sekmeler, gruplar, ifadeler, dosya gönderme ve sağ tık aynıdır. Panel kapanınca sohbetler de kapanır. Yarım
  kalan bir işi olan açık kalır: yazılmakta olan ileti, gönderilecek dosya, sesli sohbet, yayın; sohbetleri listenin yanında
  tutmayı seçenlerde de açık kalırlar. Yeni iletinin sayısı düğmede görünür. İleti ancak sohbet görünürken ve içine
  tıklanmışken okunmuş sayılır. Üstteki düğmeler sohbetleri kendi penceresine taşır ya da kapatır; sekme dışarı sürüklenebilir.
  Listenin yerindeyken genişliği panelinkidir (en az 340 piksel); yan yanayken kendi genişliği vardır (420, en çok 760), çift tık sıfırlar. Steam'de "her sohbeti yeni pencerede aç" seçiliyse
  sohbetler pencerede kalır. Steam güncellemesi sohbeti bozarsa sohbet kendiliğinden kendi penceresine döner.
- **Sesli sohbet** sürerken yan menüdeki Friends & Chat simgesinin yerini mikrofon alır: açıkken yeşil, kapalıyken kırmızı ve
  üstü çizili; okunmamış mesaj sayısı köşesinde durur. Panel ya da sekme kapanınca konuşma sürdüğü için işaret hep görünür
  (arkadaş listesi ayrı pencerede olsa da). Bu sırada düğme paneli listeyle açar: Steam'in mikrofon, ses ve ayrılma düğmeleri
  orada, şeritte ise en altta. Konuşma sürerken kapalı panel bırakılmaz.
- Sohbet penceresi aynı seçimi izler. **Geniş**'te büyük avatar, ad ve saat mesajın üstünde; arkadaşının durumu ya da
  oynadığı oyun sekmede adının altında yazar. **Tek satır** en sade olanıdır: avatar yok, mesajlar sol kenardan başlar,
  ince bir çizgi kimin yazdığını gösterir (senin mesajların vurgu renginde), saat sağda. İki kişilik sohbette ad yalnız
  sekmede, grupta mesajın üstünde de görünür. **Vitrin**'de mesajlar baloncukta: seninkiler sağda, vurgu renginde.
  Arkadaşın oyundaysa sohbetin üstünde oyunun resmi ve adı durur. Yazma kutusu her görünümde yazdıkça büyür.
- **Linkler** üç görünümde de sade kart: web sayfasında küçük resim, başlık, iki satır açıklama ve adres; mağaza oyununda kapak,
  ad, yapımcı, çıkış tarihi, iki satır açıklama, fiyat ve mağaza düğmesi. Yalnız link olan mesaj da aynı yüzeydedir; yazı
  içindeki link mesajın kendi görünüşünde kalır.
- Grup sohbetinde mesajların üstünde ayrı bir çubuk yok: bildirim, davet ve grup ayarları düğmeleri üye panelinin
  üstünde, grubun menüsü sekmesine sağ tıklayınca. Panel daraltılınca avatarın çevresindeki halka çevrimiçi olanı
  (mavi) ve oyunda olanı (yeşil) gösterir. Sohbette yayın izlenirken Steam'in çubuğu yerinde kalır.
- **Aktivite sekmesi** (BAHADEX Ayarları → Arkadaşlar, varsayılan açık): yalnız arkadaşların, son yedi gün;
  başarımlar, ekran görüntüleri, satın alınanlar, istek listesi, ilk kez oynananlar ve incelemeler. Bir arkadaşın o günkü
  her şeyi tek kartta durur, basınca ayrıntısı açılır; sende olan oyunlar yeşil, istek listendekiler mavi. Altı süzgeç var:
  hepsi açıkken birine basınca yalnız o kalır, sonra ötekiler eklenir. Yalnız ekran görüntüleri seçiliyken resimler
  büyür. Akış'ta gizlediğin kişiler burada da görünmez. Veri Steam'den gelir ve yalnız sekme açıkken istenir.

### Genel

- Ana penceredeki ipuçları (üzerine gelince çıkan açıklamalar) temanın kendi kutusunda: iki satıra
  taşan açıklama kesilmez.
- Oyun adlarındaki ™ ® © işaretleri gizli.
- Koyu giriş ekranı, sade menü animasyonları.
- Açılış ekranı: Steam açılırken logo, kütüphane ana sayfası yüklenene kadar ekranda kalır,
  sonra yumuşakça ana sayfaya geçer (menülerin yüklenişi görünmez).
- Steam arayüzü (Shift+Tab): araç çubuğu, oyun özeti, başarımlar, saat / zamanlayıcı,
  arkadaş listesi ve tarayıcı tema renklerinde.

## Ayarlar

Yan menünün en altındaki Steam menüsü → **BAHADEX Ayarları**: temanın ayarları kendi penceresinde (yüksekliği Steam
penceresinin beşte dördü; boyunu değiştirirsen öyle kalır), tek listede. Bölümler Steam'deki yerlerdir: Görünüm, Yan menü,
Kütüphane, Oyun sayfası, Mağaza, Arkadaşlar, Oyun sırasında, Bağlantılar ve bakım. Soldaki menü o bölüme kaydırır.

- Her ayar tek satır. Açma kapama satırın kendisinde; ötekilerde şu anki seçim yazar, tıklayınca seçenekler altında açılır.
- Arama (Ctrl + K) listeyi yazdıkça süzer; ayarın iki dildeki adını, açıklamasını, seçeneklerini ve günlük sözcükleri
  tanır ("dolar", "profil resmi", "kumanda"). Tek ayar kalırsa seçenekleri kendiliğinden açılır.
- Değiştirdiğin ayarın önünde nokta durur, üzerine gelince varsayılana döndürür. Sol alttaki **Değiştirdiklerin** yalnız
  bunları gösterir.
- Para birimi fiyat çevirisinin, fragman Big Picture'ın içinde. Arkadaş panelinin yeri ve tarafı tek seçim.
- **Kütüphane verileri** (Bağlantılar ve bakım): temanın sakladığı on listenin son okunma zamanı ve yenile düğmesi: erken
  erişim, Steam puanları, yapımcı ve seriler, başarımlar, başarım geçmişi, Mağazada Olmayanlar, diskteki boyut, arkadaşların oynadıkları,
  döviz kurları, çıkış takvimi. "Hepsini yenile" uzun olanları sırayla okur. Yenisi gelene
  kadar eski veri kullanılır.

Değişiklikler, açık mağaza ya da topluluk sayfası dahil, hemen uygulanır; Steam'i yeniden
başlatmak gerekmez. Aynı ayarlar Millennium → Themes → BAHADEX → Configure'da da durur.

### Karşılama penceresi

Tema ilk kez çalıştığında, bir kütüphane sayfası açılınca kütüphanenin yanında bir kez çıkar (menü soldaysa sağda, sağdaysa solda);
güncelleyenler görmez. Dört tema, Windows ve satır içi HSV/Hex seçicili Özel renk dahil 15 vurgu rengi, alt görünüm seçicili
4'lü **Kütüphanenin üstü** seçimi (Kapalı, Devam et, Sıradakiler, Son 2 hafta), başta kapalı gelen özellikler (Rengi kapaktan al,
Üzerine gelince / Fiyatın yerine kipli fiyat çevirme ve para birimi, Steam'in içinde arkadaşlar) ve birkaç ipucu vardır. Seçtiğin arkada hemen görünür.
Pencere açıkken Steam kullanılabilir; Başla ya da Esc kapatır. BAHADEX Ayarları'nın sol altındaki Karşılama
penceresi onu yeniden açar. "Her şeyi sıfırla"dan sonra da bir kez çıkar.

### Neler değişti

Tema yeni bir sürüme geçince kütüphanede, köşede küçük bir kart çıkar (menü soldaysa sağ altta, sağdaysa
sol altta) ve sen kapatana kadar durur. Düğmesi en çok beş öne çıkan yeniliği, istersen bütün değişiklikleri gösterir;
atladığın sürümler de listededir. Steam Türkçeyse Türkçe, değilse İngilizce. İlk kurulumda çıkmaz. Ayarlar penceresinin sol
altındaki sürüm numarası aynı listeyi istediğin zaman açar. Metin temanın içindedir, internetten bir şey indirilmez.

### Tanılama

Bağlantılar ve bakım bölümündeki **Tanılama** (varsayılan
kapalı; kısayol `Ctrl+Alt+Shift+D`) açıldığında sağ altta canlı FPS, frametime grafiği, pik gecikme ve
RAM gösteren ince bir performans çubuğu ile modül/API/DOM sağlığı ve >50 ms takılma günlüğünü tek tıkla
kopyalayabileceğin tanılama penceresini açar. Kopyalanan raporun başında tema, Millennium ve Steam sürümü, seçili tema ve öteki
eklentiler yazar; Steam kimliği, e-posta, profil adresi ve bilgisayardaki kullanıcı adı rapordan çıkarılır.

### Yedekleme ve bakım

- **Yedekle**: seçtiğin bölümler (Tema ayarları; Özelleştirme – Çeşitli: Özel Ad, Çıkış Tarihi, Kısa Açıklama, Seri, Kapağın Yeri;
  Steam Dışı Oyun Süreleri; Notlar; Kütüphane; Akış; Ana menü; öteki sayfalar) tek bir .json dosyasına; Steam nereye kaydedeceğini sorar.
  **Dosya şifreli değildir:** açan herkes notlarını, oyun listelerini (takip ettiklerin, Steam dışı oyunların) ve Steam
  kimliğini görebilir; birine vermeden önce istemediğin bölümlerin işaretini kaldır.
  **Notlar** bölümü bütün oyunlardaki Steam notlarını resimleriyle alır. Geri yüklerken hiçbir notunun üzerine yazılmaz:
  eksik olan eklenir, aynısı atlanır, farklıysa ikisi de kalır. Temizle ve Her şeyi sıfırla notlara dokunmaz.
  **Tema ayarları** BAHADEX Ayarları'ndaki seçimleri ve kendi vurgu rengini alır; geri yüklenince hemen uygulanır.
  Tanınmayan ayar atlanır. Temizle bunlara dokunmaz, Her şeyi sıfırla varsayılana döndürür.
  **İçe aktar** yedeğin tarihini ve bölümlerini gösterir; seçtiğin bölümlerdeki kayıtların üzerine yazar
  (yedekte olmayanlar yerinde kalır; sayılmış oyun süresi eski bir yedekle azalmaz), sonra Steam'in arayüzünü yeniden yüklemeni ister.
  Yedeğe girmeyenler: temanın yeniden indirdiği
  veriler, Steam'in Custom Sort Name'i (Steam bulutunda saklar), mağaza ve topluluk sayfalarındaki seçimler (o sitelerin kendi deposunda).
  Akış'ın okundu ve takip bilgileri Steam hesabına göre tutulur; başka bir hesapta görünmez.
- **Özel Görseller**: kapak ve arka plan görsellerini Steam kendi klasöründe tutar
  (`<Steam klasörü>\userdata\<hesap>\config\grid`); düğme o klasörü açar, saklamak için kopyala.
  Kendi kapakların için PNG yerine JPG seç: büyük PNG kapaklar hızlı kaydırmayı yavaşlatır. Tema onları kaydırmayı
  bekletmeden açar, bu yüzden hızlı kaydırırken bir an geç belirebilirler.
- **Temizle**: seçtiğin bölümleri siler; "İndirilen veriler" temanın yeniden indirdiği her şeydir
  (fiyatlar, haberler, başarımlar, istek listesi, ekran görüntüsü kopyaları; boyutu yanında yazar).
  Silmeden önce yedek almak isteyip istemediğin sorulur.
- **Her şeyi sıfırla**: temanın bu bilgisayarda sakladığı her şeyi (verdiğin adlar ve tarihler, seçimler,
  indirilen veriler) ve bütün ayarları siler, Steam'i yeniden başlatır; tema ilk kurulum
  hâline döner. Oyunlarına, koleksiyonlarına ve Steam hesabına dokunmaz. Temayı kaldırmadan önce de kullan.

### Tema ve renkler

- **Theme**: Deep Night (yıldızlı, gezegenli mor gece gökyüzü, buzlu cam paneller; yan menü, kütüphane,
  Akış, Başarım İstatistikleri, Kişisel Takvim, İndirmeler, mağaza ve topluluk sayfaları tek gökyüzünde;
  mağaza ve topluluk sayfaları gökyüzünü Steam penceresine göre çizer, yan menüyle birleştiği yerde kaymaz), Oled (gerçek siyah),
  Dark (varsayılan), Light (açık tema).
- **Saate göre değiştir** (BAHADEX Ayarları → Görünüm; varsayılan kapalı): seçtiğin saatler arasında Light (ilk değer
  07:00–19:00), kalan saatlerde Dark, Oled ya da Deep Night. Elle seçtiğin tema bir sonraki değişime kadar kalır. Oyun
  açıkken tema değişmez, oyun kapanınca değişir. Bu bilgisayarda saklanır ve yedeğe girer.
- **Accent Color**: vurgu rengi — Theme Default (her temanın kendi rengi: Deep Night'ta mor, diğerlerinde
  lavanta), hazır renkler (varsayılan: Lavender) ya da Custom. Theme ve Accent Color listelerinde her
  seçeneğin yanında kendi renginde bir nokta. Hazır renklerin üstündeki yazılar en az 4,5:1 karşıtlıkta
  (açık renklerde koyu yazı, ötekilerde beyaz yazı ve bir tık koyu ton).
- Accent Color = Windows: Windows'ta seçtiğin vurgu rengi (Millennium veriyor). Bulunamazsa Lavender kullanılır.
- Accent Color = Custom iken vurgu rengi seçicisi hemen o ayarın altında. Temalar kendi renklerini
  kullanır; ara tonlar bu birkaç renkten türetilir.
- **Font**: Steam penceresinin yazı tipi — Steam (Steam'in kendi Motiva Sans'ı), Inter,
  IBM Plex Sans, Outfit (varsayılan). Steam arayüzünde, Arkadaş Etkinliği'nde ve mağaza oyun sayfalarında (Modern düzende
  bütün sayfa; Classic'te Steam'in Motiva kullandığı yerler) ve Big Picture'da (temanın görünümü açıkken); öteki topluluk
  sayfaları Steam'in kendi fontuyla kalır. Fontlar Motiva'nın ölçülerine ayarlı, düzen kaymaz; fontta olmayan
  harfler (Kiril, Asya alfabeleri, ₺) Motiva'dan gelir. Başlıklar ve büyük sayılar da aynı yazı tipinde.
- **Secret** (Yedekleme ve bakım sayfasının sonunda): ne işe yaradığını kimse bilmiyor (varsayılan kapalı). Yalnız görünüşü değiştirir, hiçbir
  düğmenin işi değişmez.

## Bilinmesi gerekenler

- **Tema hesabına ne yapar, ne yapmaz.** Tema Steam hesabında ve ayarlarında kendiliğinden hiçbir şey
  değiştirmez; hesabı etkileyen her şey senin bir tıklamanla başlar. Temanın kendi düğmeleri şunları doğrudan
  Steam'e iletir: oyunu ya da seçtiğin DLC'leri sepete eklemek, istek listesine eklemek ve çıkarmak, istek listesi
  kategorilerini değiştirmek, önerilerde bir oyunu "ilgilenmiyorum" diye işaretlemek, kütüphane ana sayfasındaki rafı taşımak ve kaldırmak (raf yalnız bir görünüm; oyun ya da koleksiyon silinmez), oyun
  sayfasındaki kartta not yazmak, düzenlemek ve silmek, nota ekran görüntüsü eklemek, adı değişen Steam dışı oyunun notlarını yeni ada taşımak, yedekteki notları geri eklemek (Steam'in kendi Notlar'ı). Takibi bırakmak ve
  bir lisansı kaldırmak Steam'in kendi düğmesi ya da onay penceresiyle olur; kaldırma yalnız Steam'in izin verdiği
  ücretsiz lisanslarda mümkündür. Ödeme her zaman Steam'in kendi sayfasında yapılır.

- Steam'in kullandığı sınıf adları Steam güncellemeleriyle değişebilir; bir güncellemeden sonra
  bazı bölümler eski hâline dönebilir.
- Tema bilgileri Steam'in kendi sunucularından okur (haberler, başarımlar, Atölye,
  eksik çıkış tarihleri, oyunların mağaza durumu, Steam puanı için inceleme sayıları (bir kez, sonra 30 günde bir) — yalnız oyun numaraları gönderilir). Oyun sayfasındaki başarım
  özeti için Steam kimliğin yalnız Steam'in kendi başarım servisine gider (Steam profilinde oyun
  ayrıntıları herkese açık olmalı); istek listesi ve takip edilen oyunlar Steam mağazasından, Steam
  oturumunla okunur. İndirimler sayfasının Etkinlikler sekmesi Steam'in kendi mağaza adreslerinden okur
  (store.steampowered.com: indirim etkinlikleri listesi, etkinlikler ve içindeki oyunlar, düzenleyenin sayfası; senden hiçbir
  bilgi gitmez, hesap bilgisi kullanılmaz). Mağaza sayfasının inceleme paneli yalnız açılınca, Steam'in kendi
  inceleme bölümünün kullandığı mağaza adreslerinden okur (store.steampowered.com: incelemeler, inceleme
  grafiği, takip ettiğin küratörler; Steam oturumunla, yalnız okunarak) ve hiçbir şey saklamaz.
  Kaçırdıkların sayfası oyun listesini, görselleri ve inceleme geçmişini yalnız Steam'den okur (api.steampowered.com,
  store.steampowered.com; oturum bilgisi gönderilmez, yalnız tarih aralığı, oyun numaraları, dil ve ülke). Yoksaydığın oyunlar
  Steam oturumunla mağazadan okunur. Oyunların listeye girdiği gün, gördüklerin ve gizlediklerin yalnız bilgisayarında durur.
  **OpenCritic ve Metacritic notları** (BAHADEX Ayarları → Bağlantılar ve bakım, varsayılan açık) anahtar istemez.
  Metacritic notu Steam'in kendi verisinden gelir; Steam'de yoksa PCGamingWiki'den okunur. OpenCritic notu Wikidata'dan
  gelir, orada yoksa PCGamingWiki'den. Oyun adıyla değil Steam numarasıyla eşleşir. İki siteyi de gönüllüler yazar: not eksik
  ya da biraz eski olabilir; ipucunda kaynağı, Wikidata'da tarihi de yazar. 0-100 dışındaki ve iki notun arası 20 puandan
  çok açılan notlar gösterilmez. Mağazada üstüne geldiğin kartın, listede ekrana gelen satırların ve açtığın oyunun; kütüphanede
  sayfasını açtığın (Big Picture dahil), Oyun kartı Ayrıntılı iken de kapağının üzerinde durduğun oyunun numarası Wikidata'ya,
  eksik notu varsa sayfa adı PCGamingWiki'ye gider (7 gün saklanır, notu olmayan oyun 2 gün). Ayar kapalıyken bu iki siteye
  hiçbir istek gitmez, yalnız Steam'in verdiği Metacritic notu görünür. Mağaza oyun sayfasındaki oyuncu sayısı Steam'in kendi
  sayacından gelir. How Long To Beat süreleri bu bilgisayardaki HLTB for Steam eklentisinden gelir; eklenti, sorulan
  oyunu howlongtobeat.com'da kendisi arar (süreler 14 gün saklanır, eklenti yoksa süre görünmez). Oyun kartı Standart ya da Ayrıntılı iken üzerinde durduğun kapağın oyunu, Oyun içindeyken Ayrıntılı iken oynadığın oyun, Big Picture'da da üzerinde durduğun oyun sorulur. Son güncelleme bilgisi
  api.steamcmd.net'ten (Steam'in herkese açık uygulama bilgisinin kopyası) ve Steam'in duyurularından okunur
  (yalnız oyunun numarası; 4 saat saklanır). Fiyat çevirisi açıkken döviz kurları herkese açık kur
  servislerinden (jsDelivr'deki currency-api; olmazsa frankfurter.dev) okunur; bu isteklerde senden
  hiçbir bilgi gitmez, kur 4 saat saklanır.
  Haberlerdeki YouTube videolarının kapak resmi YouTube'dan (i.ytimg.com) yüklenir; video yalnız tıklayınca açılır.
  Adın, Steam kimliğin ve hesap bilgin Steam dışında hiçbir yere gönderilmez; dışarı giden yalnız yukarıda
  yazılan oyun numaraları ve sayfa adlarıdır. Son okunanlar
  hız için bu bilgisayarda Steam'in tarayıcı deposunda saklanır. Yıllık Özet, yalnızca sayfa açıldığında
  Steam'in kendi istemci servislerinden (`SaleFeature.GetUserYearInReview` ve paylaşılan Bulut ekran görüntüleri için
  `PublishedFile.GetUserFiles`, en çok 5.000 kare yerel `sd-cache`'te artımlı saklanır) yıl verilerini okur;
  harcama analizini sayfadaki düğmeyle açarsan (varsayılan kapalı) Steam oturumun üzerinden
  `store.steampowered.com/account/history/` ve çoklu sepetler için `help.steampowered.com` işlem satırlarını
  yalnızca bu bilgisayarda okur, ödeme yöntemlerini (kart son 4 hane vb.) kesinlikle okumaz ve saklamaz; para birimi
  çevirici seçilirse Fiyat Çevirisi'nin aynı herkese açık kur servislerinden güncel kur okunur.
  Büyük önbellekler (haberler, takvim, Yıllık Özet, Akış ve Akış'ın etkinlikleri, mağaza ve başarım özetleri)
  Steam'in tarayıcısının ayrı veritabanında (IndexedDB, "sd-cache"), koleksiyon yelpaze küçük kapakları ayrı
  `sd-cf-thumbs` veritabanında (en çok 250 kapak), Steam dışı oyunların süreleri `sd-play` veritabanında durur; ayarlar ve senin girdiklerin (Customization,
  seçimlerin) küçük kayıtta kalır ve BAHADEX Ayarları → Bağlantılar ve bakım'dan yönetilebilir.
- Temanın verileri tema klasöründe değil, Steam'in tarayıcı deposunda durur: tema güncellenince ya da
  klasörü silip yeniden kurunca kaybolmaz. Steam'in web tarayıcısı verilerini silmek, Steam'i yeniden
  kurmak ya da başka bilgisayar için BAHADEX Ayarları → Bağlantılar ve bakım'daki dosyayı kullan.
- Kayıtlar ve Ekran Görüntüleri penceresi: buluttaki görüntülerin kart boyutundaki kopyasını Steam'in kendi
  görsel sunucusu verir (images.steamusercontent.com, adrese boyut eklenir; tam boy yerine yaklaşık onda bir).
  Bilgisayardaki görüntülerin kopyaları bu bilgisayarda üretilir ve Steam'in tarayıcı deposunda saklanır
  (görüntü başına ~17 KB; dışarı hiçbir şey gitmez). Silinen görüntülerin kopyaları pencere açılınca silinir.

## Teşekkürler

- **Millennium** (steambrew.app) ve **HLTB for Steam** eklentisi.
- Yazı tipleri: **Inter** (The Inter Project Authors), **IBM Plex Sans** (IBM Corp.), **Outfit**
  (The Outfit Project Authors) — SIL Open Font License 1.1, lisansları `fonts/` klasöründe.

## Lisans

Tema MIT lisanslıdır ([LICENSE](../LICENSE)): kullanabilir, değiştirebilir ve paylaşabilirsin; telif satırının ve lisans
metninin kopyada kalması yeterli. Başkalarına ait parçalar [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md) içinde: yazı tipleri ile
OpenCritic ve Metacritic işaretleri (sahiplerine aittir, MIT kapsamında değildir). Steam'in logosu tema dosyalarında
yoktur, Steam'in kendisinden gösterilir. BAHADEX, Valve ya da Steam'in resmî bir ürünü değildir.
