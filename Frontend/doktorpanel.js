const API_URL = "http://localhost:5035/api";

document.addEventListener("DOMContentLoaded", () => {
    // 1. GÜVENLİK VE KULLANICI KONTROLÜ
    const kullaniciData = localStorage.getItem("kullanici");
    if (!kullaniciData) {
        window.location.href = "giriş.html";
        return;
    }

    const kullanici = JSON.parse(kullaniciData);
    
    if ((kullanici.Rol || kullanici.rol) !== "Doktor") {
        alert("Bu sayfaya erişim yetkiniz yok!");
        window.location.href = "giriş.html";
        return;
    }

    const DOKTOR_ID = kullanici.Id || kullanici.id || kullanici.DoktorID;

    // Başlıktaki Doktor Bilgilerini Güncellemek
    const baslikElement = document.getElementById("doktorBaslikAd");
    if (baslikElement) {
        baslikElement.textContent = `${kullanici.Unvan ||kullanici.unvan|| ""} ${kullanici.Ad ||kullanici.ad || ""} ${kullanici.Soyad || kullanici.soyad ||""}`;
    }

    // --- 2. RANDEVULARI YÜKLE VE SAYAÇLARI HESAPLA ---
    // --- 2. RANDEVULARI YÜKLE VE SAYAÇLARI HESAPLA ---
async function loadRandevular() {
    try {
        const response = await fetch(`${API_URL}/Randevu/doktor-id/${DOKTOR_ID}`);
        
        if (response.ok) {
            let randevular = await response.json(); 
            
            // --- 1. SIRALAMA MANTIĞI ---
            const bugun = new Date();
            bugun.setHours(0, 0, 0, 0); 

            randevular.sort((a, b) => {
                const tarihA = new Date(a.Tarih);
                const tarihB = new Date(b.Tarih);
                const gecmisA = tarihA < bugun;
                const gecmisB = tarihB < bugun;
                if (gecmisA && !gecmisB) return 1;
                if (!gecmisA && gecmisB) return -1;
                return tarihA - tarihB;
            });

            const randevuTablo = document.getElementById("doktorRandevuTablo");
            randevuTablo.innerHTML = "";

            // --- 2. İSTATİSTİK SAYAÇLARI (DÜZELTİLDİ) ---
            let bugunSayaci = 0;
            let bekleyenSayaci = 0;
            let hastaSet = new Set(); 

            // Yerel tarihi YYYY-MM-DD formatında al (UTC farkını ortadan kaldırır)
            const tzOffset = new Date().getTimezoneOffset() * 60000;
            const bugunTarihStr = new Date(Date.now() - tzOffset).toISOString().split('T')[0];

            randevular.forEach(r => {
                const tarihFormat = new Date(r.Tarih).toLocaleDateString("tr-TR");
                const randevuTarihStr = r.Tarih.split('T')[0];

                // Karşılaştırma
                if (randevuTarihStr === bugunTarihStr && r.Durum !== "İptal Edildi") {
                    bugunSayaci++;
                }
                
                if (r.Durum === "Beklemede") {
                    bekleyenSayaci++;
                }
                
                if (r.HastaAdi) {
                    hastaSet.add(r.HastaAdi);
                }

                // Tablo oluşturma
                const tr = document.createElement("tr");
                let durumClass = r.Durum === "Onaylandı" ? "onay" : (r.Durum === "İptal Edildi" ? "iptal" : "bekle");
                
                let islemButonlari = "";
                if (r.Durum === "Beklemede") {
                    islemButonlari = `
                        <div class="status-actions">
                            <button onclick="randevuIslem(${r.RandevuID}, 'onayla')" class="action-btn onay-btn">Onayla</button>
                            <button onclick="randevuIslem(${r.RandevuID}, 'iptal')" class="action-btn iptal-btn">Reddet</button>
                        </div>`;
                } else if (r.Durum === "Onaylandı") {
                    islemButonlari = `
                        <div class="status-actions">
                            <button onclick="randevuIslem(${r.RandevuID}, 'iptal')" class="action-btn iptal-btn">İptal Et</button>
                        </div>`;
                } else {
                    islemButonlari = "-"; 
                }

                tr.innerHTML = `
                    <td>${r.HastaAdi || 'Belirtilmedi'}</td>
                    <td>${tarihFormat}</td>
                    <td>${r.Saat ? r.Saat.substring(0, 5) : '-'}</td>
                    <td>${r.RandevuTuru || 'Genel Muayene'}</td>
                    <td>${r.Notlar || '-'}</td> 
                    <td><span class="durum ${durumClass}">${r.Durum}</span></td>
                    <td>${islemButonlari}</td>
                `;
                randevuTablo.appendChild(tr);
            });

            // Kartları Güncelle
            document.getElementById("hastaSayisi").textContent = hastaSet.size;
            document.getElementById("bugunuRandevu").textContent = bugunSayaci;
            document.getElementById("bekleyenRandevu").textContent = bekleyenSayaci;
        }
    } catch (error) {
        console.error("Hata:", error);
    }
}

    // --- 3. ONAYLA / REDDET FONKSİYONU ---
    window.randevuIslem = async function(id, islem) {
        if (!confirm(`Randevuyu ${islem === 'onayla' ? 'onaylamak' : 'reddetmek'} istediğinize emin misiniz?`)) return;

        try {
            const response = await fetch(`${API_URL}/Randevu/${islem}/${id}`, { method: "PUT" });
            if (response.ok) {
                alert("İşlem başarıyla gerçekleştirildi.");
                loadRandevular(); // Tabloyu ve sayaçları yenile
            }
        } catch (error) {
            alert("İşlem başarısız.");
        }
    };

    // --- 4. ÇIKIŞ YAP ---
    window.logout = function() {
        localStorage.removeItem("kullanici");
        window.location.href = "giriş.html";
    };

    // Sayfa yüklenince verileri çek
    loadRandevular();
});