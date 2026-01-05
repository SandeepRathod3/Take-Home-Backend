import { Schema } from 'mongoose';
import { Prop, Schema as SchemaDecorator, SchemaFactory } from '@nestjs/mongoose';

export type EventDocument = Event & Document;

export enum EventType {
  USER_SPEECH = 'user_speech',
  BOT_SPEECH = 'bot_speech',
  SYSTEM = 'system',
}

@SchemaDecorator({
  timestamps: true,
  collection: 'events',
})
export class Event {
  @Prop({ required: true })
  eventId: string;

  @Prop({ required: true, index: true })
  sessionId: string;

  @Prop({
    required: true,
    enum: EventType,
  })
  type: EventType;

  @Prop({ type: Object, required: true })
  payload: Record<string, any>;

  @Prop({ type: Date, required: true, default: Date.now })
  timestamp: Date;
}

export const EventSchema = SchemaFactory.createForClass(Event);

// Create compound index for uniqueness within session
EventSchema.index({ sessionId: 1, eventId: 1 }, { unique: true });
// Create index for sorting events by timestamp within session
EventSchema.index({ sessionId: 1, timestamp: 1 });