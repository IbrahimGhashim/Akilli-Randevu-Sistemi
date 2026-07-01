\# Akıllı Randevu Sistemi



Bu proje, diş kliniği için geliştirilmiş web tabanlı bir online randevu ve otomasyon sistemidir. Sistem; admin, doktor ve hasta rolleri üzerinden randevu oluşturma, randevu onaylama, iptal etme ve kullanıcı yönetimi işlemlerini destekler.



\## Kullanılan Teknolojiler



\- C#

\- ASP.NET Core Web API

\- Entity Framework Core

\- SQL Server

\- HTML

\- CSS

\- JavaScript



\## Özellikler



\- Admin, doktor ve hasta giriş sistemi

\- Hasta kayıt sistemi

\- Admin paneli

\- Doktor paneli

\- Hasta paneli

\- Randevu oluşturma

\- Randevu onaylama ve iptal etme

\- Doktor ekleme ve silme

\- SQL Server veritabanı bağlantısı

\- Responsive web arayüzü

## Ekran Görüntüleri

### Giriş Ekranı
![Giriş Ekranı](screenshots/giris.jpeg)

### Kayıt Ekranı
![Kayıt Ekranı](screenshots/kayit.jpeg)

### Şifre Sıfırlama Ekranı
![Şifre Sıfırlama Ekranı](screenshots/sifre-sifirlama.jpeg)

### Admin Paneli
![Admin Paneli](screenshots/admin-panel.jpeg)

### Doktor Paneli
![Doktor Paneli](screenshots/doktor-panel.jpeg)

### Hasta Paneli
![Hasta Paneli](screenshots/hasta-panel.jpeg)

### Randevular Ekranı
![Randevular Ekranı](screenshots/randevular.jpeg)

\## Proje Yapısı



```text

E-Randevu/

├── E-Randevu/

│   ├── Controllers/

│   ├── Data/

│   ├── Migrations/

│   ├── Models/

│   ├── Program.cs

│   └── appsettings.json

│

Frontend/

├── giriş.html

├── adminpanel.html

├── doktorpanel.html

├── hastapanel.html

├── admin.js

├── doktorpanel.js

├── hastapanel.js

└── Logo.png



\## Kurulum



1\. Projeyi bilgisayarınıza indirin.

2\. SQL Server üzerinde `DisKlinikDB` veritabanını oluşturun.

3\. `appsettings.json` içindeki connection string bilgisini kendi SQL Server bilginize göre düzenleyin.

4\. Backend projesini Visual Studio ile çalıştırın.

5\. Frontend klasöründeki HTML dosyalarını tarayıcıda açın.

6\. JavaScript dosyalarındaki API adreslerinin backend adresiyle aynı olduğundan emin olun.



\## API Yapısı



Projede ASP.NET Core Web API kullanılmıştır. Örnek endpoint yapıları:



```text

/api/Auth/giris

/api/Auth/kayit

/api/Admin/doktorlar

/api/Admin/tum-randevular

Geliştirici



İbrahim Ömer Ğaşim

Junior Software Developer

