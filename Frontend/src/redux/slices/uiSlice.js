import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  toasts: [], // { id, type: 'success' | 'error' | 'info' | 'warning', message, duration }
  isPendingModalOpen: false,
  isSuccessModalOpen: false,
  isInvoicePreviewModalOpen: false,
  selectedPreviewInvoice: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    addToast: (state, action) => {
      const id = Date.now() + Math.random();
      const { type = 'info', message, duration = 4000 } = action.payload;
      state.toasts.push({ id, type, message, duration });
    },
    removeToast: (state, action) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    setPendingModalOpen: (state, action) => {
      state.isPendingModalOpen = action.payload;
    },
    setSuccessModalOpen: (state, action) => {
      state.isSuccessModalOpen = action.payload;
    },
    setInvoicePreviewModalOpen: (state, action) => {
      state.isInvoicePreviewModalOpen = action.payload;
    },
    setSelectedPreviewInvoice: (state, action) => {
      state.selectedPreviewInvoice = action.payload;
    },
  },
});

export const {
  addToast,
  removeToast,
  setPendingModalOpen,
  setSuccessModalOpen,
  setInvoicePreviewModalOpen,
  setSelectedPreviewInvoice,
} = uiSlice.actions;

export default uiSlice.reducer;
