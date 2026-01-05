import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  Conversation,
  ConversationDocument,
  ConversationStatus,
} from '../schemas/conversation.schema';

@Injectable()
export class ConversationRepository {
  constructor(
    @InjectModel(Conversation.name)
    private readonly conversationModel: Model<ConversationDocument>,
  ) {}

  async createOrUpsert(sessionId: string, data: Partial<Conversation>) {
    try {
      const updateData: any = {
        $setOnInsert: {
          sessionId,
          status: data.status || ConversationStatus.INITIATED,
          language: data.language || 'en',
          startedAt: data.startedAt || new Date(),
          metadata: data.metadata || {},
        },
      };

      if (data.endedAt) {
        updateData.$set = { endedAt: data.endedAt };
      }

      return await this.conversationModel.findOneAndUpdate(
        { sessionId },
        updateData,
        {
          upsert: true,
          new: true,
          runValidators: true,
        },
      );
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create or upsert conversation',
      );
    }
  }

  async findById(sessionId: string) {
    try {
      const conversation = await this.conversationModel.findOne({ sessionId });

      if (!conversation) {
        throw new NotFoundException(
          `Conversation session ${sessionId} not found`,
        );
      }

      return conversation;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;

      throw new InternalServerErrorException(
        'Failed to fetch conversation',
      );
    }
  }

  async completeSession(sessionId: string) {
    try {
      const result = await this.conversationModel.findOneAndUpdate(
        { sessionId },
        {
          $set: {
            status: ConversationStatus.COMPLETED,
            endedAt: new Date(),
          },
        },
        { new: true, runValidators: true },
      );

      if (!result) {
        throw new NotFoundException(
          `Conversation session ${sessionId} not found`,
        );
      }

      return result;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;

      throw new InternalServerErrorException(
        'Failed to complete conversation session',
      );
    }
  }

  async updateSession(sessionId: string, updates: Partial<Conversation>) {
    try {
      const result = await this.conversationModel.findOneAndUpdate(
        { sessionId },
        { $set: updates },
        { new: true, runValidators: true },
      );

      if (!result) {
        throw new NotFoundException(
          `Conversation session ${sessionId} not found`,
        );
      }

      return result;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;

      throw new InternalServerErrorException(
        'Failed to update conversation session',
      );
    }
  }

  async deleteSession(sessionId: string) {
    try {
      const result = await this.conversationModel.deleteOne({ sessionId });

      if (result.deletedCount === 0) {
        throw new NotFoundException(
          `Conversation session ${sessionId} not found`,
        );
      }

      return result;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;

      throw new InternalServerErrorException(
        'Failed to delete conversation session',
      );
    }
  }
}
