//Commented on 2026/08/25

// import React, { useEffect, useState, useRef } from 'react';
// import { useSelector, useDispatch } from 'react-redux';
// import { fetchCompanyInvoices, setSearchTerm, setStatusFilter, setSorting } from '../redux/slices/historySlice';
// import { formatCurrency, formatDate, parseFormattedNumber, normalizeDotNetArray } from '../utils/formatters';
// import ViewPort from './ViewPort';
// import {
//   Search,
//   History as HistoryIcon,
//   DollarSign,
//   Receipt,
//   AlertCircle,
//   CheckCircle2,
//   ArrowUpDown,
//   X,
//   Eye,
//   RefreshCw,
// } from 'lucide-react';
// import formbg from '../images/Formbg.png';

// const History = () => {
//   const dispatch = useDispatch();
//   const user = useSelector((state) => state.auth.user);
//   const { invoices, searchTerm, statusFilter, sortBy, sortDirection, loading } = useSelector(
//     (state) => state.history
//   );

//   const [selectedInvoice, setSelectedInvoice] = useState(null);
//   const invoicePrintRef = useRef(null);

//   useEffect(() => {
//     if (user && user.companyID) {
//       dispatch(fetchCompanyInvoices(user.companyID));
//     }
//   }, [user, dispatch]);

//   // Helper to get net total bill value (after taxes and discounts)
//   const getInvoiceNetTotal = (inv) => {
//     const items = normalizeDotNetArray(inv.items);
//     if (items.length > 0) {
//       const sub = items.reduce(
//         (sum, item) => sum + parseFormattedNumber(item.quantity) * parseFormattedNumber(item.unitPrice),
//         0
//       );
//       const taxVal = parseFormattedNumber(inv.tax);
//       const discountVal = parseFormattedNumber(inv.discount);
//       if (sub > 0 && (taxVal > 0 || discountVal > 0)) {
//         return Math.max(0, sub + (sub * taxVal) / 100 - (sub * discountVal) / 100);
//       }
//     }
//     return parseFormattedNumber(inv.total);
//   };

//   // Compute KPI metrics using consolidated invoice totals and collections
//   const totalInvoiced = invoices.reduce((acc, inv) => acc + (parseFormattedNumber(inv.total) || getInvoiceNetTotal(inv)), 0);
//   const totalPaid = invoices.reduce((acc, inv) => acc + parseFormattedNumber(inv.paidAmount), 0);
//   const totalOutstanding = invoices.reduce((acc, inv) => acc + parseFormattedNumber(inv.remainingBalance), 0);
//   const pendingCount = invoices.filter((inv) => parseFormattedNumber(inv.remainingBalance) > 0).length;

//   // Filter & Search
//   const filteredInvoices = invoices.filter((inv) => {
//     const term = searchTerm.toLowerCase();
//     const matchesSearch =
//       !searchTerm ||
//       (inv.clientName && inv.clientName.toLowerCase().includes(term)) ||
//       (inv.client?.clientName && inv.client.clientName.toLowerCase().includes(term)) ||
//       (inv.mobileNumber && inv.mobileNumber.toLowerCase().includes(term)) ||
//       (inv.invoiceNumber && String(inv.invoiceNumber).toLowerCase().includes(term)) ||
//       (inv.baseInvoiceNumber && String(inv.baseInvoiceNumber).toLowerCase().includes(term));

//     const rem = parseFormattedNumber(inv.remainingBalance);
//     const matchesStatus =
//       statusFilter === 'all' ||
//       (statusFilter === 'completed' && rem === 0) ||
//       (statusFilter === 'pending' && rem > 0);

//     return matchesSearch && matchesStatus;
//   });

