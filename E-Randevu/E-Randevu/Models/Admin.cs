using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace E_Randevu.Models
{
    [Table("Adminler")]
    public class Admin
    {
        [Key]
        public int AdminID { get; set; }
        public string Ad { get; set; }
        public string Soyad { get; set; }

        [MaxLength(11)]
        public string TCKimlikNo { get; set; }
        [MaxLength(11)]
        public string Telefon { get; set; }
        public string Email { get; set; }
        public string Sifre { get; set; }
    }
}