import { config } from 'dotenv';
import { resolve } from 'node:path';

config({ path: resolve(__dirname, '../.env.test'), override: true });
process.env.NODE_ENV = 'test';

// Pengaman: tes menghapus semua pengguna, jadi jangan sampai
// menyentuh database yang bukan database tes.
const databaseUrl = process.env.DATABASE_URL ?? '';
if (!/\/[^/?]*_test(\?|$)/.test(databaseUrl)) {
  throw new Error(
    'Tes e2e hanya boleh memakai database yang namanya berakhiran _test',
  );
}
