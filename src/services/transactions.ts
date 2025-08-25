import { IFilter } from '../interfaces/IFilter';
import { api } from './api';

const endpoint = "/transactions"

const transactionApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query({
        query: (filter: IFilter) => {
            const params = new URLSearchParams(filter as Record<string, string>);
            return {
            url: `${endpoint}/me?${params}`
        }
        }
    })
  }),
  overrideExisting: false,
});

export const {useGetNotificationsQuery, usePrefetch} = transactionApi; 