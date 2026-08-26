//Commented on 2026/08/25

// import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
// import invoiceService from '../../services/invoiceService';
// import { parseFormattedNumber, normalizeDotNetArray, consolidateInvoiceList } from '../../utils/formatters';
// import { addToast, setSuccessModalOpen } from './uiSlice';

// // Helper to compute subtotal from items
// const computeSubtotal = (items) => {
//   return items.reduce((sum, item) => {
//     const qty = parseFormattedNumber(item.quantity);
//     const price = parseFormattedNumber(item.unitPrice);
//     return sum + qty * price;
//   }, 0);
// };

// // Async Thunk: Search pending invoices for customer
// export const searchPendingInvoices = createAsyncThunk(
//   'invoice/searchPendingInvoices',
//   async ({ clientName, mobileNumber }, { rejectWithValue, dispatch }) => {
//     try {
//       const data = await invoiceService.getPendingInvoicesByCustomer(clientName, mobileNumber);
//       const invoices = consolidateInvoiceList(data);
//       if (invoices.length === 0) {
//         dispatch(addToast({ type: 'info', message: 'No pending invoices found for this customer.' }));
//       } else {
//         dispatch(addToast({ type: 'success', message: `Found ${invoices.length} past/pending invoice(s).` }));
//       }
//       return invoices;
//     } catch (error) {
//       dispatch(addToast({ type: 'error', message: error.message || 'Error searching invoices' }));
//       return rejectWithValue(error.message || 'Failed to search pending invoices');
//     }
//   }
// );

// // Async Thunk: Load specific invoice details into form for balance settlement
// export const loadInvoiceForSettlement = createAsyncThunk(
//   'invoice/loadInvoiceForSettlement',
//   async (invoiceNumber, { rejectWithValue, dispatch }) => {
//     try {
//       const invoiceData = await invoiceService.getInvoiceByNumber(invoiceNumber);
//       const items = normalizeDotNetArray(invoiceData.items).map((item, idx) => ({
//         id: idx + 1,
//         productName: item.productName || '',
//         quantity: item.quantity || 1,
//         unitPrice: item.unitPrice || 0,
//         amount: (item.unitPrice || 0) * (item.quantity || 1),
//       }));

//       dispatch(addToast({ type: 'info', message: `Loaded invoice ${invoiceNumber} for split payment settlement.` }));
//       return { invoiceData, items };
//     } catch (error) {
//       dispatch(addToast({ type: 'error', message: error.message || 'Error loading invoice details' }));
//       return rejectWithValue(error.message || 'Failed to load invoice items');
//     }
//   }
// );

// // Async Thunk: Submit Invoice (supports new invoices and split balance payments)
// export const submitInvoice = createAsyncThunk(
//   'invoice/submitInvoice',
//   async (_, { getState, rejectWithValue, dispatch }) => {
//     try {
//       const state = getState();
//       const auth = state.auth;
//       const inv = state.invoice;

//       if (!auth.user || !auth.user.userID) {
//         throw new Error('You must be logged in to create an invoice');
//       }

//       if (!inv.clientName.trim()) {
//         throw new Error('Client name is required');
//       }

//       if (inv.items.length === 0) {
//         throw new Error('Please add at least one line item');
//       }

//       for (let item of inv.items) {
//         if (!item.productName || !item.productName.trim()) {
//           throw new Error('Product name is required for all items');
//         }
//         if (parseFormattedNumber(item.quantity) <= 0) {
//           throw new Error(`Quantity for "${item.productName}" must be greater than 0`);
//         }
//         if (parseFormattedNumber(item.unitPrice) <= 0) {
//           throw new Error(`Unit price for "${item.productName}" must be greater than 0`);
//         }
//       }

//       const parsedPaid = parseFormattedNumber(inv.paidAmount);
//       const parsedAdvance = parseFormattedNumber(inv.advanceAmount);

//       if (inv.isAdvancePayment && parsedAdvance <= 0) {
//         throw new Error('Advance amount must be greater than 0 for advance payments');
//       }

//       if (!inv.isAdvancePayment && parsedPaid <= 0 && inv.remainingBalance > 0) {
//         throw new Error('Please enter the paid amount');
//       }