//   // Sorting
//   const sortedInvoices = [...filteredInvoices].sort((a, b) => {
//     let aVal, bVal;
//     if (sortBy === 'date') {
//       aVal = new Date(a.date || 0).getTime();
//       bVal = new Date(b.date || 0).getTime();
//     } else if (sortBy === 'total') {
//       aVal = getInvoiceNetTotal(a);
//       bVal = getInvoiceNetTotal(b);
//     } else {
//       aVal = String(a.invoiceNumber || '');
//       bVal = String(b.invoiceNumber || '');
//     }

//     if (sortDirection === 'asc') {
//       return aVal > bVal ? 1 : -1;
//     }
//     return aVal < bVal ? 1 : -1;
//   });

//   const handleRefresh = () => {
//     if (user && user.companyID) {
//       dispatch(fetchCompanyInvoices(user.companyID));
//     }
//   };

//   return (
//     <div
//       className="min-h-screen p-4 sm:p-6 lg:p-8 bg-slate-950/95 flex flex-col items-center justify-start relative"
//       style={{
//         backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.94), rgba(15, 23, 42, 0.98)), url(${formbg})`,
//         backgroundSize: 'cover',
//         backgroundPosition: 'center',
//         backgroundAttachment: 'fixed',
//       }}
//     >
//       <div className="w-full max-w-6xl space-y-6">
        
//         {/* Header */}
//         <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-6 rounded-3xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
//           <div>
//             <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">
//               <HistoryIcon className="w-4 h-4" />
//               <span>Payment & Settlement Records</span>
//             </div>
//             <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
//               Payment & Invoice History
//             </h1>
//             <p className="text-sm text-slate-400 mt-0.5">
//               Company ID: #{user ? user.companyID : '1'} &bull; Search past invoices by customer name, mobile number, or ID
//             </p>
//           </div>

//           <button
//             onClick={handleRefresh}
//             disabled={loading}
//             className="self-start md:self-auto px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
//           >
//             <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-400' : ''}`} />
//             <span>Refresh Data</span>
//           </button>
//         </div>

//         {/* KPI Metrics Summary Bar */}
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
//           <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 p-4 rounded-2xl shadow-lg flex items-center gap-3">
//             <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
//               <DollarSign className="w-6 h-6" />
//             </div>
//             <div>
//               <p className="text-xs text-slate-400 font-medium">Total Invoiced</p>
//               <p className="text-lg font-bold text-white font-mono">{formatCurrency(totalInvoiced)}</p>
//             </div>
//           </div>

//           <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 p-4 rounded-2xl shadow-lg flex items-center gap-3">
//             <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
//               <CheckCircle2 className="w-6 h-6" />
//             </div>
//             <div>
//               <p className="text-xs text-slate-400 font-medium">Total Collected</p>
//               <p className="text-lg font-bold text-emerald-400 font-mono">{formatCurrency(totalPaid)}</p>
//             </div>
//           </div>

//           <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 p-4 rounded-2xl shadow-lg flex items-center gap-3">
//             <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
//               <AlertCircle className="w-6 h-6" />
//             </div>
//             <div>
//               <p className="text-xs text-slate-400 font-medium">Outstanding Balance</p>
//               <p className="text-lg font-bold text-amber-400 font-mono">{formatCurrency(totalOutstanding)}</p>
//             </div>
//           </div>

//           <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 p-4 rounded-2xl shadow-lg flex items-center gap-3">
//             <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
//               <Receipt className="w-6 h-6" />
//             </div>
//             <div>
//               <p className="text-xs text-slate-400 font-medium">Total Invoices</p>
//               <p className="text-lg font-bold text-white">
//                 {invoices.length} <span className="text-xs font-normal text-slate-400">({pendingCount} pending)</span>
//               </p>
//             </div>
//           </div>

//         </div>

//         {/* Filter and Search Controls */}
//         <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-4 rounded-2xl shadow-xl flex flex-col md:flex-row gap-4 justify-between items-center">
          
