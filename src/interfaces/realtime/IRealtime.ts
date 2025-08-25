import { ApiResponse } from "../IApiResponse";

export interface IConnectionRealtimeToken {
  token: string;
}

export interface ISubscriptionRealtimeToken {
  token: string;
}

export interface ISubscriptionRealtimeTokenRequest {
  channel: string;
}

export type IConnectionRealtimeTokenResponse = ApiResponse<IConnectionRealtimeToken>;
export type ISubscriptionRealtimeTokenResponse = ApiResponse<ISubscriptionRealtimeToken>;
