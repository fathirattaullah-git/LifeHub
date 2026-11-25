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
import { loginSchema, type LoginValues } from '../schemas';
import { useAuth } from '../useAuth';

export function LoginPage() {
  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values: LoginValues) {
    setServerError(null);
    try {
      await login(values);
      // Pengalihan ditangani GuestOnly begitu status berubah.
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <div className={styles.wrapper}>
      <PageHeader title="Masuk" description="Masuk ke akun LifeHub kamu." />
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
            label="Password"
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />
          <Button type="submit" size="lg" isLoading={isSubmitting}>
            Masuk
          </Button>
        </form>
      </Card>
      <p className={styles.footer}>
        Belum punya akun?{' '}
        <Link to="/register" className={styles.link}>
          Daftar
        </Link>
      </p>
    </div>
  );
}
