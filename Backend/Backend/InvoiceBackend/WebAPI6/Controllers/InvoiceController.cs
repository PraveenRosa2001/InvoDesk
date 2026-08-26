

//using Azure.Core;
//using Microsoft.AspNetCore.Mvc;
//using Microsoft.EntityFrameworkCore;
//using System.Collections.Generic;
//using System.Linq;
//using System.Threading.Tasks;
//using WebAPI6.Models;

//namespace WebAPI6.Controllers
//{
//    [Route("api/[controller]")]
//    [ApiController]
//    public class InvoiceController : ControllerBase
//    {
//        private readonly WebAPI6Context _context;

//        public InvoiceController(WebAPI6Context context)
//        {
//            _context = context;
//        }

//        //[HttpGet]
//        //public async Task<ActionResult<IEnumerable<Invoice>>> GetInvoices()
//        //{
//        //    return await _context.Invoice.Include(i => i.User).Include(i => i.Company).Include(i => i.Client).ToListAsync();
//        //}


//        [HttpGet]
//        public async Task<ActionResult<IEnumerable<Invoice>>> GetInvoices()
//        {
//            var result = await _context.Invoice
//                .Select(i => new
//                {
//                    i.InvoiceNumber,
//                    i.BaseInvoiceNumber,
//                    i.Date,
//                    i.Total,
//                    User = i.User != null ? new { i.User.UserID, i.User.UserName } : null,
//                    Company = i.Company != null ? new { i.Company.CompanyID, i.Company.CompanyName } : null,
//                    Client = i.Client != null ? new { i.Client.clientId, i.Client.clientName } : null
//                })
//                .ToListAsync();

//            return Ok(result);
//        }

//        [HttpGet("Company/{companyId}")]
//        public async Task<ActionResult<IEnumerable<Invoice>>> GetInvoicesByCompany(int companyId)
//        {
//            var invoice = await _context.Invoice
//                                         .Where(i => i.CompanyID == companyId)
//                                         .Include(i => i.Client)  // Include Client data in the response
//                                         .ToListAsync();

//            if (invoice == null)
//            {
//                return NotFound();
//            }

//            return invoice;
//        }

//        [HttpGet("All")]
//        public async Task<ActionResult<Invoice>> GetInvoice(string id)
//        {
//            var invoice = await _context.Invoice.Include(i => i.User)
//                                                .Include(i => i.Company)
//                                                .Include(i => i.Client)  // Include Client data
//                                                .FirstOrDefaultAsync(i => i.InvoiceNumber == id);

//            if (invoice == null)
//            {
//                return NotFound();
//            }

//            return invoice;
//        }

//        [HttpGet("{invoiceNumber}")]
//        public async Task<ActionResult<InvoiceDto>> GetInvoiceByNumber(string invoiceNumber)
//        {
//            var invoice = await _context.Invoice
//                .Include(i => i.Items)
//                .Include(i => i.Company)
//                .Include(i => i.Client)  // Include Client data
//                .FirstOrDefaultAsync(i => i.InvoiceNumber == invoiceNumber);

//            if (invoice == null)
//            {
//                return NotFound();
//            }
//            else
//            {
//                var invoiceDto = new InvoiceDto
//                {
//                    InvoiceNumber = invoice.InvoiceNumber,
//                    UserID = invoice.UserID,
//                    CompanyID = invoice.CompanyID,
//                    Total = invoice.Total,
//                    Date = invoice.Date,
//                    ClientName = invoice.Client.clientName,  // Use Client's name
//                    MobileNumber = invoice.Client.PhoneNumber,  // Use Client's phone number
//                    Tax = invoice.Tax,
//                    Discount = invoice.Discount,
//                    CompanyName = invoice.Company.CompanyName,
//                    CompanyAddress = invoice.Company.CompanyAddress,
//                    PaidAmount = invoice.PaidAmount,
//                    AdvanceAmount = invoice.AdvanceAmount,
//                    RemainingBalance = invoice.RemainingBalance,
//                    Items = invoice.Items.Select(item => new InvoiceItemData
//                    {
//                        InvoiceNumber = item.InvoiceNumber,
//                        ProductName = item.ProductName,
//                        UnitPrice = item.UnitPrice,
//                        Quantity = (decimal)item.Quantity
//                    }).ToList()
//                };
//                return invoiceDto;
//            }



//        }

//        //[HttpGet("{invoiceNumber}")]
//        //public async Task<ActionResult<InvoiceDto>> GetInvoiceByNumber(string invoiceNumber)
//        //{
//        //    var invoice = await _context.Invoice
//        //        .Include(i => i.Items)
//        //        .Include(i => i.Company)
//        //        .Include(i => i.Client)
//        //        .Include(i => i.User) // Include User if needed
//        //        .FirstOrDefaultAsync(i => i.InvoiceNumber == invoiceNumber);

//        //    if (invoice.InvoiceNumber == null)
//        //    {
//        //        return NotFound();
//        //    }

//        //    var result = new
//        //    {
//        //        invoice.InvoiceNumber,
//        //        invoice.BaseInvoiceNumber,
//        //        invoice.Date,
//        //        invoice.Total,
//        //        invoice.Tax,
//        //        invoice.Discount,
//        //        invoice.PaidAmount,
//        //        invoice.AdvanceAmount,
//        //        invoice.RemainingBalance,
//        //        User = invoice.User != null ? new
//        //        {
//        //            invoice.User.UserID,
//        //            invoice.User.UserName
//        //        } : null,
//        //        Company = invoice.Company != null ? new
//        //        {
//        //            invoice.Company.CompanyID,
//        //            invoice.Company.CompanyName,
//        //            invoice.Company.CompanyAddress
//        //        } : null,
//        //        Client = invoice.Client != null ? new
//        //        {
//        //            invoice.Client.clientId,
//        //            invoice.Client.clientName,
//        //            invoice.Client.PhoneNumber
//        //        } : null,
//        //        Items = invoice.Items.Select(item => new
//        //        {
//        //            item.InvoiceNumber,
//        //            item.ProductName,
//        //            item.UnitPrice,
//        //            item.Quantity
//        //        }).ToList()
//        //    };

//        //    return Ok(result);
//        //}




//        /*[HttpPost]
//        public async Task<IActionResult> PostInvoice([FromBody] InvoiceData invoiceData)


//        {
//            if (!ModelState.IsValid)
//            {
//                return BadRequest(ModelState);
//            }



//            var existingClient = await _context.Client
//                .FirstOrDefaultAsync(c => c.PhoneNumber == invoiceData.MobileNumber);

//            if (existingClient == null)
//            {
//                existingClient = new Client
//                {
//                    clientName = invoiceData.ClientName,
//                    PhoneNumber = invoiceData.MobileNumber,
//                };

