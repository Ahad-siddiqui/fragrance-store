// Normalizes any thrown error into the API's error envelope shape, so
// components never need to reach for `any` when reading error.response.data.
import { AxiosError } from 'axios';

export interface ApiErrorPayload {
  success: false;
  message: string;
  code?: string;
  errors?: { field: string; message: string }[];
}

export function getApiError(error: unknown): ApiErrorPayload {
  if (error instanceof AxiosError && error.response?.data) {
    return error.response.data as ApiErrorPayload;
  }
  return { success: false, message: 'Something went wrong. Please try again.' };
}
