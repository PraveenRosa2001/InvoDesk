
//commented on 2026/08/25
// import axios from 'axios';

// const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5045/api';

// const apiClient = axios.create({
//   baseURL: API_BASE_URL,
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// // Response interceptor to handle errors gracefully
// apiClient.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     const customError = {
//       message: error.response?.data?.message || error.response?.data || error.message || 'An unexpected error occurred',
//       status: error.response?.status,
//       data: error.response?.data,
//     };
//     return Promise.reject(customError);
//   }
// );

// export default apiClient;


import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5045/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Turns any API error body into a plain string.
 * ASP.NET Core returns a ValidationProblemDetails object on 400 responses,
 * which would crash React if passed straight into a toast.
 */
const extractMessage = (data, fallback) => {
  if (!data) return fallback;
  if (typeof data === 'string') return data;

  // { message: "..." }
  if (typeof data.message === 'string') return data.message;

  // ValidationProblemDetails: { title, errors: { field: ["msg"] } }
  if (data.errors && typeof data.errors === 'object') {
    const messages = Object.values(data.errors)
      .flat()
      .filter((m) => typeof m === 'string');
    if (messages.length > 0) return messages.join(' ');
  }

  if (typeof data.title === 'string') return data.title;
  if (typeof data.detail === 'string') return data.detail;

  return fallback;
};

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const fallback = error.message || 'An unexpected error occurred';
    return Promise.reject({
      message: extractMessage(error.response?.data, fallback),
      status: error.response?.status,
      data: error.response?.data,
    });
  }
);

export default apiClient;