//       // Calculations: Tax is applied to Subtotal, Discount is applied to Total with Tax (Backend Parity)
//       const subtotal = computeSubtotal(inv.items);
//       const taxRate = parseFormattedNumber(inv.tax);
//       const discountRate = parseFormattedNumber(inv.discount);
//       const taxAmount = (subtotal * taxRate) / 100;
//       const totalWithTax = subtotal + taxAmount;
//       const discountAmount = (totalWithTax * discountRate) / 100;
//       const totalWithTaxAndDiscount = Math.max(0, totalWithTax - discountAmount);

//       let finalAdvanceAmount = 0;
//       let finalPaidAmount = parsedPaid;
//       let calculatedTotal = 0;
//       let newRemainingBalance = 0;

//       if (inv.isPendingInvoice) {
//         // SETTLING A PENDING / SPLIT INVOICE:
//         if (parsedPaid <= 0) {
//           throw new Error('Please enter the payment amount towards the outstanding balance');
//         }
//         calculatedTotal = inv.originalTotal || totalWithTaxAndDiscount;
//         finalAdvanceAmount = inv.advanceAmount || 0;
//         newRemainingBalance = Math.max(0, inv.remainingBalance - parsedPaid);
//       } else {
//         // CREATING A NEW INVOICE:
//         if (inv.isAdvancePayment && parsedAdvance <= 0) {
//           throw new Error('Advance amount must be greater than 0 for advance payments');
//         }
//         calculatedTotal = totalWithTaxAndDiscount;
//         finalAdvanceAmount = inv.isAdvancePayment ? parsedAdvance : 0;
//         newRemainingBalance = Math.max(0, totalWithTaxAndDiscount - (finalPaidAmount + finalAdvanceAmount));
//       }

//       // Every transaction gets a unique invoice number, while baseInvoiceNumber tracks parent bill
//       const finalInvoiceNumber = `INV_${Date.now()}`;
//       const finalBaseInvoiceNumber = inv.isPendingInvoice
//         ? (inv.baseInvoiceNumber || inv.invoiceNumber || finalInvoiceNumber)
//         : finalInvoiceNumber;
//       const finalBaseInvoiceNumberId = inv.isPendingInvoice ? (inv.baseInvoiceNumberId || 0) : 0;

//       const payload = {
//         invoiceNumber: finalInvoiceNumber,
//         baseInvoiceNumber: finalBaseInvoiceNumber,
//         baseInvoiceNumberId: finalBaseInvoiceNumberId,
//         userID: auth.user.userID,
//         companyID: auth.user.companyID,
//         total: calculatedTotal,
//         date: new Date().toISOString(),
//         clientId: inv.clientId || 0,
//         clientName: inv.clientName.trim(),
//         mobileNumber: inv.mobileNumber.trim(),
//         tax: inv.tax || 0,
//         discount: inv.discount || 0,
//         paidAmount: finalPaidAmount,
//         advanceAmount: finalAdvanceAmount,
//         remainingBalance: newRemainingBalance,
//         pendingStatus: newRemainingBalance > 0 ? 'Pending' : 'Completed',
//         items: inv.items.map((item) => ({
//           invoiceNumber: finalInvoiceNumber,
//           invoiceNumberId: 0,
//           productName: item.productName.trim(),
//           unitPrice: parseFormattedNumber(item.unitPrice),
//           quantity: parseFormattedNumber(item.quantity),
//         })),
//       };

//       await invoiceService.createInvoice(payload);
//       dispatch(setSuccessModalOpen(true));
//       dispatch(addToast({ 
//         type: 'success', 
//         message: inv.isPendingInvoice 
//           ? `Settlement of Rs. ${finalPaidAmount.toFixed(2)} processed for invoice ${finalBaseInvoiceNumber}!`
//           : `Invoice ${finalInvoiceNumber} processed successfully!` 
//       }));
//       return payload;
//     } catch (error) {
//       dispatch(addToast({ type: 'error', message: error.message || 'Failed to submit invoice' }));
//       return rejectWithValue(error.message || 'Failed to submit invoice');
//     }
//   }
// );

// const initialItem = {
//   id: 1,
//   productName: '',
//   quantity: '',
//   unitPrice: '',
//   amount: 0,
// };

