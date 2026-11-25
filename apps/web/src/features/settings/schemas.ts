import { z } from 'zod';

export const profileSchema = z.object({
  displayName: z.string().trim().max(80, 'Nama maksimal 80 karakter'),
});

export type ProfileValues = z.infer<typeof profileSchema>;
