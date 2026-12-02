import { BadRequestException, Param, ParseUUIDPipe } from '@nestjs/common';

const idPipe = new ParseUUIDPipe({
  exceptionFactory: () =>
    new BadRequestException({ code: 'INVALID_ID', message: 'ID tidak valid' }),
});

export const IdParam = (name = 'id'): ParameterDecorator => Param(name, idPipe);