// const initialState = {
//   clientName: '',
//   mobileNumber: '',
//   clientId: 0,
//   invoiceNumber: '',
//   baseInvoiceNumber: '',
//   baseInvoiceNumberId: 0,
//   isPendingInvoice: false,
//   originalTotal: 0,
//   items: [{ ...initialItem }],
//   tax: '',
//   discount: '',
//   isAdvancePayment: false,
//   advanceAmount: '',
//   alreadyPaidAmount: 0,
//   paidAmount: '',
//   remainingBalance: 0,
//   pendingInvoices: [],
//   loadingPending: false,
//   submitting: false,
//   submittedData: null,
//   errors: {},
// };

// const invoiceSlice = createSlice({
//   name: 'invoice',
//   initialState,
//   reducers: {
//     setClientName: (state, action) => {
//       state.clientName = action.payload;
//     },
//     setMobileNumber: (state, action) => {
//       state.mobileNumber = action.payload;
//     },
//     addItem: (state) => {
//       const newId = state.items.length > 0 ? Math.max(...state.items.map((i) => i.id || 0)) + 1 : 1;
//       state.items.push({
//         id: newId,
//         productName: '',
//         quantity: '',
//         unitPrice: '',
//         amount: 0,
//       });
//     },
//     updateItem: (state, action) => {
//       const { index, field, value } = action.payload;
//       if (state.items[index]) {
//         state.items[index][field] = value;
//         const qty = parseFormattedNumber(state.items[index].quantity);
//         const price = parseFormattedNumber(state.items[index].unitPrice);
//         state.items[index].amount = qty * price;
//       }
//     },
//     removeItem: (state, action) => {
//       if (state.items.length > 1) {
//         state.items = state.items.filter((_, idx) => idx !== action.payload);
//       } else {
//         // Reset single item
//         state.items = [{ ...initialItem }];
//       }
//     },
//     setTax: (state, action) => {
//       state.tax = action.payload;
//     },
//     setDiscount: (state, action) => {
//       state.discount = action.payload;
//     },
//     setIsAdvancePayment: (state, action) => {
//       state.isAdvancePayment = action.payload;
//       if (action.payload) {
//         state.paidAmount = '';
//       } else {
//         state.advanceAmount = '';
//       }
//     },
//     setAdvanceAmount: (state, action) => {
//       state.advanceAmount = action.payload;
//     },
//     setPaidAmount: (state, action) => {
//       state.paidAmount = action.payload;
//     },
//     payFullRemainingBalance: (state) => {
//       state.paidAmount = state.remainingBalance;
//     },
//     setFormError: (state, action) => {
//       const { field, message } = action.payload;
//       state.errors[field] = message;
//     },
//     clearFormErrors: (state) => {
//       state.errors = {};
//     },
//     resetInvoiceForm: (state) => {
//       return {
//         ...initialState,
//         items: [{ ...initialItem }],
//       };
//     },
//   },
//   extraReducers: (builder) => {
//     // Search Pending Invoices
//     builder
//       .addCase(searchPendingInvoices.pending, (state) => {
//         state.loadingPending = true;
//         state.pendingInvoices = [];
//       })
//       .addCase(searchPendingInvoices.fulfilled, (state, action) => {
//         state.loadingPending = false;
//         state.pendingInvoices = action.payload;
//       })
//       .addCase(searchPendingInvoices.rejected, (state) => {
//         state.loadingPending = false;
//         state.pendingInvoices = [];
//       });

//     // Load Specific Invoice for Settlement
//     builder.addCase(loadInvoiceForSettlement.fulfilled, (state, action) => {
//       const { invoiceData, items } = action.payload;
//       state.invoiceNumber = invoiceData.invoiceNumber;
//       state.baseInvoiceNumber = invoiceData.baseInvoiceNumber || invoiceData.invoiceNumber;
//       state.baseInvoiceNumberId = invoiceData.baseInvoiceNumberId || 0;
//       state.clientId = invoiceData.clientId || 0;
//       state.clientName = invoiceData.clientName || state.clientName;
//       state.mobileNumber = invoiceData.mobileNumber || state.mobileNumber;
//       state.tax = invoiceData.tax || 0;
//       state.discount = invoiceData.discount || 0;
//       state.paidAmount = 0;
//       state.advanceAmount = invoiceData.advanceAmount || 0;
//       state.alreadyPaidAmount = invoiceData.paidAmount || 0;
//       state.remainingBalance = invoiceData.remainingBalance || 0;
//       state.originalTotal = invoiceData.total || 0;
//       state.isPendingInvoice = true;
//       state.isAdvancePayment = false;
//       state.items = items.length > 0 ? items : [{ ...initialItem }];
//     });