//                _context.Client.Add(existingClient);
//                await _context.SaveChangesAsync();
//            }



//            // Use the base of the invoice number and handle suffix
//            string baseInvoiceNumber = invoiceData.InvoiceNumber;
//            string newInvoiceNumber = baseInvoiceNumber;
//            int suffix = 1;

//            // Check if an invoice with the base number exists and append a suffix if needed
//            while (await _context.Invoice.AnyAsync(i => i.InvoiceNumber == newInvoiceNumber))
//            {
//                newInvoiceNumber = $"{baseInvoiceNumber}-{suffix}";
//                suffix++;
//            }

//            // Find or create a BaseInvoiceNumberId
//            var existingBaseInvoice = await _context.Invoice
//                .FirstOrDefaultAsync(i => i.BaseInvoiceNumber == baseInvoiceNumber);

//            int baseInvoiceNumberId;
//            if (existingBaseInvoice != null)
//            {
//                baseInvoiceNumberId = existingBaseInvoice.BaseInvoiceNumberId;
//            }
//            else
//            {
//                // Find the maximum existing BaseInvoiceNumberId and increment it
//                int maxBaseInvoiceNumberId = await _context.Invoice
//                    .MaxAsync(i => (int?)i.BaseInvoiceNumberId) ?? 0;

//                baseInvoiceNumberId = maxBaseInvoiceNumberId + 1;
//            }

//            var invoice = new Invoice
//            {
//                InvoiceNumber = newInvoiceNumber, // Use the unique invoice number
//                BaseInvoiceNumber = baseInvoiceNumber, // Store the base invoice number for grouping
//                BaseInvoiceNumberId = baseInvoiceNumberId, // Assign the common ID for the base number
//                UserID = invoiceData.UserID,
//                CompanyID = invoiceData.CompanyID,
//                Total = invoiceData.Total, // Original total
//                Date = invoiceData.Date,
//                ClientId = existingClient.clientId,
//                Tax = invoiceData.Tax,
//                Discount = invoiceData.Discount,
//                PaidAmount = invoiceData.PaidAmount,  // Add the paid amount in the invoice
//                AdvanceAmount = invoiceData.AdvanceAmount,  // Add the advance amount
//                                                            // Calculate the remaining balance considering the advance and paid amount
//                RemainingBalance = invoiceData.Total - invoiceData.AdvanceAmount - invoiceData.PaidAmount,
//                PendingStatus = "Pending"
//            };

//            _context.Invoice.Add(invoice);
//            await _context.SaveChangesAsync();

//            foreach (var item in invoiceData.Items)
//            {
//                var invoiceItem = new InvoiceItem
//                {
//                    InvoiceNumber = invoice.InvoiceNumber,
//                    ProductName = item.ProductName,
//                    UnitPrice = item.UnitPrice,
//                    Quantity = item.Quantity
//                };

//                _context.InvoiceItem.Add(invoiceItem);
//            }

//            await _context.SaveChangesAsync();

//            await UpdatePendingInvoices(invoice.BaseInvoiceNumberId);


//            return Ok(invoice);
//        }

//        [HttpPost]
//        public async Task<IActionResult> PostInvoice([FromBody] InvoiceData invoiceData)
//        {
//            if (!ModelState.IsValid)
//            {
//                return BadRequest(ModelState);
//            }

//            var existingClient = await _context.Client
//                .FirstOrDefaultAsync(c => c.PhoneNumber == invoiceData.MobileNumber);

//            if (existingClient == null)
//            {
//                existingClient = new Client
//                {
//                    clientName = invoiceData.ClientName,
//                    PhoneNumber = invoiceData.MobileNumber,
//                };

//                _context.Client.Add(existingClient);
//                await _context.SaveChangesAsync();
//            }


//            // Extract the base invoice number by removing any suffix after the last '-'
//            string baseInvoiceNumber = invoiceData.InvoiceNumber;
//            if (baseInvoiceNumber.Contains("-"))
//            {
//                baseInvoiceNumber = baseInvoiceNumber.Substring(0, baseInvoiceNumber.LastIndexOf("-"));
//            }

//            string newInvoiceNumber = baseInvoiceNumber;
//            int suffix = 1;

//            // Ensure the invoice number is unique by appending a suffix
//            while (await _context.Invoice.AnyAsync(i => i.InvoiceNumber == newInvoiceNumber))
//            {
//                newInvoiceNumber = $"{baseInvoiceNumber}-{suffix}";
//                suffix++;
//            }


//            // Find or create a BaseInvoiceNumberId
//            var existingBaseInvoice = await _context.Invoice
//                .FirstOrDefaultAsync(i => i.BaseInvoiceNumber == baseInvoiceNumber);

//            int baseInvoiceNumberId;
//            if (existingBaseInvoice != null)
//            {
//                baseInvoiceNumberId = existingBaseInvoice.BaseInvoiceNumberId;
//            }
//            else
//            {
//                int maxBaseInvoiceNumberId = await _context.Invoice
//                    .MaxAsync(i => (int?)i.BaseInvoiceNumberId) ?? 0;

//                baseInvoiceNumberId = maxBaseInvoiceNumberId + 1;
//            }

//            var invoice = new Invoice
//            {
//                InvoiceNumber = newInvoiceNumber, // Unique invoice number
//                BaseInvoiceNumber = baseInvoiceNumber, // Clean base invoice number for grouping
//                BaseInvoiceNumberId = baseInvoiceNumberId, // Assign common ID for the base number
//                UserID = invoiceData.UserID,
//                CompanyID = invoiceData.CompanyID,
//                Total = invoiceData.Total,
//                Date = invoiceData.Date,
//                ClientId = existingClient.clientId,
//                Tax = invoiceData.Tax,
//                Discount = invoiceData.Discount,
//                PaidAmount = invoiceData.PaidAmount,
//                AdvanceAmount = invoiceData.AdvanceAmount,
//                RemainingBalance = invoiceData.Total - invoiceData.AdvanceAmount - invoiceData.PaidAmount,
//                PendingStatus = "Pending"
//            };

//            _context.Invoice.Add(invoice);
//            await _context.SaveChangesAsync();



//            foreach (var item in invoiceData.Items)
//            {
//                var invoiceItem = new InvoiceItem
//                {
//                    InvoiceNumber = invoice.InvoiceNumber,
//                    ProductName = item.ProductName,
//                    UnitPrice = item.UnitPrice,
//                    Quantity = item.Quantity
//                };

//                _context.InvoiceItem.Add(invoiceItem);
//            }

//            await _context.SaveChangesAsync();
//            await UpdatePendingInvoices(invoice.BaseInvoiceNumberId);

//            return Ok(invoice);
//        }

