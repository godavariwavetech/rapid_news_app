import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';
import { endpoints } from '../../config/config';

const initialState = {
  monthlyEarnings: 0,
  availableBalance: 0,
  lockedBalance: 0,
  totalCredited: 0,
  totalWithdrawn: 0,
  minWithdrawalCoins: 500,
  summaryLoading: false,
  summaryError: null,

  statement: { items: [], total: 0, page: 1, limit: 20 },
  statementLoading: false,
  statementError: null,

  paymentDetails: null,
  paymentDetailsLoading: false,
  paymentDetailsError: null,

  withdrawing: false,
  withdrawError: null,
};

export const getWalletSummary = createAsyncThunk(
  'wallet/getSummary',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(endpoints.GET_WALLET_SUMMARY);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const getWalletStatement = createAsyncThunk(
  'wallet/getStatement',
  async ({ page = 1, limit = 20 } = {}, { rejectWithValue }) => {
    try {
      const response = await api.get(endpoints.GET_WALLET_STATEMENT, { params: { page, limit } });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const requestWithdrawal = createAsyncThunk(
  'wallet/requestWithdrawal',
  async (coins, { rejectWithValue, dispatch }) => {
    try {
      const response = await api.post(endpoints.REQUEST_WITHDRAWAL, { coins });
      // Refresh summary so the dashboard card reflects the newly-locked coins.
      dispatch(getWalletSummary());
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const getPaymentDetails = createAsyncThunk(
  'wallet/getPaymentDetails',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(endpoints.GET_PAYMENT_DETAILS);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const updatePaymentDetails = createAsyncThunk(
  'wallet/updatePaymentDetails',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.patch(endpoints.UPDATE_PAYMENT_DETAILS, payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getWalletSummary.pending, (state) => {
        state.summaryLoading = true;
        state.summaryError = null;
      })
      .addCase(getWalletSummary.fulfilled, (state, action) => {
        state.summaryLoading = false;
        state.monthlyEarnings = action.payload?.monthlyEarnings ?? 0;
        state.availableBalance = action.payload?.availableBalance ?? 0;
        state.lockedBalance = action.payload?.lockedBalance ?? 0;
        state.totalCredited = action.payload?.totalCredited ?? 0;
        state.totalWithdrawn = action.payload?.totalWithdrawn ?? 0;
        state.minWithdrawalCoins = action.payload?.minWithdrawalCoins ?? 500;
      })
      .addCase(getWalletSummary.rejected, (state, action) => {
        state.summaryLoading = false;
        state.summaryError = action.payload;
      })

      .addCase(getWalletStatement.pending, (state) => {
        state.statementLoading = true;
        state.statementError = null;
      })
      .addCase(getWalletStatement.fulfilled, (state, action) => {
        state.statementLoading = false;
        state.statement = action.payload;
      })
      .addCase(getWalletStatement.rejected, (state, action) => {
        state.statementLoading = false;
        state.statementError = action.payload;
      })

      .addCase(requestWithdrawal.pending, (state) => {
        state.withdrawing = true;
        state.withdrawError = null;
      })
      .addCase(requestWithdrawal.fulfilled, (state) => {
        state.withdrawing = false;
      })
      .addCase(requestWithdrawal.rejected, (state, action) => {
        state.withdrawing = false;
        state.withdrawError = action.payload;
      })

      .addCase(getPaymentDetails.pending, (state) => {
        state.paymentDetailsLoading = true;
        state.paymentDetailsError = null;
      })
      .addCase(getPaymentDetails.fulfilled, (state, action) => {
        state.paymentDetailsLoading = false;
        state.paymentDetails = action.payload;
      })
      .addCase(getPaymentDetails.rejected, (state, action) => {
        state.paymentDetailsLoading = false;
        state.paymentDetailsError = action.payload;
      })

      .addCase(updatePaymentDetails.fulfilled, (state, action) => {
        state.paymentDetails = action.payload;
      })
  }
});

export const {} = walletSlice.actions;
export default walletSlice.reducer;
