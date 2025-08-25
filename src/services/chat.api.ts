import { InvalidatesTagsEnum } from "../constants/invalidates-tags";
import {api} from "./api";
type MessageParams = {
  chatId: string;
  page: number;
  limit: number;
};
const chatApi = api.injectEndpoints({
  endpoints: builder => ({
    getChat: builder.query<any, any>({
      query: () => ({
        url: `/chats`,
        method: "GET",
      }),
      providesTags:[InvalidatesTagsEnum.CHAT]
    }),
    postChat: builder.mutation<void,{name: string; description: string; type: string}>({
      query: body => ({
        url: `/chats`,
        method: "POST",
        body,
      }),
    }),
    joinChat: builder.mutation<any, {chatId: string}>({
      query: body => ({
        url: `/chats/join`,
        method: "POST",
        body,
      }),
    }),
    sendMessage: builder.mutation<any, {chatId: string; content: string, type?:string}>({
      query: body => {
        return(
          {
            url: `/messages`,
            method: "POST",
            body,
          }
        )
      }
    }),
    getMessages: builder.query<any, MessageParams>({
      query: params => {
        
        return(
          {
            url: `/messages?chatId=${params.chatId}`,
            method: "GET",
            params: {
              page: params.page,
              limit: params.limit,
            },
          }
        )
      },
      providesTags:[InvalidatesTagsEnum.MESSAGE]
    }),
    createRealtimeToken: builder.mutation<any, void>({
      query: () => ({
        url: `/realtime/token`,
        method: "POST",
      }),
    }),
    createSubscriptionToken: builder.mutation<any, {channel: string}>({
      query: body => {
        return(
          {
            url: `/realtime/subscription-token`,
            method: "POST",
            body,
          }
        )
      },
    }),
    createChatWithBot: builder.mutation<any, { botId: string }>({
      query: body => {
        return(
          {
            url: `/ai-bots/chat`,
            method: "POST",
            body,
          }
        )
      }
    }),
    getAllBot: builder.query<any, void>({
      query: () => `/ai-bots`,
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetChatQuery,
  usePostChatMutation,
  useJoinChatMutation,
  useSendMessageMutation,
  useLazyGetMessagesQuery,
  // useGetRealtimeTokenMutation,
  // useGetRealtimeTokenQuery,
  // useGetSubscriptionTokenMutation,
  useCreateRealtimeTokenMutation,
  useCreateSubscriptionTokenMutation,
  useCreateChatWithBotMutation,
  useGetAllBotQuery
} = chatApi;
