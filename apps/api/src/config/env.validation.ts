import 'reflect-metadata';
import { plainToInstance, Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUrl,
  Matches,
  Max,
  Min,
  MinLength,
  validateSync,
} from 'class-validator';

const NOT_PLACEHOLDER = /^(?!replace_with|ganti_dengan)/;

class EnvironmentVariables {
  @IsIn(['development', 'test', 'production'])
  NODE_ENV = 'development';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT = 3000;

  @IsString()
  @IsNotEmpty()
  DATABASE_URL!: string;

  @IsUrl({ require_tld: false })
  WEB_ORIGIN!: string;

  @IsString()
  @MinLength(32)
  @Matches(NOT_PLACEHOLDER, { message: 'JWT_ACCESS_SECRET masih nilai contoh' })
  JWT_ACCESS_SECRET!: string;

  @Matches(/^\d+[smhd]$/, {
    message: 'JWT_ACCESS_TTL harus berformat angka+satuan, contoh 15m atau 7d',
  })
  @IsString()
  @IsNotEmpty()
  JWT_ACCESS_TTL!: string;

  @IsString()
  @MinLength(32)
  @Matches(NOT_PLACEHOLDER, {
    message: 'JWT_REFRESH_SECRET masih nilai contoh',
  })
  JWT_REFRESH_SECRET!: string;

  @Matches(/^\d+[smhd]$/, {
    message: 'JWT_ACCESS_TTL harus berformat angka+satuan, contoh 15m atau 7d',
  })
  @IsString()
  @IsNotEmpty()
  JWT_REFRESH_TTL!: string;
}

export function validateEnv(config: Record<string, unknown>) {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validated);

  if (errors.length > 0) {
    const details = errors.map(
      (error) =>
        `- ${error.property}: ${Object.values(error.constraints ?? {}).join(', ')}`,
    );
    throw new Error(
      `Konfigurasi environment tidak valid:\n${details.join('\n')}`,
    );
  }

  return validated;
}