//           {/* Search Input */}
//           <div className="relative w-full md:w-96">
//             <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
//             <input
//               type="text"
//               value={searchTerm}
//               onChange={(e) => dispatch(setSearchTerm(e.target.value))}
//               placeholder="Search by customer, phone, or invoice #..."
//               className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
//             />
//             {searchTerm && (
//               <button
//                 onClick={() => dispatch(setSearchTerm(''))}
//                 className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
//               >
//                 <X className="w-4 h-4" />
//               </button>
//             )}
//           </div>

//           {/* Status Tabs and Sorting */}
//           <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end overflow-x-auto">
            
//             {/* Status Tabs */}
//             <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700/80 text-xs font-medium shrink-0">
//               <button
//                 onClick={() => dispatch(setStatusFilter('all'))}
//                 className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
//                   statusFilter === 'all' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
//                 }`}
//               >
//                 All ({invoices.length})
//               </button>
//               <button
//                 onClick={() => dispatch(setStatusFilter('completed'))}
//                 className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
//                   statusFilter === 'completed' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
//                 }`}
//               >
//                 Settled
//               </button>
//               <button
//                 onClick={() => dispatch(setStatusFilter('pending'))}
//                 className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
//                   statusFilter === 'pending' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
//                 }`}
//               >
//                 Pending ({pendingCount})
//               </button>
//             </div>

//             {/* Sort Dropdown */}
//             <button
//               onClick={() => dispatch(setSorting('date'))}
//               className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-xl border border-slate-700 flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
//             >
//               <ArrowUpDown className="w-3.5 h-3.5 text-blue-400" />
//               <span>Sort by {sortBy === 'date' ? 'Date' : sortBy} ({sortDirection})</span>
//             </button>

//           </div>

//         </div>

//         {/* Invoice Records Table */}
//         <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl shadow-xl overflow-hidden">
//           <div className="overflow-x-auto">
//             <table className="w-full text-left text-sm">
//               <thead className="bg-slate-800/80 text-xs font-semibold uppercase text-slate-400 tracking-wider">
//                 <tr>
//                   <th className="px-4 py-3">Invoice Number</th>
//                   <th className="px-4 py-3">Base Invoice</th>
//                   <th className="px-4 py-3">Client / Payer</th>
//                   <th className="px-4 py-3">Date</th>
//                   <th className="px-4 py-3 text-right">Total Bill</th>
//                   <th className="px-4 py-3 text-right">Paid Amount</th>
//                   <th className="px-4 py-3 text-right">Remaining Balance</th>
//                   <th className="px-4 py-3 text-center">Status</th>
//                   <th className="px-4 py-3 text-center">Action</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
//                 {loading ? (
//                   <tr>
//                     <td colSpan="9" className="text-center py-12 text-slate-400">
//                       <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-400" />
//                       <span>Loading invoice records...</span>
//                     </td>
//                   </tr>
//                 ) : sortedInvoices.length > 0 ? (
//                   sortedInvoices.map((inv, idx) => {
//                     const rem = parseFormattedNumber(inv.remainingBalance);
//                     const isSettled = rem === 0;
//                     return (
//                       <tr key={inv.invoiceNumber || idx} className="hover:bg-slate-800/30 transition-colors">
//                         <td className="px-4 py-3 font-mono font-semibold text-white">
//                           {inv.invoiceNumber}
//                         </td>
//                         <td className="px-4 py-3 font-mono text-slate-400 text-xs">
//                           {inv.baseInvoiceNumber || '-'}
//                         </td>
//                         <td className="px-4 py-3">
//                           <p className="font-semibold text-slate-200">
//                             {inv.clientName || inv.client?.clientName || 'Walk-in Customer'}
//                           </p>
//                           {inv.mobileNumber && (
//                             <p className="text-xs text-slate-400 font-mono">{inv.mobileNumber}</p>
//                           )}
//                         </td>
//                         <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
//                           {formatDate(inv.date)}
//                         </td>
//                         <td className="px-4 py-3 text-right font-mono font-semibold text-slate-200">
//                           {formatCurrency(parseFormattedNumber(inv.total) || getInvoiceNetTotal(inv))}
//                         </td>
//                         <td className="px-4 py-3 text-right font-mono text-emerald-400">
//                           {formatCurrency(inv.paidAmount)}
//                           {inv.advanceAmount > 0 && inv.paidAmount > inv.advanceAmount && (
//                             <span className="block text-[10px] text-slate-400 font-sans">
//                               (Adv: {formatCurrency(inv.advanceAmount)})
//                             </span>
//                           )}
//                         </td>
//                         <td className="px-4 py-3 text-right font-mono font-bold">
//                           <span className={isSettled ? 'text-slate-400' : 'text-amber-400'}>
//                             {formatCurrency(rem)}
//                           </span>
//                         </td>
//                         <td className="px-4 py-3 text-center whitespace-nowrap">
//                           {isSettled ? (
//                             <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
//                               <CheckCircle2 className="w-3 h-3" />
//                               <span>{inv.paymentInstancesCount > 1 ? `Settled (${inv.paymentInstancesCount} Pymts)` : 'Settled'}</span>
//                             </span>
//                           ) : (
//                             <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
//                               <AlertCircle className="w-3 h-3" />
//                               <span>{inv.advanceAmount > 0 ? 'Part Paid' : 'Pending'}</span>
//                             </span>
//                           )}
//                         </td>
//                         <td className="px-4 py-3 text-center">
//                           <button
//                             onClick={() => setSelectedInvoice(inv)}
//                             className="p-1.5 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 hover:text-blue-300 rounded-lg transition-colors cursor-pointer"
//                             title="View & Print Invoice"
//                           >
//                             <Eye className="w-4 h-4" />
//                           </button>
//                         </td>
//                       </tr>
//                     );
//                   })
//                 ) : (
//                   <tr>
//                     <td colSpan="9" className="text-center py-12 text-slate-400">
//                       No invoices found matching your criteria.
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>

