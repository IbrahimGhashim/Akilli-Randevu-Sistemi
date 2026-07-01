using Microsoft.AspNetCore.Mvc;
using E_Randevu.Data;
using E_Randevu.Models;
using Microsoft.EntityFrameworkCore;

namespace E_Randevu.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AuthController(AppDbContext context)
        {
            _context = context;
        }

        // --- 1. GİRİŞ YAPMA (giris) ---
        [HttpPost("giris")]
        public async Task<IActionResult> Giris([FromBody] LoginModel model)
        {
            // Önce Admin mi?
            var admin = await _context.Adminler
                .FirstOrDefaultAsync(a => a.Email == model.Email && a.Sifre == model.Sifre);
            if (admin != null)
                return Ok(new {
                    rol = "Admin",
                    id = admin.AdminID,
                    ad = admin.Ad,
                    soyad = admin.Soyad
                });

            // Doktor mu?
            var doktor = await _context.Doktorlar
                .FirstOrDefaultAsync(d => d.Email == model.Email && d.Sifre == model.Sifre);
            if (doktor != null)
                return Ok(new {
                    rol = "Doktor",
                    id = doktor.DoktorID,
                    ad = doktor.Ad,
                    soyad = doktor.Soyad,
                    unvan = doktor.Unvan
                });

            // Hasta mı?
            var hasta = await _context.Hastalar
                .FirstOrDefaultAsync(h => h.Email == model.Email && h.Sifre == model.Sifre);
            if (hasta != null)
                return Ok(new {
                    rol = "Hasta",
                    id = hasta.HastaID,
                    ad = hasta.Ad,
                    soyad = hasta.Soyad
                });

            return BadRequest(new {
                mesaj = "E-posta veya şifre hatalı!" 
            });
        }

        // --- 2. KAYIT OLMA (kayit) ---
        [HttpPost("kayit")]
        public async Task<IActionResult> Kayit([FromBody] Hasta model)
        {
            // Email kontrolü
            if (await _context.Hastalar.AnyAsync(h => h.Email == model.Email))
                return BadRequest(new {
                    mesaj = "Bu e-posta adresi zaten kullanımda."
                });

            _context.Hastalar.Add(model);
            await _context.SaveChangesAsync();
            return Ok(new { 
                mesaj = "Kayıt başarıyla oluşturuldu." 
            });
        }

        // --- 3. ŞİFRE SIFIRLAMA (sifre-sifirla) ---
        [HttpPost("sifre-sifirla")]
        public async Task<IActionResult> SifreSifirla([FromBody] ResetPasswordModel model)
        {
            // Hastayı doğrula: Email, TC ve Telefon uyuşmalı
            var hasta = await _context.Hastalar
                .FirstOrDefaultAsync(h => h.Email == model.Email &&
                                         h.TCKimlikNo == model.TCKimlikNo &&
                                         h.Telefon == model.Telefon);

            if (hasta == null)
                return BadRequest(new {
                    mesaj = "Bilgileriniz eşleşmedi. Lütfen kontrol edin."
                });

            // Şifreyi güncelle
            hasta.Sifre = model.YeniSifre;
            await _context.SaveChangesAsync();

            return Ok(new { 
                mesaj = "Şifreniz başarıyla güncellendi." 
            });
        }
    }

    // --- YARDIMCI MODELLER ---
    public class LoginModel
    {
        public string Email { get; set; }
        public string Sifre { get; set; }
    }

    public class ResetPasswordModel
    {
        public string Email { get; set; }
        public string TCKimlikNo { get; set; }
        public string Telefon { get; set; }
        public string YeniSifre { get; set; }
    }
}