//        [HttpGet("Group/{baseInvoiceNumber}")]
//        public async Task<ActionResult<IEnumerable<Invoice>>> GetInvoicesByGroup(string baseInvoiceNumber)
//        {
//            var invoices = await _context.Invoice
//                .Where(i => i.BaseInvoiceNumber == baseInvoiceNumber)
//                .ToListAsync();

//            if (!invoices.Any())
//            {
//                return NotFound();
//            }

//            return Ok(invoices);
//        }



//        private async Task UpdatePendingInvoices(int baseInvoiceNumberId)
//        {
//            // Get all invoices for the same BaseInvoiceNumberId where PendingStatus is "Pending"
//            var pendingInvoices = await _context.Invoice
//                .Where(i => i.BaseInvoiceNumberId == baseInvoiceNumberId && i.PendingStatus == "Pending")
//                .ToListAsync();

//            // Check if any invoice in the group has a RemainingBalance <= 0
//            bool anyInvoicePaid = pendingInvoices.Any(i => i.RemainingBalance <= 0);

//            // If any invoice has RemainingBalance <= 0, mark all invoices in this group as Complete
//            if (anyInvoicePaid)
//            {
//                foreach (var invoice in pendingInvoices)
//                {
//                    invoice.PendingStatus = "Complete";  // Mark invoice as complete
//                }
//            }

//            // Save the changes to the database
//            await _context.SaveChangesAsync();
//        }





//        private async Task UpdatePendingInvoices(int baseInvoiceNumberId)
//        {
//            var invoices = await _context.Invoice
//                .Where(i => i.BaseInvoiceNumberId == baseInvoiceNumberId)
//                .OrderBy(i => i.Date)
//                .ToListAsync();

//            decimal remaining = 0;

//            foreach (var invoice in invoices)
//            {
//                // Update remaining balance using the last invoice's remaining balance minus paid amount
//                invoice.RemainingBalance = remaining - invoice.PaidAmount;

//                // Ensure the remaining balance doesn't go negative
//                remaining = invoice.RemainingBalance;

//                // Update the pending status
//                invoice.PendingStatus = invoice.RemainingBalance <= 0 ? "Complete" : "Pending";
//            }

//            await _context.SaveChangesAsync();
//        }
//*/



//        /*    [HttpPost]
//            public async Task<IActionResult> PostInvoice([FromBody] InvoiceData invoiceData)


//            {
//                if (!ModelState.IsValid)
//                {
//                    return BadRequest(ModelState);
//                }



//                var existingClient = await _context.Client
//                    .FirstOrDefaultAsync(c => c.PhoneNumber == invoiceData.MobileNumber);

//                if (existingClient == null)
//                {
//                    existingClient = new Client
//                    {
//                        clientName = invoiceData.ClientName,
//                        PhoneNumber = invoiceData.MobileNumber,
//                    };

//                    _context.Client.Add(existingClient);
//                    await _context.SaveChangesAsync();
//                }



//                // Use the base of the invoice number and handle suffix
//                string baseInvoiceNumber = invoiceData.InvoiceNumber;
//                string newInvoiceNumber = baseInvoiceNumber;
//                int suffix = 1;

//                // Check if an invoice with the base number exists and append a suffix if needed
//                while (await _context.Invoice.AnyAsync(i => i.InvoiceNumber == newInvoiceNumber))
//                {
//                    newInvoiceNumber = $"{baseInvoiceNumber}-{suffix}";
//                    suffix++;
//                }

//                // Find or create a BaseInvoiceNumberId
//                var existingBaseInvoice = await _context.Invoice
//                    .FirstOrDefaultAsync(i => i.BaseInvoiceNumber == baseInvoiceNumber);

//                int baseInvoiceNumberId;
//                if (existingBaseInvoice != null)
//                {
//                    baseInvoiceNumberId = existingBaseInvoice.BaseInvoiceNumberId;
//                }
//                else
//                {
//                    // Find the maximum existing BaseInvoiceNumberId and increment it
//                    int maxBaseInvoiceNumberId = await _context.Invoice
//                        .MaxAsync(i => (int?)i.BaseInvoiceNumberId) ?? 0;

//                    baseInvoiceNumberId = maxBaseInvoiceNumberId + 1;
//                }

//                var invoice = new Invoice
//                {
//                    InvoiceNumber = newInvoiceNumber, // Use the unique invoice number
//                    BaseInvoiceNumber = baseInvoiceNumber, // Store the base invoice number for grouping
//                    BaseInvoiceNumberId = baseInvoiceNumberId, // Assign the common ID for the base number
//                    UserID = invoiceData.UserID,
//                    CompanyID = invoiceData.CompanyID,
//                    Total = invoiceData.Total, // Original total
//                    Date = invoiceData.Date,
//                    ClientId = existingClient.clientId,
//                    Tax = invoiceData.Tax,
//                    Discount = invoiceData.Discount,
//                    PaidAmount = invoiceData.PaidAmount,  // Add the paid amount in the invoice
//                    AdvanceAmount = invoiceData.AdvanceAmount,  // Add the advance amount
//                                                                // Calculate the remaining balance considering the advance and paid amount
//                    RemainingBalance = invoiceData.Total - invoiceData.AdvanceAmount - invoiceData.PaidAmount,
//                    PendingStatus = "Pending"
//                };

//                _context.Invoice.Add(invoice);
//                await _context.SaveChangesAsync();

//                foreach (var item in invoiceData.Items)
//                {
//                    var invoiceItem = new InvoiceItem
//                    {
//                        InvoiceNumber = invoice.InvoiceNumber,
//                        ProductName = item.ProductName,
//                        UnitPrice = item.UnitPrice,
//                        Quantity = item.Quantity
//                    };

//                    _context.InvoiceItem.Add(invoiceItem);
//                }

//                await _context.SaveChangesAsync();

//                await UpdatePendingInvoices(invoice.BaseInvoiceNumberId);


//                return Ok(invoice);
//            }*/

//        //[HttpPost]
//        //public async Task<IActionResult> PostInvoice([FromBody] InvoiceData invoiceData)
//        //{
//        //    if (!ModelState.IsValid)
//        //    {
//        //        return BadRequest(ModelState);
//        //    }

//        //    /*  var existingClient = await _context.Client
//        //          .FirstOrDefaultAsync(c => c.PhoneNumber == invoiceData.MobileNumber);

//        //      if (existingClient == null)
//        //      {
//        //          existingClient = new Client
//        //          {
//        //              clientName = invoiceData.ClientName,
//        //              PhoneNumber = invoiceData.MobileNumber,
//        //          };

//        //          _context.Client.Add(existingClient);
//        //          await _context.SaveChangesAsync();
//        //      }*/

