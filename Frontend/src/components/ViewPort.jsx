import React, { useEffect, useState } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import {
  FileDown,
  Printer,
  ArrowLeft,
  Building2,
  User,
  Receipt,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import invoiceService from "../services/invoiceService";
import {
  formatCurrency,
  formatNumber,
  formatDate,
  normalizeDotNetArray,
  parseFormattedNumber,
} from "../utils/formatters";

const ViewPort = ({ invoiceData: propInvoiceData, onPrint }) => {
  const { state } = useLocation();
  const { invoiceId } = useParams();
  const navigate = useNavigate();

  const [invoice, setInvoice] = useState(
    propInvoiceData || state?.invoiceData || null,
  );
  const [loading, setLoading] = useState(false);
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);

  useEffect(() => {
    if (propInvoiceData) {
      setInvoice(propInvoiceData);
      return;
    }
    if (state?.invoiceData) {
      setInvoice(state.invoiceData);
      return;
    }
    if (invoiceId) {
      setLoading(true);
      invoiceService
        .getInvoiceByNumber(invoiceId)
        .then((data) => {
          setInvoice(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to load invoice:", err);
          setLoading(false);
        });
    }
  }, [propInvoiceData, state, invoiceId]);

  const handleDirectPrint = () => {
    if (onPrint) {
      onPrint();
    } else {
      window.print();
    }
  };

  const handlePDFDownload = async () => {
    const input = document.getElementById("printable-invoice-document");
    if (!input) return;

    setIsPdfGenerating(true);
    try {
      const canvas = await html2canvas(input, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`Invoice_${invoice?.invoiceNumber || "receipt"}.pdf`);
    } catch (err) {
      console.error("PDF export failed:", err);
    } finally {
      setIsPdfGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-8">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm text-slate-400">Loading invoice document...</p>
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-8">
        <div className="text-center space-y-4 max-w-md bg-slate-900 border border-slate-800 p-8 rounded-3xl">
          <Receipt className="w-12 h-12 text-slate-500 mx-auto" />
          <h2 className="text-xl font-bold text-white">
            No Invoice Data Found
          </h2>
          <p className="text-xs text-slate-400">
            The requested invoice could not be located or has expired.
          </p>
          <button
            onClick={() => navigate("/form")}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-colors"
          >
            Go to Invoicing Workspace
          </button>
        </div>
      </div>
    );
  }

  const items = normalizeDotNetArray(invoice.items);
  const subtotal = items.reduce(
    (sum, item) =>
      sum +
      parseFormattedNumber(item.quantity) *
        parseFormattedNumber(item.unitPrice),
    0,
  );
  const discountVal = parseFormattedNumber(invoice.discount);
  const taxVal = parseFormattedNumber(invoice.tax);
  const taxAmount = (subtotal * taxVal) / 100;
  const totalWithTax = subtotal + taxAmount;
  const discountAmount = (totalWithTax * discountVal) / 100;
  // Net Invoice Total: Total after adding tax and subtracting discount
  const grandTotal =
    subtotal > 0
      ? Math.max(0, totalWithTax - discountAmount)
      : parseFormattedNumber(invoice.total);
  const remainingBal = parseFormattedNumber(invoice.remainingBalance);
  const isSettled = remainingBal === 0;

  return (
    <div className="min-h-screen bg-slate-950 py-8 px-4 sm:px-6 flex flex-col items-center">
      {/* Top Action Bar (Hidden during print) */}
      <div className="w-full max-w-4xl mb-6 flex flex-wrap items-center justify-between gap-4 hidden-print">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl border border-slate-800 text-xs font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePDFDownload}
            disabled={isPdfGenerating}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 text-xs font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <FileDown className="w-4 h-4 text-rose-400" />
            <span>
              {isPdfGenerating ? "Generating PDF..." : "Download PDF"}
            </span>
          </button>

          <button
            onClick={handleDirectPrint}
            className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Invoice</span>
          </button>
        </div>
      </div>

      {/* Printable Invoice Document (Clean A4 Paper White Style) */}
      <div
        id="printable-invoice-document"
        className="w-full max-w-4xl bg-white text-slate-900 rounded-2xl shadow-2xl p-8 sm:p-12 font-sans border border-slate-200 print-only"
        style={{ minHeight: "1000px" }}
      >
        {/* Invoice Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start pb-8 border-b-2 border-slate-100 gap-6">
          <div>
            <div className="flex items-center gap-2 text-blue-600 font-extrabold text-2xl tracking-tight">
              <Building2 className="w-7 h-7" />
              <span>InvoDesk</span>
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              No 457/ Galle Road, Colombo, Sri Lanka
            </p>
            <p className="text-xs text-slate-500 font-medium">
              Tel: 011-2345678 &bull; Email: InvoDesk@gmail.com
            </p>
          </div>

          <div className="text-left sm:text-right space-y-1">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              INVOICE
            </h1>
            <p className="text-xs font-mono font-bold text-blue-600">
              #{invoice.invoiceNumber}
            </p>
            {/* {invoice.baseInvoiceNumber && invoice.baseInvoiceNumber !== invoice.invoiceNumber && (
              <p className="text-[11px] text-slate-500 font-mono">
                Base Ref: #{invoice.baseInvoiceNumber}
              </p>
            )} */}
            <p className="text-xs text-slate-500 font-medium">
              Date:{" "}
              <span className="font-semibold text-slate-800">
                {formatDate(invoice.date)}
              </span>
            </p>
            <div className="inline-block mt-1">
              {isSettled ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                  <CheckCircle className="w-3 h-3" />
                  <span>PAID IN FULL</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                  <AlertCircle className="w-3 h-3" />
                  <span>PARTIAL / PENDING BALANCE</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Billed To Client Details */}
        <div className="py-6 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Billed To
            </span>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <User className="w-4 h-4 text-slate-400" />
              <span>
                {invoice.clientName ||
                  invoice.client?.clientName ||
                  "Valued Customer"}
              </span>
            </h3>
            {invoice.mobileNumber && (
              <p className="text-xs text-slate-600 font-mono mt-0.5">
                Contact: {invoice.mobileNumber}
              </p>
            )}
          </div>

          <div className="text-left sm:text-right">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Payment Terms
            </span>
            <p className="text-xs font-semibold text-slate-800">
              Part-Payment / Split Settlement Support
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Currency: Sri Lankan Rupee (LKR / Rs.)
            </p>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="py-6">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-800 text-slate-800 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-2">#</th>
                <th className="py-3 px-2">Item Description</th>
                <th className="py-3 px-2 text-center">Qty</th>
                <th className="py-3 px-2 text-right">Unit Price</th>
                <th className="py-3 px-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.length > 0 ? (
                items.map((item, index) => {
                  const qty = parseFormattedNumber(item.quantity);
                  const price = parseFormattedNumber(item.unitPrice);
                  const amt = qty * price;
                  return (
                    <tr key={index} className="text-slate-800 font-medium">
                      <td className="py-3 px-2 text-slate-400">{index + 1}</td>
                      <td className="py-3 px-2 font-semibold text-slate-900">
                        {item.productName}
                      </td>
                      <td className="py-3 px-2 text-center font-mono">
                        {formatNumber(qty)}
                      </td>
                      <td className="py-3 px-2 text-right font-mono">
                        {formatNumber(price)}
                      </td>
                      <td className="py-3 px-2 text-right font-mono font-bold">
                        {formatNumber(amt)}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="5" className="py-4 text-center text-slate-400">
                    No items on this invoice.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Totals & Split Payment Breakdown */}
        <div className="pt-4 border-t-2 border-slate-100 flex flex-col sm:flex-row justify-between gap-6">
          <div className="sm:max-w-xs space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Terms & Conditions
            </h4>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              1. Goods or services once billed are non-refundable.
              <br />
              2. Outstanding balances are payable upon subsequent service
              visits.
              <br />
              3. System generated document valid without physical seal.
            </p>
          </div>

          <div className="w-full sm:w-72 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600 font-medium">
              <span>Subtotal:</span>
              <span className="font-mono text-slate-900">
                {formatCurrency(subtotal)}
              </span>
            </div>

            {taxVal > 0 && (
              <div className="flex justify-between text-slate-600 font-medium">
                <span>Tax ({taxVal}%):</span>
                <span className="font-mono text-slate-900">
                  +{formatCurrency(taxAmount)}
                </span>
              </div>
            )}

            {discountVal > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Discount ({discountVal}%):</span>
                <span className="font-mono">
                  -{formatCurrency(discountAmount)}
                </span>
              </div>
            )}

            <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
              <span>Invoice Total:</span>
              <span className="font-mono text-blue-700">
                {formatCurrency(grandTotal)}
              </span>
            </div>

            {/* {parseFormattedNumber(invoice.advanceAmount) > 0 && (
              <div className="flex justify-between text-slate-600 font-medium">
                <span>Advance Paid:</span>
                <span className="font-mono text-slate-900">-{formatCurrency(invoice.advanceAmount)}</span>
              </div>
            )} */}

            {normalizeDotNetArray(invoice.payments).length > 0 && (
              <div className="pt-2 mt-2 border-t border-slate-100 space-y-1">
                <span className="text-[11px] font-bold uppercase text-slate-500">
                  Payment History
                </span>
                {normalizeDotNetArray(invoice.payments).map((p) => (
                  <div
                    key={p.paymentId}
                    className="flex justify-between text-xs text-slate-600"
                  >
                    <span>
                      {p.paymentType} — {formatDate(p.paymentDate)}
                    </span>
                    <span className="font-mono">
                      {formatCurrency(p.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-between text-slate-600 font-medium">
              <span>Amount Paid:</span>
              <span className="font-mono text-emerald-700 font-bold">
                {formatCurrency(invoice.paidAmount)}
              </span>
            </div>

            <div
              className={`flex justify-between p-2.5 rounded-xl border mt-2 text-xs font-bold ${
                isSettled
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-amber-50 border-amber-200 text-amber-900"
              }`}
            >
              <span>Remaining Balance:</span>
              <span className="font-mono text-sm">
                {formatCurrency(remainingBal)}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Signature Note */}
        <div className="mt-16 pt-8 border-t border-slate-100 flex justify-between items-end text-xs text-slate-400">
          <div>
            <p>Thank you for your business!</p>
            <p className="text-[10px] mt-0.5">Powered by InvoDesk</p>
          </div>
          <div className="text-right border-t border-slate-300 pt-2 w-44">
            <p className="text-center font-medium text-slate-600">
              Authorized Signature
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewPort;
