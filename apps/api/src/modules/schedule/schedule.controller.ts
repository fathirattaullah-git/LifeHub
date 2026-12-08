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
import { CreateScheduleEventDto } from './dto/create-schedule-event.dto';
import { ListScheduleEventsQueryDto } from './dto/list-schedule-events-query.dto';
import { UpdateScheduleEventDto } from './dto/update-schedule-event.dto';
import { ScheduleService } from './schedule.service';

@ApiTags('schedule')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('schedule')
export class ScheduleController {
  constructor(private readonly scheduleService: ScheduleService) {}

  @Get()
  async list(
    @CurrentUser() user: AuthUser,
    @Query() query: ListScheduleEventsQueryDto,
  ) {
    const { items, meta } = await this.scheduleService.list(user.id, query);
    return { data: items, meta };
  }

  @Post()
  async create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateScheduleEventDto,
  ) {
    return { data: await this.scheduleService.create(user.id, dto) };
  }

  @Get(':id')
  async findOne(@CurrentUser() user: AuthUser, @IdParam() id: string) {
    return { data: await this.scheduleService.findOne(user.id, id) };
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: AuthUser,
    @IdParam() id: string,
    @Body() dto: UpdateScheduleEventDto,
  ) {
    return { data: await this.scheduleService.update(user.id, id, dto) };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@CurrentUser() user: AuthUser, @IdParam() id: string) {
    await this.scheduleService.remove(user.id, id);
  }
}