//       </div>

//       {/* Invoice Preview & Print Modal */}
//       {selectedInvoice && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
//           <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl max-w-4xl w-full p-6 my-8 space-y-4">
//             <div className="flex items-center justify-between border-b border-slate-800 pb-3">
//               <h3 className="text-lg font-bold text-white flex items-center gap-2">
//                 <Receipt className="w-5 h-5 text-blue-400" />
//                 <span>Invoice Preview: #{selectedInvoice.invoiceNumber}</span>
//               </h3>
//               <button
//                 onClick={() => setSelectedInvoice(null)}
//                 className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
//               >
//                 <X className="w-5 h-5" />
//               </button>
//             </div>

//             <div ref={invoicePrintRef} className="max-h-[75vh] overflow-y-auto rounded-2xl bg-white p-2 text-black">
//               <ViewPort invoiceData={selectedInvoice} onPrint={() => window.print()} invoiceRef={invoicePrintRef} />
//             </div>
//           </div>
//         </div>
//       )}

//     </div>
//   );
// };

// export default History;


import React, { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchCompanyInvoices, setSearchTerm, setStatusFilter, setSorting } from '../redux/slices/historySlice';
import { formatCurrency, formatDate, parseFormattedNumber } from '../utils/formatters';
import ViewPort from './ViewPort';
import {
  Search,
  History as HistoryIcon,
  DollarSign,
  Receipt,
  AlertCircle,
  CheckCircle2,
  ArrowUpDown,
  X,
  Eye,
  RefreshCw,
} from 'lucide-react';
import formbg from '../images/Formbg.png';

