//commented on 2026/08/25

// /**
//  * Safely parses any formatted number or string into a float
//  */
// export const parseFormattedNumber = (value) => {
//   if (value === null || value === undefined || value === '') return 0;
//   if (typeof value === 'number') return isNaN(value) ? 0 : value;
//   const cleaned = String(value).replace(/,/g, '').trim();
//   const parsed = parseFloat(cleaned);
//   return isNaN(parsed) ? 0 : parsed;
// };

// /**
//  * Formats a number with thousand separators and 2 decimal places
//  */
// export const formatNumber = (value, decimals = 2) => {
//   const num = parseFormattedNumber(value);
//   return num.toLocaleString('en-US', {
//     minimumFractionDigits: decimals,
//     maximumFractionDigits: decimals,
//   });
// };

// /**
//  * Formats a number as currency (e.g. Rs. 1,500.00)
//  */
// export const formatCurrency = (value, prefix = 'Rs. ') => {
//   return `${prefix}${formatNumber(value, 2)}`;
// };

// /**
//  * Formats date into YYYY-MM-DD
//  */
// export const formatDate = (dateInput) => {
//   if (!dateInput) return 'N/A';
//   const date = new Date(dateInput);
//   if (isNaN(date.getTime())) return 'Invalid Date';
//   return date.toISOString().split('T')[0];
// };

// /**
//  * Formats date into human-readable format (e.g., Oct 24, 2026)
//  */
// export const formatReadableDate = (dateInput) => {
//   if (!dateInput) return 'N/A';
//   const date = new Date(dateInput);
//   if (isNaN(date.getTime())) return 'Invalid Date';
//   return date.toLocaleDateString('en-US', {
//     year: 'numeric',
//     month: 'short',
//     day: 'numeric',
//   });
// };

// /**
//  * Validates Sri Lankan / international mobile numbers (10 digits)
//  */
// export const validateMobileNumber = (mobileNumber) => {
//   if (!mobileNumber || !mobileNumber.trim()) {
//     return 'Mobile number is required';
//   }
//   const cleanNumber = mobileNumber.replace(/[\s-]/g, '');
//   if (!/^\d{9,12}$/.test(cleanNumber)) {
//     return 'Please enter a valid mobile number (9-12 digits)';
//   }
//   return '';
// };

// /**
//  * Normalizes arrays from .NET backend that may contain `$values` wrapper
//  */
// export const normalizeDotNetArray = (data) => {
//   if (!data) return [];
//   if (Array.isArray(data)) return data;
//   if (data.$values && Array.isArray(data.$values)) return data.$values;
//   return [];
// };

// /**
//  * Calculates the net invoice total after adding tax and subtracting discount
//  */
// export const calculateNetInvoiceTotal = (invoice) => {
//   if (!invoice) return 0;
//   const items = normalizeDotNetArray(invoice.items);
//   if (items.length > 0) {
//     const subtotal = items.reduce(
//       (sum, item) => sum + parseFormattedNumber(item.quantity) * parseFormattedNumber(item.unitPrice),
//       0
//     );
//     const taxVal = parseFormattedNumber(invoice.tax);
//     const discountVal = parseFormattedNumber(invoice.discount);
//     if (subtotal > 0 && (taxVal > 0 || discountVal > 0)) {
//       const taxAmount = (subtotal * taxVal) / 100;
//       const totalWithTax = subtotal + taxAmount;
//       const discountAmount = (totalWithTax * discountVal) / 100;
//       return Math.max(0, totalWithTax - discountAmount);
//     }
//     if (subtotal > 0) return subtotal;
//   }
//   return parseFormattedNumber(invoice.total);
// };

// /**
//  * Groups and consolidates multi-instance / split-payment invoice records by parent invoice (baseInvoiceNumber or invoiceNumber).
//  * Prevents duplicate counting of invoice totals and calculates accurate cumulative paid amounts and current remaining balances.
//  */
// export const consolidateInvoiceList = (rawInvoices) => {
//   const list = normalizeDotNetArray(rawInvoices);
//   if (!list || list.length === 0) return [];

//   const invoiceMap = new Map();

//   // Process all records
//   list.forEach((record) => {
//     if (!record) return;
//     // Master key is baseInvoiceNumber if present and not empty, otherwise invoiceNumber
//     const masterKey = String(record.baseInvoiceNumber || record.invoiceNumber || '').trim();
//     if (!masterKey) return;

//     if (!invoiceMap.has(masterKey)) {
//       invoiceMap.set(masterKey, {
//         masterInvoiceNumber: masterKey,
//         records: [record],
//       });
//     } else {
//       invoiceMap.get(masterKey).records.push(record);
//     }
//   });

//   const consolidated = [];

//   invoiceMap.forEach(({ masterInvoiceNumber, records }) => {
//     // Sort transactions chronologically
//     const sortedRecords = [...records].sort((a, b) => {
//       const timeA = new Date(a.date || 0).getTime();
//       const timeB = new Date(b.date || 0).getTime();
//       return timeA - timeB;
//     });

