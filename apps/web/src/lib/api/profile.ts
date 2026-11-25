import type { AuthUser } from '../../types/auth';
import { apiRequest } from './client';

export interface ProfileResponse {
  data: AuthUser;
}

export interface UpdateProfileBody {
  displayName: string;
}

export function getProfile() {
  return apiRequest<ProfileResponse>('/profiles/me');
}

export function updateProfile(body: UpdateProfileBody) {
  return apiRequest<ProfileResponse>('/profiles/me', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}
