using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace E_Randevu.Models
{
    [Table("Doktorlar")]
    public class Doktor
    {
        [Key]
        public int DoktorID { get; set; }
        public string Ad { get; set; }
        public string Soyad { get; set; }
        public string Unvan { get; set; }
        [MaxLength(11)]
        public string TCKimlikNo { get; set; }
        [MaxLength(11)]
        public string Telefon { get; set; }
        public string Email { get; set; }
        public string Sifre { get; set; }

        public ICollection<Randevu>? Randevular { get; set; }
    }
}