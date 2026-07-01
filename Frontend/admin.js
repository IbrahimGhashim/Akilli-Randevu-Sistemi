const API_URL = "http://localhost:5035/api";

document.addEventListener("DOMContentLoaded", () => {
    // 1. ADMİN GİRİŞ KONTROLÜ
    const kullaniciData = localStorage.getItem("kullanici");
    if (!kullaniciData) {
        window.location.href = "giriş.html";
        return;
    }
    const kullanici = JSON.parse(kullaniciData);

    // Rol kontrolü 
    if ((kullanici.Rol || kullanici.rol) !== "Admin") {
        alert("Bu sayfaya sadece Yöneticiler girebilir!");
        window.location.href = "giriş.html";
        return;
    }

    // --- ELEMENTLER ---
    const doktorSayisiEl = document.getElementById("doktorSayisi");
    const hastaSayisiEl = document.getElementById("hastaSayısı"); 
    const randevuSayisiEl = document.getElementById("randevuSayisi");
    const doktorList = document.getElementById("doktorlist");
    const randevuTablo = document.getElementById("randevuTablo");
    const doktorForm = document.getElementById("doktorform");

    // --- BAŞLANGIÇ YÜKLEMELERİ ---
    loadStats();
    loadDoktorlar();
    loadTumRandevular();

    // 1. İSTATİSTİKLERİ ÇEK
    async function loadStats() {
        try {
            const res = await fetch(`${API_URL}/Admin/stats`);
            if (res.ok) {
                const data = await res.json();
                doktorSayisiEl.textContent = data.doktor;
                hastaSayisiEl.textContent = data.hasta;
                randevuSayisiEl.textContent = data.randevu;
            }
        } catch (err) { console.error("İstatistik yükleme hatası:", err); }
    }

    // 2. DOKTORLARI LİSTELE
    async function loadDoktorlar() {
        try {
            const res = await fetch(`${API_URL}/Admin/doktorlar`);
            if (res.ok) {
                const doktorlar = await res.json();
                doktorList.innerHTML = "";
                
                doktorlar.forEach(doc => {
                    const item = document.createElement("div");
                    item.className = "doctor-item";
                    item.innerHTML = `
                        <div class="doctor-info">
                            <b>${doc.Unvan || ""} ${doc.Ad} ${doc.Soyad}</b><br>
                            🆔 TC: ${doc.TCKimlikNo}<br>
                            📞 Tel: ${doc.Telefon}<br>
                            📧 E-posta: ${doc.Email}
                        </div>
                        <button class="delete-btn" onclick="doktorSil(${doc.DoktorID})">❌ Sil</button>
                    `;
                    doktorList.appendChild(item);
                });
            }
        } catch (err) { console.error("Doktor listeleme hatası:", err); }
    }

    // 3. YENİ DOKTOR EKLE
    if(doktorForm) {
        doktorForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const adSoyadInput = document.getElementById("docisim").value.trim();
            const isimDizisi = adSoyadInput.split(" ");
            const ad = isimDizisi[0];
            const soyad = isimDizisi.length > 1 ? isimDizisi.slice(1).join(" ") : "Doktor";

            const veri = {
                Ad: ad,
                Soyad: soyad,
                Unvan: document.getElementById("docUnvan").value,
                TCKimlikNo: document.getElementById("docTC").value,
                Telefon: document.getElementById("docTel").value,
                Email: document.getElementById("docEmail").value,
                Sifre: document.getElementById("docPass").value
            };

            try {
                const res = await fetch(`${API_URL}/Admin/doktor-ekle`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(veri)
                });
                const sonuc = await res.json();
                if (res.ok) {
                    alert("✅ " + sonuc.mesaj);
                    doktorForm.reset();
                    loadDoktorlar();
                    loadStats();
                } else {
                    alert("❌ " + (sonuc.mesaj || "Hata oluştu"));
                }
            } catch (err) { alert("Sunucuya bağlanılamadı."); }
        });
    }

    // 4. TÜM RANDEVULARI LİSTELE 
    async function loadTumRandevular() {
        try {
            const res = await fetch(`${API_URL}/Admin/tum-randevular`);
            if (res.ok) {
                let randevular = await res.json();
                
                // --- SIRALAMA YAP: En yakın tarih en üstte ---
                const bugun = new Date();
            bugun.setHours(0, 0, 0, 0); // Karşılaştırma için saati sıfırla

            randevular.sort((a, b) => {
                const tarihA = new Date(a.Tarih);
                const tarihB = new Date(b.Tarih);
                
                // Randevuların geçmiş olup olmadığını kontrol et
                const gecmisA = tarihA < bugun;
                const gecmisB = tarihB < bugun;

                // Mantık: Eğer biri geçmiş diğeri gelecekse, gelecek olanı öne al
                if (gecmisA && !gecmisB) return 1;  // A geçmişse aşağı at
                if (!gecmisA && gecmisB) return -1; // B geçmişse A'yı yukarı al

                // Her ikisi de aynı gruptaysa (ikisi de gelecek veya ikisi de geçmiş)
                // kendi içlerinde tarihe göre kronolojik sırala
                return tarihA - tarihB;
            });

            const randevuTablo = document.getElementById("randevuTablo");
            randevuTablo.innerHTML = "";

                randevular.forEach(r => {
                    const tarih = new Date(r.Tarih).toLocaleDateString("tr-TR");
                    const tr = document.createElement("tr");
                    let durumClass = r.Durum === "Onaylandı" ? "onay" : (r.Durum === "İptal Edildi" ? "iptal" : "bekle");

                    // --- BUTON MANTIĞI: Onay ve İptal Butonları ---
                    let islemler = "";
                    if (r.Durum === "Beklemede") {
                        islemler = `
                            <button class="action-btn onay-btn" onclick="adminIslem(${r.RandevuID}, 'onayla')">Onayla</button>
                            <button class="action-btn iptal-btn" onclick="adminIslem(${r.RandevuID}, 'iptal')">İptal</button>
                        `;
                    } else if (r.Durum === "Onaylandı") {
                        islemler = `
                            <button class="action-btn iptal-btn" onclick="adminIslem(${r.RandevuID}, 'iptal')">İptal Et</button>
                        `;
                    } else {
                        islemler = "-"; // İptal edilmiş randevular için
                    }

                    tr.innerHTML = `
                        <td>${r.HastaAdi}</td>
                        <td>${r.DoktorAdi}</td>
                        <td>${r.RandevuTuru || "Genel"}</td>
                        <td>${tarih}</td>
                        <td>${r.Saat ? r.Saat.substring(0, 5) : "-"}</td>
                        <td>${r.Notlar || "-"}</td>
                        <td><span class="durum ${durumClass}">${r.Durum}</span></td>
                        <td><div class="status-actions">${islemler}</div></td>`;
                    randevuTablo.appendChild(tr);
                });
            }
        } catch (err) { console.error("Randevu listeleme hatası:", err); }
    }

    // 5. ADMIN RANDEVU ONAY/İPTAL İŞLEMİ
    window.adminIslem = async function(id, islem) {
        const mesaj = islem === 'onayla' ? "Randevuyu onaylamak istiyor musunuz?" : "Randevuyu iptal etmek istiyor musunuz?";
        if(!confirm(mesaj)) return;

        const url = islem === 'onayla' ? `${API_URL}/Randevu/onayla/${id}` : `${API_URL}/Randevu/iptal/${id}`;
        
        try {
            const res = await fetch(url, { method: "PUT" });
            if(res.ok) {
                alert("İşlem başarıyla gerçekleştirildi.");
                loadTumRandevular(); // Tabloyu yenile
                loadStats(); // Sayaçları yenile
            } else {
                alert("İşlem başarısız.");
            }
        } catch (err) { console.error("Hata:", err); }
    }

    // 6. DOKTOR SİLME
    window.doktorSil = async function(id) {
        if (!confirm("Bu doktoru silmek istediğinize emin misiniz?")) return;
        try {
            const res = await fetch(`${API_URL}/Admin/doktor-sil/${id}`, { method: "DELETE" });
            if (res.ok) {
                alert("Doktor başarıyla silindi.");
                loadDoktorlar();
                loadStats();
            } else {
                alert("Doktor silinemedi.");
            }
        } catch (err) { console.error("Silme hatası:", err); }
    }
});

// --- ÇIKIŞ YAPMA ---
function logout() {
    if(confirm("Çıkış yapmak istediğinize emin misiniz?")) {
        localStorage.removeItem("kullanici");
        window.location.href = "giriş.html";
    }
}