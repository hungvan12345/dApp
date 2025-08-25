import { InvalidatesTagsEnum } from "../constants/invalidates-tags";
import { api } from "./api";


export const lotteryApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getLotteryItem: builder.query({
      query: ({ page, limit }) => `lottery/won-items/token?page=${page}&limit=${limit}`,
      providesTags: [InvalidatesTagsEnum.GAME],
    }),
    sharePrize: builder.mutation({
      query: (body) => ({
        url: "/lottery/share-prize",
        method: "POST",
        body,
      }),
      invalidatesTags: [InvalidatesTagsEnum.GAME],
    }),
  }),
  overrideExisting: false,
});

export const { useGetLotteryItemQuery,useLazyGetLotteryItemQuery, useSharePrizeMutation } = lotteryApi;