//        //    var existingClient = await _context.Client
//        //       .FirstOrDefaultAsync(c => c.PhoneNumber == invoiceData.MobileNumber);

//        //    if (existingClient == null)
//        //    {
//        //        existingClient = new Client
//        //        {
//        //            clientName = invoiceData.ClientName,
//        //            PhoneNumber = invoiceData.MobileNumber,
//        //        };

//        //        _context.Client.Add(existingClient);
//        //        await _context.SaveChangesAsync();
//        //    }


//        //    // Extract the base invoice number by removing any suffix after the last '-'
//        //    string baseInvoiceNumber = invoiceData.InvoiceNumber;
//        //    if (baseInvoiceNumber.Contains("-"))
//        //    {
//        //        baseInvoiceNumber = baseInvoiceNumber.Substring(0, baseInvoiceNumber.LastIndexOf("-"));
//        //    }

//        //    string newInvoiceNumber = baseInvoiceNumber;
//        //    int suffix = 1;

//        //    // Ensure the invoice number is unique by appending a suffix
//        //    while (await _context.Invoice.AnyAsync(i => i.InvoiceNumber == newInvoiceNumber))
//        //    {
//        //        newInvoiceNumber = $"{baseInvoiceNumber}-{suffix}";
//        //        suffix++;
//        //    }


//        //    // Find or create a BaseInvoiceNumberId
//        //    var existingBaseInvoice = await _context.Invoice
//        //        .FirstOrDefaultAsync(i => i.BaseInvoiceNumber == baseInvoiceNumber);

//        //    int baseInvoiceNumberId;
//        //    if (existingBaseInvoice != null)
//        //    {
//        //        baseInvoiceNumberId = existingBaseInvoice.BaseInvoiceNumberId;
//        //    }
//        //    else
//        //    {
//        //        int maxBaseInvoiceNumberId = await _context.Invoice
//        //            .MaxAsync(i => (int?)i.BaseInvoiceNumberId) ?? 0;

//        //        baseInvoiceNumberId = maxBaseInvoiceNumberId + 1;
//        //    }

//        //    // Get the latest invoice for the same BaseInvoiceNumberId
//        //    var lastInvoice = await _context.Invoice
//        //        .Where(i => i.BaseInvoiceNumberId == baseInvoiceNumberId)
//        //        .OrderByDescending(i => i.Date)
//        //        .FirstOrDefaultAsync();

//        //    decimal remainingBalance;

//        //    if (lastInvoice == null)
//        //    {
//        //        // First invoice: Total - Advance - Paid
//        //        remainingBalance = invoiceData.Total - invoiceData.AdvanceAmount - invoiceData.PaidAmount;
//        //    }
//        //    else
//        //    {
//        //        // Subsequent payments: Previous Remaining Balance - New Paid Amount
//        //        remainingBalance = lastInvoice.RemainingBalance - invoiceData.PaidAmount;
//        //    }

//        //    // Ensure the remaining balance is not negative
//        //    remainingBalance = Math.Max(remainingBalance, 0);

//        //    var invoice = new Invoice
//        //    {
//        //        InvoiceNumber = newInvoiceNumber,
//        //        BaseInvoiceNumber = baseInvoiceNumber,
//        //        BaseInvoiceNumberId = baseInvoiceNumberId,
//        //        UserID = invoiceData.UserID,
//        //        CompanyID = invoiceData.CompanyID,
//        //        Total = invoiceData.Total,
//        //        Date = invoiceData.Date,
//        //        ClientId = existingClient.clientId,
//        //        Tax = invoiceData.Tax,
//        //        Discount = invoiceData.Discount,
//        //        PaidAmount = invoiceData.PaidAmount,
//        //        AdvanceAmount = invoiceData.AdvanceAmount,
//        //        RemainingBalance = remainingBalance,
//        //        PendingStatus = remainingBalance <= 0 ? "Complete" : "Pending"
//        //    };


//        //    _context.Invoice.Add(invoice);
//        //    await _context.SaveChangesAsync();



//        //    foreach (var item in invoiceData.Items)
//        //    {
//        //        var invoiceItem = new InvoiceItem
//        //        {
//        //            InvoiceNumber = invoice.InvoiceNumber,
//        //            ProductName = item.ProductName,
//        //            UnitPrice = item.UnitPrice,
//        //            Quantity = item.Quantity
//        //        };

//        //        _context.InvoiceItem.Add(invoiceItem);
//        //    }

//        //    await _context.SaveChangesAsync();
//        //    await UpdatePendingInvoices(invoice.BaseInvoiceNumberId);

//        //    return Ok(invoice);
//        //}


//        [HttpPost]
//        public async Task<IActionResult> PostInvoice([FromBody] InvoiceData invoiceData)
//        {
//            if (!ModelState.IsValid)
//            {
//                return BadRequest(ModelState);
//            }

//            //var existingClient = await _context.Client
//            //   .FirstOrDefaultAsync(c => c.PhoneNumber == invoiceData.MobileNumber);

//            //check the client enter same mobile number with diiferet names then it takes as different persions, without out this the above condition used.
//            var existingClient = await _context.Client
//                         .FirstOrDefaultAsync(c => c.PhoneNumber == invoiceData.MobileNumber
//                         && c.clientName == invoiceData.ClientName);
//            if (existingClient == null)
//            {
//                existingClient = new Client
//                {
//                    clientName = invoiceData.ClientName,
//                    PhoneNumber = invoiceData.MobileNumber,
//                };

//                _context.Client.Add(existingClient);
//                await _context.SaveChangesAsync();
//            }

//            string baseInvoiceNumber = invoiceData.InvoiceNumber;
//            if (baseInvoiceNumber.Contains("-"))
//            {
//                baseInvoiceNumber = baseInvoiceNumber.Substring(0, baseInvoiceNumber.LastIndexOf("-"));
//            }

//            string newInvoiceNumber = baseInvoiceNumber;
//            int suffix = 1;

//            while (await _context.Invoice.AnyAsync(i => i.InvoiceNumber == newInvoiceNumber))
//            {
//                newInvoiceNumber = $"{baseInvoiceNumber}-{suffix}";
//                suffix++;
//            }

//            var existingBaseInvoice = await _context.Invoice
//                .FirstOrDefaultAsync(i => i.BaseInvoiceNumber == baseInvoiceNumber);

//            int baseInvoiceNumberId;
//            if (existingBaseInvoice != null)
//            {
//                baseInvoiceNumberId = existingBaseInvoice.BaseInvoiceNumberId;
//            }
//            else
//            {
//                int maxBaseInvoiceNumberId = await _context.Invoice
//                    .MaxAsync(i => (int?)i.BaseInvoiceNumberId) ?? 0;

//                baseInvoiceNumberId = maxBaseInvoiceNumberId + 1;
//            }

