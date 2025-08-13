// Types for validation
export interface ValidationResult {
  isValid: boolean;
  message: string;
  metadata?: ValidationMetadata;
}

// Tipe untuk data validasi email
export interface EmailValidationData {
  is_valid_format?: { value: boolean };
  is_mx_found?: { value: boolean };
  is_smtp_valid?: { value: boolean };
  is_disposable_email?: { value: boolean };
  [key: string]: unknown;
}

// Tipe untuk data validasi telepon
export interface PhoneValidationData {
  valid?: boolean;
  format?: {
    international: string;
    local: string;
  };
  country?: {
    code: string;
    name: string;
    prefix: string;
  };
  type?: string;
  carrier?: string;
  location?: string;
  [key: string]: unknown;
}

export interface ValidationMetadata {
  isMock?: boolean;
  error?: string;
  data?: EmailValidationData | PhoneValidationData | null;
  type?: ValidationType;
}

// Tipe untuk hasil validasi
export type ValidationType = 'email' | 'phone';

// Define the UsersState interface
export interface UsersState {
  users: Array<{
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    image: string;
    isNew?: boolean;
  }>;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  searchQuery: string;
  currentPage: number;
  total: number;
  limit: number;
}

export interface RootState {
  users: UsersState;
}

import { ThunkAction, Action } from '@reduxjs/toolkit';

// Tipe untuk return value dari thunk
type ThunkReturn = ReturnType<typeof fetchUsers>;

export type AppDispatch = ThunkAction<
  Promise<ThunkReturn>,
  RootState,
  unknown,
  Action<string>
>;
