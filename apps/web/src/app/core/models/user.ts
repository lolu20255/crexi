export interface User {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  company: string | null;
  createdAt: string; // ISO timestamp.
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  user: User;
}

/** Body of PATCH /api/me; empty optional fields are sent as null to clear them. */
export interface ProfileUpdate {
  name?: string;
  phone?: string | null;
  company?: string | null;
}
