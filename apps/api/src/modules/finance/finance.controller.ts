import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthUser } from '../../common/decorators/current-user.decorator';
import { IdParam } from '../../common/decorators/id-param.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import {
  FinanceFilterQueryDto,
  ListTransactionsQueryDto,
} from './dto/list-transactions-query.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { FinanceService } from './finance.service';

@ApiTags('finance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('finance')
export class FinanceController {
  constructor(private readonly financeService: FinanceService) {}

  @Get('transactions')
  async list(
    @CurrentUser() user: AuthUser,
    @Query() query: ListTransactionsQueryDto,
  ) {
    const { items, meta } = await this.financeService.list(user.id, query);
    return { data: items, meta };
  }

  @Get('summary')
  async summary(
    @CurrentUser() user: AuthUser,
    @Query() query: FinanceFilterQueryDto,
  ) {
    return { data: await this.financeService.summary(user.id, query) };
  }

  @Post('transactions')
  async create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateTransactionDto,
  ) {
    return { data: await this.financeService.create(user.id, dto) };
  }

  @Get('transactions/:id')
  async findOne(@CurrentUser() user: AuthUser, @IdParam() id: string) {
    return { data: await this.financeService.findOne(user.id, id) };
  }

  @Patch('transactions/:id')
  async update(
    @CurrentUser() user: AuthUser,
    @IdParam() id: string,
    @Body() dto: UpdateTransactionDto,
  ) {
    return { data: await this.financeService.update(user.id, id, dto) };
  }

  @Delete('transactions/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@CurrentUser() user: AuthUser, @IdParam() id: string) {
    await this.financeService.remove(user.id, id);
  }
}
