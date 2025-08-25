import { api } from './api';
import { InvalidatesTagsEnum } from "@/src/constants/invalidates-tags";

const endpoint = '/airdrop';

const airdropApi = api.injectEndpoints({
  endpoints: (builder) => ({
    handleTapCoin: builder.mutation({
        query : ({tapCount} : {tapCount: number}) => ({
            url: `${endpoint}/tap`,
            method: 'POST',
            body: {tapCount}
        }),
        invalidatesTags: [InvalidatesTagsEnum.AUTH]
    })
  }),
  overrideExisting: false,
});

export const { useHandleTapCoinMutation } = airdropApi; 