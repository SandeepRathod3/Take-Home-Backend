import {
  Injectable,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Event, EventDocument } from '../schemas/event.schema';
import { PaginationDto } from '../dto/pagination.dto';

@Injectable()
export class EventRepository {
  constructor(
    @InjectModel(Event.name)
    private readonly eventModel: Model<EventDocument>,
  ) {}

  async addEvent(
    sessionId: string,
    eventId: string,
    type: string,
    payload: any,
    timestamp?: Date,
  ) {
    try {
      const event = new this.eventModel({
        eventId,
        sessionId,
        type,
        payload,
        timestamp: timestamp || new Date(),
      });

      return await event.save();
    } catch (error) {
      // MongoDB duplicate key error → idempotent behavior
      if (error?.code === 11000) {
        return await this.eventModel.findOne({ sessionId, eventId });
      }

      throw new InternalServerErrorException(
        'Failed to add event',
      );
    }
  }

  async getEventsBySessionId(
    sessionId: string,
    pagination: PaginationDto,
  ) {
    try {
      const { page = 1, limit = 20 } = pagination;
      const skip = (page - 1) * limit;

      const [events, total] = await Promise.all([
        this.eventModel
          .find({ sessionId })
          .sort({ timestamp: 1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        this.eventModel.countDocuments({ sessionId }),
      ]);

      return {
        events,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to fetch events for session',
      );
    }
  }

  async countEventsBySessionId(sessionId: string) {
    try {
      return await this.eventModel.countDocuments({ sessionId });
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to count events for session',
      );
    }
  }

  async deleteEventsBySessionId(sessionId: string) {
    try {
      return await this.eventModel.deleteMany({ sessionId });
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to delete events for session',
      );
    }
  }
}
