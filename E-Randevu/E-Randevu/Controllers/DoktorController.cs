using Microsoft.AspNetCore.Mvc;
using E_Randevu.Data;
using Microsoft.EntityFrameworkCore;

namespace E_Randevu.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DoktorController : ControllerBase
    {
        private readonly AppDbContext _context;
        public DoktorController(AppDbContext context) { _context = context; }

        [HttpGet]
        public async Task<IActionResult> GetDoktorlar()
        {
            var doktorlar = await _context.Doktorlar
                .Select(d => new {
                    d.DoktorID,
                    d.Ad,
                    d.Soyad,
                    d.Unvan
                }).ToListAsync();
            return Ok(doktorlar);
        }
    }
}