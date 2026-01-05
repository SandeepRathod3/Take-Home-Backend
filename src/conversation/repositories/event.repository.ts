import { Injectable, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Event, EventDocument } from '../schemas/event.schema';
import { PaginationDto } from '../dto/pagination.dto';

@Injectable()
export class EventRepository {
  constructor(
    @InjectModel(Event.name)
    private eventModel: Model<EventDocument>,
  ) {}

  async addEvent(sessionId: string, eventId: string, type: string, payload: any, timestamp?: Date) {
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
      if (error.code === 11000) { // MongoDB duplicate key error
        // Return existing event without throwing error (idempotent)
        return await this.eventModel.findOne({ sessionId, eventId });
      }
      throw error;
    }
  }

  async getEventsBySessionId(sessionId: string, pagination: PaginationDto) {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const [events, total] = await Promise.all([
      this.eventModel
        .find({ sessionId })
        .sort({ timestamp: 1 }) // Sort by timestamp ascending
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
  }

  async countEventsBySessionId(sessionId: string) {
    return this.eventModel.countDocuments({ sessionId });
  }

  async deleteEventsBySessionId(sessionId: string) {
    return this.eventModel.deleteMany({ sessionId });
  }
}