import type { UserWithProfile } from './users.service';

export interface PublicUser {
  id: string;
  email: string;
  displayName: string | null;
  timezone: string;
}

export function toPublicUser(user: UserWithProfile): PublicUser {
  return {
    id: user.id,
    email: user.email,
    displayName: user.profile?.displayName ?? null,
    timezone: user.profile?.timezone ?? 'Asia/Jakarta',
  };
}
