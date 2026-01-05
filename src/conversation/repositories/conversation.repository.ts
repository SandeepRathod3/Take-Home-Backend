import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Conversation, ConversationDocument, ConversationStatus } from '../schemas/conversation.schema';

@Injectable()
export class ConversationRepository {
  constructor(
    @InjectModel(Conversation.name)
    private conversationModel: Model<ConversationDocument>,
  ) {}

  async createOrUpsert(sessionId: string, data: Partial<Conversation>) {
    const updateData: any = {
      $setOnInsert: {
        sessionId,
        status: data.status || ConversationStatus.INITIATED,
        language: data.language || 'en',
        startedAt: data.startedAt || new Date(),
        metadata: data.metadata || {},
      },
    };

    // Handle endedAt if provided
    if (data.endedAt) {
      updateData.$set = { endedAt: data.endedAt };
    }

    const result = await this.conversationModel.findOneAndUpdate(
      { sessionId },
      updateData,
      {
        upsert: true,
        new: true,
        runValidators: true,
      },
    );
    
    return result;
  }

  async findById(sessionId: string) {
    const conversation = await this.conversationModel.findOne({ sessionId });
    if (!conversation) {
      throw new NotFoundException(`Conversation session ${sessionId} not found`);
    }
    return conversation;
  }

  async completeSession(sessionId: string) {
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
      throw new NotFoundException(`Conversation session ${sessionId} not found`);
    }

    return result;
  }

  async updateSession(sessionId: string, updates: Partial<Conversation>) {
    const result = await this.conversationModel.findOneAndUpdate(
      { sessionId },
      { $set: updates },
      { new: true, runValidators: true },
    );

    if (!result) {
      throw new NotFoundException(`Conversation session ${sessionId} not found`);
    }

    return result;
  }

  async deleteSession(sessionId: string) {
    const result = await this.conversationModel.deleteOne({ sessionId });
    if (result.deletedCount === 0) {
      throw new NotFoundException(`Conversation session ${sessionId} not found`);
    }
    return result;
  }
}