import { ChatStatusEnum, ChatTypeEnum } from "@/enums/chat";
import { ApiResponse } from "../IApiResponse";
import { IUser } from "../IUser";
import { IMessage } from "../message/message";
import { IBot } from "../ai-bot/IBot";

export interface IChat {
  id: string;
  name: string;
  description: string;
  createdById?: string;
  participantIds?: string[];
  type?: ChatTypeEnum;
  status?: ChatStatusEnum;
  lastMessage?: string;
  lastMessageAt?: Date;
  lastMessageId?: string;
  unreadCount?: number;
  isRead?: boolean;
  metadata?: Record<string, any>;
  createdBy?: IUser;
  participants?: IUser[];
  lastMessageInfo?: IMessage;
  createdAt?: Date;
  updatedAt?: Date;
  thumbnail?: string;
  botId?: string;
  bot?: IBot;
}

export interface IJoinChatRequest {
  chatId: string;
}

export interface ICreateChatWithBotRequest {
  botId: string;
}

export type IChatChannelResponse = ApiResponse<IChat[]>;
export type IJoinChatResponse = ApiResponse<IChat>;
