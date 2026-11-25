import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { InlineAlert } from '../../../components/feedback/InlineAlert';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Skeleton } from '../../../components/ui/Skeleton';
import { getErrorMessage } from '../../../lib/api/error-message';
import { getProfile, updateProfile } from '../../../lib/api/profile';
import type { AuthUser } from '../../../types/auth';
import { useAuth } from '../../auth/useAuth';
import { profileSchema, type ProfileValues } from '../schemas';
import styles from './ProfilePage.module.css';

function ProfileForm({ profile }: { profile: AuthUser }) {
  const queryClient = useQueryClient();
  const { updateUser } = useAuth();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { displayName: profile.displayName ?? '' },
  });

  const mutation = useMutation({
    mutationFn: (values: ProfileValues) => updateProfile(values),
    onSuccess: (response) => {
      queryClient.setQueryData(['profile'], response);
      updateUser(response.data);
      reset({ displayName: response.data.displayName ?? '' });
    },
  });

  return (
    <Card>
      <form
        className={styles.form}
        noValidate
        onSubmit={(event) => {
          void handleSubmit((values) => {
            mutation.mutate(values);
          })(event);
        }}
      >
        {mutation.isError && (
          <InlineAlert variant="error">
            {getErrorMessage(mutation.error)}
          </InlineAlert>
        )}
        {mutation.isSuccess && !isDirty && (
          <InlineAlert variant="success">Profil berhasil disimpan.</InlineAlert>
        )}
        <Input
          label="Email"
          value={profile.email}
          readOnly
          hint="Email tidak dapat diubah."
        />
        <Input
          label="Nama tampilan"
          autoComplete="name"
          hint="Opsional, maksimal 80 karakter."
          error={errors.displayName?.message}
          {...register('displayName')}
        />
        <div>
          <Button
            type="submit"
            isLoading={mutation.isPending}
            disabled={!isDirty}
          >
            Simpan perubahan
          </Button>
        </div>
      </form>
    </Card>
  );
}

export function ProfilePage() {
  const { data, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['profile'],
    queryFn: getProfile,
  });

  return (
    <>
      <PageHeader title="Profil" description="Lihat dan ubah nama profilmu." />

      {isPending && (
        <Card>
          <div className={styles.form} role="status">
            <span className="visually-hidden">Memuat profil...</span>
            <Skeleton height={40} />
            <Skeleton height={40} />
          </div>
        </Card>
      )}

      {isError && (
        <Card>
          <div className={styles.form}>
            <InlineAlert variant="error">{getErrorMessage(error)}</InlineAlert>
            <div>
              <Button
                variant="secondary"
                isLoading={isFetching}
                onClick={() => {
                  void refetch();
                }}
              >
                Coba lagi
              </Button>
            </div>
          </div>
        </Card>
      )}

      {data && <ProfileForm key={data.data.id} profile={data.data} />}
    </>
  );
}