//            decimal baseAmount = invoiceData.Items.Sum(i => i.UnitPrice * i.Quantity);

//            decimal discountedAmount = baseAmount;
//            if (invoiceData.Discount > 0)
//            {
//                discountedAmount -= (invoiceData.Discount / 100m) * baseAmount;
//            }

//            decimal finalTotal = discountedAmount;
//            if (invoiceData.Tax > 0)
//            {
//                finalTotal += (invoiceData.Tax / 100m) * discountedAmount;
//            }

//            invoiceData.Total = Math.Round(finalTotal, 2);

//            var lastInvoice = await _context.Invoice
//                .Where(i => i.BaseInvoiceNumberId == baseInvoiceNumberId)
//                .OrderByDescending(i => i.Date)
//                .FirstOrDefaultAsync();

//            decimal remainingBalance;
//            if (lastInvoice == null)
//            {
//                remainingBalance = invoiceData.Total - invoiceData.AdvanceAmount - invoiceData.PaidAmount;
//            }
//            else
//            {
//                remainingBalance = lastInvoice.RemainingBalance - invoiceData.PaidAmount;
//            }

//            remainingBalance = Math.Max(remainingBalance, 0);

//            var invoice = new Invoice
//            {
//                InvoiceNumber = newInvoiceNumber,
//                BaseInvoiceNumber = baseInvoiceNumber,
//                BaseInvoiceNumberId = baseInvoiceNumberId,
//                UserID = invoiceData.UserID,
//                CompanyID = invoiceData.CompanyID,
//                Total = invoiceData.Total,
//                Date = invoiceData.Date,
//                ClientId = existingClient.clientId,
//                Tax = invoiceData.Tax,
//                Discount = invoiceData.Discount,
//                PaidAmount = invoiceData.PaidAmount,
//                AdvanceAmount = invoiceData.AdvanceAmount,
//                RemainingBalance = remainingBalance,
//                PendingStatus = remainingBalance <= 0 ? "Complete" : "Pending"
//            };

//            _context.Invoice.Add(invoice);
//            await _context.SaveChangesAsync();

//            foreach (var item in invoiceData.Items)
//            {
//                var invoiceItem = new InvoiceItem
//                {
//                    InvoiceNumber = invoice.InvoiceNumber,
//                    ProductName = item.ProductName,
//                    UnitPrice = item.UnitPrice,
//                    Quantity = item.Quantity
//                };

//                _context.InvoiceItem.Add(invoiceItem);
//            }

//            await _context.SaveChangesAsync();
//            await UpdatePendingInvoices(invoice.BaseInvoiceNumberId);

//            return Ok(invoice);
//        }


//        [HttpGet("Group/{baseInvoiceNumber}")]
//        public async Task<ActionResult<IEnumerable<Invoice>>> GetInvoicesByGroup(string baseInvoiceNumber)
//        {
//            var invoices = await _context.Invoice
//                .Where(i => i.BaseInvoiceNumber == baseInvoiceNumber)
//                .ToListAsync();

//            if (!invoices.Any())
//            {
//                return NotFound();
//            }

//            return Ok(invoices);
//        }



//        private async Task UpdatePendingInvoices(int baseInvoiceNumberId)
//        {
//            // Get all invoices for the same BaseInvoiceNumberId
//            var invoices = await _context.Invoice
//                .Where(i => i.BaseInvoiceNumberId == baseInvoiceNumberId)
//                .ToListAsync();

//            if (!invoices.Any())
//                return;

//            // Check if any invoice in the group has RemainingBalance <= 0
//            bool anyInvoiceZeroBalance = invoices.Any(i => i.RemainingBalance <= 0);

//            // If any invoice has zero balance, mark all as "Complete"
//            foreach (var invoice in invoices)
//            {
//                invoice.PendingStatus = anyInvoiceZeroBalance ? "Complete" : "Pending";
//            }

//            // Save the changes to the database
//            await _context.SaveChangesAsync();
//        }









//        [HttpPut("{id}")]
//        public async Task<IActionResult> PutInvoice(string id, Invoice invoice)
//        {
//            if (id != invoice.InvoiceNumber)
//            {
//                return BadRequest();
//            }

//            _context.Entry(invoice).State = EntityState.Modified;

//            try
//            {
//                await _context.SaveChangesAsync();
//            }
//            catch (DbUpdateConcurrencyException)
//            {
//                if (!InvoiceExists(id))
//                {
//                    return NotFound();
//                }
//                else
//                {
//                    throw;
//                }
//            }

//            return NoContent();
//        }

//        [HttpGet("Client/{clientId}")]
//        public async Task<ActionResult<IEnumerable<Invoice>>> GetInvoicesByClientId(int clientId)
//        {
//            var invoices = await _context.Invoice
//                .Where(i => i.ClientId == clientId)
//                .Include(i => i.Items)
//                .Include(i => i.Company)
//                .Include(i => i.Client)  // Include Client data
//                .ToListAsync();

//            if (!invoices.Any())
//            {
//                return NotFound(new { message = "No invoices found for this client." });
//            }

//            return Ok(invoices);
//        }

//        [HttpGet("Unsettled")]
//        public async Task<ActionResult<IEnumerable<InvoiceDto>>> GetUnsettledInvoices(string clientName, string mobileNumber)
//        {
//            var unsettledInvoices = await _context.Invoice
//                .Include(i => i.Client) 
//                .Include(i => i.Items)
//                .Where(i => i.Client.clientName == clientName && i.Client.PhoneNumber == mobileNumber && i.Total > i.PaidAmount)
//                .ToListAsync();

//            if (!unsettledInvoices.Any())
//            {
//                return NotFound();
//            }

//            var invoiceDtos = unsettledInvoices.Select(invoice => new InvoiceDto
//            {
//                InvoiceNumber = invoice.InvoiceNumber,
//                ClientName = invoice.Client.clientName,
//                MobileNumber = invoice.Client.PhoneNumber,
//                Total = invoice.Total,
//                PaidAmount = invoice.PaidAmount,
//                RemainingBalance = invoice.RemainingBalance,
//                AdvanceAmount = invoice.AdvanceAmount,
//                Items = invoice.Items.Select(item => new InvoiceItemData
//                {
//                    InvoiceNumber = item.InvoiceNumber,
//                    ProductName = item.ProductName,
//                    UnitPrice = item.UnitPrice,
//                    Quantity = item.Quantity
//                }).ToList()
//            }).ToList();

//            return invoiceDtos;
//        }


//        [HttpGet("check-mobile/{mobileNumber}")]
//        public async Task<ActionResult<object>> CheckMobileNumber(string mobileNumber, [FromQuery] string clientName)
//        {

