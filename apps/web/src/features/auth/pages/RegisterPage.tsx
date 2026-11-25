import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { InlineAlert } from '../../../components/feedback/InlineAlert';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { PageHeader } from '../../../components/ui/PageHeader';
import { getErrorMessage } from '../../../lib/api/error-message';
import styles from '../components/AuthForm.module.css';
import { registerSchema, type RegisterValues } from '../schemas';
import { useAuth } from '../useAuth';

export function RegisterPage() {
  const { register: registerAccount } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: '',
      displayName: '',
      password: '',
      confirmPassword: '',
    },
  });

  async function onSubmit(values: RegisterValues) {
    setServerError(null);
    try {
      await registerAccount({
        email: values.email,
        password: values.password,
        displayName: values.displayName || undefined,
      });
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <div className={styles.wrapper}>
      <PageHeader
        title="Buat akun"
        description="Daftar untuk mulai memakai LifeHub."
      />
      <Card>
        <form
          className={styles.form}
          noValidate
          onSubmit={(event) => {
            void handleSubmit(onSubmit)(event);
          }}
        >
          {serverError && (
            <InlineAlert variant="error">{serverError}</InlineAlert>
          )}
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Nama tampilan"
            autoComplete="name"
            hint="Opsional, maksimal 80 karakter."
            error={errors.displayName?.message}
            {...register('displayName')}
          />
          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            hint="Minimal 8 karakter."
            error={errors.password?.message}
            {...register('password')}
          />
          <Input
            label="Konfirmasi password"
            type="password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
          <Button type="submit" size="lg" isLoading={isSubmitting}>
            Daftar
          </Button>
        </form>
      </Card>
      <p className={styles.footer}>
        Sudah punya akun?{' '}
        <Link to="/login" className={styles.link}>
          Masuk
        </Link>
      </p>
    </div>
  );
}
