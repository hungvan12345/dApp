import { MessageStatusEnum } from "@/enums/message";
import { IChat } from "../chat/IChat";
import { IFilter } from "../IFilter";
import { IUser } from "../IUser";
import { IBot } from "../ai-bot/IBot";

export interface IMessage {
  id?: string;
  _id?: string;
  chatId?: string;
  senderId?: string;
  botId?: string;
  type: string;
  content: string;
  attachment?: Record<string, any>;
  isRead: boolean;
  readAt?: Date;
  metadata?: Record<string, any>;
  sender?: IUser;
  bot?: IBot;
  chat?: IChat;
  createdAt?: Date;
  updatedAt?: Date;
  isSending?: boolean;
  status?: MessageStatusEnum;
}

export interface ICreateMessageRequest {
  chatId: string;
  content: string;
}

export interface IGetAllChatMessagesRequest extends IFilter {
  chatId: string;
}

export interface IReadMessageRequest {
  chatId: string;
  messageId: string;
}