//            var matchingClient = await _context.Client
//                .Where(c => c.PhoneNumber == mobileNumber)
//                .ToListAsync();

//            if (!matchingClient.Any())
//            {
//                return Ok(new { exists = false, isUnsettled = false });
//            }

//            var validClient = matchingClient.FirstOrDefault(c => c.clientName.Equals(clientName, StringComparison.OrdinalIgnoreCase));

//            if (validClient == null)
//            {
//                return BadRequest(new { message = "This mobile number is already registered under a different name. Please verify the name and try again." });
//            }

//            // If the client name matches, check for unsettled invoices (if needed)
//            // Add your logic to check for unsettled invoices here if required

//            return Ok(new { exists = true });
//        }

//        [HttpGet("check-mobile-exists/{mobileNumber}")]
//        public async Task<ActionResult<object>> CheckMobileNumberExists(string mobileNumber)
//        {
//            // Check if the mobile number exists in the Client table
//            var existingClient = await _context.Client
//                .FirstOrDefaultAsync(c => c.PhoneNumber == mobileNumber);

//            if (existingClient == null)
//            {
//                // If the mobile number doesn't exist in the database, return a response indicating it doesn't exist
//                return Ok(new { exists = false });
//            }

//            // If the mobile number exists, return the response indicating that the number is already registered
//            return Ok(new { exists = true, clientName = existingClient.clientName });
//        }

//        [HttpGet("PendingByCustomer")]
//        public async Task<ActionResult<IEnumerable<InvoiceDto>>> GetPendingInvoicesByCustomer(string clientName, string mobileNumber)
//        {
//            var pendingInvoices = await _context.Invoice
//                .Include(i => i.Client)
//                .Include(i => i.Company)
//                .Include(i => i.Items)
//                .Where(i => i.Client.clientName == clientName && i.Client.PhoneNumber == mobileNumber && i.PendingStatus == "Pending")
//                .ToListAsync();

//            if (!pendingInvoices.Any())
//            {
//                return NotFound(new { message = "No pending invoices found for this customer." });
//            }

//            var invoiceDtos = pendingInvoices.Select(invoice => new InvoiceDto
//            {
//                InvoiceNumber = invoice.InvoiceNumber,
//                BaseInvoiceNumber=invoice.BaseInvoiceNumber,    
//                UserID = invoice.UserID,
//                CompanyID = invoice.CompanyID,
//                Total = invoice.Total,
//                Date = invoice.Date,
//                ClientName = invoice.Client.clientName,
//                MobileNumber = invoice.Client.PhoneNumber,
//                Tax = invoice.Tax,
//                Discount = invoice.Discount,
//                CompanyName = invoice.Company.CompanyName,
//                CompanyAddress = invoice.Company.CompanyAddress,
//                PaidAmount = invoice.PaidAmount,
//                AdvanceAmount = invoice.AdvanceAmount,
//                RemainingBalance = invoice.RemainingBalance,
//                Items = invoice.Items.Select(item => new InvoiceItemData
//                {
//                    InvoiceNumber = item.InvoiceNumber,
//                    ProductName = item.ProductName,
//                    UnitPrice = item.UnitPrice,
//                    Quantity = item.Quantity
//                }).ToList()
//            }).ToList();

//            return Ok(invoiceDtos);
//        }


//        [HttpDelete("{id}")]
//        public async Task<IActionResult> DeleteInvoice(string id)
//        {
//            var invoice = await _context.Invoice.FindAsync(id);
//            if (invoice == null)
//            {
//                return NotFound();
//            }

//            _context.Invoice.Remove(invoice);
//            await _context.SaveChangesAsync();

//            return NoContent();
//        }

//        private bool InvoiceExists(string id)
//        {
//            return _context.Invoice.Any(e => e.InvoiceNumber == id);
//        }
//    }
//}


using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebAPI6.Models;

