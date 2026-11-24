import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

interface ErrorBody {
  statusCode: number;
  code: string;
  message: string;
  details?: unknown[];
}

interface HttpErrorPayload {
  message?: string | string[];
  code?: string;
}

const STATUS_CODES: Record<number, string> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  429: 'TOO_MANY_REQUESTS',
};

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const body = this.buildBody(exception);
    response.status(body.statusCode).json(body);
  }

  private buildBody(exception: unknown): ErrorBody {
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const raw = exception.getResponse();
      const payload: HttpErrorPayload =
        typeof raw === 'string' ? { message: raw } : raw;

      if (Array.isArray(payload.message)) {
        return {
          statusCode,
          code: 'VALIDATION_ERROR',
          message: 'Input tidak valid',
          details: payload.message,
        };
      }

      return {
        statusCode,
        code: payload.code ?? STATUS_CODES[statusCode] ?? 'ERROR',
        message:
          statusCode === 429
            ? 'Terlalu banyak percobaan. Coba lagi beberapa saat lagi.'
            : (payload.message ?? exception.message),
      };
    }

    this.logUnexpected(exception);
    return {
      statusCode: 500,
      code: 'INTERNAL_ERROR',
      message: 'Terjadi kesalahan pada server',
    };
  }

  private logUnexpected(exception: unknown): void {
    if (!(exception instanceof Error)) {
      this.logger.error('Kesalahan tidak dikenal');
      return;
    }
    // Pesan error Prisma bisa memuat data input, jadi di production
    // hanya nama dan kodenya yang dicatat.
    if (process.env.NODE_ENV === 'production') {
      const code = (exception as { code?: unknown }).code;
      this.logger.error(
        `${exception.name} ${typeof code === 'string' ? code : ''}`,
      );
    } else {
      this.logger.error(exception.stack ?? exception.message);
    }
  }
}
