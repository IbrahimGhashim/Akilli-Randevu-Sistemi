const API_URL = "http://localhost:5035/api";

document.addEventListener("DOMContentLoaded", () => {
    // --- ELEMENTLER ---
    const girişSekme = document.getElementById("girişsekme");
    const kayıtSekme = document.getElementById("kayıtsekme");
    const girişFormu = document.getElementById("Girişformu");
    const kayıtFormu = document.getElementById("Kayıtform");
    const sifreSifirlamaFormu = document.getElementById("SifreSifirlamaForm");
    const sifreUnuttumLink = document.getElementById("sifreUnuttumLink");
    const iptalLink = document.getElementById("iptalLink");

    // --- SEKME VE FORM GEÇİŞLERİ ---
    function showGiriş() {
        girişFormu.classList.remove("gizli");
        kayıtFormu.classList.add("gizli");
        sifreSifirlamaFormu.classList.add("gizli");
        girişSekme.classList.add("active");
        kayıtSekme.classList.remove("active");
    }

    function showKayıt() {
        kayıtFormu.classList.remove("gizli");
        girişFormu.classList.add("gizli");
        sifreSifirlamaFormu.classList.add("gizli");
        kayıtSekme.classList.add("active");
        girişSekme.classList.remove("active");
    }

    function showSifreSifirla(e) {
        e.preventDefault();
        sifreSifirlamaFormu.classList.remove("gizli");
        girişFormu.classList.add("gizli");
        kayıtFormu.classList.add("gizli");
    }

    // Event Listeners (Tıklama Olayları)
    girişSekme.addEventListener("click", showGiriş);
    kayıtSekme.addEventListener("click", showKayıt);
    sifreUnuttumLink.addEventListener("click", showSifreSifirla);
    iptalLink.addEventListener("click", (e) => { e.preventDefault(); showGiriş(); });

    // --- 1. GİRİŞ YAPMA FONKSİYONU ---
    girişFormu.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("email").value;
        const sifre = document.getElementById("password").value; // HTML'deki ID 'password'

        try {
            const response = await fetch(`${API_URL}/Auth/giris`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ Email: email, Sifre: sifre })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem("kullanici", JSON.stringify(data));
                // Backend rollerin: Admin, Doctor, Patient (C#'daki isimlere göre)
                if (data.rol === "Admin") window.location.href = "adminpanel.html";
                else if (data.rol === "Doktor") window.location.href = "doktorpanel.html";
                else window.location.href = "hastapanel.html";
            } else {
                alert(data.mesaj || "Giriş başarısız.");
            }
        } catch (error) {
            alert("Backend'e ulaşılamıyor. Lütfen Visual Studio'da projeyi çalıştırın.");
        }
    });

    // --- 2. KAYIT OLMA FONKSİYONU ---
    kayıtFormu.addEventListener("submit", async (e) => {
        e.preventDefault();
        const model = {
            Ad: document.getElementById("isim").value,
            Soyad: document.getElementById("soyad").value,
            TCKimlikNo: document.getElementById("TC").value,
            Telefon: document.getElementById("telefon").value,
            Email: document.getElementById("email2").value,
            Sifre: document.getElementById("password2").value
        };

        try {
            const response = await fetch(`${API_URL}/Auth/kayit`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(model)
            });

            const data = await response.json();
            if (response.ok) {
                alert("Kayıt başarılı! Şimdi giriş yapabilirsiniz.");
                showGiriş();
            } else {
                alert(data.mesaj);
            }
        } catch (error) { alert("Hata oluştu."); }
    });

    // --- 3. ŞİFRE SIFIRLAMA FONKSİYONU ---
    sifreSifirlamaFormu.addEventListener("submit", async (e) => {
        e.preventDefault();
        const model = {
            Email: document.getElementById("resetEmail").value,
            TCKimlikNo: document.getElementById("resetTC").value,
            Telefon: document.getElementById("resetTelefon").value,
            YeniSifre: document.getElementById("resetYeniSifre").value
        };

        try {
            const response = await fetch(`${API_URL}/Auth/sifre-sifirla`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(model)
            });

            const data = await response.json();
            if (response.ok) {
                alert(data.mesaj);
                showGiriş();
            } else {
                alert(data.mesaj);
            }
        } catch (error) { alert("Hata oluştu."); }
    });
});