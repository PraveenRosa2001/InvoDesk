namespace WebAPI6.Models
{
    // Response එකට - invoice එකක payment instance එකක්
    public class PaymentDto
    {
        public int PaymentId { get; set; }
        public string InvoiceNumber { get; set; }
        public decimal Amount { get; set; }
        public string PaymentType { get; set; }
        public DateTime PaymentDate { get; set; }
        public int UserID { get; set; }
    }

    // Request එකට - ඉතුරු මුදල settle කරන්න
    public class PaymentRequest
    {
        public decimal Amount { get; set; }
        public int UserID { get; set; }
        public DateTime? PaymentDate { get; set; }
    }

    // History page එකේ KPI cards තුනට
    public class InvoiceSummaryDto
    {
        public int TotalInvoices { get; set; }
        public int PendingInvoices { get; set; }
        public decimal TotalInvoiced { get; set; }
        public decimal TotalCollected { get; set; }
        public decimal OutstandingBalance { get; set; }
    }
}