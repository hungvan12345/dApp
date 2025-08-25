import { api } from './api';
import { InvalidatesTagsEnum } from "@/src/constants/invalidates-tags";

const endpoint = '/reward-tree';

const rewardTreeApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getRewardTree: builder.query({
        query: () => ({
          url: endpoint,
        }),
      providesTags: [InvalidatesTagsEnum.REWARD_TREE]
      }),
      handleWaterRewardTree: builder.mutation({
          query : () => ({
              url: `${endpoint}/water`,
              method: 'POST',
          }),
          invalidatesTags: [InvalidatesTagsEnum.REWARD_TREE]
      }),
      handleShakeRewardTree: builder.mutation({
          query : () => ({
              url: `${endpoint}/shake`,
              method: 'POST',
          }),
          invalidatesTags: [InvalidatesTagsEnum.REWARD_TREE, InvalidatesTagsEnum.AUTH]
      }),
  }),
  overrideExisting: false,
});

export const { useGetRewardTreeQuery, useHandleShakeRewardTreeMutation, useHandleWaterRewardTreeMutation } = rewardTreeApi; 