//     // Submit Invoice
//     builder
//       .addCase(submitInvoice.pending, (state) => {
//         state.submitting = true;
//       })
//       .addCase(submitInvoice.fulfilled, (state, action) => {
//         state.submitting = false;
//         state.submittedData = action.payload;
//         // Automatically reset the active form inputs so it is ready for next invoice
//         state.clientName = '';
//         state.mobileNumber = '';
//         state.clientId = 0;
//         state.invoiceNumber = '';
//         state.baseInvoiceNumber = '';
//         state.baseInvoiceNumberId = 0;
//         state.isPendingInvoice = false;
//         state.originalTotal = 0;
//         state.items = [{ ...initialItem }];
//         state.tax = '';
//         state.discount = '';
//         state.isAdvancePayment = false;
//         state.advanceAmount = '';
//         state.alreadyPaidAmount = 0;
//         state.paidAmount = '';
//         state.remainingBalance = 0;
//         state.errors = {};
//       })
//       .addCase(submitInvoice.rejected, (state) => {
//         state.submitting = false;
//       });
//   },
// });

// export const {
//   setClientName,
//   setMobileNumber,
//   addItem,
//   updateItem,
//   removeItem,
//   setTax,
//   setDiscount,
//   setIsAdvancePayment,
//   setAdvanceAmount,
//   setPaidAmount,
//   payFullRemainingBalance,
//   setFormError,
//   clearFormErrors,
//   resetInvoiceForm,
// } = invoiceSlice.actions;

// export default invoiceSlice.reducer;


import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import invoiceService from '../../services/invoiceService';
import { parseFormattedNumber, normalizeDotNetArray } from '../../utils/formatters';
import { addToast, setSuccessModalOpen } from './uiSlice';

// Async Thunk: Search invoices with an outstanding balance
export const searchPendingInvoices = createAsyncThunk(
  'invoice/searchPendingInvoices',
  async ({ clientName, mobileNumber }, { rejectWithValue, dispatch }) => {
    try {
      const data = await invoiceService.getPendingInvoicesByCustomer(clientName, mobileNumber);
      const invoices = normalizeDotNetArray(data);
      if (invoices.length === 0) {
        dispatch(addToast({ type: 'info', message: 'No pending invoices found for this customer.' }));
      } else {
        dispatch(addToast({ type: 'success', message: `Found ${invoices.length} pending invoice(s).` }));
      }
      return invoices;
    } catch (error) {
      dispatch(addToast({ type: 'error', message: error.message || 'Error searching invoices' }));
      return rejectWithValue(error.message || 'Failed to search pending invoices');
    }
  }
);

// Async Thunk: Load an existing invoice into the form for settlement
export const loadInvoiceForSettlement = createAsyncThunk(
  'invoice/loadInvoiceForSettlement',
  async (invoiceNumber, { rejectWithValue, dispatch }) => {
    try {
      const invoiceData = await invoiceService.getInvoiceByNumber(invoiceNumber);
      const items = normalizeDotNetArray(invoiceData.items).map((item, idx) => ({
        id: idx + 1,
        productName: item.productName || '',
        quantity: item.quantity || 1,
        unitPrice: item.unitPrice || 0,
        amount: (item.unitPrice || 0) * (item.quantity || 1),
      }));

      dispatch(addToast({ type: 'info', message: `Loaded invoice ${invoiceNumber} for settlement.` }));
      return { invoiceData, items };
    } catch (error) {
      dispatch(addToast({ type: 'error', message: error.message || 'Error loading invoice details' }));
      return rejectWithValue(error.message || 'Failed to load invoice details');
    }
  }
);

