import { Schema } from 'mongoose';
import { Prop, Schema as SchemaDecorator, SchemaFactory } from '@nestjs/mongoose';

export type ConversationDocument = Conversation & Document;

export enum ConversationStatus {
  INITIATED = 'initiated',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

@SchemaDecorator({
  timestamps: true,
  collection: 'conversations',
})
export class Conversation {
  @Prop({ required: true, unique: true, index: true })
  sessionId: string;

  @Prop({
    required: true,
    enum: ConversationStatus,
    default: ConversationStatus.INITIATED,
    index: true,
  })
  status: ConversationStatus;

  @Prop({ required: true, default: 'en' })
  language: string;

  @Prop({ required: true, default: Date.now })
  startedAt: Date;

  @Prop({ type: Date, default: null })
  endedAt: Date | null;

  @Prop({ type: Object, default: {} })
  metadata: Record<string, any>;
}

export const ConversationSchema = SchemaFactory.createForClass(Conversation);

// Create indexes
ConversationSchema.index({ status: 1 });
ConversationSchema.index({ startedAt: -1 });
ConversationSchema.index({ status: 1, startedAt: -1 });