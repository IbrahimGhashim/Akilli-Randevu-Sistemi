using Microsoft.AspNetCore.Mvc;
using E_Randevu.Data;
using E_Randevu.Models;
using Microsoft.EntityFrameworkCore;

namespace E_Randevu.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class RandevuController : ControllerBase
    {
        private readonly AppDbContext _context;
        public RandevuController(AppDbContext context) { _context = context; }

        // 1. DOKTORUN RANDEVULARINI GETİR (Yakın tarih en üstte)
        [HttpGet("doktor-id/{doktorId}")]
        public async Task<IActionResult> GetDoktorRandevulari(int doktorId)
        {
            var randevular = await _context.Randevular
                .Include(r => r.Hasta)
                .Where(r => r.DoktorID == doktorId)
                .OrderBy(r => r.Tarih) 
                .Select(r => new
                {
                    r.RandevuID,
                    HastaAdi = r.Hasta.Ad + " " + r.Hasta.Soyad,
                    r.Tarih,
                    r.Saat,
                    r.RandevuTuru,
                    r.Notlar,
                    r.Durum
                }).ToListAsync();
            return Ok(randevular);
        }

        // 2. YENİ RANDEVU OLUŞTUR (POST)
        [HttpPost]
        public async Task<IActionResult> RandevuAl([FromBody] Randevu randevu)
        {
            try
            {
                if (randevu.DoktorID <= 0 || randevu.HastaID <= 0)
                    return BadRequest(new { mesaj = "Hatalı doktor veya hasta bilgisi!" });

                randevu.Durum = "Beklemede";
                _context.Randevular.Add(randevu);
                await _context.SaveChangesAsync();
                return Ok(new { mesaj = "Randevunuz başarıyla oluşturuldu." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = "Hata: " + ex.Message });
            }
        }

        // 3. HASTANIN KENDİ RANDEVULARINI GETİR (Yakın tarih en üstte)
        [HttpGet("hasta/{hastaId}")]
        public async Task<IActionResult> GetHastaRandevulari(int hastaId)
        {
            var randevular = await _context.Randevular
                .Include(r => r.Doktor)
                .Where(r => r.HastaID == hastaId)
                .OrderBy(r => r.Tarih) 
                .Select(r => new
                {
                    r.RandevuID,
                    DoktorAdi = r.Doktor.Unvan + " " + r.Doktor.Ad + " " + r.Doktor.Soyad,
                    r.Tarih,
                    r.Saat,
                    r.RandevuTuru,
                    r.Notlar,
                    r.Durum
                }).ToListAsync();
            return Ok(randevular);
        }

        // 4. RANDEVU ONAYLA (PUT)
        [HttpPut("onayla/{id}")]
        public async Task<IActionResult> Onayla(int id)
        {
            var randevu = await _context.Randevular.FindAsync(id);
            if (randevu == null) return NotFound();

            randevu.Durum = "Onaylandı";
            await _context.SaveChangesAsync();
            return Ok(new { mesaj = "Randevu onaylandı." });
        }

        // 5. RANDEVU İPTAL/REDDET (PUT)
        [HttpPut("iptal/{id}")]
        public async Task<IActionResult> Iptal(int id)
        {
            var randevu = await _context.Randevular.FindAsync(id);
            if (randevu == null) return NotFound();

            randevu.Durum = "İptal Edildi";
            await _context.SaveChangesAsync();
            return Ok(new { mesaj = "Randevu iptal edildi." });
        }

        // 6. DOLU SAATLERİ GETİR 
        [HttpGet("dolu-saatler")]
        public async Task<IActionResult> GetDoluSaatler([FromQuery] int doktorId, [FromQuery] string tarih)
        {
            
            if (!DateTime.TryParse(tarih, out DateTime secilenTarih))
            {
                return BadRequest(new { mesaj = "Geçersiz tarih formatı!" });
            }

            // O doktora ve o tarihe ait, iptal edilmemiş randevu saatlerini getir
            var doluSaatler = await _context.Randevular
                .Where(r => r.DoktorID == doktorId &&
                            r.Tarih.Date == secilenTarih.Date &&
                            r.Durum != "İptal Edildi")
                .Select(r => r.Saat)
                .ToListAsync();

            return Ok(doluSaatler);
        }
    }
}