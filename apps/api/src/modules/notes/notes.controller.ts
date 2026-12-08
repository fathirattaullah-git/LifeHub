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
import { CreateNoteDto } from './dto/create-note.dto';
import { ListNotesQueryDto } from './dto/list-notes-query.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { NotesService } from './notes.service';

@ApiTags('notes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Get()
  async list(@CurrentUser() user: AuthUser, @Query() query: ListNotesQueryDto) {
    const { items, meta } = await this.notesService.list(user.id, query);
    return { data: items, meta };
  }

  @Post()
  async create(@CurrentUser() user: AuthUser, @Body() dto: CreateNoteDto) {
    return { data: await this.notesService.create(user.id, dto) };
  }

  @Get(':id')
  async findOne(@CurrentUser() user: AuthUser, @IdParam() id: string) {
    return { data: await this.notesService.findOne(user.id, id) };
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: AuthUser,
    @IdParam() id: string,
    @Body() dto: UpdateNoteDto,
  ) {
    return { data: await this.notesService.update(user.id, id, dto) };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@CurrentUser() user: AuthUser, @IdParam() id: string) {
    await this.notesService.remove(user.id, id);
  }
}