const History = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const { invoices, summary, searchTerm, statusFilter, sortBy, sortDirection, loading } = useSelector(
    (state) => state.history
  );

  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const invoicePrintRef = useRef(null);

  useEffect(() => {
    if (user && user.companyID) {
      dispatch(fetchCompanyInvoices(user.companyID));
    }
  }, [user, dispatch]);

  // KPI metrics now come straight from the backend - each invoice is counted once
  const totalInvoiced = parseFormattedNumber(summary.totalInvoiced);
  const totalPaid = parseFormattedNumber(summary.totalCollected);
  const totalOutstanding = parseFormattedNumber(summary.outstandingBalance);
  const pendingCount = summary.pendingInvoices || 0;

  // Filter & Search
  const filteredInvoices = invoices.filter((inv) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      !searchTerm ||
      (inv.clientName && inv.clientName.toLowerCase().includes(term)) ||
      (inv.client?.clientName && inv.client.clientName.toLowerCase().includes(term)) ||
      (inv.mobileNumber && inv.mobileNumber.toLowerCase().includes(term)) ||
      (inv.invoiceNumber && String(inv.invoiceNumber).toLowerCase().includes(term));

    const rem = parseFormattedNumber(inv.remainingBalance);
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'completed' && rem === 0) ||
      (statusFilter === 'pending' && rem > 0);

    return matchesSearch && matchesStatus;
  });

  // Sorting
  const sortedInvoices = [...filteredInvoices].sort((a, b) => {
    let aVal, bVal;
    if (sortBy === 'date') {
      aVal = new Date(a.date || 0).getTime();
      bVal = new Date(b.date || 0).getTime();
    } else if (sortBy === 'total') {
      aVal = parseFormattedNumber(a.total);
      bVal = parseFormattedNumber(b.total);
    } else {
      aVal = String(a.invoiceNumber || '');
      bVal = String(b.invoiceNumber || '');
    }

    if (sortDirection === 'asc') {
      return aVal > bVal ? 1 : -1;
    }
    return aVal < bVal ? 1 : -1;
  });

  const handleRefresh = () => {
    if (user && user.companyID) {
      dispatch(fetchCompanyInvoices(user.companyID));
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
        
        {/* Header */}
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-6 rounded-3xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">
              <HistoryIcon className="w-4 h-4" />
              <span>Payment & Settlement Records</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Payment & Invoice History
            </h1>
            <p className="text-sm text-slate-400 mt-0.5">
              Company ID: #{user ? user.companyID : '1'} &bull; Search past invoices by customer name, mobile number, or ID
            </p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={loading}
            className="self-start md:self-auto px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-400' : ''}`} />
            <span>Refresh Data</span>
          </button>
        </div>

        {/* KPI Metrics Summary Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 p-4 rounded-2xl shadow-lg flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-white font-medium">Total Invoiced</p>
              <p className="text-lg font-bold text-white font-mono">{formatCurrency(totalInvoiced)}</p>
            </div>
          </div>

          <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 p-4 rounded-2xl shadow-lg flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-white font-medium">Total Collected</p>
              <p className="text-lg font-bold text-emerald-400 font-mono">{formatCurrency(totalPaid)}</p>
            </div>
          </div>

          <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 p-4 rounded-2xl shadow-lg flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-white font-medium">Outstanding Balance</p>
              <p className="text-lg font-bold text-amber-400 font-mono">{formatCurrency(totalOutstanding)}</p>
            </div>
          </div>

          <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 p-4 rounded-2xl shadow-lg flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
              <Receipt className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-white font-medium">Total Invoices</p>
              <p className="text-lg font-bold text-white">
                {summary.totalInvoices || invoices.length} <span className="text-xs font-normal text-slate-400">({pendingCount} pending)</span>
              </p>
            </div>
          </div>

        </div>

        {/* Filter and Search Controls */}
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-4 rounded-2xl shadow-xl flex flex-col md:flex-row gap-4 justify-between items-center">
          
          {/* Search Input */}
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => dispatch(setSearchTerm(e.target.value))}
              placeholder="Search by customer, phone, or invoice #..."
              className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {searchTerm && (
              <button
                onClick={() => dispatch(setSearchTerm(''))}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Status Tabs and Sorting */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end overflow-x-auto">
            
            {/* Status Tabs */}
            <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700/80 text-xs font-medium shrink-0">
              <button
                onClick={() => dispatch(setStatusFilter('all'))}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  statusFilter === 'all' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                All ({invoices.length})
              </button>
              <button
                onClick={() => dispatch(setStatusFilter('completed'))}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  statusFilter === 'completed' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Settled
              </button>
              <button
                onClick={() => dispatch(setStatusFilter('pending'))}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  statusFilter === 'pending' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Pending ({pendingCount})
              </button>
            </div>

            {/* Sort Dropdown */}
            <button
              onClick={() => dispatch(setSorting('date'))}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-xl border border-slate-700 flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-blue-400" />
              <span>Sort by {sortBy === 'date' ? 'Date' : sortBy}</span>
            </button>

          </div>

        </div>

        {/* Invoice Records Table */}
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-800/80 text-xs font-semibold uppercase text-white tracking-wider">
                <tr>
                  <th className="px-4 py-3">Invoice Number</th>
                  <th className="px-4 py-3 text-center">Payments</th>
                  <th className="px-4 py-3">Client / Payer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Total Bill</th>
                  <th className="px-4 py-3 text-right">Paid Amount</th>
                  <th className="px-4 py-3 text-right">Remaining Balance</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                {loading ? (
                  <tr>
                    <td colSpan="9" className="text-center py-12 text-slate-400">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-400" />
                      <span>Loading invoice records...</span>
                    </td>
                  </tr>
                ) : sortedInvoices.length > 0 ? (
                  sortedInvoices.map((inv, idx) => {
                    const rem = parseFormattedNumber(inv.remainingBalance);
                    const isSettled = rem === 0;
                    return (
                      <tr key={inv.invoiceNumber || idx} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-4 py-3 font-mono font-semibold text-white">
                          {inv.invoiceNumber}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="inline-flex items-center justify-center min-w-[1.75rem] px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                            {inv.paymentCount || 0}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-200">
                            {inv.clientName || inv.client?.clientName || 'Walk-in Customer'}
                          </p>
                          {inv.mobileNumber && (
                            <p className="text-xs text-slate-400 font-mono">{inv.mobileNumber}</p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
                          {formatDate(inv.date)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-slate-200">
                          {formatCurrency(inv.total)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-emerald-400">
                          {formatCurrency(inv.paidAmount)}
                          {inv.advanceAmount > 0 && (
                            <span className="block text-[10px] text-slate-400 font-sans">
                              (incl. advance {formatCurrency(inv.advanceAmount)})
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold">
                          <span className={isSettled ? 'text-slate-400' : 'text-amber-400'}>
                            {formatCurrency(rem)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          {isSettled ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>{inv.paymentCount > 1 ? `Settled (${inv.paymentCount} payments)` : 'Settled'}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                              <AlertCircle className="w-3 h-3" />
                              <span>{parseFormattedNumber(inv.paidAmount) > 0 ? 'Part Paid' : 'Pending'}</span>
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => setSelectedInvoice(inv)}
                            className="p-1.5 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 hover:text-blue-300 rounded-lg transition-colors cursor-pointer"
                            title="View & Print Invoice"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="9" className="text-center py-12 text-slate-400">
                      No invoices found matching your criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Invoice Preview & Print Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl max-w-4xl w-full p-6 my-8 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Receipt className="w-5 h-5 text-blue-400" />
                <span>Invoice Preview: #{selectedInvoice.invoiceNumber}</span>
              </h3>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div ref={invoicePrintRef} className="max-h-[75vh] overflow-y-auto rounded-2xl bg-white p-2 text-black">
              <ViewPort invoiceData={selectedInvoice} onPrint={() => window.print()} invoiceRef={invoicePrintRef} />
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default History;
