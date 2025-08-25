import { ISettingResponse } from "../interfaces/setting/ISetting";
import { api } from "./api";
import { IFilter } from "@/src/interfaces/IFilter";
import { InvalidatesTagsEnum } from "@/src/constants/invalidates-tags";

const userApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getUserAirdrop: builder.query({
      query: () => ({
        url: "/user/earn-point-stats",
      }),
      providesTags: [InvalidatesTagsEnum.USER],
    }),
    handleDeleteAccount: builder.mutation({
      query: () => ({
        url: `/user`,
        method: "DELETE",
      }),
    }),
    getLeaderBoard: builder.query({
      query: (filter: IFilter) => {
        const params = new URLSearchParams(
          filter as unknown as Record<string, string>
        );
        return {
          url: `/user/leaderboard?${params.toString()}`,
        };
      },
    }),
    getUserSetting: builder.query<ISettingResponse, void>({
      query: () => ({
        url: `/user/settings`,
      }),
      providesTags: [InvalidatesTagsEnum.SETTING],
    }),
    connectWallet: builder.mutation({
      query: (body: { walletAddress: string; provider: string }) => ({
        url: `/wallets`,
        method: "POST",
        body,
      }),
      invalidatesTags: [InvalidatesTagsEnum.WALLET],
    }),
    getWallets: builder.query({
      query: () => ({
        url: `/wallets`,
      }),
      providesTags: [InvalidatesTagsEnum.WALLET],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetLeaderBoardQuery,
  useGetUserAirdropQuery,
  useHandleDeleteAccountMutation,
  useGetUserSettingQuery,
  useConnectWalletMutation,
  useGetWalletsQuery,
} = userApi;
