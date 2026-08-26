import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  setClientName,
  setMobileNumber,
  addItem,
  updateItem,
  removeItem,
  setTax,
  setDiscount,
  setIsAdvancePayment,
  setAdvanceAmount,
  setPaidAmount,
  payFullRemainingBalance,
  searchPendingInvoices,
  loadInvoiceForSettlement,
  submitInvoice,
  resetInvoiceForm,
} from '../redux/slices/invoiceSlice';
import {
  setPendingModalOpen,
  setSuccessModalOpen,
  addToast,
} from '../redux/slices/uiSlice';
import {
  formatCurrency,
  formatNumber,
  formatDate,
  validateMobileNumber,
  parseFormattedNumber,
  calculateNetInvoiceTotal,
} from '../utils/formatters';
import {
  Plus,
  Trash2,
  Search,
  Receipt,
  Printer,
  Clock,
  Calendar,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  X,
  Lock,
  Zap,
  Check,
  History as HistoryIcon,
} from 'lucide-react';
import formbg from '../images/Formbg.png';

const InvoiceForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth.user);
  const {
    clientName,
    mobileNumber,
    items,
    tax,
    discount,
    isAdvancePayment,
    advanceAmount,
    alreadyPaidAmount,
    paidAmount,
    remainingBalance,
    isPendingInvoice,
    originalTotal,
    invoiceNumber,
    pendingInvoices,
    loadingPending,
    submitting,
    submittedData,
  } = useSelector((state) => state.invoice);

  const { isPendingModalOpen, isSuccessModalOpen } = useSelector((state) => state.ui);

  const [mobileError, setMobileError] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());
  const [currentDate] = useState(
    new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  );

  // Update live clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Compute live calculations
  const subtotal = items.reduce((sum, item) => {
    const q = parseFormattedNumber(item.quantity);
    const p = parseFormattedNumber(item.unitPrice);
    return sum + q * p;
  }, 0);

  const taxRate = parseFormattedNumber(tax);
  const discountRate = parseFormattedNumber(discount);
  const taxAmount = (subtotal * taxRate) / 100;
  const totalWithTax = subtotal + taxAmount;
  const discountAmount = (totalWithTax * discountRate) / 100;
  const totalAmount = Math.max(0, totalWithTax - discountAmount);

  const parsedPaid = parseFormattedNumber(paidAmount);
  const parsedAdvance = parseFormattedNumber(advanceAmount);

  // Live remaining balance
  const liveRemainingBalance = isPendingInvoice
    ? Math.max(0, remainingBalance - parsedPaid)
    : Math.max(0, totalAmount - (parsedPaid + parsedAdvance));

  // Displayed total bill
  const displayedBillTotal = isPendingInvoice ? (originalTotal || totalAmount) : totalAmount;
  // const previouslyPaidSum = (alreadyPaidAmount || 0) + (isPendingInvoice ? (advanceAmount || 0) : 0);
  const previouslyPaidSum = alreadyPaidAmount || 0;
  
  const handleSearchPending = async () => {
    if (!mobileNumber.trim() && !clientName.trim()) {
      dispatch(addToast({ type: 'warning', message: 'Enter a Customer Name or Mobile Number to search.' }));
      return;
    }
    const err = validateMobileNumber(mobileNumber);
    if (mobileNumber.trim() && err) {
      setMobileError(err);
      return;
    }
    setMobileError('');
    dispatch(setPendingModalOpen(true));
    dispatch(searchPendingInvoices({ clientName, mobileNumber }));
  };

  const handleSelectPendingInvoice = (invNum) => {
    dispatch(loadInvoiceForSettlement(invNum));
    dispatch(setPendingModalOpen(false));
  };

  const handleSubmitInvoice = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const err = validateMobileNumber(mobileNumber);
    if (err) {
      setMobileError(err);
      dispatch(addToast({ type: 'error', message: err }));
      return;
    }
    setMobileError('');
    await dispatch(submitInvoice());
  };

  const handleReset = () => {
    dispatch(resetInvoiceForm());
    setMobileError('');
    dispatch(addToast({ type: 'info', message: 'Invoice form cleared.' }));
  };

  const handlePrintSubmitted = () => {
    if (submittedData && submittedData.invoiceNumber) {
      dispatch(setSuccessModalOpen(false));
      navigate(`/viewPort/${submittedData.invoiceNumber}`, {
        state: { invoiceData: submittedData },
      });
    }
  };

  return (
    <div
      className="min-h-screen p-4 sm:p-6 lg:p-8 bg-slate-950/95 flex flex-col items-center justify-start relative"
      style={{
        backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.94), rgba(15, 23, 42, 0.98)), url(${formbg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="w-full max-w-6xl space-y-6">
        
        {/* Top Header Card */}
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-6 rounded-3xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Receipt className="w-4 h-4" />
              <span>Invoice Generation Workspace</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {isPendingInvoice ? 'Settle Outstanding Invoice Balance' : 'Create New Invoice'}
            </h1>
            <p className="text-sm text-slate-400 mt-0.5">
              Operator: <span className="font-semibold text-slate-200">{user ? user.username : 'Cashier'}</span> &bull; Company ID: #{user ? user.companyID : '1'}
            </p>
          </div>

          <div className="flex items-center gap-4 bg-slate-800/80 border border-slate-700/60 px-4 py-2.5 rounded-2xl text-xs text-slate-300 shrink-0">
            <div className="flex items-center gap-2 border-r border-slate-700 pr-4">
              <Calendar className="w-4 h-4 text-blue-400" />
              <span>{currentDate}</span>
            </div>
            <div className="flex items-center gap-2 font-mono font-medium text-slate-200">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>{currentTime}</span>
            </div>
          </div>
        </div>

        {/* Prominent Split Payment Settlement Banner & Summary Bar */}
        {isPendingInvoice && (
          <div className="bg-gradient-to-r from-amber-950/70 via-slate-900/90 to-amber-950/70 border-2 border-amber-500/50 p-6 rounded-3xl shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-300">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-500/30 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/10">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <span>Settling Past Invoice:</span>
                    <span className="font-mono text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-md border border-amber-500/30">
                      #{invoiceNumber}
                    </span>
                  </h3>
                  <p className="text-xs text-amber-200/80">
                    Customer: <span className="font-semibold text-white">{clientName}</span> ({mobileNumber})
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="px-3.5 py-1.5 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-xl border border-amber-500/40 transition-colors self-start sm:self-auto cursor-pointer"
              >
                Switch to Fresh Invoice
              </button>
            </div>

            {/* 4-Stat Metric Cards for Settlement */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-2xl">
                <span className="text-[11px] font-semibold text-slate-400 block">Original Total Bill</span>
                <span className="text-sm font-bold text-white font-mono">{formatCurrency(displayedBillTotal)}</span>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-2xl">
                <span className="text-[11px] font-semibold text-emerald-400 block">Already Paid Amount</span>
                <span className="text-sm font-bold text-emerald-400 font-mono">{formatCurrency(previouslyPaidSum)}</span>
              </div>

              <div className="bg-slate-900/90 border-2 border-amber-500/40 p-3.5 rounded-2xl">
                <span className="text-[11px] font-semibold text-amber-300 block">Outstanding Balance</span>
                <span className="text-sm font-black text-amber-300 font-mono">{formatCurrency(remainingBalance)}</span>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-2xl">
                <span className="text-[11px] font-semibold text-cyan-400 block">Balance After Payment</span>
                <span className={`text-sm font-bold font-mono ${liveRemainingBalance === 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {formatCurrency(liveRemainingBalance)}
                </span>
              </div>
            </div>

          </div>
        )}

        {/* Customer Details & Lookup Section */}
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-6 rounded-3xl shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <span>1. Customer & Identification</span>
            </h2>
            {isPendingInvoice ? (
              <span className="text-xs text-amber-300 font-medium flex items-center gap-1">
                <Lock className="w-3 h-3" /> Customer Verified for Settlement
              </span>
            ) : (
              <span className="text-xs text-slate-400">Search customer past history or pending balances</span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Client Name */}
            <div className="md:col-span-5">
              <label className="block text-xs font-semibold text-white mb-1.5">
                Client / Payer Name *
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => dispatch(setClientName(e.target.value))}
                placeholder="Enter customer name"
                disabled={isPendingInvoice}
                required
                className="w-full px-4 py-2.5 bg-slate-800/90 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-75"
              />
            </div>

            {/* Mobile Number */}
            <div className="md:col-span-4">
              <label className="block text-xs font-semibold text-white mb-1.5">
                Contact Number *
              </label>
              <input
                type="tel"
                value={mobileNumber}
                onChange={(e) => {
                  dispatch(setMobileNumber(e.target.value));
                  if (mobileError) setMobileError('');
                }}
                onBlur={() => {
                  const err = validateMobileNumber(mobileNumber);
                  setMobileError(err);
                }}
                placeholder="e.g. 0771234567"
                disabled={isPendingInvoice}
                required
                className={`w-full px-4 py-2.5 bg-slate-800/90 border rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 disabled:opacity-75 ${
                  mobileError ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-700 focus:ring-blue-500'
                }`}
              />
              {mobileError && <p className="text-rose-400 text-xs mt-1">{mobileError}</p>}
            </div>

            {/* Search Pending Button */}
            <div className="md:col-span-3 flex items-end">
              <button
                type="button"
                onClick={handleSearchPending}
                disabled={loadingPending || isPendingInvoice}
                className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-blue-400 hover:text-blue-300 border border-slate-700 hover:border-blue-500/40 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
              >
                {loadingPending ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-blue-400" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                <span>Lookup Balances</span>
              </button>
            </div>
          </div>
        </div>

        {/* Line Items Builder Section */}
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-6 rounded-3xl shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
              <span>2. Invoice Line Items</span>
            </h2>
            {!isPendingInvoice ? (
              <button
                type="button"
                onClick={() => dispatch(addItem())}
                className="px-3.5 py-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 hover:text-blue-300 border border-blue-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Item</span>
              </button>
            ) : (
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                <span>Original Billed Items</span>
              </span>
            )}
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-800/80 text-xs font-semibold uppercase text-white tracking-wider">
                <tr>
                  <th className="px-4 py-3 min-w-[200px]">Product / Service Description</th>
                  <th className="px-4 py-3 w-28 text-center">Qty</th>
                  <th className="px-4 py-3 w-36 text-right">Unit Price (Rs.)</th>
                  <th className="px-4 py-3 w-36 text-right">Amount (Rs.)</th>
                  {!isPendingInvoice && <th className="px-4 py-3 w-16 text-center">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-900/50">
                {items.map((item, idx) => (
                  <tr key={item.id || idx} className="hover:bg-slate-800/30 transition-colors">
                    <td className="p-3">
                      <input
                        type="text"
                        value={item.productName}
                        onChange={(e) =>
                          dispatch(updateItem({ index: idx, field: 'productName', value: e.target.value }))
                        }
                        disabled={isPendingInvoice}
                        placeholder="e.g. Engine Oil, Wheel Alignment"
                        required
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700/80 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-80"
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={item.quantity}
                        onChange={(e) =>
                          dispatch(updateItem({ index: idx, field: 'quantity', value: e.target.value }))
                        }
                        disabled={isPendingInvoice}
                        placeholder="0"
                        required
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700/80 rounded-lg text-sm text-center text-white focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-80"
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={item.unitPrice}
                        onChange={(e) =>
                          dispatch(updateItem({ index: idx, field: 'unitPrice', value: e.target.value }))
                        }
                        disabled={isPendingInvoice}
                        placeholder="0.00"
                        required
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700/80 rounded-lg text-sm text-right text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono disabled:opacity-80"
                      />
                    </td>
                    <td className="p-3 text-right font-mono font-semibold text-slate-200">
                      {formatNumber(parseFormattedNumber(item.quantity) * parseFormattedNumber(item.unitPrice))}
                    </td>
                    {!isPendingInvoice && (
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => dispatch(removeItem(idx))}
                          className="p-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                          title="Remove Item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 3: Financial Adjustments & Dedicated Settlement Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Controls Column */}
          <div className="lg:col-span-7 bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-6 rounded-3xl shadow-xl space-y-5">
            <div className="border-b border-slate-800 pb-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
                <span>{isPendingInvoice ? '3. Settle Outstanding Balance' : '3. Adjustments & Part-Payment Control'}</span>
              </h2>
            </div>

            {/* If SETTLING PENDING INVOICE: Show Dedicated Settlement Area */}
            {isPendingInvoice ? (
              <div className="space-y-4 animate-in fade-in duration-200">
                <div className="p-5 bg-gradient-to-br from-amber-950/50 to-slate-900 border-2 border-amber-500/50 rounded-2xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-300 block">
                        Payment Amount Towards Remaining Balance
                      </span>
                      <span className="text-xs text-slate-400">
                        Outstanding Balance: <strong className="text-amber-200 font-mono">{formatCurrency(remainingBalance)}</strong>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => dispatch(payFullRemainingBalance())}
                      className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-1.5 transition-all self-start sm:self-auto cursor-pointer active:scale-95"
                    >
                      <Zap className="w-4 h-4 fill-slate-950" />
                      <span>Pay Full Balance ({formatCurrency(remainingBalance)})</span>
                    </button>
                  </div>

                  <div className="relative">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={paidAmount}
                      onChange={(e) => dispatch(setPaidAmount(e.target.value))}
                      placeholder={`Enter amount up to ${formatNumber(remainingBalance)}`}
                      required
                      className="w-full px-4 py-3.5 bg-slate-950 border-2 border-amber-500/70 rounded-xl text-xl text-white font-mono font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <span className="absolute right-4 top-4 text-xs font-bold text-amber-400 font-mono">LKR / Rs.</span>
                  </div>

                  {/* Live Status feedback for this settlement */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1 border-t border-amber-500/20">
                    <span className="text-slate-300">
                      Balance After This Payment: <strong className={`font-mono font-bold ${liveRemainingBalance === 0 ? 'text-emerald-400' : 'text-amber-300'}`}>{formatCurrency(liveRemainingBalance)}</strong>
                    </span>

                    {parsedPaid >= remainingBalance && remainingBalance > 0 ? (
                      <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-md font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Full Settlement (Will Complete)
                      </span>
                    ) : parsedPaid > 0 ? (
                      <span className="px-2.5 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-md font-bold flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> Part-Payment (Remaining: {formatCurrency(liveRemainingBalance)})
                      </span>
                    ) : (
                      <span className="">Enter payment amount to proceed</span>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* Standard New Invoice Creation Flow */
              <div className="space-y-5">
                {/* Advance Payment Toggle */}
                <div className="flex items-center justify-between p-4 bg-slate-800/60 border border-slate-700/60 rounded-2xl">
                  <div>
                    <span className="text-sm font-bold text-white block">Advance Payment Option</span>
                    <span className="text-xs text-slate-400">Enable if the customer is placing an advance deposit</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => dispatch(setIsAdvancePayment(!isAdvancePayment))}
                    className="advance-toggle-track"
                    style={{
                      position: 'relative',
                      width: '62px',
                      height: '32px',
                      borderRadius: '999px',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
                      background: isAdvancePayment
                        ? 'linear-gradient(135deg, #22c55e, #16a34a)'
                        : 'linear-gradient(135deg, #334155, #475569)',
                      boxShadow: isAdvancePayment
                        ? '0 0 18px rgba(34,197,94,0.35), inset 0 1px 2px rgba(0,0,0,0.15)'
                        : 'inset 0 2px 4px rgba(0,0,0,0.3)',
                      outline: 'none',
                      padding: 0,
                    }}
                  >
                    <span
                      style={{
                        position: 'absolute',
                        top: '3px',
                        left: isAdvancePayment ? '33px' : '3px',
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        background: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
                        boxShadow: isAdvancePayment
                          ? '0 2px 8px rgba(34,197,94,0.4)'
                          : '0 2px 6px rgba(0,0,0,0.25)',
                      }}
                    >
                      {isAdvancePayment ? (
                        <Check style={{ width: '15px', height: '15px', color: '#16a34a', strokeWidth: 3 }} />
                      ) : (
                        <X style={{ width: '15px', height: '15px', color: '#94a3b8', strokeWidth: 3 }} />
                      )}
                    </span>
                  </button>
                </div>

                {/* Tax & Discount Inputs */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-white mb-1">
                      Tax Rate (%)
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={tax}
                        onChange={(e) => dispatch(setTax(e.target.value))}
                        placeholder="0"
                        className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                      />
                      <span className="absolute right-3 top-2.5 text-xs text-white font-bold">%</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-white mb-1">
                      Discount Rate (%)
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={discount}
                        onChange={(e) => dispatch(setDiscount(e.target.value))}
                        placeholder="0"
                        className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                      />
                      <span className="absolute right-3 top-2.5 text-xs text-white font-bold">%</span>
                    </div>
                  </div>
                </div>

                {/* Payment Input based on Advance or Standard */}
                <div>
                  {isAdvancePayment ? (
                    <div>
                      <label className="block text-xs font-semibold text-amber-300 mb-1">
                        Advance Amount Collected (Rs.) *
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={advanceAmount}
                        onChange={(e) => dispatch(setAdvanceAmount(e.target.value))}
                        placeholder="Enter advance deposit"
                        required
                        className="w-full px-4 py-2.5 bg-slate-800 border-2 border-amber-500/50 rounded-xl text-base text-white font-mono focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-semibold text-blue-300 mb-1">
                        Amount Paid at Counter (Rs.) *
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={paidAmount}
                        onChange={(e) => dispatch(setPaidAmount(e.target.value))}
                        placeholder="Enter amount paid today"
                        required
                        className="w-full px-4 py-2.5 bg-slate-800 border-2 border-blue-500/50 rounded-xl text-base text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>

          {/* Totals & Live Balance Card */}
          <div className="lg:col-span-5 bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 p-6 rounded-3xl shadow-xl flex flex-col justify-between space-y-6">
            <div>
              <div className="border-b border-slate-800 pb-3 mb-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                  {isPendingInvoice ? 'Settlement Breakdown' : 'Payment Summary'}
                </h2>
              </div>

              <div className="space-y-2.5 text-sm">
                
                {isPendingInvoice ? (
                  /* Pending Invoice Breakdown */
                  <>
                    <div className="flex justify-between text-slate-400">
                      <span>Original Bill Total:</span>
                      <span className="font-mono text-slate-200">{formatCurrency(displayedBillTotal)}</span>
                    </div>

                    {previouslyPaidSum > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span>Already Paid Previously:</span>
                        <span className="font-mono">-{formatCurrency(previouslyPaidSum)}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-amber-300 font-semibold pt-1 border-t border-slate-800">
                      <span>Current Outstanding Balance:</span>
                      <span className="font-mono">{formatCurrency(remainingBalance)}</span>
                    </div>

                    {parsedPaid > 0 && (
                      <div className="flex justify-between text-blue-400 font-semibold">
                        <span>Paying Today:</span>
                        <span className="font-mono">-{formatCurrency(parsedPaid)}</span>
                      </div>
                    )}

                    {/* Remaining Balance After Settlement */}
                    <div className={`p-4 rounded-2xl border mt-4 flex items-center justify-between ${
                      liveRemainingBalance === 0
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                    }`}>
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider block">
                          {liveRemainingBalance === 0 ? 'Full Settlement' : 'Remaining Balance'}
                        </span>
                        <span className="text-xs opacity-80">
                          Status: {liveRemainingBalance === 0 ? 'Completed' : 'Pending Part-Payment'}
                        </span>
                      </div>
                      <div className="text-xl font-black font-mono">
                        {formatCurrency(liveRemainingBalance)}
                      </div>
                    </div>
                  </>
                ) : (
                  /* Standard New Invoice Summary */
                  <>
                    <div className="flex justify-between text-slate-400">
                      <span>Subtotal:</span>
                      <span className="font-mono text-slate-200">{formatCurrency(subtotal)}</span>
                    </div>

                    {taxAmount > 0 && (
                      <div className="flex justify-between text-slate-400">
                        <span>Tax ({tax}%):</span>
                        <span className="font-mono text-slate-200">+{formatCurrency(taxAmount)}</span>
                      </div>
                    )}

                    {discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span>Discount ({discount}%):</span>
                        <span className="font-mono">-{formatCurrency(discountAmount)}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-slate-800">
                      <span>Invoice Total:</span>
                      <span className="font-mono text-blue-400">{formatCurrency(totalAmount)}</span>
                    </div>

                    {isAdvancePayment && parsedAdvance > 0 && (
                      <div className="flex justify-between text-amber-400">
                        <span>Advance Deposited:</span>
                        <span className="font-mono">-{formatCurrency(parsedAdvance)}</span>
                      </div>
                    )}

                    {!isAdvancePayment && parsedPaid > 0 && (
                      <div className="flex justify-between text-blue-400">
                        <span>Amount Paid:</span>
                        <span className="font-mono">-{formatCurrency(parsedPaid)}</span>
                      </div>
                    )}

                    {/* Outstanding / Remaining Balance Box */}
                    <div className={`p-4 rounded-2xl border mt-4 flex items-center justify-between ${
                      liveRemainingBalance === 0
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                    }`}>
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider block">
                          {liveRemainingBalance === 0 ? 'Fully Paid' : 'Outstanding Balance'}
                        </span>
                        <span className="text-xs opacity-80">
                          Status: {liveRemainingBalance === 0 ? 'Completed' : 'Pending Balance'}
                        </span>
                      </div>
                      <div className="text-xl font-black font-mono">
                        {formatCurrency(liveRemainingBalance)}
                      </div>
                    </div>
                  </>
                )}

              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm rounded-xl transition-colors cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={handleSubmitInvoice}
                disabled={submitting}
                className="flex-1 py-3 px-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 hover:shadow-blue-600/40 active:scale-[0.99] transition-all disabled:opacity-50 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Processing & Submitting...</span>
                  </>
                ) : isPendingInvoice ? (
                  <>
                    <span>Settle Balance & Submit</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <span>Submit & Generate Invoice</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

          </div>

        </div>

      </div>

      {/* MODAL 1: Customer Pending Invoices Search Results */}
      {isPendingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl max-w-4xl w-full p-6 space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Search className="w-5 h-5 text-blue-400" />
                  <span>Pending / Past Invoices for Customer</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Select a pending bill to settle part-payments or review past statements
                </p>
              </div>
              <button
                onClick={() => dispatch(setPendingModalOpen(false))}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-x-auto max-h-96 rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800 text-slate-300 uppercase font-semibold">
                  <tr>
                    <th className="p-3">Invoice #</th>
                    {/* <th className="p-3">Base Invoice #</th> */}
                    <th className="p-3">Client</th>
                    <th className="p-3 text-right">Total Bill</th>
                    <th className="p-3">Date</th>
                    <th className="p-3 text-right">Paid</th>
                    <th className="p-3 text-right">Advance</th>
                    <th className="p-3 text-right">Remaining Balance</th>
                    <th className="p-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 bg-slate-900/60">
                  {loadingPending ? (
                    <tr>
                      <td colSpan="8" className="text-center py-8 text-slate-400">
                        <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-blue-400" />
                        <span>Searching database...</span>
                      </td>
                    </tr>
                  ) : pendingInvoices.length > 0 ? (
                    [...pendingInvoices].sort((a, b) => new Date(b.date) - new Date(a.date)).map((inv) => (
                      <tr key={inv.invoiceNumber} className="hover:bg-slate-800/40">
                        <td className="p-3 font-mono font-medium text-white">{inv.invoiceNumber}</td>
                        {/* <td className="p-3 font-mono text-slate-300">{inv.baseInvoiceNumber || '-'}</td> */}
                        <td className="p-3 text-slate-200">{inv.clientName}</td>
                        <td className="p-3 text-right font-mono text-slate-200">{formatCurrency(calculateNetInvoiceTotal(inv))}</td>
                        <td className="p-3 text-slate-400">{formatDate(inv.date)}</td>
                        <td className="p-3 text-right font-mono text-slate-300">{formatCurrency(inv.paidAmount)}</td>
                        <td className="p-3 text-right font-mono text-slate-300">{formatCurrency(inv.advanceAmount)}</td>
                        <td className="p-3 text-right font-mono font-bold text-amber-400">
                          {formatCurrency(inv.remainingBalance)}
                        </td>
                        <td className="p-3 text-center">
                          {inv.pendingStatus === 'Pending' || inv.remainingBalance > 0 ? (
                            <button
                              onClick={() => handleSelectPendingInvoice(inv.invoiceNumber)}
                              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold text-[11px] transition-colors cursor-pointer"
                            >
                              Settle Part
                            </button>
                          ) : (
                            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md font-semibold text-[10px]">
                              Settled
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="9" className="text-center py-8 text-slate-400">
                        No pending invoices found matching this customer.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 2: Invoice Submission Success Popup */}
      {isSuccessModalOpen && submittedData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl max-w-lg w-full p-6 sm:p-8 space-y-6 text-slate-100 animate-in zoom-in-95 duration-200">
            
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-3xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-white tracking-tight">
                Invoice Submitted & Processed!
              </h3>
              <p className="text-xs text-slate-400">
                Invoice ID: <span className="font-mono font-bold text-blue-400">{submittedData.invoiceNumber}</span>
              </p>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Client:</span>
                <span className="font-semibold text-white">{submittedData.clientName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Contact:</span>
                <span className="font-semibold text-white">{submittedData.mobileNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Total Bill:</span>
                <span className="font-mono font-bold text-white">{formatCurrency(calculateNetInvoiceTotal(submittedData))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Amount Paid Today:</span>
                <span className="font-mono text-emerald-400">{formatCurrency(submittedData.paidAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Remaining Balance:</span>
                <span className={`font-mono font-bold ${submittedData.remainingBalance > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {formatCurrency(submittedData.remainingBalance)}
                </span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handlePrintSubmitted}
                className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Download Invoice</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    dispatch(setSuccessModalOpen(false));
                    navigate('/history');
                  }}
                  className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-slate-700"
                >
                  <HistoryIcon className="w-3.5 h-3.5 text-blue-400" />
                  <span>View in History</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    dispatch(setSuccessModalOpen(false));
                  }}
                  className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-xl transition-colors cursor-pointer border border-slate-700"
                >
                  <span>New Invoice</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default InvoiceForm;
