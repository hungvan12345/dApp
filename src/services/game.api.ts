import { InvalidatesTagsEnum } from '../constants/invalidates-tags';
import { api } from './api';
import { GameListResponse } from './type';

const gameApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getGames: builder.query<GameListResponse, void>({
      query: () => '/games',
      providesTags: [InvalidatesTagsEnum.GAME],
    }),
    getGameById: builder.query<any, string>({
      query: (id) => `/games/${id}`,
      providesTags: (result, error, id) => [{ type: InvalidatesTagsEnum.GAME, id }],
    }),
    getGameLeaderboard: builder.query<any, string>({
      query: (gameId) => `/games/leaderboard/${gameId}`,
      // providesTags: (result, error, gameId) => [{ type: 'Leaderboard', id: gameId }],
    }),
    playGame: builder.mutation<any, string>({
      query: (gameId) => ({
      url: `/games/play/${gameId}`,
      method: 'PUT',
      }),
      invalidatesTags:[InvalidatesTagsEnum.USER,InvalidatesTagsEnum.REWARD_TREE]
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetGamesQuery,
  useGetGameByIdQuery,
  useLazyGetGameLeaderboardQuery,
  usePlayGameMutation
} = gameApi;