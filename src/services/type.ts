import { ChatStatusEnum, ChatTypeEnum, MessageStatusEnum, SocialType } from "../constants/enum";

export interface Task {
  _id: string;
  title: string;
  description: string;
  frequency: string;
  pointsReward: number;
  rewardDetails: string;
  type: string;
  actionUrl: string;
  active: boolean;
  target: number;
  socialTaskType?: string;
  referralTaskType?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EarnTaskItem {
  _id: string;
  userId: string;
  taskId: string;
  title: string;
  description: string;
  pointsReward: number;
  rewardDetails: string;
  type: string;
  frequency: string;
  status: string;
  progress: number;
  nextResetTime: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  task: Task;
  id: string;
}

export type EarnTaskListResponse = {
  data: {
    items: EarnTaskItem[];
  };
};
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  name?:string;
  email: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  active: boolean;
  role: 'user' | 'admin' | string; // Extend as needed
  referralCode: string;
  isTelegramPremium: boolean | null;
  pointsBalance: number;
  timezone: string;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  transactionCount: number;
  referralCount: number;
  achievementCount: number;
  lotteryEntries: number;
  doublePointsActive: boolean;
  avatar: string;
  socials: any[]; // Define more specific type if known
}
export interface MeRespone{
      data:{
        data: User
      }
}
export interface CommunityRoom {
  id: string;
  _id: string;
  name: string;
  description: string;
  thumbnail: string;
  createdById: string | null;
  participantIds: string[];
  type: 'community';
  status: 'active' | 'inactive';
  lastMessage: string;
  lastMessageAt: string;
  lastMessageId: string;
  unreadCount: number;
  isRead: boolean;
  metadata: {
    tags: string[];
    game?: string;
    roomType?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CommunityRoomResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: CommunityRoom[];
}
export interface IBot {
  id: string;
  name: string;
  description: string;
  avatar: string;
  role?: string;
  specialties?: string[];
  keywords?: string[];
  tone?: string;
  personality?: string;
  themeColor?: string;
  isActive?: boolean;
  isSystemBot?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
export enum RoleTypeEnum {
  Admin = "admin",
  User = "user",
  Guest = "guest",
}

export interface IUser {
  id: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  username?: string;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  avatar: string;
  active?: boolean;
  telegramLanguageCode?: string;
  role?: RoleTypeEnum;
  referralCode?: string;
  isTelegramPremium?: boolean;
  pointsBalance: number;
  timezone?: string;
  deletedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
  transactionCount?: number;
  referralCount?: number;
  achievementCount?: number;
  lotteryEntries?: number;
  socials?: IUserSocial[];
}

export interface IUserSocial {
  id: string;
  socialType?: SocialType;
  socialId?: string;
}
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


export interface IReadMessageRequest {
  chatId: string;
  messageId: string;
}
export interface Prize {
  id: string;
  gameId: string;
  minRank: number;
  maxRank: number;
  prizeName: string;
  prizeType: string;
  amountAwarded: number;
  cryptoCurrency: string;
  blockchainName: string;
  createdAt: string;
  updatedAt: string;
}

interface Metadata {
  character: string;
  obstacleType: string;
}

export interface Game {
  id: string;
  title: string;
  description: string;
  category: string;
  active: boolean;
  logo?:string;
  imageUrl: string | null;
  difficultyLevels: ("easy" | "medium" | "hard")[];
  rules: string;
  version: string;
  url: string;
  requiredPoints:number;
  metadata: Metadata;
  prizes: Prize[];
  createdAt: string;
  updatedAt: string;
}

export type GameListResponse = {
  data: Game[]
};

export interface LeaderBoard {
  _id: string;
  userId: string;
  gameId: string;
  score: number;
  duration: number;
  difficulty: "easy" | "medium" | "hard";
  period: string;
  playedAt: string;
  createdAt: string;
  user: {
    _id: string;
    firstName: string;
    lastName: string;
    avatar: string;
    isTelegramPremium: boolean;
  };
}
export interface LotteryItem {
  _id: string;
  userId: string;
  lotteryPrizeId: string;
  provider: string;
  type: string;
  status: string;
  earnPoints: number;
  spendPoints: number;
  tokenAmount: number;
  fromWalletAddress: string;
  toWalletAddress: string | null;
  fromChain: string;
  toChain: string;
  fromCryptoCurrency: string;
  toCryptoCurrency: string;
  refId: string | null;
  metadata: {
    prize: {
      id: string;
      prizeName: string;
      prizeType: string;
      amountAwarded: number;
      cryptoCurrency: string;
      blockchainName: string;
      createdAt: string;
      updatedAt: string;
    };
    description: string;
  };
  socialPostRequired: boolean;
  socialPostVerified: boolean;
  multiplier: number;
  expiresAt: string;
  lotteryPrize: {
    prizeName: string;
    prizeType: string;
    amountAwarded: number;
    cryptoCurrency: string;
    blockchainName: string;
    createdAt: string;
    updatedAt: string;
  };
  createdAt: string;
  updatedAt: string;
}
export type LotteryItemResponse ={
  data:{
    items:LotteryItem[],
    total:number
  }
}
export interface ITransaction {
  _id: string;
  userId: string;
  userTaskId?: string;
  referralId?: string;
  lotteryPrizeId?: string;
  gameId?: string;
  gameLeaderboardPrizeId?: string;
  provider?: PaymentProviderEnum;
  type: TransactionTypeEnum;
  status: TransactionStatusEnum;
  earnPoints?: number;
  spendPoints?: number;
  tokenAmount?: number;
  fromWalletAddress?: string;
  toWalletAddress?: string;
  fromChain?: BlockchainNameEnum;
  toChain?: BlockchainNameEnum;
  fromCryptoCurrency?: CryptoCurrencyEnum;
  toCryptoCurrency?: CryptoCurrencyEnum;
  refId?: string;
  memoTag?: string;
  metadata?: Record<string, unknown>;
  socialPostRequired?: boolean;
  socialPostVerified?: boolean;
  expiresAt?: Date;
  multiplier?: number;
  user?: IUser;
  lotteryPrize?: ILotteryPrize;
  game?: IGame;
  gameLeaderboardPrize?: GameLeaderboardPrize;
}

export interface ILotteryPrize {
  prizeName: string;
  prizeType: PrizeTypeEnum;
  amountAwarded: number;
  cryptoCurrency: CryptoCurrencyEnum;
  blockchainName: BlockchainNameEnum;
  probability: number;
  active: boolean;
  metadata?: Record<string, unknown>;
}

export interface GameLeaderboardPrize {
  gameId: string;
  minRank: number;
  maxRank: number;
  prizeName: string;
  prizeType: PrizeTypeEnum;
  amountAwarded: number;
  cryptoCurrency: CryptoCurrencyEnum;
  blockchainName: BlockchainNameEnum;
  active: boolean;
  metadata?: Record<string, unknown>;
}
