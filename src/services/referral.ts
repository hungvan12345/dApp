import { IFilter } from '../interfaces/IFilter';
import { api } from './api';
import { InvalidatesTagsEnum } from "@/src/constants/invalidates-tags";

const endpoint = '/referral';

const referralApi = api.injectEndpoints({
  endpoints: (builder) => ({
    addReferral: builder.mutation({
        query: ({
          referralLink
        }: {
          referralLink: string;
        }) => ({
          url: `${endpoint}/add`,
          method: "POST",
          body: { referralLink },
        }),
        invalidatesTags: [InvalidatesTagsEnum.AUTH],
      }),
      getReferral: builder.query({
        query: () => ({
          url: `${endpoint}`,
        }),
      }),
      getReferralList: builder.query({
        query: (filter: IFilter) => {
          const params = new URLSearchParams(filter as Record<string, string>);
          return {
            url: `${endpoint}/list?${params.toString()}`,
          };
        },
      }),  
  }),
  overrideExisting: false,
});

export const { useAddReferralMutation, useGetReferralListQuery, useGetReferralQuery } = referralApi;
