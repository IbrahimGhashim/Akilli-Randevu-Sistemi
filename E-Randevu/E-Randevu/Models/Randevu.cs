using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace E_Randevu.Models
{
    [Table("Randevular")]
    public class Randevu
    {
        [Key]
        public int RandevuID { get; set; }

        public int DoktorID { get; set; }
        [ForeignKey("DoktorID")]
        public Doktor? Doktor { get; set; }

        public int HastaID { get; set; }
        [ForeignKey("HastaID")]
        public Hasta? Hasta { get; set; }

        public DateTime Tarih { get; set; }
        public string Saat { get; set; }
        public string RandevuTuru { get; set; }
        public string? Notlar { get; set; } 
        public string Durum { get; set; }
    }
}