// Async Thunk: Submit
//  - Pending invoice  -> POST a payment against the SAME invoice
//  - New invoice      -> POST a brand new invoice
export const submitInvoice = createAsyncThunk(
  'invoice/submitInvoice',
  async (_, { getState, rejectWithValue, dispatch }) => {
    try {
      const state = getState();
      const auth = state.auth;
      const inv = state.invoice;

      if (!auth.user || !auth.user.userID) {
        throw new Error('You must be logged in to create an invoice');
      }

      const parsedPaid = parseFormattedNumber(inv.paidAmount);
      const parsedAdvance = parseFormattedNumber(inv.advanceAmount);

      // ===================================================
      //  SETTLEMENT - update the existing invoice
      // ===================================================
      if (inv.isPendingInvoice) {
        if (parsedPaid <= 0) {
          throw new Error('Please enter the payment amount towards the outstanding balance');
        }
        if (parsedPaid > inv.remainingBalance) {
          throw new Error(
            `Payment cannot exceed the outstanding balance of ${inv.remainingBalance.toFixed(2)}`
          );
        }

        const updated = await invoiceService.addPayment(inv.invoiceNumber, {
          amount: parsedPaid,
          userID: auth.user.userID,
        });

        dispatch(setSuccessModalOpen(true));
        dispatch(
          addToast({
            type: 'success',
            message: `Payment of Rs. ${parsedPaid.toFixed(2)} recorded against invoice ${inv.invoiceNumber}.`,
          })
        );
        return updated;
      }

      // ===================================================
      //  NEW INVOICE
      // ===================================================
      if (!inv.clientName.trim()) {
        throw new Error('Client name is required');
      }
      if (inv.items.length === 0) {
        throw new Error('Please add at least one line item');
      }

      for (let item of inv.items) {
        if (!item.productName || !item.productName.trim()) {
          throw new Error('Product name is required for all items');
        }
        if (parseFormattedNumber(item.quantity) <= 0) {
          throw new Error(`Quantity for "${item.productName}" must be greater than 0`);
        }
        if (parseFormattedNumber(item.unitPrice) <= 0) {
          throw new Error(`Unit price for "${item.productName}" must be greater than 0`);
        }
      }

      if (inv.isAdvancePayment && parsedAdvance <= 0) {
        throw new Error('Advance amount must be greater than 0 for advance payments');
      }
      if (!inv.isAdvancePayment && parsedPaid <= 0) {
        throw new Error('Please enter the paid amount');
      }

      const payload = {
        invoiceNumber: `INV_${Date.now()}`,
        userID: auth.user.userID,
        companyID: auth.user.companyID,
        date: new Date().toISOString(),
        clientName: inv.clientName.trim(),
        mobileNumber: inv.mobileNumber.trim(),
        tax: parseFormattedNumber(inv.tax),
        discount: parseFormattedNumber(inv.discount),
        advanceAmount: inv.isAdvancePayment ? parsedAdvance : 0,
        paidAmount: inv.isAdvancePayment ? 0 : parsedPaid,
        items: inv.items.map((item) => ({
          productName: item.productName.trim(),
          unitPrice: parseFormattedNumber(item.unitPrice),
          quantity: parseFormattedNumber(item.quantity),
        })),
      };

      // The backend recalculates the total, balance and status,
      // then returns the saved invoice.
      const created = await invoiceService.createInvoice(payload);

      dispatch(setSuccessModalOpen(true));
      dispatch(
        addToast({ type: 'success', message: `Invoice ${created.invoiceNumber} created successfully!` })
      );
      return created;
    } catch (error) {
      dispatch(addToast({ type: 'error', message: error.message || 'Failed to submit invoice' }));
      return rejectWithValue(error.message || 'Failed to submit invoice');
    }
  }
);

const initialItem = {
  id: 1,
  productName: '',
  quantity: '',
  unitPrice: '',
  amount: 0,
};

const initialState = {
  clientName: '',
  mobileNumber: '',
  clientId: 0,
  invoiceNumber: '',
  isPendingInvoice: false,
  originalTotal: 0,
  items: [{ ...initialItem }],
  tax: '',
  discount: '',
  isAdvancePayment: false,
  advanceAmount: '',
  alreadyPaidAmount: 0,
  paidAmount: '',
  remainingBalance: 0,
  paymentHistory: [],
  pendingInvoices: [],
  loadingPending: false,
  submitting: false,
  submittedData: null,
  errors: {},
};

