import { IsString, IsOptional, IsEnum, IsObject, IsDateString } from 'class-validator';
import { ConversationStatus } from '../schemas/conversation.schema';

export class CreateSessionDto {
  @IsString()
  sessionId: string;

  @IsOptional()
  @IsEnum(ConversationStatus)
  status?: ConversationStatus = ConversationStatus.INITIATED;

  @IsOptional()
  @IsString()
  language?: string = 'en';

  @IsOptional()
  @IsDateString()
  startedAt?: string;

  @IsOptional()
  @IsDateString()
  endedAt?: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any> = {};
}