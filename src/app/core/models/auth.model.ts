// Authentication & account-related types.

export interface User {
  id: string;
  fullName: string;
  email: string;
  businessName: string;
  avatarUrl?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  businessName: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}
