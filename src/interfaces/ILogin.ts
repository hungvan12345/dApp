import { LoginSocialActionTypeEnum, SocialTypeEnum } from "@/enums/user";
import { ApiResponse } from "./IApiResponse";
import { IUserSocial } from "./IUser";

export interface CreateLoginSocialUrlRequest {
  state?: string;
  ref?: string;
  action?: LoginSocialActionTypeEnum;
  token?: string;
  timezone?: string;
}
export interface LoginSocialRequest {
  socialType: SocialTypeEnum;
  accessToken?: string;
  refreshToken?: string;
  telegramInitData?: string;
  walletAddress?: string;
  signature?: string;
  message?: string;
  ref?: string;
  timezone?: string;
}

export interface UnsyncSocialRequest {
  socialType: SocialTypeEnum;
  socialId: string;
}

export type UnsyncSocialResponse = ApiResponse<boolean>
export type SyncSocialResponse = ApiResponse<IUserSocial>