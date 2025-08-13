import axios from 'axios';

// Konfigurasi API
const API_CONFIG = {
  EMAIL: {
    BASE_URL: 'https://emailvalidation.abstractapi.com/v1/',
    API_KEY: process.env.NEXT_PUBLIC_ABSTRACT_EMAIL_API_KEY || '2ff990b2570a4cee89cc4e275e337e42'
  },
  PHONE: {
    BASE_URL: 'https://phonevalidation.abstractapi.com/v1/',
    API_KEY: process.env.NEXT_PUBLIC_ABSTRACT_PHONE_API_KEY || '54d8742c1fe744a1aed5a5bda636bc5a'
  },
  COUNTRY_CODE: '+62', 
  MIN_PHONE_LENGTH: 10,
  MAX_PHONE_LENGTH: 14
};
interface ApiResponseData {
  valid?: boolean;
  is_valid_format?: { value: boolean };
  is_mx_found?: { value: boolean };
  is_smtp_valid?: { value: boolean };
  is_disposable_email?: { value: boolean };
  format?: { international: string; local: string };
  country?: { code: string; name: string; prefix: string };
  type?: string;
  carrier?: string;
  location?: string;
  error?: { message: string };
  [key: string]: unknown;
}

export interface ValidationResult {
  isValid: boolean;
  message: string;
  metadata?: {
    error?: string;
    data?: ApiResponseData | null;
    isMock?: boolean;
    formattedNumber?: string;
    carrier?: string;
    location?: string;
    type?: string;
    [key: string]: unknown;
  };
}

export const validateEmail = async (email: string): Promise<ValidationResult> => {
  if (!email) {
    return { 
      isValid: false, 
      message: 'Email harus diisi',
      metadata: { error: 'Email tidak boleh kosong' }
    };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return {
      isValid: false,
      message: 'Format email tidak valid',
      metadata: { error: 'Format email tidak sesuai' }
    };
  }

  try {
    const response = await axios.get(API_CONFIG.EMAIL.BASE_URL, {
      params: {
        api_key: API_CONFIG.EMAIL.API_KEY,
        email: email
      },
      timeout: 10000
    });
    
    const data = response.data as ApiResponseData;
    const isValid = Boolean(
      data.is_valid_format?.value &&
      data.is_mx_found?.value &&
      data.is_smtp_valid?.value &&
      !data.is_disposable_email?.value
    );
    
    let message = 'Email valid';
    if (!isValid) {
      if (!data.is_valid_format?.value) message = 'Format email tidak valid';
      else if (!data.is_mx_found?.value) message = 'Domain email tidak ditemukan';
      else if (!data.is_smtp_valid?.value) message = 'Server email tidak valid';
      else if (data.is_disposable_email?.value) message = 'Email sekali pakai tidak diizinkan';
      else message = 'Email tidak valid';
    }
    
    return {
      isValid,
      message,
      metadata: { 
        data,
        isMock: false
      }
    };
  } catch (error) {
    console.error('Error validasi email:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { 
      isValid: false, 
      message: 'Gagal memvalidasi email. Silakan coba lagi.',
      metadata: { 
        error: errorMessage,
        data: null
      }
    };
  }
};
// Validasi nomor telepon dengan API
export const validatePhone = async (phone: string): Promise<ValidationResult> => {
  if (!phone) {
    return { 
      isValid: false, 
      message: 'Nomor telepon harus diisi',
      metadata: { error: 'Nomor telepon tidak boleh kosong' }
    };
  }

  // Hapus semua karakter non-digit
  const cleanPhone = phone.replace(/\D/g, '');
  
  // Validasi panjang nomor telepon
  if (cleanPhone.length < API_CONFIG.MIN_PHONE_LENGTH || cleanPhone.length > API_CONFIG.MAX_PHONE_LENGTH) {
    return {
      isValid: false,
      message: `Nomor telepon harus ${API_CONFIG.MIN_PHONE_LENGTH}-${API_CONFIG.MAX_PHONE_LENGTH} digit`,
      metadata: { error: 'Panjang nomor telepon tidak valid' }
    };
  }

  try {
    const response = await axios.get(API_CONFIG.PHONE.BASE_URL, {
      params: {
        api_key: API_CONFIG.PHONE.API_KEY,
        phone: cleanPhone
      },
      timeout: 10000 // 10 detik timeout
    });
    
    const data = response.data as ApiResponseData;
    const isValid = data.valid === true && data.country?.code === 'ID';
    
    let message = 'Nomor telepon valid';
    if (!isValid) {
      if (data.country?.code !== 'ID') {
        message = 'Hanya nomor telepon Indonesia yang diterima';
      } else {
        message = data.error?.message || 'Nomor telepon tidak valid';
      }
    }
    
    return {
      isValid,
      message,
      metadata: { 
        data,
        formattedNumber: data.format?.international || `+${API_CONFIG.COUNTRY_CODE}${cleanPhone}`,
        isMock: false,
        carrier: data.carrier,
        location: data.location,
        type: data.type
      }
    };
  } catch (error) {
    console.error('Error validasi telepon:', error);
    return {
      isValid: false,
      message: 'Gagal memvalidasi nomor telepon. Silakan coba lagi.',
      metadata: { 
        error: error instanceof Error ? error.message : 'Unknown error',
        data: null
      }
    };
  }
};

// Fungsi untuk mengubah mode validasi (opsional)
export const setValidationMode = (useMock: boolean): void => {
  // Implementasi opsional jika diperlukan
  console.log('Set validation mode to:', useMock ? 'mock' : 'real API');
};

// Fungsi untuk mendapatkan status mode validasi (opsional)
export const getValidationMode = (): boolean => {
  // Selalu gunakan API asli
  return false;
};

// Ekspor tipe
export type { ApiResponseData };
