import {
  Injectable,
  InternalServerErrorException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { ConversationRepository } from '../repositories/conversation.repository';
import { EventRepository } from '../repositories/event.repository';
import { CreateSessionDto } from '../dto/create-session.dto';
import { AddEventDto } from '../dto/add-event.dto';
import { PaginationDto } from '../dto/pagination.dto';
import { Conversation } from '../schemas/conversation.schema';

@Injectable()
export class ConversationService {
  constructor(
    private readonly conversationRepository: ConversationRepository,
    private readonly eventRepository: EventRepository,
  ) {}

  async createOrUpsertSession(createSessionDto: CreateSessionDto) {
    try {
      const { sessionId, ...sessionData } = createSessionDto;

      const conversationData: Partial<Conversation> = {
        ...sessionData,
        startedAt: sessionData.startedAt
          ? new Date(sessionData.startedAt)
          : undefined,
        endedAt: sessionData.endedAt
          ? new Date(sessionData.endedAt)
          : undefined,
      };

      return await this.conversationRepository.createOrUpsert(
        sessionId,
        conversationData,
      );
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create or update session',
      );
    }
  }

  async addEvent(sessionId: string, addEventDto: AddEventDto) {
    try {
      // Ensure session exists
      await this.conversationRepository.findById(sessionId);

      const { eventId, type, payload, timestamp } = addEventDto;
      const eventTimestamp = timestamp ? new Date(timestamp) : undefined;

      return await this.eventRepository.addEvent(
        sessionId,
        eventId,
        type,
        payload,
        eventTimestamp,
      );
    } catch (error) {
      if (error instanceof NotFoundException) throw error;

      throw new InternalServerErrorException(
        'Failed to add event to session',
      );
    }
  }

  async getSessionWithEvents(
    sessionId: string,
    pagination: PaginationDto,
  ) {
    try {
      const [conversation, eventsResult] = await Promise.all([
        this.conversationRepository.findById(sessionId),
        this.eventRepository.getEventsBySessionId(sessionId, pagination),
      ]);

      return {
        ...conversation.toObject(),
        events: eventsResult.events,
        pagination: eventsResult.pagination,
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;

      throw new InternalServerErrorException(
        'Failed to fetch session with events',
      );
    }
  }

  async completeSession(sessionId: string) {
    try {
      return await this.conversationRepository.completeSession(sessionId);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;

      throw new InternalServerErrorException(
        'Failed to complete session',
      );
    }
  }

  async updateSession(
    sessionId: string,
    updates: Partial<Conversation>,
  ) {
    try {
      // Prevent sessionId mutation
      if (updates.sessionId) {
        delete updates.sessionId;
      }

      return await this.conversationRepository.updateSession(
        sessionId,
        updates,
      );
    } catch (error) {
      if (error instanceof NotFoundException) throw error;

      throw new InternalServerErrorException(
        'Failed to update session',
      );
    }
  }

  async deleteSession(sessionId: string) {
    try {
      await Promise.all([
        this.eventRepository.deleteEventsBySessionId(sessionId),
        this.conversationRepository.deleteSession(sessionId),
      ]);

      return {
        success: true,
        message: `Session ${sessionId} deleted successfully`,
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;

      throw new InternalServerErrorException(
        'Failed to delete session',
      );
    }
  }
}