//     const rootRecord = sortedRecords[0];
//     const latestRecord = sortedRecords[sortedRecords.length - 1];

//     // Net total of the invoice (counted exactly once)
//     const netTotal = calculateNetInvoiceTotal(rootRecord) || parseFormattedNumber(rootRecord.total) || calculateNetInvoiceTotal(latestRecord);

//     // Initial advance amount (if any)
//     const advanceAmount = Math.max(...records.map((r) => parseFormattedNumber(r.advanceAmount) || 0));

//     // Latest remaining balance from the most recent transaction
//     const latestRemaining = parseFormattedNumber(latestRecord.remainingBalance);

//     // Cumulative paid across all instances
//     const totalPaidAmount = Math.max(0, netTotal - latestRemaining);

//     // Transaction history summary
//     const transactionInstances = records.map((r) => ({
//       invoiceNumber: r.invoiceNumber,
//       date: r.date,
//       paidAmount: parseFormattedNumber(r.paidAmount),
//       advanceAmount: parseFormattedNumber(r.advanceAmount),
//       remainingBalance: parseFormattedNumber(r.remainingBalance),
//       pendingStatus: r.pendingStatus,
//     }));

//     // Line items from record with items
//     const itemsRecord = records.find((r) => normalizeDotNetArray(r.items).length > 0) || latestRecord || rootRecord;
//     const items = normalizeDotNetArray(itemsRecord.items);

//     consolidated.push({
//       ...latestRecord,
//       invoiceNumber: masterInvoiceNumber,
//       baseInvoiceNumber: rootRecord.baseInvoiceNumber || masterInvoiceNumber,
//       clientName: latestRecord.clientName || rootRecord.clientName || '',
//       mobileNumber: latestRecord.mobileNumber || rootRecord.mobileNumber || '',
//       date: latestRecord.date || rootRecord.date,
//       createdDate: rootRecord.date,
//       total: netTotal,
//       tax: latestRecord.tax || rootRecord.tax || 0,
//       discount: latestRecord.discount || rootRecord.discount || 0,
//       advanceAmount: advanceAmount,
//       paidAmount: totalPaidAmount,
//       remainingBalance: latestRemaining,
//       pendingStatus: latestRemaining === 0 ? 'Completed' : 'Pending',
//       items: items,
//       paymentInstancesCount: records.length,
//       paymentTransactions: transactionInstances,
//     });
//   });

//   return consolidated;
// };


/**
 * Safely parses any formatted number or string into a float
 */
export const parseFormattedNumber = (value) => {
  if (value === null || value === undefined || value === '') return 0;
  if (typeof value === 'number') return isNaN(value) ? 0 : value;
  const cleaned = String(value).replace(/,/g, '').trim();
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
};

/**
 * Formats a number with thousand separators and 2 decimal places
 */
export const formatNumber = (value, decimals = 2) => {
  const num = parseFormattedNumber(value);
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

/**
 * Formats a number as currency (e.g. Rs. 1,500.00)
 */
export const formatCurrency = (value, prefix = 'Rs. ') => {
  return `${prefix}${formatNumber(value, 2)}`;
};

/**
 * Formats date into YYYY-MM-DD
 */
export const formatDate = (dateInput) => {
  if (!dateInput) return 'N/A';
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return 'Invalid Date';
  return date.toISOString().split('T')[0];
};

/**
 * Formats date into human-readable format (e.g., Oct 24, 2026)
 */
export const formatReadableDate = (dateInput) => {
  if (!dateInput) return 'N/A';
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return 'Invalid Date';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Validates Sri Lankan / international mobile numbers
 */
export const validateMobileNumber = (mobileNumber) => {
  if (!mobileNumber || !mobileNumber.trim()) {
    return 'Mobile number is required';
  }
  const cleanNumber = mobileNumber.replace(/[\s-]/g, '');
  if (!/^\d{9,12}$/.test(cleanNumber)) {
    return 'Please enter a valid mobile number (9-12 digits)';
  }
  return '';
};

/**
 * Normalizes arrays from .NET backend that may contain `$values` wrapper
 */
export const normalizeDotNetArray = (data) => {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (data.$values && Array.isArray(data.$values)) return data.$values;
  return [];
};

/**
 * Returns the invoice total.
 * The backend now calculates and stores the final total (after tax and
 * discount), so this simply reads it. Items are used only as a fallback.
 */
export const calculateNetInvoiceTotal = (invoice) => {
  if (!invoice) return 0;

  const stored = parseFormattedNumber(invoice.total);
  if (stored > 0) return stored;

  const items = normalizeDotNetArray(invoice.items);
  if (items.length === 0) return 0;

  const subtotal = items.reduce(
    (sum, item) => sum + parseFormattedNumber(item.quantity) * parseFormattedNumber(item.unitPrice),
    0
  );
  const afterDiscount = subtotal - (parseFormattedNumber(invoice.discount) / 100) * subtotal;
  return Math.max(0, afterDiscount + (parseFormattedNumber(invoice.tax) / 100) * afterDiscount);
};