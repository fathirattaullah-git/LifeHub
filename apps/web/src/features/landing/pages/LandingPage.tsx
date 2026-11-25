import { ButtonLink } from '../../../components/ui/ButtonLink';
import { Card } from '../../../components/ui/Card';
import styles from './LandingPage.module.css';
import { useAuth } from '../../auth/useAuth';

const features = [
  {
    title: 'Tools Center',
    text: 'Kalkulator, konverter satuan, dan QR Code generator yang langsung bisa dipakai.',
  },
  {
    title: 'Productivity',
    text: 'Kelola to-do list, catatan, dan jadwal sederhana di satu tempat.',
  },
  {
    title: 'Finance',
    text: 'Catat pemasukan dan pengeluaran, lalu lihat ringkasan saldomu.',
  },
];

export function LandingPage() {
  const { status } = useAuth();

  return (
    <>
      <section className={styles.hero}>
        <p className={styles.eyebrow}>Your Everyday Digital Companion</p>
        <h1 className={styles.title}>
          Kebutuhan digital harianmu, dalam satu tempat
        </h1>
        <p className={styles.lead}>
          LifeHub menggabungkan alat praktis, pengelola tugas dan catatan, serta
          pencatatan keuangan pribadi tanpa perlu berpindah-pindah website.
        </p>
        <div className={styles.actions}>
          {status === 'authenticated' ? (
            <ButtonLink to="/dashboard" size="lg">
              Buka dashboard
            </ButtonLink>
          ) : (
            <>
              <ButtonLink to="/register" size="lg">
                Daftar sekarang
              </ButtonLink>
              <ButtonLink to="/login" variant="secondary" size="lg">
                Masuk
              </ButtonLink>
            </>
          )}
        </div>
      </section>

      <section aria-labelledby="fitur-heading">
        <h2 id="fitur-heading" className="section-title">
          Yang bisa kamu lakukan
        </h2>
        <div className="card-grid">
          {features.map((feature) => (
            <Card key={feature.title}>
              <h3 className={styles.featureTitle}>{feature.title}</h3>
              <p className={styles.featureText}>{feature.text}</p>
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
