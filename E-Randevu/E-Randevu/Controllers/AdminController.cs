using Microsoft.AspNetCore.Mvc;
using E_Randevu.Data;
using E_Randevu.Models;
using Microsoft.EntityFrameworkCore;

namespace E_Randevu.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AdminController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AdminController(AppDbContext context)
        {
            _context = context;
        }

        // 1. İSTATİSTİKLER 
        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var doktorSayisi = await _context.Doktorlar.CountAsync();
            var hastaSayisi = await _context.Hastalar.CountAsync();

            // Bugünkü toplam randevu sayısı
            var bugun = DateTime.Today;
            var randevuSayisi = await _context.Randevular
                .Where(r => r.Tarih.Date == bugun)
                .CountAsync();

            return Ok(new { doktor = doktorSayisi, hasta = hastaSayisi, randevu = randevuSayisi });
        }

        // 2. DOKTORLARI LİSTELE
        [HttpGet("doktorlar")]
        public async Task<IActionResult> GetDoktorlar()
        {
            var doktorlar = await _context.Doktorlar.ToListAsync();
            return Ok(doktorlar);
        }

        // 3. YENİ DOKTOR EKLE
        [HttpPost("doktor-ekle")]
        public async Task<IActionResult> DoktorEkle([FromBody] Doktor yeniDoktor)
        {
            // Email kontrolü
            if (await _context.Doktorlar.AnyAsync(d => d.Email == yeniDoktor.Email))
            {
                return BadRequest(new { mesaj = "Bu e-posta adresi zaten bir doktora kayıtlı!" });
            }

            _context.Doktorlar.Add(yeniDoktor);
            await _context.SaveChangesAsync();

            return Ok(new { mesaj = "Doktor sisteme başarıyla eklendi." });
        }

        // 4. DOKTOR SİL
        [HttpDelete("doktor-sil/{id}")]
        public async Task<IActionResult> DoktorSil(int id)
        {
            var doktor = await _context.Doktorlar.FindAsync(id);
            if (doktor == null) return NotFound();

            _context.Doktorlar.Remove(doktor);
            await _context.SaveChangesAsync();
            return Ok(new { mesaj = "Doktor silindi." });
        }

        // 5. TÜM RANDEVULARI LİSTELE (Admin için detaylı tablo)
        [HttpGet("tum-randevular")]
        public async Task<IActionResult> GetTumRandevular()
        {
            var randevular = await _context.Randevular
                .Include(r => r.Hasta)
                .Include(r => r.Doktor)
                .OrderByDescending(r => r.Tarih)
                .Select(r => new {
                    r.RandevuID,
                    r.HastaID,
                    HastaAdi = r.Hasta.Ad + " " + r.Hasta.Soyad,
                    DoktorAdi = r.Doktor.Unvan + " " + r.Doktor.Ad + " " + r.Doktor.Soyad,
                    r.RandevuTuru,
                    r.Tarih,
                    r.Saat,
                    r.Notlar,
                    r.Durum
                }).ToListAsync();

            return Ok(randevular);
        }
    }
}