export type UserRole = 'OFFICE_ADMIN' | 'OFFICE_TEAM' | 'MAINTENANCE_STAFF';

export interface User {
  id: number;
  email: string;
  full_name: string;
  name?: string;
  role: UserRole;
  phone?: string;
  avatar_url?: string | null;
  is_active?: number | boolean;
  staffProfileId?: number | null;
}

export interface LoginResponse {
  success: boolean;
  message?: string;
  token: string;
  user: User;
}

export interface AuthMeResponse {
  success: boolean;
  user: User;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}
