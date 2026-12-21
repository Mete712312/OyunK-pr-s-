/* Oyun Köprüsü - sabit veri: özellikler, dijital oyun türleri ve geleneksel oyunlar */
window.OK_DATA = (function () {
  const ozellikler = {
    strateji: "Strateji",
    rekabet: "Rekabet",
    hiz: "Hız",
    takim: "Takım çalışması",
    basari: "Başarı duygusu",
    refleks: "Refleks",
    ritim: "Ritim",
    odak: "Dikkat ve odak",
    kesif: "Keşif ve sürpriz",
    nisan: "Nişan ve isabet",
    sosyal: "Sosyal etkileşim",
    hareket: "Yoğun hareket"
  };

  const turler = [
    { id: "aksiyon", ad: "Aksiyon ve refleks", aciklama: "Hızlı karar, kaçış ve anlık tepki isteyen oyunlar", oz: ["hiz", "refleks", "rekabet", "hareket"] },
    { id: "strateji", ad: "Strateji ve akıl", aciklama: "Hamle planlama, rakibi okuma ve sıra tabanlı oyunlar", oz: ["strateji", "odak", "rekabet"] },
    { id: "takim", ad: "Takım tabanlı çevrim içi", aciklama: "Ekip olarak hedefe ulaşılan çok oyunculu oyunlar", oz: ["takim", "rekabet", "sosyal", "strateji"] },
    { id: "ritim", ad: "Ritim ve sonsuz koşu", aciklama: "Zamanlama, tempo ve engel geçme oyunları", oz: ["ritim", "hiz", "basari", "hareket"] },
    { id: "nisan", ad: "Nişancılık ve beceri", aciklama: "İsabet, el-göz koordinasyonu ve puan toplama", oz: ["nisan", "odak", "basari"] },
    { id: "kesif", ad: "Macera ve keşif", aciklama: "Saklanma, arama ve sürprizlerle dolu dünyalar", oz: ["kesif", "strateji", "sosyal"] },
    { id: "bulmaca", ad: "Bulmaca ve zekâ", aciklama: "Örüntü bulma ve sabır gerektiren oyunlar", oz: ["odak", "strateji", "basari"] },
    { id: "spor", ad: "Spor oyunları", aciklama: "Takım sporu ve skor odaklı maçlar", oz: ["takim", "hiz", "rekabet", "hareket"] }
  ];

  const kategoriler = {
    aksiyon: "Aksiyon ve refleks",
    strateji: "Strateji",
    ritim: "Ritim ve parkur",
    takim: "Takım ve rekabet",
    beceri: "Bireysel beceri"
  };

  const oyunlar = [
    {
      id: "yakan-top", ad: "Yakan Top", kat: "aksiyon", renk: "#e8483b",
      oyuncu: [8, 20], sure: 25, mekan: "Açık alan veya spor salonu", malzeme: ["Yumuşak top", "Saha çizgileri için tebeşir veya huni"], yas: "8+",
      oz: { hiz: 3, refleks: 3, takim: 2, rekabet: 3, hareket: 3, sosyal: 2 },
      ozet: "İki takımın topla birbirini 'yakmaya' çalıştığı, kaçış ve yakalama oyunu.",
      kurallar: [
        "Oyuncular iki takıma ayrılır; saha ortadan ikiye bölünür.",
        "Top atan takım, karşı sahadaki oyuncuları belden aşağı hedefleyerek vurmaya çalışır.",
        "Vurulan oyuncu yanar ve rakip sahanın arkasındaki 'esir' bölgesine geçer.",
        "Top havada tutulursa atan oyuncu yanar ya da tutan takım bir esirini kurtarır.",
        "Sahada oyuncusu kalmayan takım turu kaybeder."
      ],
      oyku: "Okul bahçelerinde ve mahalle aralarında kuşaktan kuşağa en çok oynanan top oyunlarından biridir; takım kurma ve sıra bekleme alışkanlığı kazandırır.",
      guvenlik: ["Yalnızca yumuşak top kullanılır.", "Baş ve yüz hedeflenmez.", "Sahada kaygan zemin ve sert köşe bulunmamalıdır."],
      kazanim: ["Çeviklik ve hızlı karar verme", "Takım içi iş birliği", "Kurala uyma ve adil oyun"]
    },
    {
      id: "saklambac", ad: "Saklambaç", kat: "aksiyon", renk: "#f08a24",
      oyuncu: [4, 15], sure: 20, mekan: "Güvenli, sınırları belli bahçe", malzeme: ["Malzeme gerekmez"], yas: "6+",
      oz: { kesif: 3, hiz: 2, refleks: 2, strateji: 2, sosyal: 2, hareket: 2 },
      ozet: "Ebenin saydığı sürede saklanan oyuncuların, ebeye yakalanmadan 'sobe' noktasına ulaşmaya çalıştığı oyun.",
      kurallar: [
        "Ebe seçilir; ebe gözlerini kapatıp 'sobe' noktasında belirlenen sayıya kadar sayar.",
        "Diğer oyuncular oyun alanının sınırları içinde saklanır.",
        "Ebe birini görünce adını söyleyip sobe noktasına koşar ve 'sobe' der.",
        "Saklanan oyuncu ebeden önce sobe noktasına ulaşırsa kendini kurtarır.",
        "İlk yakalanan oyuncu bir sonraki turun ebesi olur."
      ],
      oyku: "Neredeyse her bölgede farklı tekerlemelerle oynanır; sayma tekerlemeleri sözlü kültürün önemli taşıyıcılarındandır.",
      guvenlik: ["Oyun alanı sınırları önceden gösterilir.", "Kilitli, yüksek veya tehlikeli yerlere saklanılmaz.", "Bir yetişkin alanı gözetir."],
      kazanim: ["Mekânsal düşünme", "Sabır ve dikkat", "Sosyal uyum"]
    },
    {
      id: "mangala", ad: "Mangala", kat: "strateji", renk: "#2346a8",
      oyuncu: [2, 2], sure: 20, mekan: "Sınıf, masa", malzeme: ["Mangala tahtası (12 kuyu ve 2 hazine)", "48 taş"], yas: "7+",
      oz: { strateji: 3, odak: 3, rekabet: 2, basari: 2 },
      ozet: "Taşları kuyulara dağıtarak en çok taşı hazineye toplamayı amaçlayan iki kişilik akıl ve strateji oyunu.",
      kurallar: [
        "Her oyuncunun önünde 6 kuyu bulunur ve her kuyuya 4 taş konur.",
        "Oyuncu kendi kuyularından birindeki taşları alır, bir taşı aldığı kuyuya bırakıp kalanları saatin tersi yönünde birer birer dağıtır.",
        "Son taş oyuncunun kendi hazinesine gelirse oyuncu bir kez daha oynar.",
        "Son taş rakibin bir kuyusundaki taş sayısını çift yaparsa o kuyudaki taşlar alınır.",
        "Son taş oyuncunun boş kuyusuna gelir ve karşıdaki kuyuda taş varsa, ikisi birlikte hazineye alınır.",
        "Bir oyuncunun kuyuları boşalınca oyun biter; en çok taşı olan kazanır."
      ],
      oyku: "Kökleri çok eskiye uzanan bir 'kuyu ve taş' oyunudur; okullarda akıl ve zekâ oyunları arasında yeniden yaygınlaşmıştır.",
      guvenlik: ["Küçük taşlar okul öncesi çocukların ağzına alınmamalıdır."],
      kazanim: ["Planlama ve öngörü", "Sayma ve işlem becerisi", "Sabır"]
    },
    {
      id: "uc-tas", ad: "Üç Taş", kat: "strateji", renk: "#3d6fd8",
      oyuncu: [2, 2], sure: 10, mekan: "Sınıf, masa, zemin", malzeme: ["Kâğıda veya yere çizilmiş 3x3 tahta", "Her oyuncuya 3 taş"], yas: "6+",
      oz: { strateji: 3, odak: 2, rekabet: 2, hiz: 1 },
      ozet: "Üç taşını düz bir çizgi üzerinde yan yana getirmeye çalışan iki oyuncunun hızlı strateji oyunu.",
      kurallar: [
        "Oyuncular sırayla birer taşını tahtadaki boş noktalara yerleştirir.",
        "Tüm taşlar yerleştirildikten sonra taşlar çizgi boyunca komşu boş noktaya kaydırılır.",
        "Üç taşını yatay, dikey ya da çapraz bir çizgide ilk dizen oyuncu kazanır."
      ],
      oyku: "Tahtası taş, tebeşir ya da bir dal parçasıyla her yere çizilebildiği için köy meydanlarından okul koridorlarına kadar her yerde oynanmıştır.",
      guvenlik: ["Özel bir risk yoktur."],
      kazanim: ["Örüntü fark etme", "Hamle önceden düşünme"]
    },
    {
      id: "dokuz-tas", ad: "Dokuz Taş", kat: "strateji", renk: "#1d3a8a",
      oyuncu: [2, 2], sure: 25, mekan: "Sınıf, masa", malzeme: ["İç içe üç kareden oluşan tahta", "Her oyuncuya 9 taş"], yas: "8+",
      oz: { strateji: 3, odak: 3, rekabet: 3, basari: 2 },
      ozet: "Taşlarını üçlü diziler hâlinde dizerek rakibin taşlarını alan, derin stratejili iki kişilik oyun.",
      kurallar: [
        "Oyuncular sırayla dokuzar taşını tahtadaki noktalara yerleştirir.",
        "Aynı çizgi üzerinde üç taş dizen oyuncu (değirmen) rakibin bir taşını tahtadan alır.",
        "Taşlar bittiğinde komşu boş noktalara kaydırılarak oyuna devam edilir.",
        "Üç taşı kalan oyuncu taşlarını istediği boş noktaya 'uçurabilir'.",
        "Taşı ikiye düşen ya da hamle yapamayan oyuncu kaybeder."
      ],
      oyku: "Taş zeminlere oyulmuş tahtalarına eski yapılarda bile rastlanan, yüzyıllardır oynanan bir zekâ oyunudur.",
      guvenlik: ["Özel bir risk yoktur."],
      kazanim: ["Stratejik planlama", "Rakibin hamlesini okuma", "Kazanma ve kaybetmeyi yönetme"]
    },
    {
      id: "seksek", ad: "Seksek", kat: "ritim", renk: "#f2b705",
      oyuncu: [1, 6], sure: 15, mekan: "Düz beton veya asfalt zemin", malzeme: ["Tebeşir", "Yassı bir taş"], yas: "6+",
      oz: { ritim: 3, basari: 3, odak: 2, hareket: 2, nisan: 1 },
      ozet: "Yere çizilen numaralı karelere taş atıp tek ve çift ayakla sekerek ilerlenen denge ve ritim oyunu.",
      kurallar: [
        "Yere 1'den 8'e kadar numaralı kareler çizilir.",
        "Oyuncu taşını sıradaki kareye atar; taş çizgiye ya da yanlış kareye düşerse sıra geçer.",
        "Taşın bulunduğu kareye basmadan, tek kareye tek ayak, yan yana karelere çift ayakla sekerek sona kadar gidilir.",
        "Dönüşte eğilip taş alınır ve başlangıca sekerek dönülür.",
        "Tüm kareleri ilk tamamlayan oyuncu kazanır."
      ],
      oyku: "Kaldırımlara tebeşirle çizilen kareleri ile mahalle kültürünün simgelerinden biridir; her bölgede kare düzeni biraz farklıdır.",
      guvenlik: ["Trafikten uzak, düz ve kaymayan bir zemin seçilir.", "Uygun ayakkabı giyilir."],
      kazanim: ["Denge ve koordinasyon", "Sayı ve sıra bilgisi", "Kendi başarısını takip etme"]
    },
    {
      id: "ip-atlama", ad: "İp Atlama", kat: "ritim", renk: "#e8a317",
      oyuncu: [1, 10], sure: 15, mekan: "Açık alan, spor salonu", malzeme: ["Kısa veya uzun atlama ipi"], yas: "6+",
      oz: { ritim: 3, hareket: 3, basari: 2, sosyal: 2, odak: 1 },
      ozet: "Tek başına ya da iki kişinin çevirdiği uzun ipe tekerlemeler eşliğinde girip atlanan ritim oyunu.",
      kurallar: [
        "Uzun ip iki kişi tarafından çevrilir, diğerleri sırayla ipe girer.",
        "Tekerleme bitene kadar ipe takılmadan atlayan oyuncu puan kazanır.",
        "İpe takılan oyuncu ipi çevirenlerden biriyle yer değiştirir.",
        "Tek kişilik ipte süre veya ardışık atlama sayısı rekor olarak tutulabilir."
      ],
      oyku: "Atlarken söylenen tekerlemeler bölgeden bölgeye değişir ve büyüklerle yapılan görüşmelerde en çok hatırlanan ögelerdendir.",
      guvenlik: ["İp çevirenler ipi boyun hizasının üstüne kaldırmaz.", "Ara verme ve su içme molası planlanır."],
      kazanim: ["Kondisyon ve ritim duygusu", "Sıra bekleme", "Ortak tempo yakalama"]
    },
    {
      id: "mendil-kapmaca", ad: "Mendil Kapmaca", kat: "takim", renk: "#c2185b",
      oyuncu: [10, 20], sure: 20, mekan: "Açık alan veya spor salonu", malzeme: ["Bir mendil veya bez parçası"], yas: "7+",
      oz: { hiz: 3, refleks: 3, takim: 3, rekabet: 3, strateji: 1, hareket: 3 },
      ozet: "Numaraları söylenen iki rakibin ortadaki mendili kapıp kendi takımına kaçmaya çalıştığı hız oyunu.",
      kurallar: [
        "İki takım karşılıklı sıralanır ve oyunculara aynı numaralar verilir.",
        "Ortada bir oyun yöneticisi mendili tutar ve bir numara söyler.",
        "O numaradaki iki oyuncu mendili kapmak için koşar.",
        "Mendili kapan oyuncu rakibine dokunulmadan takımına dönerse takımı puan alır.",
        "Mendili alan oyuncuya dokunulursa puan rakip takıma geçer."
      ],
      oyku: "Okul bahçelerinde ve köy düğünlerinde gençlerin sıkça oynadığı, seyircisiyle birlikte heyecan yaratan bir takım oyunudur.",
      guvenlik: ["Çarpışmayı önlemek için koşu mesafesi yeterli tutulur.", "Dokunma hafif ve omuzdan yapılır."],
      kazanim: ["Reaksiyon hızı", "Takım ruhu", "Strateji ve aldatma becerisi"]
    },
    {
      id: "yedi-kiremit", ad: "Yedi Kiremit", kat: "takim", renk: "#8e24aa",
      oyuncu: [6, 14], sure: 25, mekan: "Açık alan", malzeme: ["7 yassı taş veya karton blok", "Yumuşak top"], yas: "8+",
      oz: { takim: 3, nisan: 2, hiz: 2, strateji: 2, rekabet: 3, hareket: 2 },
      ozet: "Üst üste dizilen taşları topla yıkan takımın, rakibe yakalanmadan kuleyi yeniden dikmeye çalıştığı oyun.",
      kurallar: [
        "Yedi yassı taş üst üste dizilerek kule yapılır.",
        "Atış yapan takım belli bir mesafeden topla kuleyi yıkmaya çalışır.",
        "Kule yıkılınca atış yapan takım taşları yeniden dizmeye, diğer takım ise onları topla vurmaya çalışır.",
        "Kuleyi vurulmadan yeniden dizen takım puan kazanır."
      ],
      oyku: "Bölgeye göre 'dokuz kiremit' ya da 'yedi taş' adlarıyla da bilinir; kiremit parçalarıyla oynandığı için adını buradan alır.",
      guvenlik: ["Kiremit yerine kırılmayan karton blok veya yumuşak malzeme kullanılır.", "Top yumuşak olmalıdır."],
      kazanim: ["İsabet ve koordinasyon", "Takım stratejisi", "Hızlı rol değişimi"]
    },
    {
      id: "kosebent", ad: "Köşe Kapmaca", kat: "takim", renk: "#d81b60",
      oyuncu: [5, 5], sure: 15, mekan: "Dört köşeli alan, sınıf, bahçe", malzeme: ["Köşeleri belirlemek için tebeşir veya huni"], yas: "6+",
      oz: { hiz: 3, refleks: 3, strateji: 1, sosyal: 2, hareket: 2 },
      ozet: "Dört köşedeki oyuncuların yer değiştirirken ortadaki ebenin boş köşeyi kapmaya çalıştığı hız oyunu.",
      kurallar: [
        "Dört oyuncu köşelere, ebe ortaya geçer.",
        "Köşedeki oyuncular göz işaretiyle anlaşarak yer değiştirir.",
        "Ebe boşalan köşeyi kaparsa köşesiz kalan oyuncu ebe olur."
      ],
      oyku: "Az malzeme ve küçük alanla oynanabildiği için teneffüs aralarında en sık tercih edilen oyunlardandır.",
      guvenlik: ["Köşeler duvar kenarına çok yakın seçilmez."],
      kazanim: ["Göz iletişimi", "Hızlı karar", "Fırsat kollama"]
    },
    {
      id: "halat-cekme", ad: "Halat Çekme", kat: "takim", renk: "#6a1b9a",
      oyuncu: [8, 20], sure: 10, mekan: "Çim veya yumuşak zemin", malzeme: ["Kalın halat", "Orta çizgi için bant veya tebeşir"], yas: "8+",
      oz: { takim: 3, rekabet: 3, hareket: 3, ritim: 1 },
      ozet: "İki takımın halatın iki ucundan çekerek orta işareti kendi tarafına geçirmeye çalıştığı güç ve uyum oyunu.",
      kurallar: [
        "Takımlar halatın iki ucuna eşit sayıda yerleşir.",
        "Başlama işaretiyle iki takım halatı kendi tarafına çeker.",
        "Halatın ortasındaki işareti kendi çizgisine geçiren takım kazanır."
      ],
      oyku: "Bayramlarda, şenliklerde ve okul spor günlerinde topluluğun birlikte katıldığı bir yarışma olarak sürdürülür.",
      guvenlik: ["Halat ele ve bileğe dolanmaz.", "Takımların toplam gücü dengelenir.", "Yumuşak zemin tercih edilir."],
      kazanim: ["Ortak ritim", "Dayanışma", "Kas gücü"]
    },
    {
      id: "bestas", ad: "Beştaş", kat: "beceri", renk: "#00897b",
      oyuncu: [1, 4], sure: 15, mekan: "Sınıf, masa veya zemin", malzeme: ["Beş küçük, yuvarlak taş"], yas: "7+",
      oz: { odak: 3, basari: 3, refleks: 2, nisan: 1 },
      ozet: "Havaya atılan bir taş yere düşmeden yerdeki taşları toplamaya dayanan el becerisi oyunu.",
      kurallar: [
        "Beş taş yere atılır; bir taş seçilip havaya fırlatılır.",
        "Taş havadayken yerdeki taşlardan biri alınır ve düşen taş aynı elle yakalanır (birler).",
        "Sonraki aşamalarda taşlar ikişer, üçer ve dörder alınır.",
        "Taşı düşüren oyuncunun sırası rakibe geçer; aşamaları ilk bitiren kazanır."
      ],
      oyku: "Özellikle kız çocuklarının bahçe ve avlu oyunu olarak bilinir; aşama adları yöreden yöreye değişir.",
      guvenlik: ["Taşlar keskin kenarlı olmamalıdır."],
      kazanim: ["El-göz koordinasyonu", "İnce motor beceri", "Seviye atlama motivasyonu"]
    },
    {
      id: "misket", ad: "Misket", kat: "beceri", renk: "#26a69a",
      oyuncu: [2, 6], sure: 20, mekan: "Toprak veya düz zemin", malzeme: ["Cam veya ahşap misketler", "Çizilmiş daire ya da küçük çukur"], yas: "7+",
      oz: { nisan: 3, odak: 3, strateji: 1, rekabet: 2, basari: 2 },
      ozet: "Misketleri parmakla fırlatarak rakip misketlere isabet ettirmeye ya da çukura sokmaya dayalı nişan oyunu.",
      kurallar: [
        "Yere bir daire çizilir; her oyuncu daireye eşit sayıda misket koyar.",
        "Belirlenen çizgiden sırayla atış yapılır.",
        "Atılan misketle daire dışına çıkarılan misketler puan olarak sayılır.",
        "Okulda oynanırken misketler sonunda sahiplerine geri verilir."
      ],
      oyku: "Renkli misket koleksiyonları ve özel atış teknikleri kuşaklar boyu çocukların gurur kaynağı olmuştur.",
      guvenlik: ["Küçük yaş grubunda yutma riskine dikkat edilir.", "Misketler ağza alınmaz."],
      kazanim: ["İsabet ve odak", "Mesafe ve kuvvet tahmini", "Kurallı rekabet"]
    },
    {
      id: "korebe", ad: "Körebe", kat: "aksiyon", renk: "#ef6c00",
      oyuncu: [5, 15], sure: 15, mekan: "Engelsiz, yumuşak zeminli alan", malzeme: ["Göz bağı"], yas: "6+",
      oz: { kesif: 3, sosyal: 3, refleks: 2, odak: 2, hareket: 1 },
      ozet: "Gözleri bağlı ebenin sesleri takip ederek arkadaşlarını yakalayıp tanımaya çalıştığı oyun.",
      kurallar: [
        "Ebenin gözleri bağlanır ve birkaç kez kendi etrafında döndürülür.",
        "Diğer oyuncular alan içinde dolaşır, ebeye seslenir.",
        "Ebe yakaladığı kişiyi dokunarak tanımaya çalışır.",
        "Doğru tahmin edilen oyuncu yeni ebe olur."
      ],
      oyku: "Kalabalık aile buluşmalarında ve kış akşamlarında evlerin içinde bile oynanan, kahkaha dolu bir oyundur.",
      guvenlik: ["Alan engelsiz olmalı ve bir gözetmen ebeyi takip etmelidir.", "Ebe çok hızlı döndürülmez."],
      kazanim: ["İşitsel dikkat", "Güven ve empati", "Arkadaşlarını tanıma"]
    },
    {
      id: "topac", ad: "Topaç", kat: "beceri", renk: "#00796b",
      oyuncu: [1, 6], sure: 15, mekan: "Düz, sert zemin", malzeme: ["Ahşap topaç", "Topaç ipi"], yas: "8+",
      oz: { basari: 3, odak: 3, nisan: 1, rekabet: 2 },
      ozet: "İpe sarılan topacın fırlatılarak en uzun süre döndürülmeye çalışıldığı beceri oyunu.",
      kurallar: [
        "İp topacın etrafına sıkıca sarılır.",
        "Topaç bilek hareketiyle yere fırlatılır ve ip geri çekilir.",
        "En uzun süre dönen topacın sahibi kazanır; düello biçiminde de oynanabilir."
      ],
      oyku: "Ustaların ahşaptan oyduğu topaçlar pazar yerlerinde satılır, her çocuğun kendine özgü atış tekniği olurdu.",
      guvenlik: ["Atış yaparken çevrede kimse olmamalıdır."],
      kazanim: ["Sabır ve tekrar yoluyla ustalaşma", "Bilek ve parmak becerisi"]
    },
    {
      id: "ac-kapiyi", ad: "Aç Kapıyı Bezirgânbaşı", kat: "ritim", renk: "#fbc02d",
      oyuncu: [8, 20], sure: 15, mekan: "Bahçe veya salon", malzeme: ["Malzeme gerekmez"], yas: "6+",
      oz: { ritim: 2, sosyal: 3, takim: 2, kesif: 1 },
      ozet: "Kol kola köprü kuran iki oyuncunun altından tekerlemeyle geçen kafilenin, son geçeni yakalayıp takımlara ayrıldığı oyun.",
      kurallar: [
        "İki oyuncu ellerini birleştirip köprü yapar ve gizlice birer taraf adı seçer.",
        "Diğerleri sıra hâlinde tekerleme söyleyerek köprünün altından geçer.",
        "Tekerleme bitince köprünün altındaki oyuncu yakalanır ve taraf seçer.",
        "Herkes taraf seçtikten sonra iki takım halat çekme gibi birbirini çeker."
      ],
      oyku: "Tekerlemesi neredeyse herkesçe bilinen, büyükanne ve büyükbabaların torunlarıyla hemen oynayabildiği ortak bir kültür ögesidir.",
      guvenlik: ["Son çekme aşamasında kollar zorlanmaz."],
      kazanim: ["Ritim ve sözlü kültür", "Grup aidiyeti", "Seçim yapma"]
    }
  ];

  const bolgeler = [
    { id: "marmara", ad: "Marmara" },
    { id: "ege", ad: "Ege" },
    { id: "akdeniz", ad: "Akdeniz" },
    { id: "ic-anadolu", ad: "İç Anadolu" },
    { id: "karadeniz", ad: "Karadeniz" },
    { id: "dogu-anadolu", ad: "Doğu Anadolu" },
    { id: "guneydogu", ad: "Güneydoğu Anadolu" }
  ];

  const haftaPlani = [
    { h: 1, tema: "Tanışma ve takım oyunları", oneri: ["mendil-kapmaca", "ac-kapiyi"] },
    { h: 2, tema: "Aksiyon ve refleks", oneri: ["yakan-top", "kosebent"] },
    { h: 3, tema: "Strateji günü", oneri: ["mangala", "uc-tas"] },
    { h: 4, tema: "Ritim ve parkur", oneri: ["seksek", "ip-atlama"] },
    { h: 5, tema: "Beceri atölyesi", oneri: ["bestas", "misket", "topac"] },
    { h: 6, tema: "Keşif ve saklanma", oneri: ["saklambac", "korebe"] },
    { h: 7, tema: "Takım turnuvası", oneri: ["yedi-kiremit", "halat-cekme"] },
    { h: 8, tema: "Öğrenci seçimi ve şenlik", oneri: ["dokuz-tas", "yakan-top"] }
  ];

  return { ozellikler, turler, kategoriler, oyunlar, bolgeler, haftaPlani };
})();
