import { Role } from './role';

/** Mirrors AuthDtos.UserSummary of the API. */
export interface UserSummary {
  id: string;
  email: string;
  nom: string;
  prenom: string;
  role: Role;
  langue: string;
}

/** Mirrors AuthDtos.AuthResponse. On the web the refresh token stays in an HttpOnly cookie. */
export interface AuthResponse {
  mfaRequired: boolean;
  mfaToken: string | null;
  accessToken: string | null;
  expiresInSeconds: number;
  user: UserSummary;
}
