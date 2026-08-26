//Commented on 2026/08/25

// import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
// import invoiceService from '../../services/invoiceService';
// import { consolidateInvoiceList } from '../../utils/formatters';

// // Async Thunk: Fetch Invoices for Company
// export const fetchCompanyInvoices = createAsyncThunk(
//   'history/fetchCompanyInvoices',
//   async (companyId, { rejectWithValue }) => {
//     try {
//       const data = await invoiceService.getCompanyInvoices(companyId);
//       return consolidateInvoiceList(data);
//     } catch (error) {
//       return rejectWithValue(error.message || 'Failed to fetch invoice history');
//     }
//   }
// );

// const initialState = {
//   invoices: [],
//   searchTerm: '',
//   statusFilter: 'all', // 'all' | 'completed' | 'pending'
//   sortBy: 'date', // 'date' | 'total' | 'invoiceNumber'
//   sortDirection: 'desc', // 'asc' | 'desc'
//   loading: false,
//   error: null,
// };

// const historySlice = createSlice({
//   name: 'history',
//   initialState,
//   reducers: {
//     setSearchTerm: (state, action) => {
//       state.searchTerm = action.payload;
//     },
//     setStatusFilter: (state, action) => {
//       state.statusFilter = action.payload;
//     },
//     setSorting: (state, action) => {
//       const field = action.payload;
//       if (state.sortBy === field) {
//         state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
//       } else {
//         state.sortBy = field;
//         state.sortDirection = 'desc';
//       }
//     },
//     clearFilters: (state) => {
//       state.searchTerm = '';
//       state.statusFilter = 'all';
//       state.sortBy = 'date';
//       state.sortDirection = 'desc';
//     },
//   },
//   extraReducers: (builder) => {
//     builder
//       .addCase(fetchCompanyInvoices.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(fetchCompanyInvoices.fulfilled, (state, action) => {
//         state.loading = false;
//         state.invoices = action.payload;
//       })
//       .addCase(fetchCompanyInvoices.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       });
//   },
// });

// export const { setSearchTerm, setStatusFilter, setSorting, clearFilters } = historySlice.actions;

// export default historySlice.reducer;


import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import invoiceService from '../../services/invoiceService';
import { normalizeDotNetArray } from '../../utils/formatters';

// Fetch invoice list + KPI summary together.
// The backend already returns one row per invoice, so no grouping is needed here.
export const fetchCompanyInvoices = createAsyncThunk(
  'history/fetchCompanyInvoices',
  async (companyId, { rejectWithValue }) => {
    try {
      const [invoices, summary] = await Promise.all([
        invoiceService.getCompanyInvoices(companyId),
        invoiceService.getCompanySummary(companyId),
      ]);
      return { invoices: normalizeDotNetArray(invoices), summary };
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch invoice history');
    }
  }
);

const initialState = {
  invoices: [],
  summary: {
    totalInvoices: 0,
    pendingInvoices: 0,
    totalInvoiced: 0,
    totalCollected: 0,
    outstandingBalance: 0,
  },
  searchTerm: '',
  statusFilter: 'all', // 'all' | 'completed' | 'pending'
  sortBy: 'date', // 'date' | 'total' | 'invoiceNumber'
  sortDirection: 'desc', // 'asc' | 'desc'
  loading: false,
  error: null,
};

const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    setSearchTerm: (state, action) => {
      state.searchTerm = action.payload;
    },
    setStatusFilter: (state, action) => {
      state.statusFilter = action.payload;
    },
    setSorting: (state, action) => {
      const field = action.payload;
      if (state.sortBy === field) {
        state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortBy = field;
        state.sortDirection = 'desc';
      }
    },
    clearFilters: (state) => {
      state.searchTerm = '';
      state.statusFilter = 'all';
      state.sortBy = 'date';
      state.sortDirection = 'desc';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCompanyInvoices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCompanyInvoices.fulfilled, (state, action) => {
        state.loading = false;
        state.invoices = action.payload.invoices;
        state.summary = action.payload.summary || initialState.summary;
      })
      .addCase(fetchCompanyInvoices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setSearchTerm, setStatusFilter, setSorting, clearFilters } = historySlice.actions;

export default historySlice.reducer;