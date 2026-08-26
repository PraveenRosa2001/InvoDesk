//commented on 2026/08/25

// import apiClient from './apiClient';

// export const invoiceService = {
//   // Create / submit new or split part-payment invoice
//   createInvoice: async (invoiceData) => {
//     const response = await apiClient.post('/Invoice', invoiceData);
//     return response.data;
//   },

//   // Get invoice details by invoice number
//   getInvoiceByNumber: async (invoiceNumber) => {
//     const response = await apiClient.get(`/Invoice/${invoiceNumber}`);
//     return response.data;
//   },

//   // Get pending invoices for a customer to settle balances
//   getPendingInvoicesByCustomer: async (clientName, mobileNumber) => {
//     const response = await apiClient.get('/Invoice/PendingByCustomer', {
//       params: { clientName, mobileNumber },
//     });
//     return response.data;
//   },

//   // Get all invoices for a company
//   getCompanyInvoices: async (companyId) => {
//     const response = await apiClient.get(`/Invoice/Company/${companyId}`);
//     return response.data;
//   },

//   // Check if mobile number exists
//   checkMobileExists: async (mobileNumber) => {
//     const response = await apiClient.get(`/Invoice/check-mobile-exists/${mobileNumber}`);
//     return response.data;
//   },

//   // Get unsettled invoices
//   getUnsettledInvoices: async (clientName, mobileNumber) => {
//     const response = await apiClient.get('/Invoice/Unsettled', {
//       params: { clientName, mobileNumber },
//     });
//     return response.data;
//   },
// };

// export default invoiceService;

import apiClient from './apiClient';

export const invoiceService = {
  // Create a brand new invoice (with optional advance / counter payment)
  createInvoice: async (invoiceData) => {
    const response = await apiClient.post('/Invoice', invoiceData);
    return response.data;
  },

  // Record a settlement payment against an EXISTING invoice.
  // No new invoice row is created - the same invoice is updated.
  addPayment: async (invoiceNumber, { amount, userID }) => {
    const response = await apiClient.post(`/Invoice/${invoiceNumber}/payments`, {
      amount,
      userID,
    });
    return response.data;
  },

  // Get invoice details (items + full payment history)
  getInvoiceByNumber: async (invoiceNumber) => {
    const response = await apiClient.get(`/Invoice/${invoiceNumber}`);
    return response.data;
  },

  // Get all payment instances for an invoice
  getPaymentsByInvoice: async (invoiceNumber) => {
    const response = await apiClient.get(`/Invoice/${invoiceNumber}/payments`);
    return response.data;
  },

  // Get invoices with an outstanding balance for a customer
  getPendingInvoicesByCustomer: async (clientName, mobileNumber) => {
    const response = await apiClient.get('/Invoice/PendingByCustomer', {
      params: { clientName, mobileNumber },
    });
    return response.data;
  },

  // Get all invoices for a company (one row per invoice)
  getCompanyInvoices: async (companyId) => {
    const response = await apiClient.get(`/Invoice/Company/${companyId}`);
    return response.data;
  },

  // Server-calculated KPI totals for the history page
  getCompanySummary: async (companyId) => {
    const response = await apiClient.get(`/Invoice/Summary/${companyId}`);
    return response.data;
  },

  // Check if mobile number exists
  checkMobileExists: async (mobileNumber) => {
    const response = await apiClient.get(`/Invoice/check-mobile-exists/${mobileNumber}`);
    return response.data;
  },
};

export default invoiceService;