export interface LoginRequest {
  username: string;
  password: string;
  role: 'USER' | 'TRUSTEE' | 'ASSET_MANAGER' | 'AUDITOR';
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  mobileNumber: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  role: string;
  userId: number;
  fullName: string;
  email: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  timestamp?: string;
}
