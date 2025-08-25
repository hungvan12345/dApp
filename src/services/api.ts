import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';
import {getToken} from './tokenManager';
import {clearAuthState} from '../store/slices/authSlice';
import {InvalidatesTagsEnum} from '../constants/invalidates-tags';
import {showTimeoutModal} from '../store/slices/timeoutSlice';
import {Alert} from 'react-native';

let isHandling401 = false;
let lastHandle401Time = 0;

const InvalidatesTagsArray: string[] = Object.values(
  InvalidatesTagsEnum,
) as string[];

// Original fetchBaseQuery with token preparation
const rawBaseQuery = fetchBaseQuery({
  baseUrl: '',
  prepareHeaders: headers => {
    const token = getToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

// Custom baseQuery with timeout and network check
const baseQuery = async (args: any, api: any, extraOptions: any) => {
  const timeoutMs = 15000; // 15 seconds timeout
  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('TimeoutError')), timeoutMs),
  );

  // Check network connectivity
  // const state = await NetInfo.fetch();
  // if (!state.isConnected) {
  //    showToast('Mất kết nối mạng!');
  //   return {
  //     error: {
  //       status: "NO_INTERNET",
  //       data: {message: "No internet connection.\nPlease try again later."},
  //     },
  //   };
  //   return;
  // }

  try {
    const result = await Promise.race([
      rawBaseQuery(args, api, extraOptions),
      timeoutPromise,
    ]);
    return result as any;
  } catch (error: any) {
    if (error.message === 'TimeoutError') {
      console.log('Timeout occurred');
      api.dispatch(showTimeoutModal());
      return {
        error: {
          status: 'TIMEOUT_ERROR',
          data: {message: 'Request timeout after 15 seconds'},
        },
      };
    }
    throw error; // Re-throw other errors
  }
};

// API instance with enhanced error handling
export const api = createApi({
  baseQuery: async (args, api, extraOptions) => {
    const result = await baseQuery(args, api, extraOptions);

    if (result.error) {
      handleApiError(result.error, api);
    }

    return result;
  },
  tagTypes: [...InvalidatesTagsArray],
  refetchOnReconnect: true,
  endpoints: () => ({}),
});

// Centralized error handling
const handleApiError = (error: any, api: any) => {
  console.log('API Error:', error);

  const status = error.status;
  const message = (error.data as {message?: string})?.message || '';

  if (status === 'TIMEOUT_ERROR') {return;}

  if (status === 401 || status === 419) {
    handleAuthError(status, message, api);
  } else {
    showErrorAlert(status, message);
  }
};

// Handle authentication-related errors
const handleAuthError = (status: number, message: string, api: any) => {
  const now = Date.now();
  if (!isHandling401 || now - lastHandle401Time > 3000) {
    isHandling401 = true;
    lastHandle401Time = now;

    api.dispatch(clearAuthState());
    showErrorAlert(status, message);

    setTimeout(() => {
      isHandling401 = false;
    }, 2000);
  }
};

// Display error alerts
const showErrorAlert = (
  statusCode:
    | number
    | 'FETCH_ERROR'
    | 'PARSING_ERROR'
    | 'TIMEOUT_ERROR'
    | 'CUSTOM_ERROR'
    | 'NO_INTERNET',
  msg: string | any,
) => {
  let message = '';
  let title = 'Error';

  switch (statusCode) {
    case 400:
      message = msg;
      break;
    case 401:
      message = 'Your session has expired. Please log in again.';
      title = 'Unauthorized';
      break;
    case 403:
      message = "You don't have permission to access this resource.";
      title = 'Forbidden';
      break;
    case 404:
      message = 'The requested resource was not found.';
      title = 'Not Found';
      break;
    case 419:
      message = 'Session expired. Please log in again.';
      title = 'Session Timeout';
      break;
    case 422:
      message = msg[0]?.error;
      break;
    case 500:
      message = 'Server error. Please try again later.';
      title = 'Server Error';
      break;
    case 'NO_INTERNET':
      message = 'Please try again later.';
      title = 'NO INTERNET';
      break;
    case 'FETCH_ERROR':
      message = 'FETCH DATA ERROR';
      break;
    case 'PARSING_ERROR':
    case 'CUSTOM_ERROR':
      message = msg;
      break;
    default:
      message = `Something went wrong. Code: ${statusCode}`;
  }

  if (statusCode !== 400) {
    Alert.alert(title, message, [{text: 'OK', onPress: () => {}}]);
  }
};
