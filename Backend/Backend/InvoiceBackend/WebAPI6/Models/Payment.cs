using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WebAPI6.Models
{
    public class Payment
    {
        [Key]
        [Column("paymentId")]
        public int PaymentId { get; set; }

        [Required]
        [StringLength(30)]
        [Column("invoiceNumber")]
        public string InvoiceNumber { get; set; }

        [Required]
        [Column("amount", TypeName = "decimal(18,2)")]
        public decimal Amount { get; set; }

        [Required]
        [StringLength(20)]
        [Column("paymentType")]
        public string PaymentType { get; set; } = "Payment";

        [Required]
        [Column("paymentDate")]
        public DateTime PaymentDate { get; set; }

        [Column("userID")]
        public int UserID { get; set; }

        [ForeignKey("InvoiceNumber")]
        public Invoice Invoice { get; set; }
    }
}