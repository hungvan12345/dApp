import { SocialTypeEnum } from "../constants/enum";
import { RoleTypeEnum } from "../services/type";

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
  sender: {
    id: string;
    firstName: string;
    lastName: string;
    avatar: string;
    pointsBalance:number
  };
}

export interface IUserSocial {
  id: string;
  socialType?: SocialTypeEnum;
  socialId?: string;
}
