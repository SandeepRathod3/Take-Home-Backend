import { Injectable } from '@nestjs/common';
import { ConversationRepository } from '../repositories/conversation.repository';
import { EventRepository } from '../repositories/event.repository';
import { CreateSessionDto } from '../dto/create-session.dto';
import { AddEventDto } from '../dto/add-event.dto';
import { PaginationDto } from '../dto/pagination.dto';
import { Conversation, ConversationStatus } from '../schemas/conversation.schema';

@Injectable()
export class ConversationService {
  constructor(
    private conversationRepository: ConversationRepository,
    private eventRepository: EventRepository,
  ) {}

  async createOrUpsertSession(createSessionDto: CreateSessionDto) {
    const { sessionId, ...sessionData } = createSessionDto;
    
    // Convert string dates to Date objects if provided
    const conversationData: Partial<Conversation> = {
      ...sessionData,
      startedAt: sessionData.startedAt ? new Date(sessionData.startedAt) : undefined,
      endedAt: sessionData.endedAt ? new Date(sessionData.endedAt) : undefined,
    };
    
    return this.conversationRepository.createOrUpsert(sessionId, conversationData);
  }

  async addEvent(sessionId: string, addEventDto: AddEventDto) {
    // Verify session exists
    await this.conversationRepository.findById(sessionId);

    const { eventId, type, payload, timestamp } = addEventDto;
    const eventTimestamp = timestamp ? new Date(timestamp) : undefined;

    return this.eventRepository.addEvent(
      sessionId,
      eventId,
      type,
      payload,
      eventTimestamp,
    );
  }

  async getSessionWithEvents(sessionId: string, pagination: PaginationDto) {
    const [conversation, eventsResult] = await Promise.all([
      this.conversationRepository.findById(sessionId),
      this.eventRepository.getEventsBySessionId(sessionId, pagination),
    ]);

    return {
      ...conversation.toObject(),
      events: eventsResult.events,
      pagination: eventsResult.pagination,
    };
  }

  async completeSession(sessionId: string) {
    return this.conversationRepository.completeSession(sessionId);
  }

  async updateSession(sessionId: string, updates: Partial<Conversation>) {
    // Prevent updating sessionId
    if (updates.sessionId) {
      delete updates.sessionId;
    }

    return this.conversationRepository.updateSession(sessionId, updates);
  }

  async deleteSession(sessionId: string) {
    // Delete events first, then conversation
    await Promise.all([
      this.eventRepository.deleteEventsBySessionId(sessionId),
      this.conversationRepository.deleteSession(sessionId),
    ]);
    
    return { success: true, message: `Session ${sessionId} deleted successfully` };
  }
}