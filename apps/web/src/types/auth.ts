export interface AuthUser {
  id: string;
  email: string;
  displayName: string | null;
  timezone: string;
}

export interface AuthSession {
  accessToken: string;
  user: AuthUser;
}

export interface AuthSuccessResponse {
  data: AuthSession;
}