namespace WebAPI6.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class InvoiceController : ControllerBase
    {
        private readonly WebAPI6Context _context;

        public InvoiceController(WebAPI6Context context)
        {
            _context = context;
        }

        // =====================================================
        //  CREATE - අලුත් invoice එකක්
        //  Advance හෝ full payment එක Payment table එකට යනවා
        // =====================================================
        [HttpPost]
        public async Task<IActionResult> PostInvoice([FromBody] InvoiceData invoiceData)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (invoiceData.Items == null || invoiceData.Items.Count == 0)
                return BadRequest(new { message = "At least one invoice item is required." });

            // ---- Client එක හොයනවා / හදනවා ----
            var client = await _context.Client
                .FirstOrDefaultAsync(c => c.PhoneNumber == invoiceData.MobileNumber
                                       && c.clientName == invoiceData.ClientName);

            if (client == null)
            {
                client = new Client
                {
                    clientName = invoiceData.ClientName,
                    PhoneNumber = invoiceData.MobileNumber
                };
                _context.Client.Add(client);
                await _context.SaveChangesAsync();
            }

            // ---- Invoice number එක (unique බව තහවුරු කරනවා) ----
            string invoiceNumber = string.IsNullOrWhiteSpace(invoiceData.InvoiceNumber)
                ? $"INV_{DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()}"
                : invoiceData.InvoiceNumber.Trim();

            if (await _context.Invoice.AnyAsync(i => i.InvoiceNumber == invoiceNumber))
                return Conflict(new { message = $"Invoice number {invoiceNumber} already exists." });

            // ---- Total එක server එකේදීම ගණනය කරනවා ----
            decimal subtotal = invoiceData.Items.Sum(i => i.UnitPrice * i.Quantity);
            decimal afterDiscount = subtotal - (invoiceData.Discount / 100m) * subtotal;
            decimal total = Math.Round(afterDiscount + (invoiceData.Tax / 100m) * afterDiscount, 2);

            var invoiceDate = invoiceData.Date == default ? DateTime.Now : invoiceData.Date;

            var invoice = new Invoice
            {
                InvoiceNumber = invoiceNumber,
                UserID = invoiceData.UserID,
                CompanyID = invoiceData.CompanyID,
                Total = total,
                Date = invoiceDate,
                ClientId = client.clientId,
                Tax = invoiceData.Tax,
                Discount = invoiceData.Discount,
                PaidAmount = 0,
                AdvanceAmount = 0,
                RemainingBalance = total,
                PendingStatus = "Pending"
            };

            _context.Invoice.Add(invoice);
            await _context.SaveChangesAsync();

            // ---- Items ----
            foreach (var item in invoiceData.Items)
            {
                _context.InvoiceItem.Add(new InvoiceItem
                {
                    InvoiceNumber = invoiceNumber,
                    ProductName = item.ProductName,
                    UnitPrice = item.UnitPrice,
                    Quantity = item.Quantity
                });
            }

            // ---- මුල් ගෙවීම (advance හෝ full) ----
            decimal firstPayment = invoiceData.AdvanceAmount > 0
                ? invoiceData.AdvanceAmount
                : invoiceData.PaidAmount;

            string firstType = invoiceData.AdvanceAmount > 0 ? "Advance" : "Payment";

            if (firstPayment > 0)
            {
                if (firstPayment > total)
                    firstPayment = total;   // overpayment cap

                _context.Payment.Add(new Payment
                {
                    InvoiceNumber = invoiceNumber,
                    Amount = Math.Round(firstPayment, 2),
                    PaymentType = firstType,
                    PaymentDate = invoiceDate,
                    UserID = invoiceData.UserID
                });
            }

            await _context.SaveChangesAsync();
            await RecalculateInvoiceAsync(invoiceNumber);

            return Ok(await BuildInvoiceDtoAsync(invoiceNumber));
        }

        // =====================================================
        //  SETTLE - ඉතුරු මුදල ගෙවනවා
        //  අලුත් invoice එකක් හදන්නේ නෑ, තියෙන එකම update වෙනවා
        // =====================================================
        [HttpPost("{invoiceNumber}/payments")]
        public async Task<IActionResult> AddPayment(string invoiceNumber, [FromBody] PaymentRequest request)
        {
            var invoice = await _context.Invoice
                .FirstOrDefaultAsync(i => i.InvoiceNumber == invoiceNumber);

            if (invoice == null)
                return NotFound(new { message = $"Invoice {invoiceNumber} not found." });

            if (request == null || request.Amount <= 0)
                return BadRequest(new { message = "Payment amount must be greater than zero." });

            if (invoice.RemainingBalance <= 0)
                return BadRequest(new { message = "This invoice is already fully settled." });

            if (request.Amount > invoice.RemainingBalance)
                return BadRequest(new
                {
                    message = $"Payment exceeds the outstanding balance of {invoice.RemainingBalance:N2}."
                });

            _context.Payment.Add(new Payment
            {
                InvoiceNumber = invoiceNumber,
                Amount = Math.Round(request.Amount, 2),
                PaymentType = "Settlement",
                PaymentDate = request.PaymentDate ?? DateTime.Now,
                UserID = request.UserID
            });

            await _context.SaveChangesAsync();
            await RecalculateInvoiceAsync(invoiceNumber);

            return Ok(await BuildInvoiceDtoAsync(invoiceNumber));
        }

        // =====================================================
        //  READ
        // =====================================================

        // History page - company එකේ හැම invoice එකක්ම (එකට එක row එකයි)
        [HttpGet("Company/{companyId}")]
        public async Task<ActionResult<IEnumerable<InvoiceDto>>> GetInvoicesByCompany(int companyId)
        {
            var invoices = await _context.Invoice
                .Where(i => i.CompanyID == companyId)
                .Include(i => i.Client)
                .Include(i => i.Items)
                .OrderByDescending(i => i.Date)
                .ToListAsync();

            //var numbers = invoices.Select(i => i.InvoiceNumber).ToList();

            //var paymentCounts = await _context.Payment
            //    .Where(p => numbers.Contains(p.InvoiceNumber))
            //    .GroupBy(p => p.InvoiceNumber)
            //    .Select(g => new { InvoiceNumber = g.Key, Count = g.Count() })
            //    .ToDictionaryAsync(x => x.InvoiceNumber, x => x.Count);

            var paymentCounts = await _context.Payment
                .Where(p => _context.Invoice
                    .Any(i => i.InvoiceNumber == p.InvoiceNumber && i.CompanyID == companyId))
                .GroupBy(p => p.InvoiceNumber)
                .Select(g => new { InvoiceNumber = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.InvoiceNumber, x => x.Count);

            var result = invoices.Select(i => new InvoiceDto
            {
                InvoiceNumber = i.InvoiceNumber,
                UserID = i.UserID,
                CompanyID = i.CompanyID,
                Total = i.Total,
                Date = i.Date,
                ClientId = i.ClientId,
                ClientName = i.Client != null ? i.Client.clientName : "",
                MobileNumber = i.Client != null ? i.Client.PhoneNumber : "",
                Tax = i.Tax,
                Discount = i.Discount,
                PaidAmount = i.PaidAmount,
                AdvanceAmount = i.AdvanceAmount,
                RemainingBalance = i.RemainingBalance,
                PendingStatus = i.PendingStatus,
                PaymentCount = paymentCounts.ContainsKey(i.InvoiceNumber) ? paymentCounts[i.InvoiceNumber] : 0,
                Items = i.Items.Select(it => new InvoiceItemData
                {
                    InvoiceNumber = it.InvoiceNumber,
                    ProductName = it.ProductName,
                    UnitPrice = it.UnitPrice,
                    Quantity = it.Quantity
                }).ToList()
            }).ToList();

            return Ok(result);
        }

        // History page KPI cards තුන
        [HttpGet("Summary/{companyId}")]
        public async Task<ActionResult<InvoiceSummaryDto>> GetSummary(int companyId)
        {
            var invoices = await _context.Invoice
                .Where(i => i.CompanyID == companyId)
                .Select(i => new { i.Total, i.PaidAmount, i.RemainingBalance })
                .ToListAsync();

            return Ok(new InvoiceSummaryDto
            {
                TotalInvoices = invoices.Count,
                PendingInvoices = invoices.Count(i => i.RemainingBalance > 0),
                TotalInvoiced = invoices.Sum(i => i.Total),
                TotalCollected = invoices.Sum(i => i.PaidAmount),
                OutstandingBalance = invoices.Sum(i => i.RemainingBalance)
            });
        }

        // තනි invoice එකක් - items + payment history එක්ක
        [HttpGet("{invoiceNumber}")]
        public async Task<ActionResult<InvoiceDto>> GetInvoiceByNumber(string invoiceNumber)
        {
            var dto = await BuildInvoiceDtoAsync(invoiceNumber);
            if (dto == null)
                return NotFound(new { message = $"Invoice {invoiceNumber} not found." });

            return Ok(dto);
        }

        // Settle කරන්න තියෙන invoices
        [HttpGet("PendingByCustomer")]
        public async Task<ActionResult<IEnumerable<InvoiceDto>>> GetPendingInvoicesByCustomer(
            string clientName, string mobileNumber)
        {
            var pending = await _context.Invoice
                .Include(i => i.Client)
                .Include(i => i.Company)
                .Include(i => i.Items)
                .Where(i => i.Client.clientName == clientName
                         && i.Client.PhoneNumber == mobileNumber
                         && i.RemainingBalance > 0)
                .OrderByDescending(i => i.Date)
                .ToListAsync();

            if (!pending.Any())
                return NotFound(new { message = "No pending invoices found for this customer." });

            var result = pending.Select(i => new InvoiceDto
            {
                InvoiceNumber = i.InvoiceNumber,
                UserID = i.UserID,
                CompanyID = i.CompanyID,
                Total = i.Total,
                Date = i.Date,
                ClientId = i.ClientId,
                ClientName = i.Client.clientName,
                MobileNumber = i.Client.PhoneNumber,
                Tax = i.Tax,
                Discount = i.Discount,
                CompanyName = i.Company != null ? i.Company.CompanyName : "",
                CompanyAddress = i.Company != null ? i.Company.CompanyAddress : "",
                PaidAmount = i.PaidAmount,
                AdvanceAmount = i.AdvanceAmount,
                RemainingBalance = i.RemainingBalance,
                PendingStatus = i.PendingStatus,
                Items = i.Items.Select(it => new InvoiceItemData
                {
                    InvoiceNumber = it.InvoiceNumber,
                    ProductName = it.ProductName,
                    UnitPrice = it.UnitPrice,
                    Quantity = it.Quantity
                }).ToList()
            }).ToList();

            return Ok(result);
        }

        // Invoice එකක payment instances විතරක්
        [HttpGet("{invoiceNumber}/payments")]
        public async Task<ActionResult<IEnumerable<PaymentDto>>> GetPayments(string invoiceNumber)
        {
            var payments = await _context.Payment
                .Where(p => p.InvoiceNumber == invoiceNumber)
                .OrderBy(p => p.PaymentDate)
                .Select(p => new PaymentDto
                {
                    PaymentId = p.PaymentId,
                    InvoiceNumber = p.InvoiceNumber,
                    Amount = p.Amount,
                    PaymentType = p.PaymentType,
                    PaymentDate = p.PaymentDate,
                    UserID = p.UserID
                })
                .ToListAsync();

            return Ok(payments);
        }

        [HttpGet("check-mobile-exists/{mobileNumber}")]
        public async Task<ActionResult<object>> CheckMobileNumberExists(string mobileNumber)
        {
            var client = await _context.Client
                .FirstOrDefaultAsync(c => c.PhoneNumber == mobileNumber);

            if (client == null)
                return Ok(new { exists = false });

            return Ok(new { exists = true, clientName = client.clientName });
        }

        [HttpGet("check-mobile/{mobileNumber}")]
        public async Task<ActionResult<object>> CheckMobileNumber(string mobileNumber, [FromQuery] string clientName)
        {
            var matching = await _context.Client
                .Where(c => c.PhoneNumber == mobileNumber)
                .ToListAsync();

            if (!matching.Any())
                return Ok(new { exists = false });

            var valid = matching.FirstOrDefault(c =>
                c.clientName.Equals(clientName, StringComparison.OrdinalIgnoreCase));

            if (valid == null)
                return BadRequest(new
                {
                    message = "This mobile number is already registered under a different name. Please verify the name and try again."
                });

            return Ok(new { exists = true });
        }

        // =====================================================
        //  DELETE
        // =====================================================
        [HttpDelete("{invoiceNumber}")]
        public async Task<IActionResult> DeleteInvoice(string invoiceNumber)
        {
            var invoice = await _context.Invoice.FindAsync(invoiceNumber);
            if (invoice == null)
                return NotFound();

            _context.Invoice.Remove(invoice);   // Items + Payments cascade delete
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // =====================================================
        //  PRIVATE HELPERS
        // =====================================================

        // Payment table එකෙන් invoice එකේ balance නැවත ගණනය කරනවා.
        // මේකයි මුළු logic එකේම හදවත - PaidAmount, RemainingBalance,
        // PendingStatus හැම වෙලේම payments වලින් derive වෙනවා.
        private async Task RecalculateInvoiceAsync(string invoiceNumber)
        {
            var invoice = await _context.Invoice
                .FirstOrDefaultAsync(i => i.InvoiceNumber == invoiceNumber);

            if (invoice == null) return;

            var payments = await _context.Payment
                .Where(p => p.InvoiceNumber == invoiceNumber)
                .ToListAsync();

            decimal totalPaid = payments.Sum(p => p.Amount);
            decimal advance = payments.Where(p => p.PaymentType == "Advance").Sum(p => p.Amount);

            invoice.PaidAmount = Math.Round(totalPaid, 2);
            invoice.AdvanceAmount = Math.Round(advance, 2);
            invoice.RemainingBalance = Math.Max(0, Math.Round(invoice.Total - totalPaid, 2));
            invoice.PendingStatus = invoice.RemainingBalance <= 0 ? "Complete" : "Pending";

            await _context.SaveChangesAsync();
        }

        private async Task<InvoiceDto> BuildInvoiceDtoAsync(string invoiceNumber)
        {
            var invoice = await _context.Invoice
                .Include(i => i.Items)
                .Include(i => i.Client)
                .Include(i => i.Company)
                .FirstOrDefaultAsync(i => i.InvoiceNumber == invoiceNumber);

            if (invoice == null) return null;

            var payments = await _context.Payment
                .Where(p => p.InvoiceNumber == invoiceNumber)
                .OrderBy(p => p.PaymentDate)
                .Select(p => new PaymentDto
                {
                    PaymentId = p.PaymentId,
                    InvoiceNumber = p.InvoiceNumber,
                    Amount = p.Amount,
                    PaymentType = p.PaymentType,
                    PaymentDate = p.PaymentDate,
                    UserID = p.UserID
                })
                .ToListAsync();

            return new InvoiceDto
            {
                InvoiceNumber = invoice.InvoiceNumber,
                UserID = invoice.UserID,
                CompanyID = invoice.CompanyID,
                Total = invoice.Total,
                Date = invoice.Date,
                ClientId = invoice.ClientId,
                ClientName = invoice.Client != null ? invoice.Client.clientName : "",
                MobileNumber = invoice.Client != null ? invoice.Client.PhoneNumber : "",
                Tax = invoice.Tax,
                Discount = invoice.Discount,
                CompanyName = invoice.Company != null ? invoice.Company.CompanyName : "",
                CompanyAddress = invoice.Company != null ? invoice.Company.CompanyAddress : "",
                PaidAmount = invoice.PaidAmount,
                AdvanceAmount = invoice.AdvanceAmount,
                RemainingBalance = invoice.RemainingBalance,
                PendingStatus = invoice.PendingStatus,
                PaymentCount = payments.Count,
                Payments = payments,
                Items = invoice.Items.Select(it => new InvoiceItemData
                {
                    InvoiceNumber = it.InvoiceNumber,
                    ProductName = it.ProductName,
                    UnitPrice = it.UnitPrice,
                    Quantity = it.Quantity
                }).ToList()
            };
        }
    }
}
