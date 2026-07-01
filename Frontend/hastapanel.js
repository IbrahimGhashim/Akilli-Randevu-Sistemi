const API_URL = "http://localhost:5035/api";

// --- 1. KULLANICI DOĞRULAMA ---
const kullaniciVerisi = localStorage.getItem("kullanici");
if (!kullaniciVerisi) {
    window.location.href = "giriş.html";
}

const CURRENT_USER = JSON.parse(kullaniciVerisi);
// Backend PascalCase ayarı nedeniyle Id veya id kontrolü yapıyoruz
const CURRENT_USER_ID = CURRENT_USER.Id || CURRENT_USER.id || CURRENT_USER.HastaID; 

document.addEventListener("DOMContentLoaded", () => {
    
    // Elementleri Seç
    const randevuForm = document.getElementById("randevuForm");
    const doktorSecim = document.getElementById("doktorSecim");
    const randevuTarih = document.getElementById("randevuTarih");
    const randevuSaat = document.getElementById("randevuSaat");

    // --- 2. TARİH KISITLAMASI (Bugünden öncesi seçilemez) ---
    const today = new Date().toISOString().split('T')[0];
    if (randevuTarih) {
        randevuTarih.setAttribute("min", today);
    }

    // --- 3. BAŞLANGIÇ YÜKLEMELERİ ---
    loadDoktorListesi();
    loadRandevular();
    kullaniciBilgisiGoster();

    // --- 4. OLAY DİNLEYİCİLERİ ---
    if (randevuTarih && doktorSecim) {
        randevuTarih.addEventListener("change", updateAvailableHours);
        doktorSecim.addEventListener("change", updateAvailableHours);
    }

    // --- 5. DOLU SAATLERİ KONTROL ET ---
    async function updateAvailableHours() {
        const dID = doktorSecim.value;
        const tar = randevuTarih.value;

        // Önce tüm saatleri temizle ve aktif et
        Array.from(randevuSaat.options).forEach(opt => {
            opt.disabled = false;
            opt.style.color = "black";
            opt.textContent = opt.value; 
        });

        if (!dID || !tar) return;

        try {
            const res = await fetch(`${API_URL}/Randevu/dolu-saatler?doktorId=${dID}&tarih=${tar}`);
            if (res.ok) {
                const doluSaatler = await res.json();

                Array.from(randevuSaat.options).forEach(opt => {
                    
                    const isFull = doluSaatler.some(s => s.substring(0, 5) === opt.value.substring(0, 5));

                    if (isFull) {
                        opt.disabled = true; 
                        opt.style.color = "red"; 
                        opt.textContent = opt.value + " (Dolu)"; //
                    }
                });
            }
        } catch (e) { console.error("Saat kontrol hatası:", e); }
    }

    // --- 6. RANDEVU OLUŞTURMA ---
    if (randevuForm) {
        randevuForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const veri = {
                DoktorID: parseInt(doktorSecim.value),
                HastaID: parseInt(CURRENT_USER_ID),
                RandevuTuru: document.getElementById("randevuTuru").value,
                Tarih: randevuTarih.value,
                Saat: randevuSaat.value,
                Notlar: document.getElementById("randevuNot").value || "", 
                Durum: "Beklemede"
            };

            if (isNaN(veri.DoktorID) || isNaN(veri.HastaID)) {
                alert("Doktor veya kullanıcı bilgisi alınamadı!");
                return;
            }

            try {
                const response = await fetch(`${API_URL}/Randevu`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(veri)
                });

                const result = await response.json();
                if (response.ok) {
                    alert("✅ " + result.mesaj);
                    location.reload(); 
                } else {
                    alert("❌ Hata: " + (result.mesaj || "Randevu alınamadı."));
                }
            } catch (error) { alert("Sunucuya ulaşılamıyor."); }
        });
    }
});

// --- 7. FONKSİYONLAR ---