const invoiceSlice = createSlice({
  name: 'invoice',
  initialState,
  reducers: {
    setClientName: (state, action) => {
      state.clientName = action.payload;
    },
    setMobileNumber: (state, action) => {
      state.mobileNumber = action.payload;
    },
    addItem: (state) => {
      const newId = state.items.length > 0 ? Math.max(...state.items.map((i) => i.id || 0)) + 1 : 1;
      state.items.push({ id: newId, productName: '', quantity: '', unitPrice: '', amount: 0 });
    },
    updateItem: (state, action) => {
      const { index, field, value } = action.payload;
      if (state.items[index]) {
        state.items[index][field] = value;
        const qty = parseFormattedNumber(state.items[index].quantity);
        const price = parseFormattedNumber(state.items[index].unitPrice);
        state.items[index].amount = qty * price;
      }
    },
    removeItem: (state, action) => {
      if (state.items.length > 1) {
        state.items = state.items.filter((_, idx) => idx !== action.payload);
      } else {
        state.items = [{ ...initialItem }];
      }
    },
    setTax: (state, action) => {
      state.tax = action.payload;
    },
    setDiscount: (state, action) => {
      state.discount = action.payload;
    },
    setIsAdvancePayment: (state, action) => {
      state.isAdvancePayment = action.payload;
      if (action.payload) {
        state.paidAmount = '';
      } else {
        state.advanceAmount = '';
      }
    },
    setAdvanceAmount: (state, action) => {
      state.advanceAmount = action.payload;
    },
    setPaidAmount: (state, action) => {
      state.paidAmount = action.payload;
    },
    payFullRemainingBalance: (state) => {
      state.paidAmount = state.remainingBalance;
    },
    setFormError: (state, action) => {
      const { field, message } = action.payload;
      state.errors[field] = message;
    },
    clearFormErrors: (state) => {
      state.errors = {};
    },
    resetInvoiceForm: () => ({
      ...initialState,
      items: [{ ...initialItem }],
    }),
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchPendingInvoices.pending, (state) => {
        state.loadingPending = true;
        state.pendingInvoices = [];
      })
      .addCase(searchPendingInvoices.fulfilled, (state, action) => {
        state.loadingPending = false;
        state.pendingInvoices = action.payload;
      })
      .addCase(searchPendingInvoices.rejected, (state) => {
        state.loadingPending = false;
        state.pendingInvoices = [];
      });

    builder.addCase(loadInvoiceForSettlement.fulfilled, (state, action) => {
      const { invoiceData, items } = action.payload;
      state.invoiceNumber = invoiceData.invoiceNumber;
      state.clientId = invoiceData.clientId || 0;
      state.clientName = invoiceData.clientName || state.clientName;
      state.mobileNumber = invoiceData.mobileNumber || state.mobileNumber;
      state.tax = invoiceData.tax || 0;
      state.discount = invoiceData.discount || 0;
      state.paidAmount = '';
      state.advanceAmount = invoiceData.advanceAmount || 0;
      state.alreadyPaidAmount = invoiceData.paidAmount || 0;
      state.remainingBalance = invoiceData.remainingBalance || 0;
      state.originalTotal = invoiceData.total || 0;
      state.paymentHistory = normalizeDotNetArray(invoiceData.payments);
      state.isPendingInvoice = true;
      state.isAdvancePayment = false;
      state.items = items.length > 0 ? items : [{ ...initialItem }];
    });

    builder
      .addCase(submitInvoice.pending, (state) => {
        state.submitting = true;
      })
      .addCase(submitInvoice.fulfilled, (state, action) => {
        state.submitting = false;
        state.submittedData = action.payload;
        // Clear the form, ready for the next invoice
        state.clientName = '';
        state.mobileNumber = '';
        state.clientId = 0;
        state.invoiceNumber = '';
        state.isPendingInvoice = false;
        state.originalTotal = 0;
        state.items = [{ ...initialItem }];
        state.tax = '';
        state.discount = '';
        state.isAdvancePayment = false;
        state.advanceAmount = '';
        state.alreadyPaidAmount = 0;
        state.paidAmount = '';
        state.remainingBalance = 0;
        state.paymentHistory = [];
        state.errors = {};
      })
      .addCase(submitInvoice.rejected, (state) => {
        state.submitting = false;
      });
  },
});

export const {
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
  setFormError,
  clearFormErrors,
  resetInvoiceForm,
} = invoiceSlice.actions;

export default invoiceSlice.reducer;