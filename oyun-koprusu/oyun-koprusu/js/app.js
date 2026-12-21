/* Oyun Köprüsü - uygulama mantığı */
{
  const D = window.OK_DATA, C = window.OK_CHART, esc = C.esc, fmt = C.fmt;
  const $ = id => document.getElementById(id);
  const KEY = "oyunkoprusu.v1";
  const oyunById = Object.fromEntries(D.oyunlar.map(o => [o.id, o]));
  const METRIK = [
    { id: "ekran", ad: "Ekran süresi", birim: "dk/gün", iyi: -1 },
    { id: "adim", ad: "Günlük adım", birim: "adım/gün", iyi: 1 },
    { id: "dikkat", ad: "Dikkat puanı", birim: "puan (0–100)", iyi: 1 },
    { id: "etkilesim", ad: "Akran etkileşimi", birim: "puan (0–20)", iyi: 1 }
  ];
  const RENK = { don: "#9fb3ea", dson: "#2346a8", kon: "#ffd98a", kson: "#e0a100" };

  /* ---------- veri saklama ---------- */
  const bos = () => ({ kayitlar: [], grup: { sayi: 30, onek: "D", bas: "" }, oturumlar: [], olcumler: [], ornekOlcum: false });
  let S;
  try { S = Object.assign(bos(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { S = bos(); }
  const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const uid = () => Math.random().toString(36).slice(2, 9);

  /* ---------- genel yardımcılar ---------- */
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2400); }
  function modalAc(html) { $("mIcerik").innerHTML = html; $("modal").hidden = false; $("mKapat").focus(); }
  function modalKapat() { $("modal").hidden = true; }
  $("mKapat").addEventListener("click", modalKapat);
  $("modal").addEventListener("click", e => { if (e.target.id === "modal") modalKapat(); });
  addEventListener("keydown", e => { if (e.key === "Escape") modalKapat(); });
  const bugun = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const trTarih = s => { if (!s) return ""; const [y, m, d] = s.split("-"); return `${d}.${m}.${y}`; };
  const mekanTip = o => ({ ic: /sınıf|masa|salon/i.test(o.mekan), dis: /açık|bahçe|zemin|çim|toprak|beton|alan/i.test(o.mekan) });
  const kisi = o => o.oyuncu[0] === o.oyuncu[1] ? `${o.oyuncu[0]} kişi` : `${o.oyuncu[0]}–${o.oyuncu[1]} kişi`;

  function disaAktar(baslik, metin, dosya, tip) {
    modalAc(`<h2 id="mBaslik">${esc(baslik)}</h2><textarea id="dxMetin" rows="12" readonly>${esc(metin)}</textarea>
      <div class="row"><button class="btn" id="dxKopya">Kopyala</button><button class="btn line" id="dxIndir">Dosya olarak indir</button></div>`);
    $("dxKopya").onclick = async () => { try { await navigator.clipboard.writeText(metin); toast("Panoya kopyalandı"); } catch (e) { $("dxMetin").select(); toast("Metni seçip kopyalayın"); } };
    $("dxIndir").onclick = () => {
      try { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([metin], { type: tip })); a.download = dosya; document.body.appendChild(a); a.click(); a.remove(); toast("İndirme başlatıldı"); }
      catch (e) { toast("İndirme desteklenmiyor, Kopyala düğmesini kullanın"); }
    };
  }

  /* ---------- yönlendirme ---------- */
  const VIEWS = ["ana", "eslestir", "atlas", "kartlar", "takip", "analiz", "harita"];
  function git() {
    let h = location.hash.slice(1); if (h === "sozlu") h = "atlas";
    const v = VIEWS.includes(h) ? h : "ana";
    VIEWS.forEach(x => $("v-" + x).hidden = x !== v);
    document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + v));
    const r = { ana: renderAna, atlas: renderAtlas, kartlar: renderKartlar, takip: renderTakip, analiz: renderAnaliz, harita: renderHarita }[v];
    if (r) r();
    if (location.hash !== "#sozlu") window.scrollTo(0, 0); else $("sozlu").scrollIntoView();
  }
  addEventListener("hashchange", git);

  /* ---------- ana sayfa ---------- */
  const MODS = [
    ["eslestir", "Eşleştirme motoru", "Dijital oyunda sevdiğin özellikleri seç, sana en uygun geleneksel oyunları bul.", "#2346a8", "M6 16h8M18 16h8M14 10l4 6-4 6"],
    ["atlas", "Oyun atlası", "Kurallar, oynanış ve kuşaktan kuşağa aktarılan hikâyeler.", "#e0a100", "M6 8h8v16H6zM18 8h8v16h-8z"],
    ["kartlar", "Etkinlik kartları", "Süre, malzeme, güvenlik ve kazanımlarla yazdırılabilir kartlar.", "#ff6b57", "M8 6h16v20H8zM12 12h8M12 17h8"],
    ["takip", "8 hafta takip", "Haftalık oyun oturumlarını ve öğrenci katılımını kaydet.", "#2a9d8f", "M6 24V14M12 24V9M18 24V16M24 24V6"],
    ["analiz", "Analiz paneli", "Ön test ve son test verilerini grafiklerle karşılaştır.", "#172f78", "M6 24l6-8 5 4 9-12"],
    ["harita", "Kültür haritası", "Büyüklerden derlenen oyunların bölge ve kuşak dağılımı.", "#c2185b", "M16 4c-5 0-8 4-8 8 0 6 8 14 8 14s8-8 8-14c0-4-3-8-8-8z"]
  ];
  function renderAna() {
    const haftaDolu = D.haftaPlani.filter(h => S.oturumlar.some(o => +o.hafta === h.h)).length;
    $("anaFigs").innerHTML = [
      [D.oyunlar.length, "geleneksel oyun"], [S.kayitlar.length, "sözlü tarih kaydı"],
      [S.oturumlar.length, "oyun oturumu"], [haftaDolu + "/8", "hafta tamamlandı"]
    ].map(([b, s]) => `<div class="fig"><b>${b}</b><span>${s}</span></div>`).join("");
    $("anaMods").innerHTML = MODS.map(([h, t, p, c, d]) => `<a class="mod" href="#${h}"><span class="ic" style="background:${c}"><svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg></span><span><h3>${t}</h3><p>${p}</p></span></a>`).join("");
  }

  /* ---------- eşleştirme ---------- */
  const secTur = new Set(), secOz = new Set();
  function renderSecim() {
    $("turSec").innerHTML = D.turler.map(t => `<button class="chip ${secTur.has(t.id) ? "on" : ""}" data-t="${t.id}" aria-pressed="${secTur.has(t.id)}">${t.ad}<small>${t.aciklama}</small></button>`).join("");
    $("ozSec").innerHTML = Object.entries(D.ozellikler).map(([k, v]) => `<button class="chip ${secOz.has(k) ? "on" : ""}" data-o="${k}" aria-pressed="${secOz.has(k)}">${v}</button>`).join("");
  }
  $("turSec").addEventListener("click", e => {
    const b = e.target.closest("[data-t]"); if (!b) return;
    const t = D.turler.find(x => x.id === b.dataset.t);
    if (secTur.has(t.id)) { secTur.delete(t.id); t.oz.forEach(o => { if (![...secTur].some(id => D.turler.find(x => x.id === id).oz.includes(o))) secOz.delete(o); }); }
    else { secTur.add(t.id); t.oz.forEach(o => secOz.add(o)); }
    renderSecim();
  });
  $("ozSec").addEventListener("click", e => { const b = e.target.closest("[data-o]"); if (!b) return; secOz.has(b.dataset.o) ? secOz.delete(b.dataset.o) : secOz.add(b.dataset.o); renderSecim(); });
  $("eslesSifir").addEventListener("click", () => { secTur.clear(); secOz.clear(); renderSecim(); $("sonuc").innerHTML = ""; });

  function eslestir() {
    if (!secOz.size) { $("sonuc").innerHTML = `<p class="note">Önce bir oyun türü ya da en az bir özellik seçin.</p>`; return; }
    const n = +$("fKisi").value || 0, mk = $("fMekan").value, sMax = +$("fSure").value || 60;
    const oz = [...secOz];
    const list = D.oyunlar.map(o => {
      let puan = oz.reduce((s, k) => s + (o.oz[k] || 0), 0) / (3 * oz.length);
      const uyari = [];
      if (n && (n < o.oyuncu[0] || n > o.oyuncu[1])) { puan *= 0.8; uyari.push(`${kisi(o)} ile oynanır`); }
      if (mk && !mekanTip(o)[mk]) { puan *= 0.85; uyari.push(o.mekan); }
      if (o.sure > sMax) { puan *= 0.9; uyari.push(`yaklaşık ${o.sure} dk sürer`); }
      return { o, puan: Math.round(puan * 100), uyari };
    }).filter(x => x.puan > 0).sort((a, b) => b.puan - a.puan).slice(0, 6);
    const turAd = [...secTur].map(id => D.turler.find(t => t.id === id).ad.toLowerCase());
    $("sonuc").innerHTML = `<h2>Sana önerilen oyunlar</h2>` + list.map((x, i) => {
      const eslesen = oz.filter(k => x.o.oz[k]);
      return `<div class="res"><span class="rank" style="background:${x.o.renk}">${i + 1}</span>
        <div><h3>${esc(x.o.ad)}</h3><p class="muted" style="margin:2px 0 6px">${esc(x.o.ozet)}</p>
        <div class="tags">${Object.keys(x.o.oz).map(k => `<span class="tag ${secOz.has(k) ? "hit" : ""}">${D.ozellikler[k]}</span>`).join("")}</div>
        <p style="margin:8px 0 0;font-size:15px">${turAd.length ? `Sevdiğin ${esc(turAd.join(", "))} oyunlarındaki ` : "Seçtiğin "}<b>${eslesen.map(k => D.ozellikler[k].toLowerCase()).join(", ")}</b> duygusunu bu oyunda da yaşarsın.${x.uyari.length ? ` <span class="muted">Not: ${esc(x.uyari.join("; "))}.</span>` : ""}</p>
        <div class="meter" aria-hidden="true"><i style="width:${x.puan}%"></i></div></div>
        <div class="act"><div class="pct">%${x.puan}</div><button class="btn small" data-oyun="${x.o.id}">Kurallar</button></div></div>`;
    }).join("");
  }
  $("eslesBtn").addEventListener("click", eslestir);
  document.addEventListener("click", e => { const b = e.target.closest("[data-oyun]"); if (b) oyunDetay(b.dataset.oyun); });

  /* ---------- atlas ---------- */
  function oyunDetay(id) {
    const o = oyunById[id]; if (!o) return;
    const kay = S.kayitlar.filter(k => k.oyun === id);
    modalAc(`<div style="background:${o.renk};color:#fff;margin:-24px -24px 16px;padding:24px 24px 18px;border-radius:20px 20px 0 0">
      <span style="font-weight:800;font-size:13px">${D.kategoriler[o.kat]}</span><h2 id="mBaslik" style="margin:4px 0 6px;font-size:34px">${esc(o.ad)}</h2><p style="margin:0">${esc(o.ozet)}</p></div>
      <div class="meta" style="font-size:14px"><span>${kisi(o)}</span><span>${o.sure} dk</span><span>${o.yas} yaş</span><span>${esc(o.mekan)}</span></div>
      <h3>Nasıl oynanır?</h3><ol>${o.kurallar.map(k => `<li>${esc(k)}</li>`).join("")}</ol>
      <h3>Malzemeler</h3><ul>${o.malzeme.map(k => `<li>${esc(k)}</li>`).join("")}</ul>
      <h3>Kuşaktan kuşağa</h3><p>${esc(o.oyku)}</p>
      <h3>Güvenlik</h3><ul>${o.guvenlik.map(k => `<li>${esc(k)}</li>`).join("")}</ul>
      <h3>Kazanımlar</h3><ul>${o.kazanim.map(k => `<li>${esc(k)}</li>`).join("")}</ul>
      <div class="tags">${Object.keys(o.oz).map(k => `<span class="tag">${D.ozellikler[k]}</span>`).join("")}</div>
      ${kay.length ? `<h3>Büyüklerimiz anlatıyor (${kay.length})</h3>${kay.map(k => `<p><b>${esc(k.kod)}</b>${k.yil ? `, ${esc(k.yil)} doğumlu` : ""}${k.il ? `, ${esc(k.il)}` : ""}: ${esc(k.not || k.yerel || "")}</p>`).join("")}` : ""}`);
  }
  function atlasSecenekleri() {
    const katOpt = `<option value="">Tümü</option>` + Object.entries(D.kategoriler).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
    $("aKat").innerHTML = katOpt; $("kartKat").innerHTML = katOpt;
    $("kBolge").innerHTML = `<option value="">Seçin</option>` + D.bolgeler.map(b => `<option value="${b.id}">${b.ad}</option>`).join("");
    $("kOyun").innerHTML = D.oyunlar.map(o => `<option value="${o.id}">${o.ad}</option>`).join("") + `<option value="diger">Diğer (yeni oyun)</option>`;
    $("oOyun").innerHTML = D.oyunlar.map(o => `<option value="${o.id}">${o.ad}</option>`).join("");
    $("oHafta").innerHTML = D.haftaPlani.map(h => `<option value="${h.h}">${h.h}. hafta · ${h.tema}</option>`).join("");
  }
  function renderAtlas() {
    const q = $("aAra").value.trim().toLocaleLowerCase("tr"), k = $("aKat").value;
    const list = D.oyunlar.filter(o => (!k || o.kat === k) && (!q || (o.ad + " " + o.ozet + " " + o.malzeme.join(" ") + " " + Object.keys(o.oz).map(x => D.ozellikler[x]).join(" ")).toLocaleLowerCase("tr").includes(q)));
    $("atlasGrid").innerHTML = list.length ? list.map(o => `<button class="game" data-oyun="${o.id}">
      <div class="top" style="background:${o.renk}"><em>${D.kategoriler[o.kat]}</em><b>${esc(o.ad)}</b></div>
      <div class="body"><p>${esc(o.ozet)}</p><div class="meta"><span>${kisi(o)}</span><span>${o.sure} dk</span><span>${o.yas}</span></div></div></button>`).join("") : `<p class="muted">Aramanıza uygun oyun bulunamadı.</p>`;
    renderKayitlar();
  }
  $("aAra").addEventListener("input", renderAtlas);
  $("aKat").addEventListener("change", renderAtlas);

  function renderKayitlar() {
    const bAd = id => (D.bolgeler.find(b => b.id === id) || {}).ad || "";
    $("kayitList").innerHTML = S.kayitlar.length ? S.kayitlar.slice().reverse().map(k => `<div class="rec">
      <div class="row between"><b>${esc(k.oyun === "diger" ? k.yerel : (oyunById[k.oyun] || {}).ad || k.yerel)}${k.yerel && k.oyun !== "diger" ? ` <span class="muted">(${esc(k.yerel)})</span>` : ""}</b>
      <span class="row">${k.ornek ? `<span class="tag">Örnek</span>` : ""}<button class="link" data-sil-kayit="${k.id}">Sil</button></span></div>
      <div class="meta"><span>${esc(k.kod)}</span>${k.yil ? `<span>${esc(k.yil)} doğumlu</span>` : ""}${k.il ? `<span>${esc(k.il)}</span>` : ""}${k.bolge ? `<span>${esc(bAd(k.bolge))}</span>` : ""}<span>${k.izin ? "İzin alındı" : "İzin bekleniyor"}</span></div>
      ${k.not ? `<p>${esc(k.not)}</p>` : ""}</div>`).join("") : `<p class="muted">Henüz kayıt yok.</p>`;
  }
  $("kayitList").addEventListener("click", e => { const b = e.target.closest("[data-sil-kayit]"); if (!b) return; S.kayitlar = S.kayitlar.filter(k => k.id !== b.dataset.silKayit); kaydet(); renderKayitlar(); toast("Kayıt silindi"); });
  $("kayitForm").addEventListener("submit", e => {
    e.preventDefault();
    const oyun = $("kOyun").value;
    if (oyun === "diger" && !$("kYerel").value.trim()) { toast("Yeni oyunun adını yazın"); $("kYerel").focus(); return; }
    S.kayitlar.push({ id: uid(), kod: $("kKod").value.trim(), yil: $("kYil").value, il: $("kIl").value.trim(), bolge: $("kBolge").value, oyun, yerel: $("kYerel").value.trim(), not: $("kNot").value.trim(), izin: $("kIzin").checked, tarih: bugun() });
    kaydet(); e.target.reset(); renderKayitlar(); toast("Kayıt eklendi");
  });
  $("kOrnek").addEventListener("click", () => {
    const ornek = [
      ["K01", 1952, "Eskişehir", "ic-anadolu", "yedi-kiremit", "Dokuz kiremit", "Kiremit kırıklarını üst üste dizerdik, bez toptan yapardık."],
      ["K02", 1958, "Eskişehir", "ic-anadolu", "seksek", "", "Okul yolunda kaldırıma tebeşirle çizer, akşama kadar oynardık."],
      ["K03", 1961, "Bilecik", "marmara", "mendil-kapmaca", "", "Düğünlerde gençler iki sıra olur, mendili kim kapacak diye herkes izlerdi."],
      ["K04", 1965, "Afyonkarahisar", "ege", "bestas", "Beştaş (dokuzlama)", "Avluda kız kardeşlerimle oynardık, aşamaların her birinin adı vardı."],
      ["K05", 1949, "Konya", "ic-anadolu", "mangala", "", "Toprağa kuyu kazıp çekirdekle oynadığımızı hatırlıyorum."],
      ["K06", 1970, "Trabzon", "karadeniz", "saklambac", "", "Fındık bahçelerinde saklanırdık, sayarken tekerleme söylerdik."],
      ["K07", 1956, "Erzurum", "dogu-anadolu", "dokuz-tas", "Dokuz taş", "Kışın evde dedemle oynardık, tahtayı tahtaya kazımıştı."],
      ["K08", 1974, "Antalya", "akdeniz", "ip-atlama", "", "Uzun iple atlarken mahallenin bütün çocukları sıraya girerdi."],
      ["K09", 1968, "Gaziantep", "guneydogu", "misket", "Bilye", "Bilyelerimizi teneke kutularda saklardık."],
      ["K10", 1980, "Eskişehir", "ic-anadolu", "yakan-top", "", "Teneffüs zili çalınca ilk iş yakan top takımlarını kurardık."],
      ["K11", 1954, "Kütahya", "ege", "topac", "", "Topacı babam tornada yapmıştı, ipini de annem örmüştü."],
      ["K12", 1977, "Eskişehir", "ic-anadolu", "korebe", "", "Bayram ziyaretlerinde kuzenlerle evin salonunda oynardık."],
      ["K13", 1962, "Bursa", "marmara", "ac-kapiyi", "", "Tekerlemeyi hâlâ ezbere biliyorum, torunlarıma da öğrettim."],
      ["K14", 1985, "Sivas", "ic-anadolu", "halat-cekme", "", "Köy şenliklerinde mahalleler arasında yapılırdı."]
    ];
    S.kayitlar = S.kayitlar.filter(k => !k.ornek).concat(ornek.map(([kod, yil, il, bolge, oyun, yerel, not]) => ({ id: uid(), kod, yil: String(yil), il, bolge, oyun, yerel, not, izin: true, ornek: true, tarih: bugun() })));
    kaydet(); renderKayitlar(); toast("Örnek kayıtlar yüklendi");
  });

  /* ---------- kartlar ---------- */
  function renderKartlar() {
    const k = $("kartKat").value;
    $("kartGrid").innerHTML = D.oyunlar.filter(o => !k || o.kat === k).map(o => `<article class="kart" style="--k:${o.renk}">
      <header><span>${D.kategoriler[o.kat]}</span><h3>${esc(o.ad)}</h3></header>
      <div class="kv"><div><small>Süre</small><b>${o.sure} dk</b></div><div><small>Katılımcı</small><b>${o.oyuncu[0] === o.oyuncu[1] ? o.oyuncu[0] : o.oyuncu.join("–")}</b></div><div><small>Yaş</small><b>${o.yas}</b></div></div>
      <section><h4>Malzemeler</h4><ul>${o.malzeme.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>
      <section><h4>Güvenlik</h4><ul>${o.guvenlik.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>
      <section><h4>Kazanımlar</h4><ul>${o.kazanim.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section></article>`).join("");
  }
  $("kartKat").addEventListener("change", renderKartlar);
  $("yazdir").addEventListener("click", () => { try { window.print(); } catch (e) { toast("Tarayıcının yazdır komutunu kullanın (Ctrl+P)"); } });

  /* ---------- 8 hafta takip ---------- */
  const kodlar = () => Array.from({ length: Math.max(1, +S.grup.sayi || 1) }, (_, i) => (S.grup.onek || "D") + String(i + 1).padStart(2, "0"));
  function haftaTarih(h) { if (!S.grup.bas) return ""; const d = new Date(S.grup.bas + "T12:00:00"); d.setDate(d.getDate() + (h - 1) * 7); return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}`; }
  function renderTakip() {
    $("tSayi").value = S.grup.sayi; $("tOnek").value = S.grup.onek; $("tBas").value = S.grup.bas || "";
    if (!$("oTarih").value) $("oTarih").value = bugun();
    const K = kodlar();
    $("oKatilim").innerHTML = K.map(k => `<label><input type="checkbox" value="${k}" checked> ${k}</label>`).join("");
    const top = S.oturumlar.length, dk = S.oturumlar.reduce((s, o) => s + (+o.sure || 0), 0);
    const kat = top ? S.oturumlar.reduce((s, o) => s + o.katilan.length / K.length, 0) / top * 100 : 0;
    const dolu = D.haftaPlani.filter(h => S.oturumlar.some(o => +o.hafta === h.h)).length;
    $("takipFigs").innerHTML = [[top, "oturum"], [fmt(dk, 0), "dakika oyun"], ["%" + fmt(kat, 0), "ortalama katılım"], [dolu + "/8", "hafta tamamlandı"]].map(([b, s]) => `<div class="fig"><b>${b}</b><span>${s}</span></div>`).join("");
    $("weeks").innerHTML = D.haftaPlani.map(h => {
      const os = S.oturumlar.filter(o => +o.hafta === h.h), hdk = os.reduce((s, o) => s + (+o.sure || 0), 0);
      return `<div class="week ${os.length >= 2 ? "done" : ""}"><header><b>${h.h}. hafta</b><span class="t">${haftaTarih(h.h)}</span></header>
        <div class="t">${h.tema}</div><div class="prog"><i style="width:${Math.min(100, os.length / 2 * 100)}%"></i></div>
        <div class="t">${os.length} oturum · ${hdk} dk · Öneri: ${h.oneri.map(id => oyunById[id].ad).join(", ")}</div>
        <ul>${os.map(o => `<li><span>${trTarih(o.tarih)} · ${esc((oyunById[o.oyun] || {}).ad || "")} · ${o.sure} dk · ${o.katilan.length}/${K.length}</span><button data-sil-oturum="${o.id}" aria-label="Oturumu sil">×</button></li>`).join("")}</ul></div>`;
    }).join("");
    $("heat").innerHTML = K.map(k => {
      const r = top ? S.oturumlar.filter(o => o.katilan.includes(k)).length / top : 0;
      const a = 0.12 + r * 0.88;
      return `<div style="background:rgba(35,70,168,${a});color:${r > 0.45 ? "#fff" : "inherit"}" title="${k}: %${Math.round(r * 100)}">${k}<br>%${Math.round(r * 100)}</div>`;
    }).join("");
  }
  $("tKaydet").addEventListener("click", () => { S.grup = { sayi: Math.min(60, Math.max(1, +$("tSayi").value || 1)), onek: $("tOnek").value.trim() || "D", bas: $("tBas").value }; kaydet(); renderTakip(); toast("Grup bilgileri kaydedildi"); });
  $("oHepsi").addEventListener("click", () => document.querySelectorAll("#oKatilim input").forEach(i => i.checked = true));
  $("oHicbiri").addEventListener("click", () => document.querySelectorAll("#oKatilim input").forEach(i => i.checked = false));
  $("oHafta").addEventListener("change", () => { const h = D.haftaPlani.find(x => x.h === +$("oHafta").value); if (h) $("oOyun").value = h.oneri[0]; });
  $("oturumForm").addEventListener("submit", e => {
    e.preventDefault();
    const katilan = [...document.querySelectorAll("#oKatilim input:checked")].map(i => i.value);
    S.oturumlar.push({ id: uid(), hafta: +$("oHafta").value, tarih: $("oTarih").value, oyun: $("oOyun").value, sure: +$("oSure").value || 0, katilan, not: $("oNot").value.trim() });
    kaydet(); $("oNot").value = ""; renderTakip(); toast("Oturum kaydedildi");
  });
  $("weeks").addEventListener("click", e => { const b = e.target.closest("[data-sil-oturum]"); if (!b) return; S.oturumlar = S.oturumlar.filter(o => o.id !== b.dataset.silOturum); kaydet(); renderTakip(); toast("Oturum silindi"); });
  $("tOrnek").addEventListener("click", () => {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    if (!S.grup.bas) S.grup.bas = bugun();
    const K = kodlar(), bas = new Date(S.grup.bas + "T12:00:00");
    S.oturumlar = [];
    D.haftaPlani.forEach(h => h.oneri.slice(0, 2).forEach((oy, i) => {
      const d = new Date(bas); d.setDate(d.getDate() + (h.h - 1) * 7 + i * 2);
      S.oturumlar.push({ id: uid(), hafta: h.h, tarih: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, oyun: oy, sure: 45, katilan: K.filter(() => rnd() < 0.87), not: "Örnek oturum", ornek: true });
    }));
    kaydet(); renderTakip(); toast("Örnek oturumlar yüklendi");
  });

  /* ---------- analiz ---------- */
  let aktifM = "ekran";
  const sayi = v => (v === "" || v == null || isNaN(+v)) ? null : +v;
  function degisim(grup, m) { return S.olcumler.filter(r => r.grup === grup && sayi(r[m + "_on"]) != null && sayi(r[m + "_son"]) != null).map(r => +r[m + "_son"] - +r[m + "_on"]); }
  function seri(grup, m, ek) { return S.olcumler.filter(r => r.grup === grup && sayi(r[m + "_" + ek]) != null).map(r => +r[m + "_" + ek]); }
  function istat(m) {
    const dD = degisim("D", m), dK = degisim("K", m), w = C.welch(dD, dK);
    return { don: C.mean(seri("D", m, "on")), dson: C.mean(seri("D", m, "son")), kon: C.mean(seri("K", m, "on")), kson: C.mean(seri("K", m, "son")), dD, dK, mD: C.mean(dD), mK: C.mean(dK), w };
  }
  const pYaz = p => p == null || isNaN(p) ? "–" : p < 0.001 ? "< 0,001" : fmt(p, 3);
  function renderTabs() {
    $("mTabs").innerHTML = METRIK.map(m => `<button role="tab" aria-selected="${m.id === aktifM}" data-m="${m.id}">${m.ad}</button>`).join("");
  }
  $("mTabs").addEventListener("click", e => { const b = e.target.closest("[data-m]"); if (!b) return; aktifM = b.dataset.m; renderTabs(); renderGrafik(); });
  function renderGrafik() {
    const m = METRIK.find(x => x.id === aktifM), s = istat(m.id);
    $("ornekNot").hidden = !S.ornekOlcum || !S.olcumler.length;
    $("anFigs").innerHTML = [
      [(s.mD > 0 ? "+" : "") + fmt(s.mD), "Deney grubu ortalama değişim"],
      [(s.mK > 0 ? "+" : "") + fmt(s.mK), "Kontrol grubu ortalama değişim"],
      [s.w ? fmt(s.mD - s.mK) : "–", "Gruplar arası fark (" + m.birim + ")"],
      [s.w ? (s.w.p < 0.001 ? "p < 0,001" : "p = " + pYaz(s.w.p)) : "–", s.w ? "Etki büyüklüğü d = " + fmt(s.w.d, 2) : "En az 2'şer ölçüm gerekli"]
    ].map(([b, t]) => `<div class="fig"><b>${b}</b><span>${t}</span></div>`).join("");
    C.bars($("chBar"), [
      { ad: "Deney grubu", seriler: [{ ad: "Ön test", deger: s.don, renk: RENK.don }, { ad: "Son test", deger: s.dson, renk: RENK.dson }] },
      { ad: "Kontrol grubu", seriler: [{ ad: "Ön test", deger: s.kon, renk: RENK.kon }, { ad: "Son test", deger: s.kson, renk: RENK.kson }] }
    ], m.ad + " · " + m.birim + " · açık renk ön test, koyu renk son test");
    C.dots($("chDot"), [{ ad: "Deney grubu", degerler: s.dD, renk: RENK.dson }, { ad: "Kontrol grubu", degerler: s.dK, renk: RENK.kson }]);
    $("anTablo").innerHTML = `<table><thead><tr><th>Ölçüm</th><th>Deney ön</th><th>Deney son</th><th>Deney Δ</th><th>Kontrol ön</th><th>Kontrol son</th><th>Kontrol Δ</th><th>t</th><th>sd</th><th>p</th><th>d</th></tr></thead><tbody>` +
      METRIK.map(x => { const q = istat(x.id); return `<tr><td>${x.ad} <span class="muted">(${x.birim})</span></td><td>${fmt(q.don)}</td><td>${fmt(q.dson)}</td><td><b>${fmt(q.mD)}</b></td><td>${fmt(q.kon)}</td><td>${fmt(q.kson)}</td><td><b>${fmt(q.mK)}</b></td><td>${q.w ? fmt(q.w.t, 2) : "–"}</td><td>${q.w ? fmt(q.w.df, 1) : "–"}</td><td>${q.w ? pYaz(q.w.p) : "–"}</td><td>${q.w ? fmt(q.w.d, 2) : "–"}</td></tr>`; }).join("") +
      `</tbody></table><p class="muted small">Δ: son test − ön test. Gruplar arası karşılaştırma Welch t testi ile değişim puanları üzerinden yapılır; d, Cohen etki büyüklüğüdür. Deney n = ${degisim("D", "ekran").length}, kontrol n = ${degisim("K", "ekran").length}.</p>`;
  }
  const ALANLAR = METRIK.flatMap(m => [m.id + "_on", m.id + "_son"]);
  function renderVeri() {
    $("veriTablo").innerHTML = `<thead><tr><th>Kod</th><th>Grup</th>${METRIK.map(m => `<th>${m.ad} ön</th><th>${m.ad} son</th>`).join("")}<th></th></tr></thead><tbody>` +
      S.olcumler.map((r, i) => `<tr data-i="${i}"><td><input data-f="kod" value="${esc(r.kod)}" aria-label="Kod"></td><td><select data-f="grup" aria-label="Grup"><option value="D" ${r.grup === "D" ? "selected" : ""}>Deney</option><option value="K" ${r.grup === "K" ? "selected" : ""}>Kontrol</option></select></td>` +
        ALANLAR.map(f => `<td><input type="number" step="any" data-f="${f}" value="${r[f] ?? ""}" aria-label="${f}"></td>`).join("") + `<td><button class="del" data-del="${i}" aria-label="Satırı sil">×</button></td></tr>`).join("") + `</tbody>`;
  }
  function renderAnaliz() { renderTabs(); renderVeri(); requestAnimationFrame(renderGrafik); }
  $("veriTablo").addEventListener("input", e => {
    const tr = e.target.closest("tr[data-i]"); if (!tr) return;
    const r = S.olcumler[+tr.dataset.i]; r[e.target.dataset.f] = e.target.value; S.ornekOlcum = false;
    kaydet(); clearTimeout(renderVeri.t); renderVeri.t = setTimeout(renderGrafik, 250);
  });
  $("veriTablo").addEventListener("click", e => { const b = e.target.closest("[data-del]"); if (!b) return; S.olcumler.splice(+b.dataset.del, 1); kaydet(); renderVeri(); renderGrafik(); });
  $("satirEkle").addEventListener("click", () => {
    const n = S.olcumler.filter(r => r.grup === "D").length + 1;
    S.olcumler.push({ kod: "D" + String(n).padStart(2, "0"), grup: "D" }); kaydet(); renderVeri();
    const ins = $("veriTablo").querySelectorAll("tbody tr:last-child input"); if (ins[1]) ins[1].focus();
  });
  $("anTemizle").addEventListener("click", () => {
    modalAc(`<h2 id="mBaslik">Tüm ölçümler silinsin mi?</h2><p>Bu işlem analiz tablosundaki tüm satırları kaldırır. Önce yedek almanız önerilir.</p><div class="row"><button class="btn" id="silEvet" style="background:#d23a2a">Evet, sil</button><button class="btn line" id="silHayir">Vazgeç</button></div>`);
    $("silHayir").onclick = modalKapat;
    $("silEvet").onclick = () => { S.olcumler = []; S.ornekOlcum = false; kaydet(); modalKapat(); renderAnaliz(); toast("Ölçümler silindi"); };
  });
  $("anOrnek").addEventListener("click", () => {
    let seed = 42; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const nrm = () => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const satir = (kod, g, deney) => {
      const e0 = 150 + nrm() * 35, a0 = 6400 + nrm() * 1200, d0 = 62 + nrm() * 10, s0 = 10 + nrm() * 2.5;
      return { kod, grup: g,
        ekran_on: Math.round(e0), ekran_son: Math.round(e0 + (deney ? -38 : -4) + nrm() * 18),
        adim_on: Math.round(a0), adim_son: Math.round(a0 + (deney ? 1450 : 150) + nrm() * 700),
        dikkat_on: Math.round(d0), dikkat_son: Math.round(d0 + (deney ? 6 : 1) + nrm() * 5),
        etkilesim_on: +s0.toFixed(1), etkilesim_son: +(s0 + (deney ? 2.4 : 0.3) + nrm() * 1.4).toFixed(1) };
    };
    S.olcumler = [];
    for (let i = 1; i <= 30; i++) S.olcumler.push(satir("D" + String(i).padStart(2, "0"), "D", true));
    for (let i = 1; i <= 30; i++) S.olcumler.push(satir("K" + String(i).padStart(2, "0"), "K", false));
    S.ornekOlcum = true; kaydet(); renderAnaliz(); toast("Örnek veri yüklendi");
  });
  const CSV_BAS = ["kod", "grup", ...ALANLAR];
  $("csvVer").addEventListener("click", () => disaAktar("CSV dışa aktar", [CSV_BAS.join(";")].concat(S.olcumler.map(r => CSV_BAS.map(f => r[f] ?? "").join(";"))).join("\n"), "olcumler.csv", "text/csv"));
  $("csvAc").addEventListener("click", () => {
    modalAc(`<h2 id="mBaslik">CSV yapıştır</h2><p class="muted">İlk satır başlık olmalı: <code>${CSV_BAS.join(";")}</code>. Grup sütununa D (deney) veya K (kontrol) yazın. Ayraç olarak noktalı virgül, virgül veya sekme kullanılabilir.</p>
      <textarea id="csvMetin" rows="10"></textarea><label>Ya da dosya seçin<input type="file" id="csvDosya" accept=".csv,.txt"></label>
      <div class="row"><button class="btn" id="csvYukle">İçe aktar</button></div>`);
    $("csvDosya").onchange = e => { const f = e.target.files[0]; if (f) f.text().then(t => $("csvMetin").value = t); };
    $("csvYukle").onclick = () => {
      const satirlar = $("csvMetin").value.trim().split(/\r?\n/).filter(Boolean);
      if (satirlar.length < 2) { toast("En az bir veri satırı gerekli"); return; }
      const ay = satirlar[0].includes(";") ? ";" : satirlar[0].includes("\t") ? "\t" : ",";
      const bas = satirlar[0].split(ay).map(x => x.trim().toLowerCase());
      const yeni = satirlar.slice(1).map(l => { const c = l.split(ay), o = {}; bas.forEach((b, i) => o[b] = (c[i] || "").trim().replace(",", ".")); o.grup = /^k/i.test(o.grup) ? "K" : "D"; return o; });
      S.olcumler = yeni; S.ornekOlcum = false; kaydet(); modalKapat(); renderAnaliz(); toast(yeni.length + " satır içe aktarıldı");
    };
  });

  /* ---------- harita ---------- */
  const KUTU = { "marmara": [20, 20, 160, 110], "karadeniz": [190, 10, 470, 85], "ege": [20, 140, 140, 170], "ic-anadolu": [170, 105, 250, 115], "akdeniz": [170, 230, 250, 80], "dogu-anadolu": [430, 105, 250, 115], "guneydogu": [430, 230, 220, 80] };
  let secBolge = "";
  function renderHarita() {
    const say = id => S.kayitlar.filter(k => k.bolge === id).length;
    const max = Math.max(1, ...D.bolgeler.map(b => say(b.id)));
    $("map").innerHTML = D.bolgeler.map(b => {
      const [x, y, w, h] = KUTU[b.id], n = say(b.id), t = n / max;
      const fill = n ? `rgba(35,70,168,${0.25 + t * 0.75})` : "var(--soft)", ink = n && t > 0.4 ? "#fff" : "currentColor";
      return `<g data-b="${b.id}" class="${secBolge === b.id ? "sel" : ""}" tabindex="0" role="button" aria-label="${b.ad}: ${n} kayıt"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${fill}"/>
        <text x="${x + 14}" y="${y + 30}" font-size="19" fill="${ink}">${b.ad}</text><text x="${x + 14}" y="${y + h - 14}" font-size="30" fill="${ink}">${n}</text></g>`;
    }).join("");
    renderBolge();
    const dekad = {}; S.kayitlar.forEach(k => { if (k.yil) { const d = Math.floor(+k.yil / 10) * 10; dekad[d] = (dekad[d] || 0) + 1; } });
    const dk = Object.keys(dekad).sort(); const dm = Math.max(1, ...Object.values(dekad));
    $("kusak").innerHTML = dk.length ? dk.map(d => `<div class="r"><span>${d}'lerde doğanlar</span><div><i style="width:${dekad[d] / dm * 100}%"></i></div><span>${dekad[d]}</span></div>`).join("") : `<p class="muted">Doğum yılı girilmiş kayıt yok.</p>`;
    const oc = {}; S.kayitlar.forEach(k => { const ad = k.oyun === "diger" ? k.yerel : (oyunById[k.oyun] || {}).ad; if (ad) oc[ad] = (oc[ad] || 0) + 1; });
    const ol = Object.entries(oc).sort((a, b) => b[1] - a[1]).slice(0, 8), om = Math.max(1, ...ol.map(x => x[1]));
    $("enCok").innerHTML = ol.length ? ol.map(([a, n]) => `<div class="r"><span>${esc(a)}</span><div><i style="width:${n / om * 100}%;background:var(--red)"></i></div><span>${n}</span></div>`).join("") : `<p class="muted">Henüz kayıt yok. <a href="#sozlu">Sözlü tarih kaydı ekleyin.</a></p>`;
  }
  function renderBolge() {
    const b = D.bolgeler.find(x => x.id === secBolge);
    if (!b) { $("bolgeBaslik").textContent = "Bölge seçin"; $("bolgeList").innerHTML = S.kayitlar.length ? "Haritada bir bölgeye dokunun." : `Henüz kayıt yok. <a href="#sozlu">Sözlü tarih kaydı ekleyin.</a>`; return; }
    const ks = S.kayitlar.filter(k => k.bolge === b.id);
    $("bolgeBaslik").textContent = `${b.ad} (${ks.length} kayıt)`;
    $("bolgeList").innerHTML = ks.length ? ks.map(k => `<div class="rec"><b>${esc(k.oyun === "diger" ? k.yerel : (oyunById[k.oyun] || {}).ad)}</b><div class="meta"><span>${esc(k.kod)}</span>${k.il ? `<span>${esc(k.il)}</span>` : ""}${k.yil ? `<span>${esc(k.yil)}</span>` : ""}</div>${k.not ? `<p>${esc(k.not)}</p>` : ""}</div>`).join("") : "Bu bölgeden henüz kayıt yok.";
  }
  $("map").addEventListener("click", e => { const g = e.target.closest("[data-b]"); if (!g) return; secBolge = g.dataset.b; renderHarita(); });
  $("map").addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { const g = e.target.closest("[data-b]"); if (g) { e.preventDefault(); secBolge = g.dataset.b; renderHarita(); } } });

  /* ---------- yedekleme ---------- */
  $("yedekVer").addEventListener("click", () => disaAktar("Veri yedeği", JSON.stringify(S, null, 1), "oyun-koprusu-yedek.json", "application/json"));
  $("yedekAl").addEventListener("click", () => {
    modalAc(`<h2 id="mBaslik">Yedeği yükle</h2><p class="muted">Daha önce aldığınız yedek dosyasını seçin ya da metnini yapıştırın. Mevcut verilerin yerini alır.</p>
      <label>Yedek dosyası<input type="file" id="ydDosya" accept=".json,.txt"></label><textarea id="ydMetin" rows="8"></textarea>
      <div class="row"><button class="btn" id="ydYukle">Yükle</button></div>`);
    $("ydDosya").onchange = e => { const f = e.target.files[0]; if (f) f.text().then(t => $("ydMetin").value = t); };
    $("ydYukle").onclick = () => { try { S = Object.assign(bos(), JSON.parse($("ydMetin").value)); kaydet(); modalKapat(); git(); toast("Yedek yüklendi"); } catch (e) { toast("Yedek okunamadı"); } };
  });

  /* ---------- başlat ---------- */
  const yeniden = () => { if (!$("v-analiz").hidden) renderGrafik(); };
  const ro = new ResizeObserver(yeniden); ro.observe($("chBar"));
  atlasSecenekleri(); renderSecim(); git();
}
