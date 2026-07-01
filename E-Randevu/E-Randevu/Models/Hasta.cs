using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace E_Randevu.Models
{
    [Table("Hastalar")]
    public class Hasta
    {
        [Key]
        public int HastaID { get; set; }
        public string Ad { get; set; }
        public string Soyad { get; set; }
        [MaxLength(11)]
        public string TCKimlikNo { get; set; }
        [MaxLength(11)]
        public string Telefon { get; set; }
        public string Email { get; set; }
        public string Sifre { get; set; }

        public ICollection<Randevu>? Randevular { get; set; }
    }
}