async function loadDoktorListesi() {
    try {
        const response = await fetch(`${API_URL}/Doktor`);
        const doktorlar = await response.json();
        const select = document.getElementById("doktorSecim");
        if (!select) return;
        
        select.innerHTML = '<option value="">-- Hekim Seçiniz --</option>';

        doktorlar.forEach(doc => {
            const option = document.createElement("option");
            option.value = doc.DoktorID; 
            option.textContent = `${doc.Unvan} ${doc.Ad} ${doc.Soyad}`;
            select.appendChild(option);
        });
    } catch (e) { console.error(e); }
}

async function loadRandevular() {
    try {
        const response = await fetch(`${API_URL}/Randevu/hasta/${CURRENT_USER_ID}`);
        if (!response.ok) return;

        let randevular = await response.json();
        const tablo = document.getElementById("hastaRandevuTablo");
        if (!tablo) return;

        // --- YENİ SIRALAMA MANTIĞI BURAYA GELİYOR ---
        const bugun = new Date();
        bugun.setHours(0, 0, 0, 0); // Sadece tarih karşılaştırması için saati sıfırla

        randevular.sort((a, b) => {
            const tarihA = new Date(a.Tarih);
            const tarihB = new Date(b.Tarih);
            
            const gecmisA = tarihA < bugun;
            const gecmisB = tarihB < bugun;

            // Eğer biri geçmiş diğeri gelecekse, gelecek olanı (bugün dahil) üstte tut
            if (gecmisA && !gecmisB) return 1;  // A geçmişse en alta at
            if (!gecmisA && gecmisB) return -1; // B geçmişse A'yı yukarı al

            // Her ikisi de aynı gruptaysa kendi içinde tarihe göre sırala
            return tarihA - tarihB;
        });
        // --- SIRALAMA BİTİŞ ---

        tablo.innerHTML = ""; 

        if (randevular.length === 0) {
            tablo.innerHTML = "<tr><td colspan='7'>Henüz randevunuz yok.</td></tr>";
            return;
        }

        randevular.forEach(r => {
            const tr = document.createElement("tr");
            
            // Tarih ve Saat için null kontrolleri
            const tarihStr = r.Tarih ? new Date(r.Tarih).toLocaleDateString("tr-TR") : "-";
            const saatStr = r.Saat ? r.Saat.substring(0, 5) : "-"; 
            
            let durumClass = r.Durum === "Onaylandı" ? "onay" : (r.Durum === "İptal Edildi" ? "iptal" : "bekle");

            tr.innerHTML = `
                <td>${r.DoktorAdi || "Belirtilmedi"}</td>
                <td>${r.RandevuTuru || "-"}</td> 
                <td>${tarihStr}</td>
                <td>${saatStr}</td>
                <td>${r.Notlar || "-"}</td>
                <td><span class="durum ${durumClass}">${r.Durum}</span></td>
                <td>${r.Durum !== "İptal Edildi" ? `<button class="iptal-btn" onclick="randevuIptal(${r.RandevuID})">İptal Et</button>` : "-"}</td>
            `;
            tablo.appendChild(tr);
        });
    } catch (e) { console.error("Randevu listeleme hatası:", e); }
}

function kullaniciBilgisiGoster() {
    const baslik = document.getElementById("baslikAdSoyad");
    if(baslik) {
        baslik.textContent = (CURRENT_USER.Ad || CURRENT_USER.ad) + " " + (CURRENT_USER.Soyad || CURRENT_USER.soyad);
    }
}

async function randevuIptal(id) {
    if(!confirm("Randevuyu iptal etmek istiyor musunuz?")) return;
    try {
        const res = await fetch(`${API_URL}/Randevu/iptal/${id}`, { method: "PUT" });
        if(res.ok) location.reload();
    } catch(e) { alert("Hata oluştu."); }
}

function logout() {
    if(confirm("Çıkış yapmak istediğinize emin misiniz?")) {
        localStorage.removeItem("kullanici");
        window.location.href = "giriş.html"; 
    }
}