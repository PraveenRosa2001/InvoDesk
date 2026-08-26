import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import authService from '../../services/authService';

// Initialize user from localStorage if available
const getStoredUser = () => {
  try {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  } catch (e) {
    return null;
  }
};

// Async Thunk: Login User
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ username, password }, { rejectWithValue }) => {
    try {
      const data = await authService.login(username, password);
      const userData = {
        username: data.username,
        userID: parseInt(data.userID, 10),
        companyID: parseInt(data.companyID, 10),
      };
      localStorage.setItem('user', JSON.stringify(userData));
      return userData;
    } catch (error) {
      return rejectWithValue(error.message || 'Invalid username or password');
    }
  }
);

// Async Thunk: Register Company and User
export const registerCompanyAndUser = createAsyncThunk(
  'auth/registerCompanyAndUser',
  async (formData, { rejectWithValue }) => {
    try {
      // Step 1: Create Company
      const companyData = await authService.createCompany({
        companyName: formData.companyName,
        companyAddress: formData.companyAddress,
        companyContactNumber: formData.companyContactNo,
      });

      const companyId = companyData.companyId || companyData.companyID || 1;

      // Step 2: Create User
      const userData = await authService.registerUser({
        userName: formData.username,
        password: formData.password,
        companyId: companyId,
        userEmail: formData.email,
      });

      return { companyData, userData };
    } catch (error) {
      return rejectWithValue(error.message || 'Registration failed');
    }
  }
);

// Async Thunk: Fetch Profile and Company Details
export const fetchProfileData = createAsyncThunk(
  'auth/fetchProfileData',
  async (userId, { getState, rejectWithValue }) => {
    try {
      const userDetails = await authService.getUserProfile(userId);
      let companyDetails = null;

      const companyId = userDetails.companyID || userDetails.companyId;
      if (companyId) {
        companyDetails = await authService.getCompanyProfile(companyId);
      }

      return { userDetails, companyDetails };
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch profile details');
    }
  }
);

const initialState = {
  user: getStoredUser(),
  profileData: null,
  companyData: null,
  loading: false,
  error: null,
  successMessage: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.profileData = null;
      state.companyData = null;
      state.error = null;
      localStorage.removeItem('user');
    },
    clearAuthError: (state) => {
      state.error = null;
      state.successMessage = null;
    },
    setUser: (state, action) => {
      state.user = action.payload;
      if (action.payload) {
        localStorage.setItem('user', JSON.stringify(action.payload));
      } else {
        localStorage.removeItem('user');
      }
    },
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Register
    builder
      .addCase(registerCompanyAndUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerCompanyAndUser.fulfilled, (state) => {
        state.loading = false;
        state.successMessage = 'Registration completed successfully!';
        state.error = null;
      })
      .addCase(registerCompanyAndUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Fetch Profile
    builder
      .addCase(fetchProfileData.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProfileData.fulfilled, (state, action) => {
        state.loading = false;
        state.profileData = action.payload.userDetails;
        state.companyData = action.payload.companyDetails;
      })
      .addCase(fetchProfileData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, clearAuthError, setUser } = authSlice.actions;
export default authSlice.reducer;
