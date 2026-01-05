import { Controller, Post, Get, Body, Param, Query } from '@nestjs/common';
import { ConversationService } from '../services/conversation.service';
import { CreateSessionDto } from '../dto/create-session.dto';
import { AddEventDto } from '../dto/add-event.dto';
import { PaginationDto } from '../dto/pagination.dto';

@Controller('sessions')
export class ConversationController {
  constructor(private conversationService: ConversationService) {}

  @Post()
  async createOrUpsertSession(@Body() createSessionDto: CreateSessionDto) {
    return this.conversationService.createOrUpsertSession(createSessionDto);
  }

  @Post(':sessionId/events')
  async addEvent(
    @Param('sessionId') sessionId: string,
    @Body() addEventDto: AddEventDto,
  ) {
    return this.conversationService.addEvent(sessionId, addEventDto);
  }

  @Get(':sessionId')
  async getSessionWithEvents(
    @Param('sessionId') sessionId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.conversationService.getSessionWithEvents(sessionId, paginationDto);
  }

  @Post(':sessionId/complete')
  async completeSession(@Param('sessionId') sessionId: string) {
    return this.conversationService.completeSession(sessionId);
  }
}