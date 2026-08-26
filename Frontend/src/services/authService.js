import apiClient from './apiClient';

export const authService = {
  // Login with username and password
  login: async (username, password) => {
    const response = await apiClient.post('/User/authentication', {
      username,
      password,
    });
    return response.data;
  },

  // Create Company
  createCompany: async (companyData) => {
    const response = await apiClient.post('/Company', companyData);
    return response.data;
  },

  // Register User
  registerUser: async (userData) => {
    const response = await apiClient.post('/User', userData);
    return response.data;
  },

  // Get User Profile by User ID
  getUserProfile: async (userId) => {
    const response = await apiClient.get(`/user/${userId}`);
    return response.data;
  },

  // Get Company Profile by Company ID
  getCompanyProfile: async (companyId) => {
    const response = await apiClient.get(`/company/${companyId}`);
    return response.data;
  },
};

export default authService;
